<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Nusaloka - Wisatawan')</title>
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
                <nav class="flex flex-wrap items-center gap-4 text-sm font-medium">
                    <a href="{{ route('katalog.destinasi.index') }}" class="text-teal-100 hover:text-white">Destinasi</a>
                    <a href="{{ route('katalog.paket.index') }}" class="text-teal-100 hover:text-white">Paket Wisata</a>
                    <a href="{{ route('wisatawan.dashboard') }}"
                       class="{{ request()->routeIs('wisatawan.dashboard') ? 'text-white underline underline-offset-4' : 'text-teal-100 hover:text-white' }}">
                        Dashboard
                    </a>
                    <a href="{{ route('wisatawan.reservasi.index') }}"
                       class="{{ request()->routeIs('wisatawan.reservasi.*') ? 'text-white underline underline-offset-4' : 'text-teal-100 hover:text-white' }}">
                        Reservasi Saya
                    </a>
                    <a href="{{ route('wisatawan.profil.edit') }}"
                       class="{{ request()->routeIs('wisatawan.profil.*') ? 'text-white underline underline-offset-4' : 'text-teal-100 hover:text-white' }}">
                        Profil Saya
                    </a>
                </nav>
            </div>

            <div class="flex items-center gap-3">
                <span class="hidden text-sm text-teal-100 sm:inline">{{ auth()->user()->nama }}</span>
                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <button type="submit"
                            class="rounded-lg bg-white/15 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/25">
                        Keluar
                    </button>
                </form>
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
