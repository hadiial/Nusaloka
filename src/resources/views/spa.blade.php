<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Nusaloka — Katalog Destinasi Wisata &amp; Paket Tur Indonesia</title>
    <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}" />
    <link rel="apple-touch-icon" href="{{ asset('favicon.png') }}" />
    <meta
      name="description"
      content="Platform katalog destinasi wisata Indonesia, paket tur terkurasi, reservasi online, dan dashboard pengelola wisata terpadu."
    />
    <meta property="og:title" content="Nusaloka — Wisata Nusantara" />
    <meta
      property="og:description"
      content="Jelajahi destinasi alam, budaya, dan paket wisata terbaik Nusantara dengan mudah."
    />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Spline+Sans+Mono:wght@500&display=swap"
      rel="stylesheet"
    />
    <link
      href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
      rel="stylesheet"
    />
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
      @viteReactRefresh
      @vite(['main.tsx'])
    @endif
  </head>
  <body class="bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container">
    <div id="root"></div>
  </body>
</html>
