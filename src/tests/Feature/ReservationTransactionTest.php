<?php

namespace Tests\Feature;

use App\Models\PaketWisata;
use App\Models\PembayaranSimulasi;
use App\Models\Reservasi;
use App\Models\TourGuide;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ReservationTransactionTest extends TestCase
{
    use RefreshDatabase;

    private function createUser(string $role = 'wisatawan', array $overrides = []): User
    {
        return User::create(array_merge([
            'nama' => ucfirst($role).' Uji',
            'username' => $role.'_'.uniqid(),
            'email' => $role.'_'.uniqid().'@nusaloka.test',
            'kontak' => '081234567890',
            'role' => $role,
            'password_hash' => Hash::make('Password123!'),
        ], $overrides));
    }

    private function createPaketWisata(array $overrides = []): PaketWisata
    {
        $pengelola = $this->createUser('pengelola');
        $tourGuide = TourGuide::create([
            'nama' => 'Pemandu Nusantara',
            'kontak' => '081298765432',
        ]);

        return PaketWisata::create(array_merge([
            'pengelola_id' => $pengelola->id,
            'tour_guide_id' => $tourGuide->id,
            'nama_paket' => 'Jelajah Budaya Yogyakarta',
            'deskripsi' => 'Paket wisata budaya dan kuliner.',
            'harga_satuan' => 250000.00,
            'kuota_total' => 10,
            'sisa_kuota' => 10,
            'tanggal_mulai' => '2026-12-15',
            'tanggal_selesai' => '2026-12-30',
        ], $overrides));
    }

    public function test_reservation_calculates_total_on_backend_snapshots_harga_satuan_sets_pending_and_decrements_quota(): void
    {
        $wisatawan = $this->createUser('wisatawan');
        $paket = $this->createPaketWisata([
            'harga_satuan' => 275000.00,
            'kuota_total' => 10,
            'sisa_kuota' => 10,
        ]);

        $response = $this->actingAs($wisatawan)->post(route('wisatawan.reservasi.store', $paket), [
            'kuantitas' => 3,
            'tanggal_kunjungan' => '2026-12-20',
            // Nilai palsu yang harus diabaikan oleh backend
            'harga_satuan' => 1000,
            'total' => 1,
            'status_reservasi' => 'confirmed',
        ]);

        $reservasi = Reservasi::first();

        $this->assertNotNull($reservasi);
        $response->assertRedirect(route('wisatawan.reservasi.show', $reservasi));
        $response->assertSessionHas('status');

        $this->assertSame($wisatawan->id, $reservasi->wisatawan_id);
        $this->assertSame($paket->id, $reservasi->paket_wisata_id);
        $this->assertSame(3, $reservasi->kuantitas);
        $this->assertSame('275000.00', $reservasi->harga_satuan);
        $this->assertSame('825000.00', $reservasi->total);
        $this->assertSame('pending', $reservasi->status_reservasi);

        $paket->refresh();
        $this->assertSame(7, $paket->sisa_kuota);

        // Pastikan harga_satuan pada reservasi tetap berupa snapshot walau harga paket diubah kemudian
        $paket->update(['harga_satuan' => 500000.00]);
        $reservasi->refresh();
        $this->assertSame('275000.00', $reservasi->harga_satuan);
        $this->assertSame('825000.00', $reservasi->total);
    }

    public function test_reservation_is_rejected_and_quota_is_unchanged_when_quantity_exceeds_sisa_kuota(): void
    {
        $wisatawan = $this->createUser('wisatawan');
        $paket = $this->createPaketWisata([
            'kuota_total' => 5,
            'sisa_kuota' => 2,
        ]);

        $response = $this->actingAs($wisatawan)
            ->from(route('katalog.paket.show', $paket))
            ->post(route('wisatawan.reservasi.store', $paket), [
                'kuantitas' => 4,
                'tanggal_kunjungan' => '2026-12-20',
            ]);

        $response->assertRedirect(route('katalog.paket.show', $paket));
        $response->assertSessionHasErrors('kuantitas');

        $this->assertDatabaseCount('reservasi', 0);

        $paket->refresh();
        $this->assertSame(2, $paket->sisa_kuota);
    }

    public function test_simulated_payment_records_pembayaran_simulasi_and_confirms_pending_reservation(): void
    {
        $wisatawan = $this->createUser('wisatawan');
        $paket = $this->createPaketWisata([
            'harga_satuan' => 300000.00,
            'kuota_total' => 10,
            'sisa_kuota' => 8,
        ]);

        $reservasi = Reservasi::create([
            'wisatawan_id' => $wisatawan->id,
            'paket_wisata_id' => $paket->id,
            'kuantitas' => 2,
            'tanggal_kunjungan' => '2026-12-20',
            'harga_satuan' => 300000.00,
            'total' => 600000.00,
            'status_reservasi' => 'pending',
        ]);

        $response = $this->actingAs($wisatawan)->post(route('wisatawan.reservasi.bayar', $reservasi), [
            'metode_simulasi' => 'QRIS',
        ]);

        $response->assertRedirect(route('wisatawan.reservasi.show', $reservasi));
        $response->assertSessionHas('status');

        $reservasi->refresh();
        $this->assertSame('confirmed', $reservasi->status_reservasi);

        $pembayaran = PembayaranSimulasi::where('reservasi_id', $reservasi->id)->first();
        $this->assertNotNull($pembayaran);
        $this->assertSame('QRIS', $pembayaran->metode_simulasi);
        $this->assertSame('600000.00', $pembayaran->nominal);
        $this->assertSame('berhasil', $pembayaran->status_pembayaran);
        $this->assertNotNull($pembayaran->waktu_bayar);
    }

    public function test_cancelling_pending_reservation_sets_cancelled_status_and_restores_quota(): void
    {
        $wisatawan = $this->createUser('wisatawan');
        $paket = $this->createPaketWisata([
            'harga_satuan' => 200000.00,
            'kuota_total' => 10,
            'sisa_kuota' => 10,
        ]);

        // Buat reservasi terlebih dahulu agar kuota berkurang dari 10 menjadi 6
        $this->actingAs($wisatawan)->post(route('wisatawan.reservasi.store', $paket), [
            'kuantitas' => 4,
            'tanggal_kunjungan' => '2026-12-22',
        ]);

        $reservasi = Reservasi::firstOrFail();
        $this->assertSame(6, $paket->refresh()->sisa_kuota);

        // Batalkan reservasi -> status menjadi cancelled dan sisa_kuota kembali 10
        $cancelResponse = $this->actingAs($wisatawan)->post(route('wisatawan.reservasi.batal', $reservasi));

        $cancelResponse->assertRedirect(route('wisatawan.reservasi.show', $reservasi));
        $cancelResponse->assertSessionHas('status');

        $reservasi->refresh();
        $paket->refresh();

        $this->assertSame('cancelled', $reservasi->status_reservasi);
        $this->assertSame(10, $paket->sisa_kuota);

        // Pastikan pembatalan ulang tidak menambah sisa_kuota dua kali
        $secondCancelResponse = $this->actingAs($wisatawan)
            ->from(route('wisatawan.reservasi.show', $reservasi))
            ->post(route('wisatawan.reservasi.batal', $reservasi));

        $secondCancelResponse->assertSessionHas('error');
        $this->assertSame(10, $paket->refresh()->sisa_kuota);
    }

    public function test_wisatawan_cannot_view_pay_or_cancel_another_wisatawan_reservation(): void
    {
        $wisatawanA = $this->createUser('wisatawan', ['nama' => 'Wisatawan A']);
        $wisatawanB = $this->createUser('wisatawan', ['nama' => 'Wisatawan B']);

        $paket = $this->createPaketWisata([
            'harga_satuan' => 150000.00,
            'kuota_total' => 10,
            'sisa_kuota' => 7,
        ]);

        $reservasiMilikB = Reservasi::create([
            'wisatawan_id' => $wisatawanB->id,
            'paket_wisata_id' => $paket->id,
            'kuantitas' => 3,
            'tanggal_kunjungan' => '2026-12-21',
            'harga_satuan' => 150000.00,
            'total' => 450000.00,
            'status_reservasi' => 'pending',
        ]);

        // Pemilik sah (Wisatawan B) dapat melihat detail reservasinya sendiri
        $this->actingAs($wisatawanB)
            ->get(route('wisatawan.reservasi.show', $reservasiMilikB))
            ->assertOk();

        // Wisatawan A dilarang melihat reservasi milik Wisatawan B
        $this->actingAs($wisatawanA)
            ->get(route('wisatawan.reservasi.show', $reservasiMilikB))
            ->assertForbidden();

        // Wisatawan A dilarang membayar reservasi milik Wisatawan B
        $this->actingAs($wisatawanA)
            ->post(route('wisatawan.reservasi.bayar', $reservasiMilikB), [
                'metode_simulasi' => 'Transfer Bank',
            ])
            ->assertForbidden();

        // Wisatawan A dilarang membatalkan reservasi milik Wisatawan B
        $this->actingAs($wisatawanA)
            ->post(route('wisatawan.reservasi.batal', $reservasiMilikB))
            ->assertForbidden();

        // Pastikan status reservasi, pembayaran, dan sisa_kuota tidak berubah
        $reservasiMilikB->refresh();
        $paket->refresh();

        $this->assertSame('pending', $reservasiMilikB->status_reservasi);
        $this->assertDatabaseCount('pembayaran_simulasi', 0);
        $this->assertSame(7, $paket->sisa_kuota);
    }

    public function test_expired_package_is_rejected_on_web_reservation_and_excluded_from_active_scope(): void
    {
        $wisatawan = $this->createUser('wisatawan');

        $expiredPaket = $this->createPaketWisata([
            'nama_paket' => 'Paket Arsip Lampau',
            'tanggal_mulai' => now()->subDays(7)->toDateString(),
            'tanggal_selesai' => now()->subDay()->toDateString(),
            'kuota_total' => 8,
            'sisa_kuota' => 8,
        ]);

        $activePaket = $this->createPaketWisata([
            'nama_paket' => 'Paket Aktif Berjalan',
            'tanggal_mulai' => now()->toDateString(),
            'tanggal_selesai' => now()->addDays(5)->toDateString(),
            'kuota_total' => 8,
            'sisa_kuota' => 8,
        ]);

        // Scope active() menyembunyikan paket kedaluwarsa dan mempertahankan paket aktif
        $this->assertTrue($expiredPaket->isExpired());
        $this->assertFalse($activePaket->isExpired());
        $this->assertSame([$activePaket->id], PaketWisata::active()->pluck('id')->all());

        // Pemesanan paket kedaluwarsa ditolak tanpa mengubah kuota maupun menghapus record paket
        $response = $this->actingAs($wisatawan)
            ->from(route('katalog.paket.show', $expiredPaket))
            ->post(route('wisatawan.reservasi.store', $expiredPaket), [
                'kuantitas' => 2,
                'tanggal_kunjungan' => now()->subDays(3)->toDateString(),
            ]);

        $response->assertRedirect(route('katalog.paket.show', $expiredPaket));
        $response->assertSessionHasErrors('tanggal_kunjungan');

        $this->assertDatabaseHas('paket_wisata', ['id' => $expiredPaket->id]);
        $this->assertDatabaseCount('reservasi', 0);
        $this->assertSame(8, $expiredPaket->refresh()->sisa_kuota);
    }
}
