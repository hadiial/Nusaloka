<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Nusaloka - Panel Pengelola')</title>
    <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}">
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    @else
        <script src="https://cdn.tailwindcss.com"></script>
    @endif
</head>
<body class="min-h-screen bg-slate-100 text-slate-900 antialiased">
    <div class="flex min-h-screen flex-col md:flex-row">
        <aside class="w-full bg-slate-900 text-slate-100 md:w-64 md:shrink-0">
            <div class="border-b border-slate-800 px-6 py-4">
                <a href="{{ route('pengelola.dashboard') }}" class="inline-flex items-center" aria-label="Nusaloka">
                    <img src="{{ asset('images/nusaloka-logo-cream.png') }}" alt="Nusaloka" class="h-11 w-auto object-contain">
                </a>
                <p class="mt-1 text-xs text-slate-400">Panel Pengelola</p>
            </div>

            <nav class="space-y-1 px-3 py-4 text-sm font-medium">
                <a href="{{ route('pengelola.dashboard') }}"
                   class="block rounded-lg px-3 py-2 transition {{ request()->routeIs('pengelola.dashboard') ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                    Dashboard
                </a>
                <p class="px-3 pt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Data Master</p>
                <a href="{{ route('pengelola.kota.index') }}"
                   class="block rounded-lg px-3 py-2 transition {{ request()->routeIs('pengelola.kota.*') ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                    Kota
                </a>
                <a href="{{ route('pengelola.kategori.index') }}"
                   class="block rounded-lg px-3 py-2 transition {{ request()->routeIs('pengelola.kategori.*') ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                    Kategori
                </a>
                <a href="{{ route('pengelola.fasilitas.index') }}"
                   class="block rounded-lg px-3 py-2 transition {{ request()->routeIs('pengelola.fasilitas.*') ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                    Fasilitas
                </a>
                <a href="{{ route('pengelola.tour-guide.index') }}"
                   class="block rounded-lg px-3 py-2 transition {{ request()->routeIs('pengelola.tour-guide.*') ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                    Tour Guide
                </a>
                <p class="px-3 pt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Katalog & Transaksi</p>
                <a href="{{ route('pengelola.tempat-wisata.index') }}"
                   class="block rounded-lg px-3 py-2 transition {{ request()->routeIs('pengelola.tempat-wisata.*') ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                    Tempat Wisata
                </a>
                <a href="{{ route('pengelola.paket-wisata.index') }}"
                   class="block rounded-lg px-3 py-2 transition {{ request()->routeIs('pengelola.paket-wisata.*') ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                    Paket Wisata
                </a>
                <a href="{{ route('pengelola.reservasi.index') }}"
                   class="block rounded-lg px-3 py-2 transition {{ request()->routeIs('pengelola.reservasi.*') ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                    Reservasi & Pembayaran
                </a>
                <p class="px-3 pt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Akun</p>
                <a href="{{ route('pengelola.profil.edit') }}"
                   class="block rounded-lg px-3 py-2 transition {{ request()->routeIs('pengelola.profil.*') ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                    Profil Akun
                </a>
                <a href="{{ route('katalog.destinasi.index') }}"
                   class="block rounded-lg px-3 py-2 text-slate-300 transition hover:bg-slate-800 hover:text-white">
                    Lihat Katalog Publik
                </a>
            </nav>

            <div class="border-t border-slate-800 px-6 py-4">
                <p class="truncate text-sm font-semibold text-white">{{ auth()->user()->nama }}</p>
                <p class="truncate text-xs text-slate-400">{{ auth()->user()->email }}</p>
                <form method="POST" action="{{ route('logout') }}" class="mt-3">
                    @csrf
                    <button type="submit"
                            class="w-full rounded-lg bg-slate-800 px-3 py-2 text-left text-xs font-semibold text-slate-200 transition hover:bg-slate-700">
                        Keluar
                    </button>
                </form>
            </div>
        </aside>

        <div class="flex-1">
            <header class="border-b border-slate-200 bg-white px-6 py-4">
                <h1 class="text-lg font-semibold text-slate-800">@yield('header', 'Panel Pengelola')</h1>
            </header>

            <main class="mx-auto max-w-6xl px-6 py-8">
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
        </div>
    </div>
</body>
</html>
