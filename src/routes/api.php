<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FasilitasController;
use App\Http\Controllers\Api\KategoriController;
use App\Http\Controllers\Api\KotaController;
use App\Http\Controllers\Api\PaketWisataController;
use App\Http\Controllers\Api\ReservasiController;
use App\Http\Controllers\Api\TempatWisataController;
use App\Http\Controllers\Api\TourGuideController;
use Illuminate\Support\Facades\Route;

// Autentikasi
Route::prefix('auth')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
});

Route::apiResource('kota', KotaController::class)
    ->parameters(['kota' => 'kota'])
    ->only(['index', 'store', 'update', 'destroy']);

Route::apiResource('kategori', KategoriController::class)
    ->parameters(['kategori' => 'kategori'])
    ->only(['index', 'store', 'update', 'destroy']);

Route::apiResource('fasilitas', FasilitasController::class)
    ->parameters(['fasilitas' => 'fasilitas'])
    ->only(['index', 'store', 'update', 'destroy']);

Route::apiResource('tour-guides', TourGuideController::class)
    ->parameters(['tour-guides' => 'tourGuide'])
    ->only(['index', 'store', 'update', 'destroy']);

Route::apiResource('tempat-wisata', TempatWisataController::class)
    ->parameters(['tempat-wisata' => 'tempatWisata'])
    ->only(['index', 'show', 'store', 'update', 'destroy']);

Route::delete('tempat-wisata/{tempatWisata}/foto/{foto}', [TempatWisataController::class, 'destroyFoto']);

Route::apiResource('paket-wisata', PaketWisataController::class)
    ->parameters(['paket-wisata' => 'paketWisata'])
    ->only(['index', 'show', 'store', 'update', 'destroy']);

Route::apiResource('reservasi', ReservasiController::class)
    ->parameters(['reservasi' => 'reservasi'])
    ->only(['index', 'show', 'store', 'destroy']);

Route::post('reservasi/{reservasi}/bayar', [ReservasiController::class, 'bayar']);
Route::post('reservasi/{reservasi}/batal', [ReservasiController::class, 'batal']);
