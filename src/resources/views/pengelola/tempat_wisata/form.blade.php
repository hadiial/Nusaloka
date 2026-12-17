@extends('layouts.pengelola')

@php
    $isEdit = $tempatWisata->exists;
@endphp

@section('title', ($isEdit ? 'Edit' : 'Tambah') . ' Tempat Wisata - Nusaloka')
@section('header', ($isEdit ? 'Edit' : 'Tambah') . ' Tempat Wisata')

@section('content')
    <div class="mb-4">
        <a href="{{ route('pengelola.tempat-wisata.index') }}" class="text-sm font-medium text-teal-700 hover:underline">
            &larr; Kembali ke Daftar Tempat Wisata
        </a>
    </div>

    <form method="POST"
          action="{{ $isEdit ? route('pengelola.tempat-wisata.update', $tempatWisata) : route('pengelola.tempat-wisata.store') }}"
          enctype="multipart/form-data"
          class="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        @csrf
        @if ($isEdit)
            @method('PUT')
        @endif

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
                <label for="nama" class="block text-sm font-medium text-slate-700">Nama Tempat Wisata</label>
                <input id="nama" type="text" name="nama" value="{{ old('nama', $tempatWisata->nama) }}" required
                       class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                @error('nama') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>

            <div>
                <label for="link_gmaps" class="block text-sm font-medium text-slate-700">Link Google Maps (Opsional)</label>
                <input id="link_gmaps" type="url" name="link_gmaps" value="{{ old('link_gmaps', $tempatWisata->link_gmaps) }}"
                       placeholder="https://maps.google.com/..."
                       class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                @error('link_gmaps') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>

            <div>
                <label for="kota_id" class="block text-sm font-medium text-slate-700">Kota</label>
                <select id="kota_id" name="kota_id" required class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    <option value="">-- Pilih Kota --</option>
                    @foreach ($kotaList as $kota)
                        <option value="{{ $kota->id }}" @selected((string) old('kota_id', $tempatWisata->kota_id) === (string) $kota->id)>
                            {{ $kota->nama_kota }}
                        </option>
                    @endforeach
                </select>
                @error('kota_id') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>

            <div>
                <label for="kategori_id" class="block text-sm font-medium text-slate-700">Kategori</label>
                <select id="kategori_id" name="kategori_id" required class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    <option value="">-- Pilih Kategori --</option>
                    @foreach ($kategoriList as $kategori)
                        <option value="{{ $kategori->id }}" @selected((string) old('kategori_id', $tempatWisata->kategori_id) === (string) $kategori->id)>
                            {{ $kategori->nama_kategori }}
                        </option>
                    @endforeach
                </select>
                @error('kategori_id') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>

            <div>
                <label for="htm" class="block text-sm font-medium text-slate-700">HTM (Rp)</label>
                <input id="htm" type="number" step="0.01" min="0" name="htm" value="{{ old('htm', $tempatWisata->htm ?? 0) }}" required
                       class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                @error('htm') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>

            <div>
                <label for="rating" class="block text-sm font-medium text-slate-700">Rating (0.0 - 5.0)</label>
                <input id="rating" type="number" step="0.1" min="0" max="5" name="rating" value="{{ old('rating', $tempatWisata->rating) }}"
                       class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                @error('rating') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>
        </div>

        <div>
            <label for="alamat" class="block text-sm font-medium text-slate-700">Alamat Lengkap</label>
            <textarea id="alamat" name="alamat" rows="2" required
                      class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">{{ old('alamat', $tempatWisata->alamat) }}</textarea>
            @error('alamat') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
        </div>

        <div>
            <label for="deskripsi" class="block text-sm font-medium text-slate-700">Deskripsi</label>
            <textarea id="deskripsi" name="deskripsi" rows="4"
                      class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">{{ old('deskripsi', $tempatWisata->deskripsi) }}</textarea>
            @error('deskripsi') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
        </div>

        <div>
            <span class="block text-sm font-medium text-slate-700">Fasilitas</span>
            @php
                $checkedFasilitas = old('fasilitas', $selectedFasilitas);
            @endphp
            <div class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                @foreach ($fasilitasList as $fas)
                    <label class="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
                        <input type="checkbox" name="fasilitas[]" value="{{ $fas->id }}"
                               @checked(in_array($fas->id, $checkedFasilitas))>
                        <span>{{ $fas->nama_fasilitas }}</span>
                    </label>
                @endforeach
            </div>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
                <label for="foto" class="block text-sm font-medium text-slate-700">Upload Foto Baru (JPG/PNG/WEBP, maks 2MB per file)</label>
                <input id="foto" type="file" name="foto[]" multiple accept=".jpg,.jpeg,.png,.webp"
                       class="mt-1 block w-full text-sm text-slate-600">
                @error('foto') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
                @error('foto.*') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>
            <div>
                <label for="keterangan_foto" class="block text-sm font-medium text-slate-700">Keterangan Foto Baru (Opsional)</label>
                <input id="keterangan_foto" type="text" name="keterangan_foto" value="{{ old('keterangan_foto') }}"
                       class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
            </div>
        </div>

        <div class="pt-2">
            <button type="submit" class="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
                {{ $isEdit ? 'Simpan Perubahan' : 'Tambah Tempat Wisata' }}
            </button>
        </div>
    </form>

    @if ($isEdit && $tempatWisata->foto->isNotEmpty())
        <section class="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="text-base font-semibold text-slate-900">Foto Tersimpan</h2>
            <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                @foreach ($tempatWisata->foto as $foto)
                    <div class="overflow-hidden rounded-lg border border-slate-200">
                        <img src="{{ $foto->url_foto }}" alt="{{ $foto->keterangan ?? $tempatWisata->nama }}" class="h-40 w-full object-cover">
                        <div class="flex items-center justify-between gap-2 p-3 text-xs">
                            <span class="truncate text-slate-600">{{ $foto->keterangan ?? '-' }}</span>
                            <form method="POST" action="{{ route('pengelola.tempat-wisata.foto.destroy', [$tempatWisata, $foto]) }}"
                                  onsubmit="return confirm('Hapus foto ini?')">
                                @csrf
                                @method('DELETE')
                                <button type="submit" class="font-semibold text-red-600 hover:underline">Hapus</button>
                            </form>
                        </div>
                    </div>
                @endforeach
            </div>
        </section>
    @endif
@endsection
