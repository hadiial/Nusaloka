<?php

namespace App\Http\Controllers\Pengelola;

use App\Http\Controllers\Controller;
use App\Models\PaketWisata;
use App\Models\TempatWisata;
use App\Models\TourGuide;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;

class PaketWisataController extends Controller
{
    public function index(): View
    {
        return view('pengelola.paket_wisata.index', [
            'paketList' => PaketWisata::with(['tourGuide', 'destinasi'])
                ->latest()
                ->paginate(10),
        ]);
    }

    public function create(): View
    {
        return view('pengelola.paket_wisata.form', [
            'paketWisata' => new PaketWisata(),
            'tourGuides' => TourGuide::orderBy('nama')->get(),
            'tempatWisataList' => TempatWisata::with('kota')->orderBy('nama')->get(),
            'selectedDestinasi' => [],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateRequest($request);

        DB::transaction(function () use ($request, $validated): void {
            $paket = PaketWisata::create([
                'pengelola_id' => $request->user()->id,
                'tour_guide_id' => $validated['tour_guide_id'],
                'nama_paket' => $validated['nama_paket'],
                'deskripsi' => $validated['deskripsi'] ?? null,
                'harga_satuan' => $validated['harga_satuan'],
                'kuota_total' => $validated['kuota_total'],
                'sisa_kuota' => $validated['kuota_total'],
                'tanggal_mulai' => $validated['tanggal_mulai'],
                'tanggal_selesai' => $validated['tanggal_selesai'],
            ]);

            $paket->destinasi()->sync($this->buildDestinasiSyncPayload($validated['destinasi']));
        });

        return redirect()
            ->route('pengelola.paket-wisata.index')
            ->with('status', 'Paket wisata berhasil ditambahkan.');
    }

    public function edit(PaketWisata $paketWisata): View
    {
        $paketWisata->load('destinasi');

        return view('pengelola.paket_wisata.form', [
            'paketWisata' => $paketWisata,
            'tourGuides' => TourGuide::orderBy('nama')->get(),
            'tempatWisataList' => TempatWisata::with('kota')->orderBy('nama')->get(),
            'selectedDestinasi' => $paketWisata->destinasi
                ->map(fn ($item) => [
                    'tempat_wisata_id' => $item->id,
                    'urutan' => $item->pivot->urutan,
                ])
                ->values()
                ->all(),
        ]);
    }

    public function update(Request $request, PaketWisata $paketWisata): RedirectResponse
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

        return redirect()
            ->route('pengelola.paket-wisata.index')
            ->with('status', 'Paket wisata berhasil diperbarui.');
    }

    public function destroy(PaketWisata $paketWisata): RedirectResponse
    {
        if ($paketWisata->reservasi()->exists()) {
            return back()->with('error', 'Paket wisata tidak dapat dihapus karena sudah memiliki riwayat reservasi.');
        }

        $paketWisata->delete();

        return redirect()
            ->route('pengelola.paket-wisata.index')
            ->with('status', 'Paket wisata berhasil dihapus.');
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
            'nama_paket.required' => 'Nama paket wisata wajib diisi.',
            'harga_satuan.required' => 'Harga satuan wajib diisi.',
            'kuota_total.required' => 'Kuota total wajib diisi.',
            'tanggal_mulai.required' => 'Tanggal mulai wajib diisi.',
            'tanggal_selesai.after_or_equal' => 'Tanggal selesai harus sama atau setelah tanggal mulai.',
            'destinasi.required' => 'Minimal pilih 1 destinasi wisata.',
            'destinasi.*.tempat_wisata_id.distinct' => 'Destinasi yang sama tidak boleh dipilih lebih dari sekali.',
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
