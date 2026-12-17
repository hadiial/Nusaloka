@extends('layouts.app')

@section('title', 'Masuk - Nusaloka')

@section('content')
    <div class="card card-narrow">
        <h1>Masuk ke Nusaloka</h1>
        <p class="subtitle">Gunakan email atau username akun Anda untuk melanjutkan.</p>

        @if ($errors->any())
            <div class="alert alert-error">
                {{ $errors->first() }}
            </div>
        @endif

        <form method="POST" action="{{ route('login.attempt') }}">
            @csrf

            <div class="form-group">
                <label for="login">Email atau Username</label>
                <input
                    id="login"
                    type="text"
                    name="login"
                    value="{{ old('login') }}"
                    required
                    autofocus
                >
                @error('login')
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

            <button type="submit" class="btn btn-primary">Masuk</button>
        </form>

        <div class="footer-link">
            Belum punya akun wisatawan? <a href="{{ route('register') }}">Daftar di sini</a>
        </div>
    </div>
@endsection
