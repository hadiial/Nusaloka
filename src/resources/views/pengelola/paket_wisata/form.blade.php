@extends('layouts.pengelola')

@php
    $isEdit = $paketWisata->exists;
    $destinasiRows = old('destinasi', $selectedDestinasi ?: [['tempat_wisata_id' => '', 'urutan' => 1]]);
@endphp

@section('title', ($isEdit ? 'Edit' : 'Tambah') . ' Paket Wisata - Nusaloka')
@section('header', ($isEdit ? 'Edit' : 'Tambah') . ' Paket Wisata')

@section('content')
    <div class="mb-4">
        <a href="{{ route('pengelola.paket-wisata.index') }}" class="text-sm font-medium text-teal-700 hover:underline">
            &larr; Kembali ke Daftar Paket Wisata
        </a>
    </div>

    <form method="POST"
          action="{{ $isEdit ? route('pengelola.paket-wisata.update', $paketWisata) : route('pengelola.paket-wisata.store') }}"
          class="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        @csrf
        @if ($isEdit)
            @method('PUT')
        @endif

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
                <label for="nama_paket" class="block text-sm font-medium text-slate-700">Nama Paket</label>
                <input id="nama_paket" type="text" name="nama_paket" value="{{ old('nama_paket', $paketWisata->nama_paket) }}" required
                       class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                @error('nama_paket') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>

            <div>
                <label for="tour_guide_id" class="block text-sm font-medium text-slate-700">Tour Guide</label>
                <select id="tour_guide_id" name="tour_guide_id" required class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    <option value="">-- Pilih Tour Guide --</option>
                    @foreach ($tourGuides as $guide)
                        <option value="{{ $guide->id }}" @selected((string) old('tour_guide_id', $paketWisata->tour_guide_id) === (string) $guide->id)>
                            {{ $guide->nama }} ({{ $guide->kontak ?? '-' }})
                        </option>
                    @endforeach
                </select>
                @error('tour_guide_id') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>

            <div>
                <label for="harga_satuan" class="block text-sm font-medium text-slate-700">Harga Satuan (Rp)</label>
                <input id="harga_satuan" type="number" step="0.01" min="0" name="harga_satuan"
                       value="{{ old('harga_satuan', $paketWisata->harga_satuan) }}" required
                       class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                @error('harga_satuan') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>

            <div>
                <label for="kuota_total" class="block text-sm font-medium text-slate-700">Kuota Total</label>
                <input id="kuota_total" type="number" min="1" name="kuota_total"
                       value="{{ old('kuota_total', $paketWisata->kuota_total ?? 10) }}" required
                       class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                @if ($isEdit)
                    <p class="mt-1 text-xs text-slate-500">Sisa kuota saat ini: {{ $paketWisata->sisa_kuota }}</p>
                @endif
                @error('kuota_total') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>

            <div>
                <label for="tanggal_mulai" class="block text-sm font-medium text-slate-700">Tanggal Mulai</label>
                <input id="tanggal_mulai" type="date" name="tanggal_mulai"
                       value="{{ old('tanggal_mulai', optional($paketWisata->tanggal_mulai)->toDateString()) }}" required
                       class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                @error('tanggal_mulai') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>

            <div>
                <label for="tanggal_selesai" class="block text-sm font-medium text-slate-700">Tanggal Selesai</label>
                <input id="tanggal_selesai" type="date" name="tanggal_selesai"
                       value="{{ old('tanggal_selesai', optional($paketWisata->tanggal_selesai)->toDateString()) }}" required
                       class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                @error('tanggal_selesai') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            </div>
        </div>

        <div>
            <label for="deskripsi" class="block text-sm font-medium text-slate-700">Deskripsi Paket</label>
            <textarea id="deskripsi" name="deskripsi" rows="3"
                      class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">{{ old('deskripsi', $paketWisata->deskripsi) }}</textarea>
            @error('deskripsi') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
        </div>

        <div>
            <div class="flex items-center justify-between">
                <label class="block text-sm font-medium text-slate-700">Daftar Destinasi Berurutan</label>
                <button type="button" id="add-destinasi-row"
                        class="rounded-lg border border-teal-700 px-3 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50">
                    + Tambah Baris Destinasi
                </button>
            </div>
            @error('destinasi') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror
            @error('destinasi.*.tempat_wisata_id') <p class="mt-1 text-xs text-red-600">{{ $message }}</p> @enderror

            <div id="destinasi-container" class="mt-3 space-y-2">
                @foreach ($destinasiRows as $idx => $row)
                    <div class="destinasi-row flex flex-wrap items-center gap-2">
                        <input type="number" min="1" name="destinasi[{{ $idx }}][urutan]"
                               value="{{ $row['urutan'] ?? ($idx + 1) }}" required
                               class="w-20 rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Urutan">
                        <select name="destinasi[{{ $idx }}][tempat_wisata_id]" required
                                class="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm">
                            <option value="">-- Pilih Tempat Wisata --</option>
                            @foreach ($tempatWisataList as $tw)
                                <option value="{{ $tw->id }}" @selected((string) ($row['tempat_wisata_id'] ?? '') === (string) $tw->id)>
                                    {{ $tw->nama }} ({{ $tw->kota->nama_kota }})
                                </option>
                            @endforeach
                        </select>
                        <button type="button" class="remove-destinasi-row rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">
                            Hapus
                        </button>
                    </div>
                @endforeach
            </div>
        </div>

        <div class="pt-2">
            <button type="submit" class="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
                {{ $isEdit ? 'Simpan Perubahan' : 'Tambah Paket Wisata' }}
            </button>
        </div>
    </form>

    <template id="destinasi-row-template">
        <div class="destinasi-row flex flex-wrap items-center gap-2">
            <input type="number" min="1" name="destinasi[__INDEX__][urutan]" value="__URUTAN__" required
                   class="w-20 rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Urutan">
            <select name="destinasi[__INDEX__][tempat_wisata_id]" required
                    class="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <option value="">-- Pilih Tempat Wisata --</option>
                @foreach ($tempatWisataList as $tw)
                    <option value="{{ $tw->id }}">{{ $tw->nama }} ({{ $tw->kota->nama_kota }})</option>
                @endforeach
            </select>
            <button type="button" class="remove-destinasi-row rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">
                Hapus
            </button>
        </div>
    </template>

    <script>
        (function () {
            const container = document.getElementById('destinasi-container');
            const template = document.getElementById('destinasi-row-template');
            const addBtn = document.getElementById('add-destinasi-row');
            let nextIndex = container.querySelectorAll('.destinasi-row').length;

            addBtn.addEventListener('click', function () {
                const html = template.innerHTML
                    .replaceAll('__INDEX__', String(nextIndex))
                    .replaceAll('__URUTAN__', String(container.querySelectorAll('.destinasi-row').length + 1));
                const wrapper = document.createElement('div');
                wrapper.innerHTML = html.trim();
                container.appendChild(wrapper.firstChild);
                nextIndex++;
            });

            container.addEventListener('click', function (event) {
                if (event.target.classList.contains('remove-destinasi-row')) {
                    if (container.querySelectorAll('.destinasi-row').length > 1) {
                        event.target.closest('.destinasi-row').remove();
                    }
                }
            });
        })();
    </script>
@endsection
