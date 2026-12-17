@extends('layouts.pengelola')

@section('title', 'Kelola Tempat Wisata - Nusaloka')
@section('header', 'Kelola Tempat Wisata')

@section('content')
    <div class="mb-4 flex items-center justify-between">
        <p class="text-sm text-slate-600">Daftar seluruh destinasi wisata beserta foto dan fasilitasnya.</p>
        <a href="{{ route('pengelola.tempat-wisata.create') }}"
           class="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
            + Tambah Destinasi
        </a>
    </div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead class="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        <th class="px-4 py-3">Destinasi</th>
                        <th class="px-4 py-3">Kota / Kategori</th>
                        <th class="px-4 py-3">HTM</th>
                        <th class="px-4 py-3">Rating</th>
                        <th class="px-4 py-3">Foto</th>
                        <th class="px-4 py-3 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    @forelse ($tempatWisataList as $item)
                        <tr>
                            <td class="px-4 py-3">
                                <p class="font-semibold text-slate-900">{{ $item->nama }}</p>
                                <p class="text-xs text-slate-500">{{ \Illuminate\Support\Str::limit($item->alamat, 60) }}</p>
                            </td>
                            <td class="px-4 py-3 text-xs">
                                <p class="font-medium text-slate-800">{{ $item->kota->nama_kota }}</p>
                                <p class="text-slate-500">{{ $item->kategori->nama_kategori }}</p>
                            </td>
                            <td class="px-4 py-3">Rp {{ number_format($item->htm, 0, ',', '.') }}</td>
                            <td class="px-4 py-3">{{ $item->rating ?? '-' }}</td>
                            <td class="px-4 py-3 text-xs">{{ $item->foto->count() }} foto</td>
                            <td class="px-4 py-3 text-right">
                                <div class="inline-flex items-center gap-2">
                                    <a href="{{ route('pengelola.tempat-wisata.edit', $item) }}"
                                       class="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                        Edit
                                    </a>
                                    <form method="POST" action="{{ route('pengelola.tempat-wisata.destroy', $item) }}"
                                          onsubmit="return confirm('Hapus tempat wisata ini?')">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" class="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50">
                                            Hapus
                                        </button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="6" class="px-4 py-8 text-center text-slate-500">Belum ada data tempat wisata.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

    <div class="mt-6">
        {{ $tempatWisataList->links() }}
    </div>
@endsection
