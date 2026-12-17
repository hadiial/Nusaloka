<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Nusaloka - Katalog Destinasi & Paket Wisata')</title>
    <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}">
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    @else
        <script src="https://cdn.tailwindcss.com"></script>
    @endif
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 antialiased">
    <header class="bg-teal-700 text-white shadow-sm">
        <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
            <div class="flex items-center gap-6">
                <a href="{{ route('home') }}" class="inline-flex items-center" aria-label="Nusaloka">
                    <img src="{{ asset('images/nusaloka-logo-cream.png') }}" alt="Nusaloka" class="h-10 w-auto object-contain">
                </a>
                <nav class="flex items-center gap-4 text-sm font-medium">
                    <a href="{{ route('katalog.destinasi.index') }}"
                       class="{{ request()->routeIs('home', 'katalog.destinasi.*') ? 'text-white underline underline-offset-4' : 'text-teal-100 hover:text-white' }}">
                        Destinasi
                    </a>
                    <a href="{{ route('katalog.paket.index') }}"
                       class="{{ request()->routeIs('katalog.paket.*') ? 'text-white underline underline-offset-4' : 'text-teal-100 hover:text-white' }}">
                        Paket Wisata
                    </a>
                </nav>
            </div>

            <div class="flex items-center gap-3 text-sm">
                @auth
                    @if (auth()->user()->isPengelola())
                        <a href="{{ route('pengelola.dashboard') }}" class="rounded-lg bg-white/15 px-3 py-1.5 font-medium text-white hover:bg-white/25">
                            Panel Pengelola
                        </a>
                    @else
                        <a href="{{ route('wisatawan.reservasi.index') }}" class="text-teal-100 hover:text-white">Reservasi Saya</a>
                        <a href="{{ route('wisatawan.dashboard') }}" class="rounded-lg bg-white/15 px-3 py-1.5 font-medium text-white hover:bg-white/25">
                            Dashboard
                        </a>
                    @endif
                    <form method="POST" action="{{ route('logout') }}">
                        @csrf
                        <button type="submit" class="rounded-lg border border-white/30 px-3 py-1.5 font-medium text-white hover:bg-white/15">
                            Keluar
                        </button>
                    </form>
                @else
                    <a href="{{ route('login') }}" class="text-teal-100 hover:text-white">Masuk</a>
                    <a href="{{ route('register') }}" class="rounded-lg bg-white px-3 py-1.5 font-semibold text-teal-800 hover:bg-teal-50">
                        Daftar
                    </a>
                @endauth
            </div>
        </div>
    </header>

    <main class="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        @if (session('status'))
            <div class="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                {{ session('status') }}
            </div>
        @endif
        @if (session('error'))
            <div class="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {{ session('error') }}
            </div>
        @endif

        @yield('content')
    </main>
</body>
</html>
