<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FasilitasController;
use App\Http\Controllers\Api\KategoriController;
use App\Http\Controllers\Api\KotaController;
use App\Http\Controllers\Api\PaketWisataController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ReservasiController;
use App\Http\Controllers\Api\TempatWisataController;
use App\Http\Controllers\Api\TourGuideController;
use Illuminate\Support\Facades\Route;

// Autentikasi Publik
Route::prefix('auth')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// Katalog Publik (Read-only)
Route::get('kota', [KotaController::class, 'index']);
Route::get('kategori', [KategoriController::class, 'index']);
Route::get('fasilitas', [FasilitasController::class, 'index']);
Route::get('tour-guides', [TourGuideController::class, 'index']);
Route::get('tempat-wisata', [TempatWisataController::class, 'index']);
Route::get('tempat-wisata/{tempatWisata}', [TempatWisataController::class, 'show']);
Route::get('paket-wisata', [PaketWisataController::class, 'index']);
Route::get('paket-wisata/{paketWisata}', [PaketWisataController::class, 'show']);

// Endpoint Terautentikasi (Wisatawan & Pengelola)
Route::middleware('api.auth')->group(function (): void {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);

    // Profil & Ganti Kata Sandi
    Route::get('profil', [ProfileController::class, 'show']);
    Route::put('profil', [ProfileController::class, 'update']);
    Route::put('profil/password', [ProfileController::class, 'updatePassword']);

    // Reservasi (index & show difilter/divalidasi sesuai role & kepemilikan di controller)
    Route::get('reservasi', [ReservasiController::class, 'index']);
    Route::get('reservasi/{reservasi}', [ReservasiController::class, 'show']);
    Route::post('reservasi/{reservasi}/batal', [ReservasiController::class, 'batal']);
});

// Endpoint Khusus Wisatawan
Route::middleware(['api.auth', 'role:wisatawan'])->group(function (): void {
    Route::post('reservasi', [ReservasiController::class, 'store']);
    Route::post('reservasi/{reservasi}/bayar', [ReservasiController::class, 'bayar']);
});

// Endpoint Khusus Pengelola
Route::middleware(['api.auth', 'role:pengelola'])->group(function (): void {
    Route::post('kota', [KotaController::class, 'store']);
    Route::put('kota/{kota}', [KotaController::class, 'update']);
    Route::patch('kota/{kota}', [KotaController::class, 'update']);
    Route::delete('kota/{kota}', [KotaController::class, 'destroy']);

    Route::post('kategori', [KategoriController::class, 'store']);
    Route::put('kategori/{kategori}', [KategoriController::class, 'update']);
    Route::patch('kategori/{kategori}', [KategoriController::class, 'update']);
    Route::delete('kategori/{kategori}', [KategoriController::class, 'destroy']);

    Route::post('fasilitas', [FasilitasController::class, 'store']);
    Route::put('fasilitas/{fasilitas}', [FasilitasController::class, 'update']);
    Route::patch('fasilitas/{fasilitas}', [FasilitasController::class, 'update']);
    Route::delete('fasilitas/{fasilitas}', [FasilitasController::class, 'destroy']);

    Route::post('tour-guides', [TourGuideController::class, 'store']);
    Route::put('tour-guides/{tourGuide}', [TourGuideController::class, 'update']);
    Route::patch('tour-guides/{tourGuide}', [TourGuideController::class, 'update']);
    Route::delete('tour-guides/{tourGuide}', [TourGuideController::class, 'destroy']);

    Route::post('tempat-wisata', [TempatWisataController::class, 'store']);
    Route::put('tempat-wisata/{tempatWisata}', [TempatWisataController::class, 'update']);
    Route::patch('tempat-wisata/{tempatWisata}', [TempatWisataController::class, 'update']);
    Route::delete('tempat-wisata/{tempatWisata}', [TempatWisataController::class, 'destroy']);
    Route::delete('tempat-wisata/{tempatWisata}/foto/{foto}', [TempatWisataController::class, 'destroyFoto']);

    Route::post('paket-wisata', [PaketWisataController::class, 'store']);
    Route::put('paket-wisata/{paketWisata}', [PaketWisataController::class, 'update']);
    Route::patch('paket-wisata/{paketWisata}', [PaketWisataController::class, 'update']);
    Route::delete('paket-wisata/{paketWisata}', [PaketWisataController::class, 'destroy']);

    Route::delete('reservasi/{reservasi}', [ReservasiController::class, 'destroy']);
});
