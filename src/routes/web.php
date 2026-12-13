<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\KatalogController;
use App\Http\Controllers\Pengelola\DashboardController as PengelolaDashboardController;
use App\Http\Controllers\Pengelola\FasilitasController as PengelolaFasilitasController;
use App\Http\Controllers\Pengelola\KategoriController as PengelolaKategoriController;
use App\Http\Controllers\Pengelola\KotaController as PengelolaKotaController;
use App\Http\Controllers\Pengelola\PaketWisataController as PengelolaPaketWisataController;
use App\Http\Controllers\Pengelola\ReservasiController as PengelolaReservasiController;
use App\Http\Controllers\Pengelola\TempatWisataController as PengelolaTempatWisataController;
use App\Http\Controllers\Pengelola\TourGuideController as PengelolaTourGuideController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Wisatawan\DashboardController as WisatawanDashboardController;
use App\Http\Controllers\Wisatawan\ReservasiController as WisatawanReservasiController;
use Illuminate\Support\Facades\Route;

// React SPA (Antarmuka Utama — Autentikasi via Bearer Token `/api/*`)
// Path kanonik SPA: `/`, `/destinasi*`, `/paket*`, `/checkout/*`, `/pembayaran-*`,
// `/riwayat-reservasi`, `/login`, `/register`, dan `/admin/*`.
Route::view('/', 'spa')->name('home');
Route::view('/destinasi', 'spa')->name('katalog.destinasi.index');
Route::view('/destinasi/{tempatWisata}', 'spa')->name('katalog.destinasi.show');
Route::view('/paket', 'spa')->name('katalog.paket.index');
Route::view('/paket/{paketWisata}', 'spa')->name('katalog.paket.show');
Route::view('/checkout/{id}', 'spa');
Route::view('/pembayaran-berhasil/{id}', 'spa');
Route::view('/pembayaran-gagal/{id}', 'spa');
Route::view('/riwayat-reservasi', 'spa');
Route::view('/admin/{any?}', 'spa')->where('any', '.*');

// Autentikasi
Route::middleware('guest')->group(function (): void {
    Route::view('/login', 'spa')->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.attempt');

    Route::view('/register', 'spa')->name('register');
    Route::post('/register', [AuthController::class, 'register'])->name('register.store');
});

Route::middleware('auth')->group(function (): void {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
});

