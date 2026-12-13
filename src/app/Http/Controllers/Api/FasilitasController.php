<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Fasilitas;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FasilitasController extends Controller
{
    public function index(): JsonResponse
    {
        $fasilitasList = Fasilitas::withCount('tempatWisata')
            ->orderBy('nama_fasilitas')
            ->get();

        return response()->json([
            'data' => $fasilitasList,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama_fasilitas' => ['required', 'string', 'max:255', 'unique:fasilitas,nama_fasilitas'],
        ], [
            'nama_fasilitas.required' => 'Nama fasilitas wajib diisi.',
            'nama_fasilitas.max' => 'Nama fasilitas maksimal 255 karakter.',
            'nama_fasilitas.unique' => 'Nama fasilitas sudah terdaftar.',
        ]);

        $fasilitas = Fasilitas::create($validated);
        $fasilitas->loadCount('tempatWisata');

        return response()->json([
            'message' => 'Fasilitas berhasil ditambahkan.',
            'data' => $fasilitas,
        ], 201);
    }

    public function update(Request $request, Fasilitas $fasilitas): JsonResponse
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
            'nama_fasilitas.max' => 'Nama fasilitas maksimal 255 karakter.',
            'nama_fasilitas.unique' => 'Nama fasilitas sudah terdaftar.',
        ]);

        $fasilitas->update($validated);
        $fasilitas->loadCount('tempatWisata');

        return response()->json([
            'message' => 'Fasilitas berhasil diperbarui.',
            'data' => $fasilitas,
        ]);
    }

    public function destroy(Fasilitas $fasilitas): JsonResponse
    {
        if ($fasilitas->tempatWisata()->exists()) {
            return response()->json([
                'message' => 'Fasilitas tidak dapat dihapus karena masih digunakan oleh destinasi wisata.',
            ], 422);
        }

        $fasilitas->delete();

        return response()->json([
            'message' => 'Fasilitas berhasil dihapus.',
        ]);
    }
}
