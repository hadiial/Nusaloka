<?php

namespace App\Http\Controllers\Wisatawan;

use App\Http\Controllers\Controller;
use App\Models\PaketWisata;
use App\Models\PembayaranSimulasi;
use App\Models\Reservasi;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;

class ReservasiController extends Controller
{
    public const METODE_SIMULASI = [
        'Transfer Bank',
        'QRIS',
        'E-Wallet',
        'Virtual Account',
    ];

    public function index(Request $request): View
    {
        $reservasiList = Reservasi::with(['paketWisata.tourGuide', 'pembayaranSimulasi'])
            ->where('wisatawan_id', $request->user()->id)
            ->latest()
            ->paginate(10);

        return view('wisatawan.reservasi.index', [
            'reservasiList' => $reservasiList,
        ]);
    }

    public function store(Request $request, PaketWisata $paketWisata): RedirectResponse
    {
        $validated = $request->validate([
            'kuantitas' => ['required', 'integer', 'min:1', 'max:1000'],
            'tanggal_kunjungan' => ['required', 'date'],
        ], [
            'kuantitas.required' => 'Jumlah peserta wajib diisi.',
            'kuantitas.integer' => 'Jumlah peserta harus berupa angka bulat.',
            'kuantitas.min' => 'Jumlah peserta minimal 1 orang.',
            'tanggal_kunjungan.required' => 'Tanggal kunjungan wajib diisi.',
            'tanggal_kunjungan.date' => 'Format tanggal kunjungan tidak valid.',
        ]);

        $kuantitas = (int) $validated['kuantitas'];
        $tanggalKunjungan = Carbon::parse($validated['tanggal_kunjungan'])
            ->timezone(config('app.timezone'))
            ->toDateString();
        $userId = $request->user()->id;

        $reservasi = DB::transaction(function () use ($paketWisata, $kuantitas, $tanggalKunjungan, $userId): Reservasi {
            // Kunci baris paket_wisata agar aman dari race condition saat cek & kurangi kuota.
            $lockedPaket = PaketWisata::whereKey($paketWisata->id)
                ->lockForUpdate()
                ->firstOrFail();

            $today = now()->toDateString();
            $mulai = $lockedPaket->tanggal_mulai->toDateString();
            $selesai = $lockedPaket->tanggal_selesai->toDateString();

            if ($selesai < $today) {
                throw ValidationException::withMessages([
                    'tanggal_kunjungan' => 'Periode paket wisata ini sudah berakhir dan tidak dapat dipesan lagi.',
                ]);
            }

            if ($tanggalKunjungan < $mulai || $tanggalKunjungan > $selesai) {
                throw ValidationException::withMessages([
                    'tanggal_kunjungan' => "Tanggal kunjungan harus berada di antara {$mulai} dan {$selesai}.",
                ]);
            }

            if ($lockedPaket->sisa_kuota < $kuantitas) {
                throw ValidationException::withMessages([
                    'kuantitas' => "Kuota tidak mencukupi. Sisa kuota tersedia: {$lockedPaket->sisa_kuota}.",
                ]);
            }

            $lockedPaket->decrement('sisa_kuota', $kuantitas);

            // Snapshot harga_satuan dari paket_wisata dan hitung total sepenuhnya di backend.
            $hargaSatuanSnapshot = (float) $lockedPaket->harga_satuan;
            $totalBackend = round($hargaSatuanSnapshot * $kuantitas, 2);

            return Reservasi::create([
                'wisatawan_id' => $userId,
                'paket_wisata_id' => $lockedPaket->id,
                'kuantitas' => $kuantitas,
                'tanggal_kunjungan' => $tanggalKunjungan,
                'harga_satuan' => $hargaSatuanSnapshot,
                'total' => $totalBackend,
                'status_reservasi' => 'pending',
            ]);
        });

        return redirect()
            ->route('wisatawan.reservasi.show', $reservasi)
            ->with('status', 'Reservasi berhasil dibuat dengan status pending. Silakan selesaikan simulasi pembayaran.');
    }

    public function show(Request $request, Reservasi $reservasi): View
    {
        $this->authorizeOwner($request, $reservasi);

        $reservasi->load([
            'paketWisata.tourGuide',
            'paketWisata.destinasi.kota',
            'pembayaranSimulasi',
        ]);

        return view('wisatawan.reservasi.show', [
            'reservasi' => $reservasi,
            'metodeList' => self::METODE_SIMULASI,
        ]);
    }

