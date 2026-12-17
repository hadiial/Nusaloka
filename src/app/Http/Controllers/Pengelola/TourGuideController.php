<?php

namespace App\Http\Controllers\Pengelola;

use App\Http\Controllers\Controller;
use App\Models\TourGuide;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class TourGuideController extends Controller
{
    public function index(): View
    {
        return view('pengelola.tour_guide.index', [
            'tourGuides' => TourGuide::withCount('paketWisata')->orderBy('nama')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'kontak' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+\-\s()]+$/'],
        ], [
            'nama.required' => 'Nama tour guide wajib diisi.',
            'kontak.regex' => 'Format nomor kontak tidak valid.',
        ]);

        TourGuide::create($validated);

        return redirect()->route('pengelola.tour-guide.index')->with('status', 'Tour guide berhasil ditambahkan.');
    }

    public function update(Request $request, TourGuide $tourGuide): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'kontak' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+\-\s()]+$/'],
        ], [
            'nama.required' => 'Nama tour guide wajib diisi.',
            'kontak.regex' => 'Format nomor kontak tidak valid.',
        ]);

        $tourGuide->update($validated);

        return redirect()->route('pengelola.tour-guide.index')->with('status', 'Tour guide berhasil diperbarui.');
    }

    public function destroy(TourGuide $tourGuide): RedirectResponse
    {
        if ($tourGuide->paketWisata()->exists()) {
            return back()->with('error', 'Tour guide tidak dapat dihapus karena masih ditugaskan pada paket wisata.');
        }

        $tourGuide->delete();

        return redirect()->route('pengelola.tour-guide.index')->with('status', 'Tour guide berhasil dihapus.');
    }
}
