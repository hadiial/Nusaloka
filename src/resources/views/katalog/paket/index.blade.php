@extends('layouts.public')

@section('title', 'Katalog Paket Wisata - Nusaloka')

@section('content')
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
            <h1 class="text-2xl font-bold text-slate-900">Paket Wisata Nusaloka</h1>
            <p class="mt-1 text-sm text-slate-600">Pilih paket perjalanan lengkap bersama tour guide berpengalaman.</p>
        </div>
        <form method="GET" action="{{ route('katalog.paket.index') }}" class="flex gap-2">
            <input type="text" name="q" value="{{ $q }}" placeholder="Cari nama paket..."
                   class="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none">
            <button type="submit" class="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
                Cari
            </button>
        </form>
    </div>

    @if ($paketList->isEmpty())
        <div class="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Belum ada paket wisata tersedia.
        </div>
    @else
        <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            @foreach ($paketList as $paket)
                <article class="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div class="flex items-center justify-between text-xs">
                        <span class="rounded-full bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-700">
                            {{ $paket->tanggal_mulai->format('d M Y') }} – {{ $paket->tanggal_selesai->format('d M Y') }}
                        </span>
                        <span class="font-semibold {{ $paket->sisa_kuota > 0 ? 'text-emerald-700' : 'text-red-600' }}">
                            Sisa: {{ $paket->sisa_kuota }}/{{ $paket->kuota_total }}
                        </span>
                    </div>

                    <h2 class="mt-3 text-lg font-bold text-slate-900">{{ $paket->nama_paket }}</h2>
                    <p class="mt-1 text-xs text-slate-500">Tour Guide: {{ $paket->tourGuide->nama }}</p>
                    <p class="mt-2 line-clamp-3 text-sm text-slate-600">{{ $paket->deskripsi }}</p>

                    <div class="mt-4 border-t border-slate-100 pt-3">
                        <p class="text-xs font-semibold text-slate-500">Rute Destinasi:</p>
                        <ol class="mt-1 list-inside list-decimal text-xs text-slate-700">
                            @foreach ($paket->destinasi as $dest)
                                <li>{{ $dest->nama }} ({{ $dest->kota->nama_kota }})</li>
                            @endforeach
                        </ol>
                    </div>

                    <div class="mt-auto flex items-center justify-between pt-5">
                        <div>
                            <p class="text-xs text-slate-500">Harga / orang</p>
                            <p class="text-base font-bold text-teal-700">Rp {{ number_format($paket->harga_satuan, 0, ',', '.') }}</p>
                        </div>
                        <a href="{{ route('katalog.paket.show', $paket) }}"
                           class="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
                            Detail & Pesan
                        </a>
                    </div>
                </article>
            @endforeach
        </div>

        <div class="mt-8">
            {{ $paketList->links() }}
        </div>
    @endif
@endsection