    public function bayar(Request $request, Reservasi $reservasi): RedirectResponse
    {
        $this->authorizeOwner($request, $reservasi);

        $validated = $request->validate([
            'metode_simulasi' => ['required', 'string', 'in:'.implode(',', self::METODE_SIMULASI)],
            'status_pembayaran' => ['nullable', 'string', 'in:berhasil,gagal'],
        ], [
            'metode_simulasi.required' => 'Metode pembayaran simulasi wajib dipilih.',
            'metode_simulasi.in' => 'Metode pembayaran simulasi tidak valid.',
            'status_pembayaran.in' => 'Hasil simulasi pembayaran tidak valid.',
        ]);

        $hasilSimulasi = $validated['status_pembayaran'] ?? 'berhasil';

        $statusHasil = DB::transaction(function () use ($reservasi, $validated, $hasilSimulasi): string {
            $lockedReservasi = Reservasi::whereKey($reservasi->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedReservasi->status_reservasi === 'confirmed') {
                return 'already_confirmed';
            }

            if ($lockedReservasi->status_reservasi !== 'pending') {
                return 'not_payable';
            }

            if ($hasilSimulasi === 'gagal') {
                PembayaranSimulasi::updateOrCreate(
                    ['reservasi_id' => $lockedReservasi->id],
                    [
                        'metode_simulasi' => $validated['metode_simulasi'],
                        'nominal' => $lockedReservasi->total,
                        'status_pembayaran' => 'gagal',
                        'waktu_bayar' => null,
                    ]
                );

                return 'failed';
            }

            PembayaranSimulasi::updateOrCreate(
                ['reservasi_id' => $lockedReservasi->id],
                [
                    'metode_simulasi' => $validated['metode_simulasi'],
                    'nominal' => $lockedReservasi->total,
                    'status_pembayaran' => 'berhasil',
                    'waktu_bayar' => now(),
                ]
            );

            $lockedReservasi->update([
                'status_reservasi' => 'confirmed',
            ]);

            return 'paid';
        });

        if ($statusHasil === 'already_confirmed') {
            return back()->with('error', 'Reservasi ini sudah dibayar dan berstatus confirmed.');
        }

        if ($statusHasil === 'not_payable') {
            return back()->with('error', 'Reservasi yang sudah dibatalkan tidak dapat dibayar.');
        }

        if ($statusHasil === 'failed') {
            return redirect()
                ->route('wisatawan.reservasi.show', $reservasi)
                ->with('error', 'Simulasi pembayaran gagal. Anda dapat mencoba bayar lagi.');
        }

        return redirect()
            ->route('wisatawan.reservasi.show', $reservasi)
            ->with('status', 'Simulasi pembayaran berhasil! Status reservasi Anda kini confirmed.');
    }

    public function batal(Request $request, Reservasi $reservasi): RedirectResponse
    {
        $this->authorizeOwner($request, $reservasi);

        $statusHasil = DB::transaction(function () use ($reservasi): string {
            $lockedReservasi = Reservasi::whereKey($reservasi->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Cegah pembatalan ganda dan pembatalan reservasi yang sudah confirmed.
            if ($lockedReservasi->status_reservasi === 'cancelled') {
                return 'already_cancelled';
            }

            if ($lockedReservasi->status_reservasi === 'confirmed') {
                return 'already_confirmed';
            }

            $lockedPaket = PaketWisata::whereKey($lockedReservasi->paket_wisata_id)
                ->lockForUpdate()
                ->firstOrFail();

            $lockedPaket->increment('sisa_kuota', $lockedReservasi->kuantitas);

            $lockedReservasi->update([
                'status_reservasi' => 'cancelled',
            ]);

            return 'cancelled';
        });

        if ($statusHasil === 'already_cancelled') {
            return back()->with('error', 'Reservasi ini sudah dibatalkan sebelumnya.');
        }

        if ($statusHasil === 'already_confirmed') {
            return back()->with('error', 'Reservasi yang sudah terkonfirmasi tidak dapat dibatalkan.');
        }

        return redirect()
            ->route('wisatawan.reservasi.show', $reservasi)
            ->with('status', 'Reservasi berhasil dibatalkan dan kuota paket wisata telah dikembalikan.');
    }

    private function authorizeOwner(Request $request, Reservasi $reservasi): void
    {
        abort_unless($reservasi->wisatawan_id === $request->user()->id, 403, 'Anda tidak berhak mengakses reservasi ini.');
    }
}
