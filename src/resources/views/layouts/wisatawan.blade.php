<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Nusaloka - Wisatawan')</title>
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    @else
        <script src="https://cdn.tailwindcss.com"></script>
    @endif
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 antialiased">
    <header class="bg-teal-700 text-white shadow-sm">
        <div class="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
            <div class="flex items-center gap-6">
                <a href="{{ route('home') }}" class="text-lg font-bold tracking-tight text-white">Nusaloka</a>
                <nav class="flex items-center gap-4 text-sm font-medium">
                    <a href="{{ route('wisatawan.dashboard') }}"
                       class="{{ request()->routeIs('wisatawan.dashboard') ? 'text-white underline underline-offset-4' : 'text-teal-100 hover:text-white' }}">
                        Dashboard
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

    <main class="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        @yield('content')
    </main>
</body>
</html>