// Panel Pengelola (Blade/Session — dipertahankan untuk kompatibilitas web session & Feature Test)
Route::prefix('pengelola')
    ->name('pengelola.')
    ->middleware(['auth', 'role:pengelola'])
    ->group(function (): void {
        Route::get('/dashboard', [PengelolaDashboardController::class, 'index'])->name('dashboard');

        // Profil Pengelola
        Route::get('/profil', [ProfileController::class, 'edit'])->name('profil.edit');
        Route::put('/profil', [ProfileController::class, 'update'])->name('profil.update');
        Route::put('/profil/password', [ProfileController::class, 'updatePassword'])->name('profil.password.update');

        // Data Master
        Route::get('/kota', [PengelolaKotaController::class, 'index'])->name('kota.index');
        Route::post('/kota', [PengelolaKotaController::class, 'store'])->name('kota.store');
        Route::put('/kota/{kota}', [PengelolaKotaController::class, 'update'])->name('kota.update');
        Route::delete('/kota/{kota}', [PengelolaKotaController::class, 'destroy'])->name('kota.destroy');

        Route::get('/kategori', [PengelolaKategoriController::class, 'index'])->name('kategori.index');
        Route::post('/kategori', [PengelolaKategoriController::class, 'store'])->name('kategori.store');
        Route::put('/kategori/{kategori}', [PengelolaKategoriController::class, 'update'])->name('kategori.update');
        Route::delete('/kategori/{kategori}', [PengelolaKategoriController::class, 'destroy'])->name('kategori.destroy');

        Route::get('/fasilitas', [PengelolaFasilitasController::class, 'index'])->name('fasilitas.index');
        Route::post('/fasilitas', [PengelolaFasilitasController::class, 'store'])->name('fasilitas.store');
        Route::put('/fasilitas/{fasilitas}', [PengelolaFasilitasController::class, 'update'])->name('fasilitas.update');
        Route::delete('/fasilitas/{fasilitas}', [PengelolaFasilitasController::class, 'destroy'])->name('fasilitas.destroy');

        Route::get('/tour-guide', [PengelolaTourGuideController::class, 'index'])->name('tour-guide.index');
        Route::post('/tour-guide', [PengelolaTourGuideController::class, 'store'])->name('tour-guide.store');
        Route::put('/tour-guide/{tourGuide}', [PengelolaTourGuideController::class, 'update'])->name('tour-guide.update');
        Route::delete('/tour-guide/{tourGuide}', [PengelolaTourGuideController::class, 'destroy'])->name('tour-guide.destroy');

        // Tempat Wisata & Foto
        Route::get('/tempat-wisata', [PengelolaTempatWisataController::class, 'index'])->name('tempat-wisata.index');
        Route::get('/tempat-wisata/create', [PengelolaTempatWisataController::class, 'create'])->name('tempat-wisata.create');
        Route::post('/tempat-wisata', [PengelolaTempatWisataController::class, 'store'])->name('tempat-wisata.store');
        Route::get('/tempat-wisata/{tempatWisata}/edit', [PengelolaTempatWisataController::class, 'edit'])->name('tempat-wisata.edit');
        Route::put('/tempat-wisata/{tempatWisata}', [PengelolaTempatWisataController::class, 'update'])->name('tempat-wisata.update');
        Route::delete('/tempat-wisata/{tempatWisata}', [PengelolaTempatWisataController::class, 'destroy'])->name('tempat-wisata.destroy');
        Route::delete('/tempat-wisata/{tempatWisata}/foto/{foto}', [PengelolaTempatWisataController::class, 'destroyFoto'])->name('tempat-wisata.foto.destroy');

        // Paket Wisata
        Route::get('/paket-wisata', [PengelolaPaketWisataController::class, 'index'])->name('paket-wisata.index');
        Route::get('/paket-wisata/create', [PengelolaPaketWisataController::class, 'create'])->name('paket-wisata.create');
        Route::post('/paket-wisata', [PengelolaPaketWisataController::class, 'store'])->name('paket-wisata.store');
        Route::get('/paket-wisata/{paketWisata}/edit', [PengelolaPaketWisataController::class, 'edit'])->name('paket-wisata.edit');
        Route::put('/paket-wisata/{paketWisata}', [PengelolaPaketWisataController::class, 'update'])->name('paket-wisata.update');
        Route::delete('/paket-wisata/{paketWisata}', [PengelolaPaketWisataController::class, 'destroy'])->name('paket-wisata.destroy');

        // Pantau & Kelola Reservasi
        Route::get('/reservasi', [PengelolaReservasiController::class, 'index'])->name('reservasi.index');
        Route::get('/reservasi/{reservasi}', [PengelolaReservasiController::class, 'show'])->name('reservasi.show');
        Route::post('/reservasi/{reservasi}/batal', [PengelolaReservasiController::class, 'cancel'])->name('reservasi.cancel');
    });

// Area Wisatawan (Blade/Session — dipertahankan untuk kompatibilitas web session & Feature Test)
Route::prefix('wisatawan')
    ->name('wisatawan.')
    ->middleware(['auth', 'role:wisatawan'])
    ->group(function (): void {
        Route::get('/dashboard', [WisatawanDashboardController::class, 'index'])->name('dashboard');

        // Profil Wisatawan
        Route::get('/profil', [ProfileController::class, 'edit'])->name('profil.edit');
        Route::put('/profil', [ProfileController::class, 'update'])->name('profil.update');
        Route::put('/profil/password', [ProfileController::class, 'updatePassword'])->name('profil.password.update');

        // Reservasi & Simulasi Pembayaran
        Route::get('/reservasi', [WisatawanReservasiController::class, 'index'])->name('reservasi.index');
        Route::post('/paket/{paketWisata}/reservasi', [WisatawanReservasiController::class, 'store'])->name('reservasi.store');
        Route::get('/reservasi/{reservasi}', [WisatawanReservasiController::class, 'show'])->name('reservasi.show');
        Route::post('/reservasi/{reservasi}/bayar', [WisatawanReservasiController::class, 'bayar'])->name('reservasi.bayar');
        Route::post('/reservasi/{reservasi}/batal', [WisatawanReservasiController::class, 'batal'])->name('reservasi.batal');
    });
