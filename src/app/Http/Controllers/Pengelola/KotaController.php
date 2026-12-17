<?php

namespace App\Http\Controllers\Pengelola;

use App\Http\Controllers\Controller;
use App\Models\Kota;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class KotaController extends Controller
{
    public function index(): View
    {
        return view('pengelola.kota.index', [
            'kotaList' => Kota::withCount('tempatWisata')->orderBy('nama_kota')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama_kota' => ['required', 'string', 'max:255', 'unique:kota,nama_kota'],
        ], [
            'nama_kota.required' => 'Nama kota wajib diisi.',
            'nama_kota.unique' => 'Nama kota sudah terdaftar.',
        ]);

        Kota::create($validated);

        return redirect()->route('pengelola.kota.index')->with('status', 'Kota berhasil ditambahkan.');
    }

    public function update(Request $request, Kota $kota): RedirectResponse
    {
        $validated = $request->validate([
            'nama_kota' => [
                'required',
                'string',
                'max:255',
                Rule::unique('kota', 'nama_kota')->ignore($kota->id),
            ],
        ], [
            'nama_kota.required' => 'Nama kota wajib diisi.',
            'nama_kota.unique' => 'Nama kota sudah terdaftar.',
        ]);

        $kota->update($validated);

        return redirect()->route('pengelola.kota.index')->with('status', 'Kota berhasil diperbarui.');
    }

    public function destroy(Kota $kota): RedirectResponse
    {
        if ($kota->tempatWisata()->exists()) {
            return back()->with('error', 'Kota tidak dapat dihapus karena masih digunakan oleh destinasi wisata.');
        }

        $kota->delete();

        return redirect()->route('pengelola.kota.index')->with('status', 'Kota berhasil dihapus.');
    }
}
