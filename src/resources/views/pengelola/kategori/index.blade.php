@extends('layouts.pengelola')

@section('title', 'Kelola Kategori - Nusaloka')
@section('header', 'Kelola Data Kategori')

@section('content')
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="text-base font-semibold text-slate-900">Tambah Kategori</h2>
            <form method="POST" action="{{ route('pengelola.kategori.store') }}" class="mt-4 space-y-3">
                @csrf
                <div>
                    <label for="nama_kategori" class="block text-sm font-medium text-slate-700">Nama Kategori</label>
                    <input id="nama_kategori" type="text" name="nama_kategori" value="{{ old('nama_kategori') }}" required
                           class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    @error('nama_kategori')
                        <p class="mt-1 text-xs text-red-600">{{ $message }}</p>
                    @enderror
                </div>
                <button type="submit" class="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
                    Simpan
                </button>
            </form>
        </section>

        <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 class="text-base font-semibold text-slate-900">Daftar Kategori ({{ $kategoriList->count() }})</h2>
            <div class="mt-4 space-y-3">
                @foreach ($kategoriList as $kategori)
                    <div class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                        <form method="POST" action="{{ route('pengelola.kategori.update', $kategori) }}" class="flex flex-1 items-center gap-2">
                            @csrf
                            @method('PUT')
                            <input type="text" name="nama_kategori" value="{{ $kategori->nama_kategori }}" required
                                   class="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                            <span class="text-xs text-slate-500">{{ $kategori->tempat_wisata_count }} destinasi</span>
                            <button type="submit" class="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700">
                                Ubah
                            </button>
                        </form>
                        <form method="POST" action="{{ route('pengelola.kategori.destroy', $kategori) }}"
                              onsubmit="return confirm('Hapus kategori ini?')">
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
