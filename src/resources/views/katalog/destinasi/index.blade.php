@extends('layouts.public')

@section('title', 'Katalog Destinasi Wisata - Nusaloka')

@section('content')
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
            <h1 class="text-2xl font-bold text-slate-900">Katalog Destinasi Wisata</h1>
            <p class="mt-1 text-sm text-slate-600">Temukan destinasi wisata terbaik di berbagai kota Indonesia.</p>
        </div>
        <a href="{{ route('katalog.paket.index') }}"
           class="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
            Lihat Paket Wisata
        </a>
    </div>

    <form method="GET" action="{{ route('katalog.destinasi.index') }}"
          class="mb-8 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4">
        <input
            type="text"
            name="q"
            value="{{ $filters['q'] }}"
            placeholder="Cari nama atau alamat destinasi..."
            class="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
        >
        <select name="kota_id" class="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none">
            <option value="">Semua Kota</option>
            @foreach ($kotaList as $kota)
                <option value="{{ $kota->id }}" @selected((string) $filters['kota_id'] === (string) $kota->id)>
                    {{ $kota->nama_kota }}
                </option>
            @endforeach
        </select>
        <select name="kategori_id" class="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none">
            <option value="">Semua Kategori</option>
            @foreach ($kategoriList as $kategori)
                <option value="{{ $kategori->id }}" @selected((string) $filters['kategori_id'] === (string) $kategori->id)>
                    {{ $kategori->nama_kategori }}
                </option>
            @endforeach
        </select>
        <div class="flex gap-2">
            <button type="submit" class="flex-1 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
                Filter
            </button>
            <a href="{{ route('katalog.destinasi.index') }}"
               class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Reset
            </a>
        </div>
    </form>

    @if ($destinasi->isEmpty())
        <div class="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Tidak ada destinasi wisata yang sesuai dengan filter pencarian.
        </div>
    @else
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            @foreach ($destinasi as $item)
                <article class="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    @if ($item->foto->isNotEmpty())
                        <img src="{{ $item->foto->first()->url_foto }}"
                             alt="{{ $item->foto->first()->keterangan ?? $item->nama }}"
                             class="h-44 w-full object-cover">
                    @else
                        <div class="flex h-44 items-center justify-center bg-slate-200 text-xs text-slate-500">
                            Belum ada foto
                        </div>
                    @endif

                    <div class="flex flex-1 flex-col p-5">
                        <div class="mb-2 flex items-center justify-between text-xs">
                            <span class="rounded-full bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-700">
                                {{ $item->kategori->nama_kategori }}
                            </span>
                            <span class="font-semibold text-amber-600">
                                ★ {{ $item->rating ?? '-' }}
                            </span>
                        </div>
                        <h2 class="text-lg font-bold text-slate-900">{{ $item->nama }}</h2>
                        <p class="mt-1 text-xs text-slate-500">{{ $item->kota->nama_kota }} — {{ $item->alamat }}</p>
                        <p class="mt-3 text-sm font-semibold text-teal-700">
                            HTM: {{ $item->htm > 0 ? 'Rp ' . number_format($item->htm, 0, ',', '.') : 'Gratis' }}
                        </p>

                        <div class="mt-auto pt-4">
                            <a href="{{ route('katalog.destinasi.show', $item) }}"
                               class="inline-block w-full rounded-lg border border-teal-700 px-3 py-2 text-center text-sm font-semibold text-teal-700 hover:bg-teal-50">
                                Lihat Detail
                            </a>
                        </div>
                    </div>
                </article>
            @endforeach
        </div>

        <div class="mt-8">
            {{ $destinasi->links() }}
        </div>
    @endif
@endsection
