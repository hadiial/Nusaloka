@extends('layouts.public')

@section('title', $destinasi->nama . ' - Nusaloka')

@section('content')
    <div class="mb-4">
        <a href="{{ route('katalog.destinasi.index') }}" class="text-sm font-medium text-teal-700 hover:underline">
            &larr; Kembali ke Katalog Destinasi
        </a>
    </div>

    <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
                <div class="mb-2 flex flex-wrap items-center gap-2 text-xs">
                    <span class="rounded-full bg-teal-50 px-3 py-1 font-semibold text-teal-700">{{ $destinasi->kategori->nama_kategori }}</span>
                    <span class="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">{{ $destinasi->kota->nama_kota }}</span>
                    <span class="font-semibold text-amber-600">★ {{ $destinasi->rating ?? '-' }}</span>
                </div>
                <h1 class="text-2xl font-bold text-slate-900">{{ $destinasi->nama }}</h1>
                <p class="mt-1 text-sm text-slate-600">{{ $destinasi->alamat }}</p>
            </div>
            <div class="text-right">
                <p class="text-xs text-slate-500">Harga Tiket Masuk (HTM)</p>
                <p class="text-xl font-bold text-teal-700">
                    {{ $destinasi->htm > 0 ? 'Rp ' . number_format($destinasi->htm, 0, ',', '.') : 'Gratis' }}
                </p>
                @if ($destinasi->link_gmaps)
                    <a href="{{ $destinasi->link_gmaps }}" target="_blank" rel="noopener noreferrer"
                       class="mt-2 inline-block text-xs font-semibold text-teal-700 underline">
                        Buka di Google Maps
                    </a>
                @endif
            </div>
        </div>

        @if ($destinasi->foto->isNotEmpty())
            <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                @foreach ($destinasi->foto as $foto)
                    <figure class="overflow-hidden rounded-lg border border-slate-200">
                        <img src="{{ $foto->url_foto }}" alt="{{ $foto->keterangan ?? $destinasi->nama }}" class="h-48 w-full object-cover">
                        @if ($foto->keterangan)
                            <figcaption class="bg-slate-50 px-3 py-2 text-xs text-slate-600">{{ $foto->keterangan }}</figcaption>
                        @endif
                    </figure>
                @endforeach
            </div>
        @endif

        <div class="mt-6 border-t border-slate-100 pt-6">
            <h2 class="text-base font-semibold text-slate-900">Deskripsi</h2>
            <p class="mt-2 whitespace-pre-line text-sm text-slate-700">{{ $destinasi->deskripsi ?? 'Belum ada deskripsi.' }}</p>
        </div>

        <div class="mt-6 border-t border-slate-100 pt-6">
            <h2 class="text-base font-semibold text-slate-900">Fasilitas Tersedia</h2>
            @if ($destinasi->fasilitas->isEmpty())
                <p class="mt-2 text-sm text-slate-500">Belum ada informasi fasilitas.</p>
            @else
                <div class="mt-3 flex flex-wrap gap-2">
                    @foreach ($destinasi->fasilitas as $fasilitas)
                        <span class="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
                            {{ $fasilitas->nama_fasilitas }}
                        </span>
                    @endforeach
                </div>
            @endif
        </div>

        @if ($destinasi->paketWisata->isNotEmpty())
            <div class="mt-6 border-t border-slate-100 pt-6">
                <h2 class="text-base font-semibold text-slate-900">Paket Wisata yang Mengunjungi Destinasi Ini</h2>
                <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    @foreach ($destinasi->paketWisata as $paket)
                        <a href="{{ route('katalog.paket.show', $paket) }}"
                           class="block rounded-lg border border-slate-200 p-4 hover:border-teal-500">
                            <p class="font-semibold text-slate-900">{{ $paket->nama_paket }}</p>
                            <p class="mt-1 text-xs text-slate-500">
                                Rp {{ number_format($paket->harga_satuan, 0, ',', '.') }} / orang &bull; Sisa kuota: {{ $paket->sisa_kuota }}
                            </p>
                        </a>
                    @endforeach
                </div>
            </div>
        @endif
    </div>
@endsection
