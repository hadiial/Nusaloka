<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Pengelola\DashboardController as PengelolaDashboardController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Wisatawan\DashboardController as WisatawanDashboardController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
})->name('home');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.attempt');

    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])->name('register.store');
});

Route::middleware('auth')->group(function (): void {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
});

Route::prefix('pengelola')
    ->name('pengelola.')
    ->middleware(['auth', 'role:pengelola'])
    ->group(function (): void {
        Route::get('/dashboard', [PengelolaDashboardController::class, 'index'])->name('dashboard');
        Route::get('/profil', [ProfileController::class, 'edit'])->name('profil.edit');
        Route::put('/profil', [ProfileController::class, 'update'])->name('profil.update');
        Route::put('/profil/password', [ProfileController::class, 'updatePassword'])->name('profil.password.update');
    });

Route::prefix('wisatawan')
    ->name('wisatawan.')
    ->middleware(['auth', 'role:wisatawan'])
    ->group(function (): void {
        Route::get('/dashboard', [WisatawanDashboardController::class, 'index'])->name('dashboard');
        Route::get('/profil', [ProfileController::class, 'edit'])->name('profil.edit');
        Route::put('/profil', [ProfileController::class, 'update'])->name('profil.update');
        Route::put('/profil/password', [ProfileController::class, 'updatePassword'])->name('profil.password.update');
    });
