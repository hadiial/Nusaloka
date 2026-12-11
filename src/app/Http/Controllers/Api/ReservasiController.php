<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PaketWisata;
use App\Models\PembayaranSimulasi;
use App\Models\Reservasi;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ReservasiController extends Controller
{
    public const METODE_SIMULASI = [
        'Transfer Bank',
        'QRIS',
        'E-Wallet',
        'Virtual Account',
    ];

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['nullable', 'in:pending,confirmed,cancelled'],
            'wisatawan_id' => ['nullable', 'integer', 'exists:users,id'],
            'paket_wisata_id' => ['nullable', 'integer', 'exists:paket_wisata,id'],
        ]);

        $query = Reservasi::with([
            'wisatawan:id,nama,username,email,kontak',
            'paketWisata.tourGuide',
            'pembayaranSimulasi',
        ])->latest();

        if (! empty($validated['status'])) {
            $query->where('status_reservasi', $validated['status']);
        }
        if (! empty($validated['wisatawan_id'])) {
            $query->where('wisatawan_id', $validated['wisatawan_id']);
        }
        if (! empty($validated['paket_wisata_id'])) {
            $query->where('paket_wisata_id', $validated['paket_wisata_id']);
        }

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    public function show(Reservasi $reservasi): JsonResponse
    {
        $reservasi->load([
            'wisatawan:id,nama,username,email,kontak',
            'paketWisata.tourGuide',
            'paketWisata.destinasi.kota',
            'pembayaranSimulasi',
        ]);

        return response()->json([
            'data' => $reservasi,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'paket_wisata_id' => ['required', 'integer', 'exists:paket_wisata,id'],
            'wisatawan_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('role', 'wisatawan'),
            ],
            'kuantitas' => ['required', 'integer', 'min:1', 'max:1000'],
            'tanggal_kunjungan' => ['required', 'date'],
        ], [
            'paket_wisata_id.required' => 'Paket wisata wajib dipilih.',
            'paket_wisata_id.exists' => 'Paket wisata tidak ditemukan.',
            'wisatawan_id.exists' => 'Akun wisatawan tidak valid.',
            'kuantitas.required' => 'Jumlah peserta wajib diisi.',
            'kuantitas.integer' => 'Jumlah peserta harus berupa angka bulat.',
            'kuantitas.min' => 'Jumlah peserta minimal 1 orang.',
            'tanggal_kunjungan.required' => 'Tanggal kunjungan wajib diisi.',
            'tanggal_kunjungan.date' => 'Format tanggal kunjungan tidak valid.',
        ]);

        $wisatawanId = $this->resolveWisatawanId($request, $validated['wisatawan_id'] ?? null);
        if (! $wisatawanId) {
            throw ValidationException::withMessages([
                'wisatawan_id' => 'Akun wisatawan tidak ditemukan di database.',
            ]);
        }

        $kuantitas = (int) $validated['kuantitas'];
        $tanggalKunjungan = $validated['tanggal_kunjungan'];
        $paketId = (int) $validated['paket_wisata_id'];

        $reservasi = DB::transaction(function () use ($paketId, $kuantitas, $tanggalKunjungan, $wisatawanId): Reservasi {
            $lockedPaket = PaketWisata::whereKey($paketId)
                ->lockForUpdate()
                ->firstOrFail();

            $mulai = $lockedPaket->tanggal_mulai->toDateString();
            $selesai = $lockedPaket->tanggal_selesai->toDateString();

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

            $hargaSatuanSnapshot = (float) $lockedPaket->harga_satuan;
            $totalBackend = round($hargaSatuanSnapshot * $kuantitas, 2);

            return Reservasi::create([
                'wisatawan_id' => $wisatawanId,
                'paket_wisata_id' => $lockedPaket->id,
                'kuantitas' => $kuantitas,
                'tanggal_kunjungan' => $tanggalKunjungan,
                'harga_satuan' => $hargaSatuanSnapshot,
                'total' => $totalBackend,
                'status_reservasi' => 'pending',
            ]);
        });

        $reservasi->load([
            'wisatawan:id,nama,username,email,kontak',
            'paketWisata.tourGuide',
            'pembayaranSimulasi',
        ]);

        return response()->json([
            'message' => 'Reservasi berhasil dibuat dengan status pending.',
            'data' => $reservasi,
        ], 201);
    }

    public function bayar(Request $request, Reservasi $reservasi): JsonResponse
    {
        $validated = $request->validate([
            'metode_simulasi' => ['required', 'string', 'in:'.implode(',', self::METODE_SIMULASI)],
            'status_pembayaran' => ['nullable', 'string', 'in:berhasil,gagal'],
        ], [
            'metode_simulasi.required' => 'Metode pembayaran simulasi wajib dipilih.',
            'metode_simulasi.in' => 'Metode pembayaran simulasi tidak valid.',
            'status_pembayaran.in' => 'Status simulasi pembayaran harus berhasil atau gagal.',
        ]);

        $hasilSimulasi = $validated['status_pembayaran'] ?? 'berhasil';

        $outcome = DB::transaction(function () use ($reservasi, $validated, $hasilSimulasi): string {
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

        if ($outcome === 'already_confirmed') {
            return response()->json([
                'message' => 'Reservasi ini sudah dibayar dan berstatus confirmed.',
            ], 422);
        }

        if ($outcome === 'not_payable') {
            return response()->json([
                'message' => 'Reservasi yang sudah dibatalkan tidak dapat dibayar.',
            ], 422);
        }

        $reservasi->refresh()->load([
            'wisatawan:id,nama,username,email,kontak',
            'paketWisata.tourGuide',
            'pembayaranSimulasi',
        ]);

        $message = $outcome === 'paid'
            ? 'Simulasi pembayaran berhasil! Status reservasi kini confirmed.'
            : 'Simulasi pembayaran gagal. Anda dapat mencoba bayar lagi.';

        return response()->json([
            'message' => $message,
            'data' => $reservasi,
        ]);
    }

    public function batal(Reservasi $reservasi): JsonResponse
    {
        $outcome = DB::transaction(function () use ($reservasi): string {
            $lockedReservasi = Reservasi::whereKey($reservasi->id)
                ->lockForUpdate()
                ->firstOrFail();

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

        if ($outcome === 'already_cancelled') {
            return response()->json([
                'message' => 'Reservasi ini sudah dibatalkan sebelumnya.',
            ], 422);
        }

        if ($outcome === 'already_confirmed') {
            return response()->json([
                'message' => 'Reservasi yang sudah terkonfirmasi tidak dapat dibatalkan.',
            ], 422);
        }

        $reservasi->refresh()->load([
            'wisatawan:id,nama,username,email,kontak',
            'paketWisata.tourGuide',
            'pembayaranSimulasi',
        ]);

        return response()->json([
            'message' => 'Reservasi berhasil dibatalkan dan kuota paket telah dikembalikan.',
            'data' => $reservasi,
        ]);
    }

    public function destroy(Reservasi $reservasi): JsonResponse
    {
        if ($reservasi->status_reservasi !== 'cancelled') {
            return response()->json([
                'message' => 'Hanya reservasi berstatus cancelled yang dapat dihapus.',
            ], 422);
        }

        $reservasi->delete();

        return response()->json([
            'message' => 'Data reservasi berhasil dihapus.',
        ]);
    }

    private function resolveWisatawanId(Request $request, mixed $requestedWisatawanId): ?int
    {
        $user = $request->user();
        if ($user && $user->isWisatawan()) {
            return (int) $user->id;
        }

        if ($requestedWisatawanId) {
            return (int) $requestedWisatawanId;
        }

        $defaultWisatawanId = User::where('role', 'wisatawan')->orderBy('id')->value('id');

        return $defaultWisatawanId ? (int) $defaultWisatawanId : null;
    }
}
