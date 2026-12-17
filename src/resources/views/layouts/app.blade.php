<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Nusaloka')</title>
    <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}">
    <style>
        *, *::before, *::after { box-sizing: border-box; }
        body {
            margin: 0;
            font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            background: #f8fafc;
            color: #0f172a;
            line-height: 1.5;
        }
        header {
            background: #0f766e;
            color: #ffffff;
            padding: 1rem 1.5rem;
        }
        .nav-inner {
            max-width: 960px;
            margin: 0 auto;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
        }
        .brand {
            font-weight: 700;
            font-size: 1.125rem;
            color: #ffffff;
            text-decoration: none;
        }
        .nav-actions {
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }
        .nav-link {
            color: #ecfdf5;
            text-decoration: none;
            font-size: 0.9rem;
        }
        .nav-link:hover { text-decoration: underline; }
        main {
            max-width: 960px;
            margin: 2rem auto;
            padding: 0 1.5rem;
        }
        .card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 0.75rem;
            padding: 1.75rem;
            box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
        }
        .card-narrow {
            max-width: 440px;
            margin: 0 auto;
        }
        h1 { margin: 0 0 0.5rem; font-size: 1.5rem; }
        p.subtitle { margin: 0 0 1.5rem; color: #475569; font-size: 0.95rem; }
        .form-group { margin-bottom: 1rem; }
        label {
            display: block;
            font-size: 0.875rem;
            font-weight: 600;
            margin-bottom: 0.35rem;
            color: #334155;
        }
        input[type="text"],
        input[type="email"],
        input[type="password"] {
            width: 100%;
            padding: 0.6rem 0.75rem;
            border: 1px solid #cbd5e1;
            border-radius: 0.5rem;
            font-size: 0.95rem;
        }
        input:focus {
            outline: 2px solid #0f766e;
            outline-offset: 1px;
            border-color: #0f766e;
        }
        .btn {
            display: inline-block;
            padding: 0.65rem 1.1rem;
            border: none;
            border-radius: 0.5rem;
            font-size: 0.95rem;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
        }
        .btn-primary {
            background: #0f766e;
            color: #ffffff;
            width: 100%;
        }
        .btn-primary:hover { background: #115e59; }
        .btn-logout {
            background: rgba(255, 255, 255, 0.16);
            color: #ffffff;
            padding: 0.45rem 0.85rem;
            font-size: 0.85rem;
        }
        .btn-logout:hover { background: rgba(255, 255, 255, 0.28); }
        .alert {
            padding: 0.75rem 1rem;
            border-radius: 0.5rem;
            margin-bottom: 1rem;
            font-size: 0.9rem;
        }
        .alert-success {
            background: #ecfdf5;
            border: 1px solid #a7f3d0;
            color: #065f46;
        }
        .alert-error {
            background: #fef2f2;
            border: 1px solid #fecaca;
            color: #991b1b;
        }
        .field-error {
            color: #b91c1c;
            font-size: 0.825rem;
            margin-top: 0.25rem;
        }
        .badge {
            display: inline-block;
            padding: 0.2rem 0.6rem;
            border-radius: 999px;
            font-size: 0.8rem;
            font-weight: 600;
            background: #ccfbf1;
            color: #115e59;
        }
        .meta-list {
            list-style: none;
            padding: 0;
            margin: 1rem 0 0;
        }
        .meta-list li {
            padding: 0.4rem 0;
            border-bottom: 1px solid #f1f5f9;
            font-size: 0.95rem;
        }
        .footer-link {
            margin-top: 1.25rem;
            text-align: center;
            font-size: 0.9rem;
            color: #475569;
        }
        .footer-link a { color: #0f766e; font-weight: 600; text-decoration: none; }
        .footer-link a:hover { text-decoration: underline; }
    </style>
</head>
<body>
    <header>
        <div class="nav-inner">
            <a href="{{ route('home') }}" class="brand" aria-label="Nusaloka" style="display:inline-flex;align-items:center;">
                <img src="{{ asset('images/nusaloka-logo-teal.png') }}" alt="Nusaloka" style="height:40px;width:auto;object-fit:contain;">
            </a>
            <nav class="nav-actions">
                @auth
                    <a href="{{ auth()->user()->isPengelola() ? route('pengelola.profil.edit') : route('wisatawan.profil.edit') }}" class="nav-link">Profil</a>
                    <span class="nav-link">{{ auth()->user()->nama }} ({{ auth()->user()->role }})</span>
                    <form method="POST" action="{{ route('logout') }}" style="margin: 0;">
                        @csrf
                        <button type="submit" class="btn btn-logout">Keluar</button>
                    </form>
                @else
                    <a href="{{ route('login') }}" class="nav-link">Masuk</a>
                    <a href="{{ route('register') }}" class="nav-link">Daftar</a>
                @endauth
            </nav>
        </div>
    </header>

    <main>
        @if (session('status'))
            <div class="alert alert-success">{{ session('status') }}</div>
        @endif

        @yield('content')
    </main>
</body>
</html>
