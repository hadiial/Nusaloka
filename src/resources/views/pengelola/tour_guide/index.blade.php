@extends('layouts.pengelola')

@section('title', 'Kelola Tour Guide - Nusaloka')
@section('header', 'Kelola Data Tour Guide')

@section('content')
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="text-base font-semibold text-slate-900">Tambah Tour Guide</h2>
            <p class="mt-1 text-xs text-slate-500">Data master pemandu wisata tanpa akun login.</p>
            <form method="POST" action="{{ route('pengelola.tour-guide.store') }}" class="mt-4 space-y-3">
                @csrf
                <div>
                    <label for="nama" class="block text-sm font-medium text-slate-700">Nama</label>
                    <input id="nama" type="text" name="nama" value="{{ old('nama') }}" required
                           class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    @error('nama')
                        <p class="mt-1 text-xs text-red-600">{{ $message }}</p>
                    @enderror
                </div>
                <div>
                    <label for="kontak" class="block text-sm font-medium text-slate-700">Kontak</label>
                    <input id="kontak" type="text" name="kontak" value="{{ old('kontak') }}" placeholder="0812..."
                           class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    @error('kontak')
                        <p class="mt-1 text-xs text-red-600">{{ $message }}</p>
                    @enderror
                </div>
                <button type="submit" class="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
                    Simpan
                </button>
            </form>
        </section>

        <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 class="text-base font-semibold text-slate-900">Daftar Tour Guide ({{ $tourGuides->count() }})</h2>
            <div class="mt-4 space-y-3">
                @foreach ($tourGuides as $guide)
                    <div class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                        <form method="POST" action="{{ route('pengelola.tour-guide.update', $guide) }}" class="flex flex-1 flex-wrap items-center gap-2">
                            @csrf
                            @method('PUT')
                            <input type="text" name="nama" value="{{ $guide->nama }}" required
                                   class="min-w-[140px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                            <input type="text" name="kontak" value="{{ $guide->kontak }}" placeholder="Kontak"
                                   class="w-40 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                            <span class="text-xs text-slate-500">{{ $guide->paket_wisata_count }} paket</span>
                            <button type="submit" class="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700">
                                Ubah
                            </button>
                        </form>
                        <form method="POST" action="{{ route('pengelola.tour-guide.destroy', $guide) }}"
                              onsubmit="return confirm('Hapus tour guide ini?')">
                            @csrf
                            @method('DELETE')
                            <button type="submit" class="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50">
                                Hapus
                            </button>
                        </form>
                    </div>
                @endforeach
            </div>
        </section>
    </div>
@endsection
