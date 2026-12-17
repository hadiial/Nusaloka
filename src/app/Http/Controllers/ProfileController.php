<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\View\View;

class ProfileController extends Controller
{
    public function edit(Request $request): View
    {
        $user = $request->user();

        $view = $user->isPengelola()
            ? 'pengelola.profil'
            : 'wisatawan.profil';

        return view($view, [
            'user' => $user,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'kontak' => ['required', 'string', 'min:8', 'max:20', 'regex:/^[0-9+\-\s()]+$/'],
        ], [
            'nama.required' => 'Nama lengkap wajib diisi.',
            'nama.max' => 'Nama lengkap maksimal 255 karakter.',
            'kontak.required' => 'Nomor kontak wajib diisi.',
            'kontak.min' => 'Nomor kontak minimal 8 karakter.',
            'kontak.max' => 'Nomor kontak maksimal 20 karakter.',
            'kontak.regex' => 'Format nomor kontak hanya boleh berisi angka, spasi, +, -, atau tanda kurung.',
        ]);

        // Hanya izinkan pembaruan kolom nama dan kontak milik user yang sedang login.
        $user->update([
            'nama' => $validated['nama'],
            'kontak' => $validated['kontak'],
        ]);

        return redirect()
            ->route($user->isPengelola() ? 'pengelola.profil.edit' : 'wisatawan.profil.edit')
            ->with('status', 'Data profil berhasil diperbarui.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed', 'different:current_password'],
        ], [
            'current_password.required' => 'Kata sandi saat ini wajib diisi.',
            'password.required' => 'Kata sandi baru wajib diisi.',
            'password.min' => 'Kata sandi baru minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi baru tidak cocok.',
            'password.different' => 'Kata sandi baru harus berbeda dari kata sandi saat ini.',
        ]);

        if (! Hash::check($validated['current_password'], $user->password_hash)) {
            return back()->withErrors([
                'current_password' => 'Kata sandi saat ini tidak sesuai.',
            ]);
        }

        $user->update([
            'password_hash' => Hash::make($validated['password']),
        ]);

        $request->session()->regenerateToken();

        return redirect()
            ->route($user->isPengelola() ? 'pengelola.profil.edit' : 'wisatawan.profil.edit')
            ->with('password_status', 'Kata sandi berhasil diperbarui.');
    }
}
