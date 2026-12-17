<?php

namespace App\Http\Controllers\Pengelola;

use App\Http\Controllers\Controller;
use App\Models\Fasilitas;
use App\Models\FotoTempatWisata;
use App\Models\Kategori;
use App\Models\Kota;
use App\Models\TempatWisata;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\View\View;

class TempatWisataController extends Controller
{
    public function index(): View
    {
        return view('pengelola.tempat_wisata.index', [
            'tempatWisataList' => TempatWisata::with(['kota', 'kategori', 'foto', 'fasilitas'])
                ->latest()
                ->paginate(10),
        ]);
    }

    public function create(): View
    {
        return view('pengelola.tempat_wisata.form', [
            'tempatWisata' => new TempatWisata(),
            'kotaList' => Kota::orderBy('nama_kota')->get(),
            'kategoriList' => Kategori::orderBy('nama_kategori')->get(),
            'fasilitasList' => Fasilitas::orderBy('nama_fasilitas')->get(),
            'selectedFasilitas' => [],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateRequest($request);

        DB::transaction(function () use ($request, $validated): void {
            $tempatWisata = TempatWisata::create([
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

            $this->storeUploadedPhotos($request, $tempatWisata);
        });

        return redirect()
            ->route('pengelola.tempat-wisata.index')
            ->with('status', 'Tempat wisata berhasil ditambahkan.');
    }

    public function edit(TempatWisata $tempatWisata): View
    {
        $tempatWisata->load(['foto', 'fasilitas']);

        return view('pengelola.tempat_wisata.form', [
            'tempatWisata' => $tempatWisata,
            'kotaList' => Kota::orderBy('nama_kota')->get(),
            'kategoriList' => Kategori::orderBy('nama_kategori')->get(),
            'fasilitasList' => Fasilitas::orderBy('nama_fasilitas')->get(),
            'selectedFasilitas' => $tempatWisata->fasilitas->pluck('id')->all(),
        ]);
    }

    public function update(Request $request, TempatWisata $tempatWisata): RedirectResponse
    {
        $validated = $this->validateRequest($request);

        DB::transaction(function () use ($request, $tempatWisata, $validated): void {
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

            $this->storeUploadedPhotos($request, $tempatWisata);
        });

        return redirect()
            ->route('pengelola.tempat-wisata.edit', $tempatWisata)
            ->with('status', 'Tempat wisata berhasil diperbarui.');
    }

    public function destroy(TempatWisata $tempatWisata): RedirectResponse
    {
        if ($tempatWisata->paketWisata()->exists()) {
            return back()->with('error', 'Tempat wisata tidak dapat dihapus karena masih tergabung dalam paket wisata.');
        }

        $fotoUrls = $tempatWisata->foto()->pluck('url_foto')->all();

        $tempatWisata->delete();

        foreach ($fotoUrls as $url) {
            $this->deleteLocalPhotoIfExists($url);
        }

        return redirect()
            ->route('pengelola.tempat-wisata.index')
            ->with('status', 'Tempat wisata berhasil dihapus.');
    }

    public function destroyFoto(TempatWisata $tempatWisata, FotoTempatWisata $foto): RedirectResponse
    {
        abort_unless($foto->tempat_wisata_id === $tempatWisata->id, 404);

        $url = $foto->url_foto;
        $foto->delete();
        $this->deleteLocalPhotoIfExists($url);

        return back()->with('status', 'Foto tempat wisata berhasil dihapus.');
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
            'keterangan_foto' => ['nullable', 'string', 'max:255'],
        ], [
            'kota_id.required' => 'Kota wajib dipilih.',
            'kategori_id.required' => 'Kategori wajib dipilih.',
            'nama.required' => 'Nama tempat wisata wajib diisi.',
            'alamat.required' => 'Alamat wajib diisi.',
            'link_gmaps.url' => 'Link Google Maps harus berupa URL yang valid.',
            'htm.required' => 'HTM wajib diisi.',
            'foto.*.image' => 'File yang diunggah harus berupa gambar.',
            'foto.*.mimes' => 'Format gambar harus JPG, JPEG, PNG, atau WEBP.',
            'foto.*.max' => 'Ukuran setiap gambar maksimal 2 MB.',
        ]);
    }

    private function storeUploadedPhotos(Request $request, TempatWisata $tempatWisata): void
    {
        if (! $request->hasFile('foto')) {
            return;
        }

        $keterangan = $request->input('keterangan_foto');

        foreach ($request->file('foto') as $file) {
            if (! $file->isValid()) {
                continue;
            }

            $path = $file->store('tempat-wisata', 'public');

            FotoTempatWisata::create([
                'tempat_wisata_id' => $tempatWisata->id,
                'url_foto' => Storage::url($path),
                'keterangan' => $keterangan ?: $tempatWisata->nama,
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
