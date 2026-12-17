<?php

namespace App\Http\Controllers;

use App\Models\Kategori;
use App\Models\Kota;
use App\Models\PaketWisata;
use App\Models\TempatWisata;
use Illuminate\Http\Request;
use Illuminate\View\View;

class KatalogController extends Controller
{
    public function destinasiIndex(Request $request): View
    {
        $validated = $request->validate([
            'kota_id' => ['nullable', 'integer', 'exists:kota,id'],
            'kategori_id' => ['nullable', 'integer', 'exists:kategori,id'],
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $query = TempatWisata::query()
            ->with(['kota', 'kategori', 'foto', 'fasilitas'])
            ->orderByDesc('rating')
            ->orderBy('nama');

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

        return view('katalog.destinasi.index', [
            'destinasi' => $query->paginate(9)->withQueryString(),
            'kotaList' => Kota::orderBy('nama_kota')->get(),
            'kategoriList' => Kategori::orderBy('nama_kategori')->get(),
            'filters' => [
                'kota_id' => $validated['kota_id'] ?? '',
                'kategori_id' => $validated['kategori_id'] ?? '',
                'q' => $validated['q'] ?? '',
            ],
        ]);
    }

    public function destinasiShow(TempatWisata $tempatWisata): View
    {
        $tempatWisata->load([
            'kota',
            'kategori',
            'foto',
            'fasilitas',
            'paketWisata' => fn ($query) => $query->active()->with('tourGuide'),
        ]);

        return view('katalog.destinasi.show', [
            'destinasi' => $tempatWisata,
        ]);
    }

    public function paketIndex(Request $request): View
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $query = PaketWisata::query()
            ->active()
            ->with(['tourGuide', 'destinasi.kota', 'destinasi.foto'])
            ->orderBy('tanggal_mulai');

        if (! empty($validated['q'])) {
            $keyword = $validated['q'];
            $query->where(function ($sub) use ($keyword): void {
                $sub->where('nama_paket', 'like', '%'.$keyword.'%')
                    ->orWhere('deskripsi', 'like', '%'.$keyword.'%');
            });
        }

        return view('katalog.paket.index', [
            'paketList' => $query->paginate(9)->withQueryString(),
            'q' => $validated['q'] ?? '',
        ]);
    }

    public function paketShow(PaketWisata $paketWisata): View
    {
        $paketWisata->load([
            'pengelola',
            'tourGuide',
            'destinasi.kota',
            'destinasi.kategori',
            'destinasi.foto',
        ]);

        return view('katalog.paket.show', [
            'paket' => $paketWisata,
        ]);
    }
}
