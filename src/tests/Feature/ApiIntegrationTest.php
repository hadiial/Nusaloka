<?php

namespace Tests\Feature;

use App\Models\Kategori;
use App\Models\Kota;
use App\Models\PaketWisata;
use App\Models\Reservasi;
use App\Models\TempatWisata;
use App\Models\TourGuide;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ApiIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private function createUser(string $role = 'wisatawan', array $overrides = []): User
    {
        return User::create(array_merge([
            'nama' => ucfirst($role).' API',
            'username' => $role.'_api_'.uniqid(),
            'email' => $role.'_api_'.uniqid().'@nusaloka.test',
            'kontak' => '081234567890',
            'role' => $role,
            'password_hash' => Hash::make('Password123!'),
        ], $overrides));
    }

    private function loginAndGetToken(User $user, string $password = 'Password123!'): string
    {
        $response = $this->postJson('/api/auth/login', [
            'login' => $user->email,
            'password' => $password,
        ]);

        $response->assertOk();

        return (string) $response->json('token');
    }

    private function createPaketWisata(User $pengelola, array $overrides = []): PaketWisata
    {
        $tourGuide = TourGuide::create([
            'nama' => 'Pemandu API',
            'kontak' => '081298765432',
        ]);

        return PaketWisata::create(array_merge([
            'pengelola_id' => $pengelola->id,
            'tour_guide_id' => $tourGuide->id,
            'nama_paket' => 'Jelajah Raja Ampat',
            'deskripsi' => 'Paket wisata bahari Raja Ampat.',
            'harga_satuan' => 500000.00,
            'kuota_total' => 10,
            'sisa_kuota' => 10,
            'tanggal_mulai' => '2026-12-15',
            'tanggal_selesai' => '2026-12-30',
        ], $overrides));
    }

    public function test_unauthenticated_requests_to_protected_api_endpoints_return_401_json(): void
    {
        $this->getJson('/api/reservasi')->assertUnauthorized();
        $this->getJson('/api/profil')->assertUnauthorized();
        $this->postJson('/api/kota', ['nama_kota' => 'Labuan Bajo'])->assertUnauthorized();
    }

    public function test_wisatawan_cannot_call_pengelola_mutation_endpoints(): void
    {
        $wisatawan = $this->createUser('wisatawan');
        $token = $this->loginAndGetToken($wisatawan);

        $this->withToken($token)
            ->postJson('/api/kota', ['nama_kota' => 'Labuan Bajo'])
            ->assertForbidden();

        $this->withToken($token)
            ->postJson('/api/kategori', ['nama_kategori' => 'Bahari'])
            ->assertForbidden();
    }

    public function test_api_auth_profile_update_password_and_logout_lifecycle(): void
    {
        // 1. Register (upaya eskalasi role harus diabaikan)
        $registerResponse = $this->postJson('/api/auth/register', [
            'nama' => 'Sinta Wijaya',
            'username' => 'sinta_wijaya',
            'email' => 'sinta@nusaloka.test',
            'kontak' => '081234500001',
            'role' => 'pengelola',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
        ]);

        $registerResponse->assertCreated();
        $token = (string) $registerResponse->json('token');
        $this->assertNotEmpty($token);
        $this->assertSame('wisatawan', $registerResponse->json('user.role'));

        // 2. Cek /api/auth/me
        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.email', 'sinta@nusaloka.test');

        // 3. Update profil (role tetap wisatawan)
        $this->withToken($token)
            ->putJson('/api/profil', [
                'nama' => 'Sinta Wijaya Kusuma',
                'kontak' => '081299998888',
                'role' => 'pengelola',
            ])
            ->assertOk()
            ->assertJsonPath('user.nama', 'Sinta Wijaya Kusuma')
            ->assertJsonPath('user.kontak', '081299998888')
            ->assertJsonPath('user.role', 'wisatawan');

        // 4. Update password
        $this->withToken($token)
            ->putJson('/api/profil/password', [
                'current_password' => 'Password123!',
                'password' => 'PasswordBaru456!',
                'password_confirmation' => 'PasswordBaru456!',
            ])
            ->assertOk();

        $user = User::where('email', 'sinta@nusaloka.test')->firstOrFail();
        $this->assertTrue(Hash::check('PasswordBaru456!', $user->password_hash));

        // 5. Logout mencabut token
        $this->withToken($token)
            ->postJson('/api/auth/logout')
            ->assertOk();

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertUnauthorized();
    }

    public function test_reservation_privacy_ownership_role_and_quota_lifecycle(): void
    {
        $pengelola = $this->createUser('pengelola');
        $wisatawanA = $this->createUser('wisatawan', ['nama' => 'Wisatawan A']);
        $wisatawanB = $this->createUser('wisatawan', ['nama' => 'Wisatawan B']);

        $paket = $this->createPaketWisata($pengelola, [
            'kuota_total' => 10,
            'sisa_kuota' => 10,
        ]);

        $tokenPengelola = $this->loginAndGetToken($pengelola);
        $tokenA = $this->loginAndGetToken($wisatawanA);
        $tokenB = $this->loginAndGetToken($wisatawanB);

        // Pengelola dilarang membuat reservasi
        $this->withToken($tokenPengelola)
            ->postJson('/api/reservasi', [
                'paket_wisata_id' => $paket->id,
                'kuantitas' => 1,
                'tanggal_kunjungan' => '2026-12-20',
            ])
            ->assertForbidden();

        // Wisatawan A membuat reservasi (wisatawan_id spoofed harus diabaikan)
        $createResponse = $this->withToken($tokenA)
            ->postJson('/api/reservasi', [
                'wisatawan_id' => $wisatawanB->id,
                'paket_wisata_id' => $paket->id,
                'kuantitas' => 3,
                'tanggal_kunjungan' => '2026-12-20',
            ]);

        $createResponse->assertCreated();
        $reservasiId = (int) $createResponse->json('data.id');
        $reservasi = Reservasi::findOrFail($reservasiId);

        $this->assertSame($wisatawanA->id, $reservasi->wisatawan_id);
        $this->assertSame(7, $paket->refresh()->sisa_kuota);

        // Wisatawan B tidak melihat reservasi A di index dan ditolak (403) pada show/bayar/batal
        $this->withToken($tokenB)
            ->getJson('/api/reservasi')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->withToken($tokenB)
            ->getJson("/api/reservasi/{$reservasiId}")
            ->assertForbidden();

        $this->withToken($tokenB)
            ->postJson("/api/reservasi/{$reservasiId}/bayar", ['metode_simulasi' => 'QRIS'])
            ->assertForbidden();

        $this->withToken($tokenB)
            ->postJson("/api/reservasi/{$reservasiId}/batal")
            ->assertForbidden();

        // Pengelola dapat melihat semua reservasi di index, tidak boleh bayar, tetapi boleh membatalkan pending
        $this->withToken($tokenPengelola)
            ->getJson('/api/reservasi')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->withToken($tokenPengelola)
            ->postJson("/api/reservasi/{$reservasiId}/bayar", ['metode_simulasi' => 'QRIS'])
            ->assertForbidden();

        $this->withToken($tokenPengelola)
            ->postJson("/api/reservasi/{$reservasiId}/batal")
            ->assertOk()
            ->assertJsonPath('data.status_reservasi', 'cancelled');

        $this->assertSame(10, $paket->refresh()->sisa_kuota);
    }

    public function test_catalog_api_supports_server_side_filtering_and_pagination(): void
    {
        $kotaBali = Kota::create(['nama_kota' => 'Denpasar']);
        $kotaNtt = Kota::create(['nama_kota' => 'Labuan Bajo']);
        $kategoriBahari = Kategori::create(['nama_kategori' => 'Bahari']);
        $kategoriBudaya = Kategori::create(['nama_kategori' => 'Budaya']);

        TempatWisata::create([
            'kota_id' => $kotaBali->id,
            'kategori_id' => $kategoriBudaya->id,
            'nama' => 'Terasering Tegallalang',
            'alamat' => 'Ubud, Gianyar',
            'htm' => 50000,
            'rating' => 4.8,
        ]);

        TempatWisata::create([
            'kota_id' => $kotaNtt->id,
            'kategori_id' => $kategoriBahari->id,
            'nama' => 'Pulau Padar',
            'alamat' => 'Manggarai Barat',
            'htm' => 150000,
            'rating' => 4.9,
        ]);

        $this->getJson("/api/tempat-wisata?kota_id={$kotaNtt->id}&q=Padar&per_page=1&page=1")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.nama', 'Pulau Padar')
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('meta.per_page', 1);

        $pengelola = $this->createUser('pengelola');
        $this->createPaketWisata($pengelola, ['nama_paket' => 'Sailing Komodo 3H2M']);
        $this->createPaketWisata($pengelola, ['nama_paket' => 'Eksplorasi Bromo Sunrise']);

        $this->getJson('/api/paket-wisata?q=Komodo&per_page=1&page=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.nama_paket', 'Sailing Komodo 3H2M')
            ->assertJsonPath('meta.total', 1);
    }
}
