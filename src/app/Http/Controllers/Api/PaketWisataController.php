<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PaketWisata;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PaketWisataController extends Controller
{
    public function index(): JsonResponse
    {
        $items = PaketWisata::with([
            'pengelola:id,nama,email',
            'tourGuide',
            'destinasi.kota',
            'destinasi.foto',
        ])
            ->withCount('reservasi')
            ->latest()
            ->get();

        return response()->json([
            'data' => $items,
        ]);
    }

    public function show(PaketWisata $paketWisata): JsonResponse
    {
        $paketWisata->load([
            'pengelola:id,nama,email',
            'tourGuide',
            'destinasi.kota',
            'destinasi.foto',
        ])->loadCount('reservasi');

        return response()->json([
            'data' => $paketWisata,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateRequest($request);

        $pengelolaId = $this->resolvePengelolaId($request, $validated['pengelola_id'] ?? null);
        if (! $pengelolaId) {
            throw ValidationException::withMessages([
                'pengelola_id' => 'Akun pengelola tidak ditemukan di database.',
            ]);
        }

        $paket = DB::transaction(function () use ($validated, $pengelolaId): PaketWisata {
            $created = PaketWisata::create([
                'pengelola_id' => $pengelolaId,
                'tour_guide_id' => $validated['tour_guide_id'],
                'nama_paket' => $validated['nama_paket'],
                'deskripsi' => $validated['deskripsi'] ?? null,
                'harga_satuan' => $validated['harga_satuan'],
                'kuota_total' => $validated['kuota_total'],
                'sisa_kuota' => $validated['kuota_total'],
                'tanggal_mulai' => $validated['tanggal_mulai'],
                'tanggal_selesai' => $validated['tanggal_selesai'],
            ]);

            $created->destinasi()->sync($this->buildDestinasiSyncPayload($validated['destinasi']));

            return $created;
        });

        $paket->load([
            'pengelola:id,nama,email',
            'tourGuide',
            'destinasi.kota',
            'destinasi.foto',
        ])->loadCount('reservasi');

        return response()->json([
            'message' => 'Paket wisata berhasil ditambahkan.',
            'data' => $paket,
        ], 201);
    }

    public function update(Request $request, PaketWisata $paketWisata): JsonResponse
    {
        $validated = $this->validateRequest($request);

        DB::transaction(function () use ($paketWisata, $validated): void {
            $lockedPaket = PaketWisata::whereKey($paketWisata->id)->lockForUpdate()->firstOrFail();

            $kuotaTerpakai = max(0, $lockedPaket->kuota_total - $lockedPaket->sisa_kuota);
            $kuotaBaru = (int) $validated['kuota_total'];

            if ($kuotaBaru < $kuotaTerpakai) {
                throw ValidationException::withMessages([
                    'kuota_total' => "Kuota total tidak boleh kurang dari kuota yang sudah dipesan ({$kuotaTerpakai}).",
                ]);
            }

            $lockedPaket->update([
                'tour_guide_id' => $validated['tour_guide_id'],
                'nama_paket' => $validated['nama_paket'],
                'deskripsi' => $validated['deskripsi'] ?? null,
                'harga_satuan' => $validated['harga_satuan'],
                'kuota_total' => $kuotaBaru,
                'sisa_kuota' => $kuotaBaru - $kuotaTerpakai,
                'tanggal_mulai' => $validated['tanggal_mulai'],
                'tanggal_selesai' => $validated['tanggal_selesai'],
            ]);

            $lockedPaket->destinasi()->sync($this->buildDestinasiSyncPayload($validated['destinasi']));
        });

        $paketWisata->refresh()->load([
            'pengelola:id,nama,email',
            'tourGuide',
            'destinasi.kota',
            'destinasi.foto',
        ])->loadCount('reservasi');

        return response()->json([
            'message' => 'Paket wisata berhasil diperbarui.',
            'data' => $paketWisata,
        ]);
    }

    public function destroy(PaketWisata $paketWisata): JsonResponse
    {
        if ($paketWisata->reservasi()->exists()) {
            return response()->json([
                'message' => 'Paket wisata tidak dapat dihapus karena sudah memiliki riwayat reservasi.',
            ], 422);
        }

        $paketWisata->delete();

        return response()->json([
            'message' => 'Paket wisata berhasil dihapus.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validateRequest(Request $request): array
    {
        return $request->validate([
            'pengelola_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('role', 'pengelola'),
            ],
            'tour_guide_id' => ['required', 'integer', 'exists:tour_guide,id'],
            'nama_paket' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string'],
            'harga_satuan' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'kuota_total' => ['required', 'integer', 'min:1', 'max:100000'],
            'tanggal_mulai' => ['required', 'date'],
            'tanggal_selesai' => ['required', 'date', 'after_or_equal:tanggal_mulai'],
            'destinasi' => ['required', 'array', 'min:1'],
            'destinasi.*.tempat_wisata_id' => ['required', 'integer', 'exists:tempat_wisata,id', 'distinct'],
            'destinasi.*.urutan' => ['required', 'integer', 'min:1'],
        ], [
            'pengelola_id.exists' => 'Pengelola yang dipilih tidak valid.',
            'tour_guide_id.required' => 'Tour guide wajib dipilih.',
            'tour_guide_id.exists' => 'Tour guide yang dipilih tidak valid.',
            'nama_paket.required' => 'Nama paket wisata wajib diisi.',
            'harga_satuan.required' => 'Harga satuan wajib diisi.',
            'kuota_total.required' => 'Kuota total wajib diisi.',
            'kuota_total.min' => 'Kuota total minimal 1 peserta.',
            'tanggal_mulai.required' => 'Tanggal mulai wajib diisi.',
            'tanggal_selesai.required' => 'Tanggal selesai wajib diisi.',
            'tanggal_selesai.after_or_equal' => 'Tanggal selesai harus sama atau setelah tanggal mulai.',
            'destinasi.required' => 'Minimal pilih 1 destinasi wisata.',
            'destinasi.min' => 'Minimal pilih 1 destinasi wisata.',
            'destinasi.*.tempat_wisata_id.required' => 'Destinasi wisata wajib dipilih.',
            'destinasi.*.tempat_wisata_id.exists' => 'Destinasi wisata yang dipilih tidak valid.',
            'destinasi.*.tempat_wisata_id.distinct' => 'Destinasi yang sama tidak boleh dipilih lebih dari sekali.',
            'destinasi.*.urutan.required' => 'Urutan destinasi wajib diisi.',
        ]);
    }

    private function resolvePengelolaId(Request $request, mixed $requestedPengelolaId): ?int
    {
        $user = $request->user();
        if ($user && $user->isPengelola()) {
            return (int) $user->id;
        }

        if ($requestedPengelolaId) {
            return (int) $requestedPengelolaId;
        }

        $defaultPengelolaId = User::where('role', 'pengelola')->orderBy('id')->value('id');

        return $defaultPengelolaId ? (int) $defaultPengelolaId : null;
    }

    /**
     * @param  array<int, array{tempat_wisata_id: int|string, urutan: int|string}>  $destinasiInput
     * @return array<int, array{urutan: int}>
     */
    private function buildDestinasiSyncPayload(array $destinasiInput): array
    {
        $payload = [];

        foreach ($destinasiInput as $row) {
            $payload[(int) $row['tempat_wisata_id']] = [
                'urutan' => (int) $row['urutan'],
            ];
        }

        return $payload;
    }
}
