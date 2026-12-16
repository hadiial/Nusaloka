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
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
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

    public function test_api_password_update_rejects_invalid_current_password(): void
    {
        $wisatawan = $this->createUser('wisatawan', [
            'password_hash' => Hash::make('PasswordAsli123!'),
        ]);
        $tokenWisatawan = $this->loginAndGetToken($wisatawan, 'PasswordAsli123!');

        $this->withToken($tokenWisatawan)
            ->putJson('/api/profil/password', [
                'current_password' => 'PasswordSalah999!',
                'password' => 'PasswordBaru456!',
                'password_confirmation' => 'PasswordBaru456!',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['current_password']);

        $this->assertTrue(Hash::check('PasswordAsli123!', $wisatawan->refresh()->password_hash));

        $pengelola = $this->createUser('pengelola', [
            'password_hash' => Hash::make('AdminAsli123!'),
        ]);
        $tokenPengelola = $this->loginAndGetToken($pengelola, 'AdminAsli123!');

        $this->withToken($tokenPengelola)
            ->putJson('/api/profil/password', [
                'current_password' => 'AdminSalah999!',
                'password' => 'AdminBaru456!',
                'password_confirmation' => 'AdminBaru456!',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['current_password']);

        $this->assertTrue(Hash::check('AdminAsli123!', $pengelola->refresh()->password_hash));
    }

    public function test_pengelola_can_upload_multipart_destination_photos_and_invalid_files_are_rejected(): void
    {
        Storage::fake('public');

        $pengelola = $this->createUser('pengelola');
        $token = $this->loginAndGetToken($pengelola);

        $kota = Kota::create(['nama_kota' => 'Labuan Bajo']);
        $kategori = Kategori::create(['nama_kategori' => 'Bahari']);

        $photo = UploadedFile::fake()->image('pantai-pink.jpg', 640, 480);

        $response = $this->withToken($token)
            ->post('/api/tempat-wisata', [
                'kota_id' => $kota->id,
                'kategori_id' => $kategori->id,
                'nama' => 'Pantai Pink Komodo',
                'alamat' => 'Taman Nasional Komodo, Manggarai Barat',
                'link_gmaps' => 'https://maps.google.com/?q=Pink+Beach+Komodo',
                'deskripsi' => 'Pantai berpasir merah muda ikonik.',
                'htm' => 50000,
                'rating' => 4.9,
                'foto' => [$photo],
                'keterangan_foto' => ['Panorama Pantai Pink'],
            ], [
                'Accept' => 'application/json',
            ]);

        $response->assertCreated();
        $urlFoto = (string) $response->json('data.foto.0.url_foto');
        $this->assertStringStartsWith('/storage/tempat-wisata/', $urlFoto);
        $this->assertSame('Panorama Pantai Pink', $response->json('data.foto.0.keterangan'));

        $relativePath = substr($urlFoto, strlen('/storage/'));
        Storage::disk('public')->assertExists($relativePath);

        // File non-gambar harus ditolak validasi (422)
        $invalidFile = UploadedFile::fake()->create('dokumen.pdf', 100, 'application/pdf');

        $this->withToken($token)
            ->post('/api/tempat-wisata', [
                'kota_id' => $kota->id,
                'kategori_id' => $kategori->id,
                'nama' => 'Destinasi Invalid',
                'alamat' => 'Alamat Uji',
                'htm' => 10000,
                'foto' => [$invalidFile],
            ], [
                'Accept' => 'application/json',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['foto.0']);
    }

    public function test_api_bearer_token_survives_default_cache_clear(): void
    {
        config(['cache.api_token_store' => 'api_tokens']);

        $wisatawan = $this->createUser('wisatawan');
        $token = $this->loginAndGetToken($wisatawan);

        // Bersihkan default cache store seperti saat `php artisan cache:clear`
        Cache::flush();

        // Token pada store khusus api_tokens tetap aktif
        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.id', $wisatawan->id);

        // Logout tetap mencabut token dengan bersih
        $this->withToken($token)
            ->postJson('/api/auth/logout')
            ->assertOk();

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertUnauthorized();
    }

    public function test_expired_package_cannot_be_booked_but_remains_stored_and_filterable_by_active_only(): void
    {
        $pengelola = $this->createUser('pengelola');
        $wisatawan = $this->createUser('wisatawan');
        $tokenWisatawan = $this->loginAndGetToken($wisatawan);

        $today = now()->toDateString();
        $expiredPaket = $this->createPaketWisata($pengelola, [
            'nama_paket' => 'Paket Periode Lalu',
            'tanggal_mulai' => now()->subDays(5)->toDateString(),
            'tanggal_selesai' => now()->subDay()->toDateString(),
            'kuota_total' => 10,
            'sisa_kuota' => 10,
        ]);

        $endingTodayPaket = $this->createPaketWisata($pengelola, [
            'nama_paket' => 'Paket Berakhir Hari Ini',
            'tanggal_mulai' => now()->subDays(2)->toDateString(),
            'tanggal_selesai' => $today,
            'kuota_total' => 10,
            'sisa_kuota' => 10,
        ]);

        // Default GET /api/paket-wisata tetap mengembalikan seluruh data (untuk histori & panel admin)
        $this->getJson('/api/paket-wisata')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        // Filter active_only=1 menyembunyikan paket kedaluwarsa dan tetap menampilkan paket yang berakhir hari ini
        $this->getJson('/api/paket-wisata?active_only=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $endingTodayPaket->id);

        // Pemesanan paket kedaluwarsa wajib ditolak (422) tanpa menghapus data atau mengubah kuota
        $this->withToken($tokenWisatawan)
            ->postJson('/api/reservasi', [
                'paket_wisata_id' => $expiredPaket->id,
                'kuantitas' => 2,
                'tanggal_kunjungan' => now()->subDays(2)->toDateString(),
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['paket_wisata_id']);

        $this->assertDatabaseHas('paket_wisata', ['id' => $expiredPaket->id]);
        $this->assertDatabaseCount('reservasi', 0);
        $this->assertSame(10, $expiredPaket->refresh()->sisa_kuota);

        // Paket yang tanggal_selesai-nya sama dengan hari ini masih dapat dipesan
        $this->withToken($tokenWisatawan)
            ->postJson('/api/reservasi', [
                'paket_wisata_id' => $endingTodayPaket->id,
                'kuantitas' => 2,
                'tanggal_kunjungan' => $today,
            ])
            ->assertCreated()
            ->assertJsonPath('data.status_reservasi', 'pending');

        $this->assertSame(8, $endingTodayPaket->refresh()->sisa_kuota);
    }

    public function test_package_dates_serialize_as_calendar_dates_without_timezone_shift_and_allow_start_middle_end_bookings(): void
    {
        $pengelola = $this->createUser('pengelola');
        $wisatawan = $this->createUser('wisatawan');
        $tokenWisatawan = $this->loginAndGetToken($wisatawan);

        $paket = $this->createPaketWisata($pengelola, [
            'nama_paket' => 'Wisata Bromo 3H2M',
            'tanggal_mulai' => '2026-12-17',
            'tanggal_selesai' => '2026-12-19',
            'kuota_total' => 10,
            'sisa_kuota' => 10,
        ]);

        // JSON API wajib mengembalikan YYYY-MM-DD murni tanpa pergeseran UTC (-1 hari)
        $this->getJson("/api/paket-wisata/{$paket->id}")
            ->assertOk()
            ->assertJsonPath('data.tanggal_mulai', '2026-12-17')
            ->assertJsonPath('data.tanggal_selesai', '2026-12-19');

        // Tanggal awal (2026-12-17), tanggal tengah (2026-12-18), dan tanggal akhir (2026-12-19) harus valid
        foreach (['2026-12-17', '2026-12-18', '2026-12-19'] as $validDate) {
            $this->withToken($tokenWisatawan)
                ->postJson('/api/reservasi', [
                    'paket_wisata_id' => $paket->id,
                    'kuantitas' => 1,
                    'tanggal_kunjungan' => $validDate,
                ])
                ->assertCreated()
                ->assertJsonPath('data.tanggal_kunjungan', $validDate);
        }

        // Tanggal sebelum tanggal_mulai (2026-12-16) dan sesudah tanggal_selesai (2026-12-20) ditolak dengan pesan akurat
        foreach (['2026-12-16', '2026-12-20'] as $outOfRangeDate) {
            $this->withToken($tokenWisatawan)
                ->postJson('/api/reservasi', [
                    'paket_wisata_id' => $paket->id,
                    'kuantitas' => 1,
                    'tanggal_kunjungan' => $outOfRangeDate,
                ])
                ->assertUnprocessable()
                ->assertJsonPath(
                    'errors.tanggal_kunjungan.0',
                    'Tanggal kunjungan harus berada di antara 2026-12-17 dan 2026-12-19.'
                );
        }
    }
}
