<?php

namespace App\Http\Controllers\Pengelola;

use App\Http\Controllers\Controller;
use App\Models\Fasilitas;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class FasilitasController extends Controller
{
    public function index(): View
    {
        return view('pengelola.fasilitas.index', [
            'fasilitasList' => Fasilitas::withCount('tempatWisata')->orderBy('nama_fasilitas')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama_fasilitas' => ['required', 'string', 'max:255', 'unique:fasilitas,nama_fasilitas'],
        ], [
            'nama_fasilitas.required' => 'Nama fasilitas wajib diisi.',
            'nama_fasilitas.unique' => 'Nama fasilitas sudah terdaftar.',
        ]);

        Fasilitas::create($validated);

        return redirect()->route('pengelola.fasilitas.index')->with('status', 'Fasilitas berhasil ditambahkan.');
    }

    public function update(Request $request, Fasilitas $fasilitas): RedirectResponse
    {
        $validated = $request->validate([
            'nama_fasilitas' => [
                'required',
                'string',
                'max:255',
                Rule::unique('fasilitas', 'nama_fasilitas')->ignore($fasilitas->id),
            ],
        ], [
            'nama_fasilitas.required' => 'Nama fasilitas wajib diisi.',
            'nama_fasilitas.unique' => 'Nama fasilitas sudah terdaftar.',
        ]);

        $fasilitas->update($validated);

        return redirect()->route('pengelola.fasilitas.index')->with('status', 'Fasilitas berhasil diperbarui.');
    }

    public function destroy(Fasilitas $fasilitas): RedirectResponse
    {
        $fasilitas->delete();

        return redirect()->route('pengelola.fasilitas.index')->with('status', 'Fasilitas berhasil dihapus.');
    }
}
