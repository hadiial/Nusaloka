<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TourGuide;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TourGuideController extends Controller
{
    public function index(): JsonResponse
    {
        $guides = TourGuide::withCount('paketWisata')
            ->orderBy('nama')
            ->get();

        return response()->json([
            'data' => $guides,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'kontak' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+\-\s()]+$/'],
        ], [
            'nama.required' => 'Nama tour guide wajib diisi.',
            'nama.max' => 'Nama tour guide maksimal 255 karakter.',
            'kontak.max' => 'Nomor kontak maksimal 30 karakter.',
            'kontak.regex' => 'Format nomor kontak tidak valid.',
        ]);

        $tourGuide = TourGuide::create($validated);
        $tourGuide->loadCount('paketWisata');

        return response()->json([
            'message' => 'Tour guide berhasil ditambahkan.',
            'data' => $tourGuide,
        ], 201);
    }

    public function update(Request $request, TourGuide $tourGuide): JsonResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'kontak' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+\-\s()]+$/'],
        ], [
            'nama.required' => 'Nama tour guide wajib diisi.',
            'nama.max' => 'Nama tour guide maksimal 255 karakter.',
            'kontak.max' => 'Nomor kontak maksimal 30 karakter.',
            'kontak.regex' => 'Format nomor kontak tidak valid.',
        ]);

        $tourGuide->update($validated);
        $tourGuide->loadCount('paketWisata');

        return response()->json([
            'message' => 'Tour guide berhasil diperbarui.',
            'data' => $tourGuide,
        ]);
    }

    public function destroy(TourGuide $tourGuide): JsonResponse
    {
        if ($tourGuide->paketWisata()->exists()) {
            return response()->json([
                'message' => 'Tour guide tidak dapat dihapus karena masih ditugaskan pada paket wisata.',
            ], 422);
        }

        $tourGuide->delete();

        return response()->json([
            'message' => 'Tour guide berhasil dihapus.',
        ]);
    }
}
