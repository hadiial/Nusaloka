@extends('layouts.public')

@section('title', $paket->nama_paket . ' - Nusaloka')

@section('content')
    <div class="mb-4">
        <a href="{{ route('katalog.paket.index') }}" class="text-sm font-medium text-teal-700 hover:underline">
            &larr; Kembali ke Daftar Paket Wisata
        </a>
    </div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div class="space-y-6 lg:col-span-2">
            <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h1 class="text-2xl font-bold text-slate-900">{{ $paket->nama_paket }}</h1>
                <p class="mt-2 whitespace-pre-line text-sm text-slate-700">{{ $paket->deskripsi }}</p>

                <dl class="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 text-sm sm:grid-cols-4">
                    <div>
                        <dt class="text-xs text-slate-500">Harga Satuan</dt>
                        <dd class="mt-1 font-bold text-teal-700">Rp {{ number_format($paket->harga_satuan, 0, ',', '.') }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs text-slate-500">Sisa Kuota</dt>
                        <dd class="mt-1 font-bold text-slate-900">{{ $paket->sisa_kuota }} / {{ $paket->kuota_total }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs text-slate-500">Periode</dt>
                        <dd class="mt-1 font-semibold text-slate-900">
                            {{ $paket->tanggal_mulai->format('d M Y') }} – {{ $paket->tanggal_selesai->format('d M Y') }}
                        </dd>
                    </div>
                    <div>
                        <dt class="text-xs text-slate-500">Tour Guide</dt>
                        <dd class="mt-1 font-semibold text-slate-900">{{ $paket->tourGuide->nama }}</dd>
                        <dd class="text-xs text-slate-500">{{ $paket->tourGuide->kontak ?? '-' }}</dd>
                    </div>
                </dl>
            </section>

            <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 class="text-lg font-semibold text-slate-900">Urutan Destinasi Wisata</h2>
                <ol class="mt-4 space-y-3">
                    @foreach ($paket->destinasi as $dest)
                        <li class="flex items-start gap-4 rounded-lg border border-slate-100 bg-slate-50 p-4">
                            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white">
                                {{ $dest->pivot->urutan }}
                            </span>
                            <div>
                                <a href="{{ route('katalog.destinasi.show', $dest) }}" class="font-semibold text-slate-900 hover:text-teal-700">
                                    {{ $dest->nama }}
                                </a>
                                <p class="text-xs text-slate-500">{{ $dest->kota->nama_kota }} &bull; {{ $dest->kategori->nama_kategori }}</p>
                                <p class="mt-1 text-xs text-slate-600">{{ $dest->alamat }}</p>
                            </div>
                        </li>
                    @endforeach
                </ol>
            </section>
        </div>

        <div>
            <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 class="text-lg font-semibold text-slate-900">Pesan Paket Wisata</h2>
                <p class="mt-1 text-xs text-slate-500">Total harga dihitung otomatis di server berdasarkan snapshot harga paket.</p>

                @if ($paket->isExpired())
                    <div class="mt-4 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                        <p class="font-semibold">Periode Paket Berakhir</p>
                        <p class="mt-1">
                            Periode paket wisata ini berakhir pada {{ $paket->tanggal_selesai->format('d M Y') }} dan tidak dapat dipesan lagi.
                        </p>
                    </div>
                @else
                    @auth
                        @if (auth()->user()->isWisatawan())
                            @if ($paket->sisa_kuota > 0)
                                <form method="POST" action="{{ route('wisatawan.reservasi.store', $paket) }}" class="mt-4 space-y-4">
                                    @csrf

                                    <div>
                                        <label for="kuantitas" class="block text-sm font-medium text-slate-700">Jumlah Peserta</label>
                                        <input
                                            id="kuantitas"
                                            type="number"
                                            name="kuantitas"
                                            min="1"
                                            max="{{ $paket->sisa_kuota }}"
                                            value="{{ old('kuantitas', 1) }}"
                                            required
                                            class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                        >
                                        @error('kuantitas')
                                            <p class="mt-1 text-xs text-red-600">{{ $message }}</p>
                                        @enderror
                                    </div>

                                    <div>
                                        <label for="tanggal_kunjungan" class="block text-sm font-medium text-slate-700">Tanggal Kunjungan</label>
                                        <input
                                            id="tanggal_kunjungan"
                                            type="date"
                                            name="tanggal_kunjungan"
                                            min="{{ $paket->tanggal_mulai->toDateString() }}"
                                            max="{{ $paket->tanggal_selesai->toDateString() }}"
                                            value="{{ old('tanggal_kunjungan', $paket->tanggal_mulai->toDateString()) }}"
                                            required
                                            class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                        >
                                        @error('tanggal_kunjungan')
                                            <p class="mt-1 text-xs text-red-600">{{ $message }}</p>
                                        @enderror
                                    </div>

                                    <button type="submit"
                                            class="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
                                        Buat Reservasi
                                    </button>
                                </form>
                            @else
                                <div class="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                    Kuota paket wisata ini sudah habis.
                                </div>
                            @endif
                        @else
                            <div class="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                                Anda masuk sebagai <strong>pengelola</strong>. Pemesanan paket hanya tersedia untuk akun wisatawan.
                            </div>
                        @endif
                    @else
                        <div class="mt-4 space-y-3">
                            <p class="text-sm text-slate-600">Silakan masuk sebagai wisatawan untuk memesan paket ini.</p>
                            <a href="{{ route('login') }}"
                               class="block w-full rounded-lg bg-teal-700 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-teal-800">
                                Masuk untuk Memesan
                            </a>
                        </div>
                    @endauth
                @endif
            </section>
        </div>
    </div>
@endsection
