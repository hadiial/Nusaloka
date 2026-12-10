<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Nusaloka - Panel Pengelola')</title>
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    @else
        <script src="https://cdn.tailwindcss.com"></script>
    @endif
</head>
<body class="min-h-screen bg-slate-100 text-slate-900 antialiased">
    <div class="flex min-h-screen flex-col md:flex-row">
        <aside class="w-full bg-slate-900 text-slate-100 md:w-64 md:shrink-0">
            <div class="flex items-center justify-between border-b border-slate-800 px-6 py-5">
                <div>
                    <a href="{{ route('pengelola.dashboard') }}" class="text-lg font-bold tracking-tight text-white">Nusaloka</a>
                    <p class="text-xs text-slate-400">Panel Pengelola</p>
                </div>
            </div>

            <nav class="space-y-1 px-3 py-4 text-sm font-medium">
                <a href="{{ route('pengelola.dashboard') }}"
                   class="block rounded-lg px-3 py-2.5 transition {{ request()->routeIs('pengelola.dashboard') ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                    Dashboard
                </a>
                <a href="{{ route('pengelola.profil.edit') }}"
                   class="block rounded-lg px-3 py-2.5 transition {{ request()->routeIs('pengelola.profil.*') ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                    Profil Akun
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

            <main class="mx-auto max-w-4xl px-6 py-8">
                @yield('content')
            </main>
        </div>
    </div>
</body>
</html>
