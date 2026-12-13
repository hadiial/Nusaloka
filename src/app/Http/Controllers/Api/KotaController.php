<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Kota;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class KotaController extends Controller
{
    public function index(): JsonResponse
    {
        $kotaList = Kota::withCount('tempatWisata')
            ->orderBy('nama_kota')
            ->get();

        return response()->json([
            'data' => $kotaList,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama_kota' => ['required', 'string', 'max:255', 'unique:kota,nama_kota'],
        ], [
            'nama_kota.required' => 'Nama kota wajib diisi.',
            'nama_kota.max' => 'Nama kota maksimal 255 karakter.',
            'nama_kota.unique' => 'Nama kota sudah terdaftar.',
        ]);

        $kota = Kota::create($validated);
        $kota->loadCount('tempatWisata');

        return response()->json([
            'message' => 'Kota berhasil ditambahkan.',
            'data' => $kota,
        ], 201);
    }

    public function update(Request $request, Kota $kota): JsonResponse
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
            'nama_kota.max' => 'Nama kota maksimal 255 karakter.',
            'nama_kota.unique' => 'Nama kota sudah terdaftar.',
        ]);

        $kota->update($validated);
        $kota->loadCount('tempatWisata');

        return response()->json([
            'message' => 'Kota berhasil diperbarui.',
            'data' => $kota,
        ]);
    }

    public function destroy(Kota $kota): JsonResponse
    {
        if ($kota->tempatWisata()->exists()) {
            return response()->json([
                'message' => 'Kota tidak dapat dihapus karena masih digunakan oleh destinasi wisata.',
            ], 422);
        }

        $kota->delete();

        return response()->json([
            'message' => 'Kota berhasil dihapus.',
        ]);
    }
}
