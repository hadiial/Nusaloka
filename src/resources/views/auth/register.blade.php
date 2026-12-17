@extends('layouts.app')

@section('title', 'Daftar Wisatawan - Nusaloka')

@section('content')
    <div class="card card-narrow">
        <h1>Daftar Akun Wisatawan</h1>
        <p class="subtitle">Buat akun untuk menjelajahi dan memesan paket wisata Nusaloka.</p>

        <form method="POST" action="{{ route('register.store') }}">
            @csrf

            <div class="form-group">
                <label for="nama">Nama Lengkap</label>
                <input
                    id="nama"
                    type="text"
                    name="nama"
                    value="{{ old('nama') }}"
                    required
                    autofocus
                >
                @error('nama')
                    <div class="field-error">{{ $message }}</div>
                @enderror
            </div>

            <div class="form-group">
                <label for="username">Username</label>
                <input
                    id="username"
                    type="text"
                    name="username"
                    value="{{ old('username') }}"
                    required
                >
                @error('username')
                    <div class="field-error">{{ $message }}</div>
                @enderror
            </div>

            <div class="form-group">
                <label for="email">Email</label>
                <input
                    id="email"
                    type="email"
                    name="email"
                    value="{{ old('email') }}"
                    required
                >
                @error('email')
                    <div class="field-error">{{ $message }}</div>
                @enderror
            </div>

            <div class="form-group">
                <label for="kontak">Kontak / No. HP (Opsional)</label>
                <input
                    id="kontak"
                    type="text"
                    name="kontak"
                    value="{{ old('kontak') }}"
                >
                @error('kontak')
                    <div class="field-error">{{ $message }}</div>
                @enderror
            </div>

            <div class="form-group">
                <label for="password">Kata Sandi</label>
                <input
                    id="password"
                    type="password"
                    name="password"
                    required
                >
                @error('password')
                    <div class="field-error">{{ $message }}</div>
                @enderror
            </div>

            <div class="form-group">
                <label for="password_confirmation">Konfirmasi Kata Sandi</label>
                <input
                    id="password_confirmation"
                    type="password"
                    name="password_confirmation"
                    required
                >
            </div>

            <button type="submit" class="btn btn-primary">Daftar</button>
        </form>

        <div class="footer-link">
            Sudah punya akun? <a href="{{ route('login') }}">Masuk di sini</a>
        </div>
    </div>
@endsection
