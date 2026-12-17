<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PaketWisata;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaketWisataController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'tour_guide_id' => ['nullable', 'integer', 'exists:tour_guide,id'],
            'active_only' => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $query = PaketWisata::with([
            'pengelola:id,nama,email',
            'tourGuide',
            'destinasi.kota',
            'destinasi.foto',
        ])
            ->withCount('reservasi')
            ->latest();

        if ($request->boolean('active_only')) {
            $query->active();
        }

        if (! empty($validated['tour_guide_id'])) {
            $query->where('tour_guide_id', $validated['tour_guide_id']);
        }

        if (! empty($validated['q'])) {
            $keyword = $validated['q'];
            $query->where(function ($sub) use ($keyword): void {
                $sub->where('nama_paket', 'like', '%'.$keyword.'%')
                    ->orWhere('deskripsi', 'like', '%'.$keyword.'%');
            });
        }

        if ($request->filled('per_page') || $request->filled('page')) {
            $perPage = (int) ($validated['per_page'] ?? 9);
            $paginator = $query->paginate($perPage);

            return response()->json([
                'data' => $paginator->items(),
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'last_page' => $paginator->lastPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                ],
            ]);
        }

        return response()->json([
            'data' => $query->get(),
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
        $pengelolaId = (int) $request->user()->id;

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
