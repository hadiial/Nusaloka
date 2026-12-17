<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FotoTempatWisata;
use App\Models\TempatWisata;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class TempatWisataController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'kota_id' => ['nullable', 'integer', 'exists:kota,id'],
            'kategori_id' => ['nullable', 'integer', 'exists:kategori,id'],
            'q' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $query = TempatWisata::with(['kota', 'kategori', 'foto', 'fasilitas'])
            ->withCount('paketWisata')
            ->latest();

        if (! empty($validated['kota_id'])) {
            $query->where('kota_id', $validated['kota_id']);
        }

        if (! empty($validated['kategori_id'])) {
            $query->where('kategori_id', $validated['kategori_id']);
        }

        if (! empty($validated['q'])) {
            $keyword = $validated['q'];
            $query->where(function ($sub) use ($keyword): void {
                $sub->where('nama', 'like', '%'.$keyword.'%')
                    ->orWhere('alamat', 'like', '%'.$keyword.'%');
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

    public function show(TempatWisata $tempatWisata): JsonResponse
    {
        $tempatWisata->load(['kota', 'kategori', 'foto', 'fasilitas'])
            ->loadCount('paketWisata');

        return response()->json([
            'data' => $tempatWisata,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateRequest($request);

        $tempatWisata = DB::transaction(function () use ($request, $validated): TempatWisata {
            $tempat = TempatWisata::create([
                'kota_id' => $validated['kota_id'],
                'kategori_id' => $validated['kategori_id'],
                'nama' => $validated['nama'],
                'alamat' => $validated['alamat'],
                'link_gmaps' => $validated['link_gmaps'] ?? null,
                'deskripsi' => $validated['deskripsi'] ?? null,
                'htm' => $validated['htm'],
                'rating' => $validated['rating'] ?? null,
            ]);

            $tempat->fasilitas()->sync($validated['fasilitas'] ?? []);

            $this->storeUrlPhotos($validated['foto_urls'] ?? [], $tempat);
            $this->storeUploadedPhotos($request, $tempat);

            return $tempat;
        });

        $tempatWisata->load(['kota', 'kategori', 'foto', 'fasilitas'])
            ->loadCount('paketWisata');

        return response()->json([
            'message' => 'Tempat wisata berhasil ditambahkan.',
            'data' => $tempatWisata,
        ], 201);
    }

    public function update(Request $request, TempatWisata $tempatWisata): JsonResponse
    {
        $validated = $this->validateRequest($request);

        $removedUrls = [];

        DB::transaction(function () use ($request, $tempatWisata, $validated, &$removedUrls): void {
            $tempatWisata->update([
                'kota_id' => $validated['kota_id'],
                'kategori_id' => $validated['kategori_id'],
                'nama' => $validated['nama'],
                'alamat' => $validated['alamat'],
                'link_gmaps' => $validated['link_gmaps'] ?? null,
                'deskripsi' => $validated['deskripsi'] ?? null,
                'htm' => $validated['htm'],
                'rating' => $validated['rating'] ?? null,
            ]);

            $tempatWisata->fasilitas()->sync($validated['fasilitas'] ?? []);

            // Hapus foto yang ditandai dihapus
            if (! empty($validated['deleted_foto_ids'])) {
                $toDelete = $tempatWisata->foto()
                    ->whereIn('id', $validated['deleted_foto_ids'])
                    ->get();

                foreach ($toDelete as $foto) {
                    $removedUrls[] = $foto->url_foto;
                    $foto->delete();
                }
            }

            // Perbarui keterangan foto yang sudah ada
            if (! empty($validated['existing_foto'])) {
                foreach ($validated['existing_foto'] as $item) {
                    $tempatWisata->foto()
                        ->where('id', $item['id'])
                        ->update(['keterangan' => $item['keterangan'] ?? null]);
                }
            }

            $this->storeUrlPhotos($validated['foto_urls'] ?? [], $tempatWisata);
            $this->storeUploadedPhotos($request, $tempatWisata);
        });

        foreach ($removedUrls as $url) {
            $this->deleteLocalPhotoIfExists($url);
        }

        $tempatWisata->load(['kota', 'kategori', 'foto', 'fasilitas'])
            ->loadCount('paketWisata');

        return response()->json([
            'message' => 'Tempat wisata berhasil diperbarui.',
            'data' => $tempatWisata,
        ]);
    }

    public function destroy(TempatWisata $tempatWisata): JsonResponse
    {
        if ($tempatWisata->paketWisata()->exists()) {
            return response()->json([
                'message' => 'Tempat wisata tidak dapat dihapus karena masih tergabung dalam paket wisata.',
            ], 422);
        }

        $fotoUrls = $tempatWisata->foto()->pluck('url_foto')->all();

        $tempatWisata->delete();

        foreach ($fotoUrls as $url) {
            $this->deleteLocalPhotoIfExists($url);
        }

        return response()->json([
            'message' => 'Tempat wisata berhasil dihapus.',
        ]);
    }

    public function destroyFoto(TempatWisata $tempatWisata, FotoTempatWisata $foto): JsonResponse
    {
        if ($foto->tempat_wisata_id !== $tempatWisata->id) {
            return response()->json([
                'message' => 'Foto tidak ditemukan pada tempat wisata ini.',
            ], 404);
        }

        $url = $foto->url_foto;
        $foto->delete();
        $this->deleteLocalPhotoIfExists($url);

        return response()->json([
            'message' => 'Foto tempat wisata berhasil dihapus.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validateRequest(Request $request): array
    {
        return $request->validate([
            'kota_id' => ['required', 'integer', 'exists:kota,id'],
            'kategori_id' => ['required', 'integer', 'exists:kategori,id'],
            'nama' => ['required', 'string', 'max:255'],
            'alamat' => ['required', 'string'],
            'link_gmaps' => ['nullable', 'url', 'max:255'],
            'deskripsi' => ['nullable', 'string'],
            'htm' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'rating' => ['nullable', 'numeric', 'min:0', 'max:5'],
            'fasilitas' => ['nullable', 'array'],
            'fasilitas.*' => ['integer', 'exists:fasilitas,id'],
            'foto' => ['nullable', 'array', 'max:10'],
            'foto.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'keterangan_foto' => ['nullable', 'array'],
            'keterangan_foto.*' => ['nullable', 'string', 'max:255'],
            'foto_urls' => ['nullable', 'array', 'max:10'],
            'foto_urls.*.url_foto' => ['required', 'url:http,https', 'max:255'],
            'foto_urls.*.keterangan' => ['nullable', 'string', 'max:255'],
            'existing_foto' => ['nullable', 'array'],
            'existing_foto.*.id' => ['required', 'integer', 'exists:foto_tempat_wisata,id'],
            'existing_foto.*.keterangan' => ['nullable', 'string', 'max:255'],
            'deleted_foto_ids' => ['nullable', 'array'],
            'deleted_foto_ids.*' => ['integer', 'exists:foto_tempat_wisata,id'],
        ], [
            'kota_id.required' => 'Kota wajib dipilih.',
            'kota_id.exists' => 'Kota yang dipilih tidak valid.',
            'kategori_id.required' => 'Kategori wajib dipilih.',
            'kategori_id.exists' => 'Kategori yang dipilih tidak valid.',
            'nama.required' => 'Nama tempat wisata wajib diisi.',
            'alamat.required' => 'Alamat wajib diisi.',
            'link_gmaps.url' => 'Link Google Maps harus berupa URL yang valid.',
            'htm.required' => 'HTM wajib diisi.',
            'htm.min' => 'HTM tidak boleh bernilai negatif.',
            'rating.min' => 'Rating minimal 0.',
            'rating.max' => 'Rating maksimal 5.',
            'foto.*.image' => 'File yang diunggah harus berupa gambar.',
            'foto.*.mimes' => 'Format gambar harus JPG, JPEG, PNG, atau WEBP.',
            'foto.*.max' => 'Ukuran setiap gambar maksimal 2 MB.',
            'foto_urls.*.url_foto.url' => 'URL foto harus berupa tautan http:// atau https:// yang valid.',
        ]);
    }

    /**
     * @param  array<int, array{url_foto: string, keterangan?: string|null}>  $fotoUrls
     */
    private function storeUrlPhotos(array $fotoUrls, TempatWisata $tempatWisata): void
    {
        foreach ($fotoUrls as $item) {
            $url = trim($item['url_foto'] ?? '');
            if ($url === '') {
                continue;
            }

            FotoTempatWisata::create([
                'tempat_wisata_id' => $tempatWisata->id,
                'url_foto' => $url,
                'keterangan' => isset($item['keterangan']) && trim((string) $item['keterangan']) !== ''
                    ? trim((string) $item['keterangan'])
                    : null,
            ]);
        }
    }

    private function storeUploadedPhotos(Request $request, TempatWisata $tempatWisata): void
    {
        if (! $request->hasFile('foto')) {
            return;
        }

        $keterangans = $request->input('keterangan_foto', []);

        foreach ($request->file('foto') as $idx => $file) {
            if (! $file->isValid()) {
                continue;
            }

            $path = $file->store('tempat-wisata', 'public');
            $ket = is_array($keterangans) ? ($keterangans[$idx] ?? null) : $keterangans;

            FotoTempatWisata::create([
                'tempat_wisata_id' => $tempatWisata->id,
                'url_foto' => '/storage/'.ltrim($path, '/'),
                'keterangan' => is_string($ket) && trim($ket) !== '' ? trim($ket) : $tempatWisata->nama,
            ]);
        }
    }

    private function deleteLocalPhotoIfExists(string $url): void
    {
        if (str_starts_with($url, '/storage/')) {
            $relativePath = substr($url, strlen('/storage/'));
            Storage::disk('public')->delete($relativePath);
        }
    }
}
