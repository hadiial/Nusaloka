@extends('layouts.pengelola')

@section('title', 'Kelola Paket Wisata - Nusaloka')
@section('header', 'Kelola Paket Wisata')

@section('content')
    <div class="mb-4 flex items-center justify-between">
        <p class="text-sm text-slate-600">Daftar paket wisata lengkap dengan kuota, tour guide, dan urutan destinasi.</p>
        <a href="{{ route('pengelola.paket-wisata.create') }}"
           class="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
            + Tambah Paket Wisata
        </a>
    </div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead class="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        <th class="px-4 py-3">Paket & Destinasi</th>
                        <th class="px-4 py-3">Tour Guide</th>
                        <th class="px-4 py-3">Harga Satuan</th>
                        <th class="px-4 py-3">Kuota</th>
                        <th class="px-4 py-3">Periode</th>
                        <th class="px-4 py-3 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    @forelse ($paketList as $paket)
                        <tr>
                            <td class="px-4 py-3">
                                <p class="font-semibold text-slate-900">{{ $paket->nama_paket }}</p>
                                <p class="mt-0.5 text-xs text-slate-500">
                                    {{ $paket->destinasi->map(fn ($d) => $d->pivot->urutan . '. ' . $d->nama)->implode(' → ') }}
                                </p>
                            </td>
                            <td class="px-4 py-3 text-xs">{{ $paket->tourGuide->nama }}</td>
                            <td class="px-4 py-3 font-semibold">Rp {{ number_format($paket->harga_satuan, 0, ',', '.') }}</td>
                            <td class="px-4 py-3 text-xs">{{ $paket->sisa_kuota }} / {{ $paket->kuota_total }}</td>
                            <td class="px-4 py-3 text-xs">
                                {{ $paket->tanggal_mulai->format('d M Y') }} – {{ $paket->tanggal_selesai->format('d M Y') }}
                            </td>
                            <td class="px-4 py-3 text-right">
                                <div class="inline-flex items-center gap-2">
                                    <a href="{{ route('pengelola.paket-wisata.edit', $paket) }}"
                                       class="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                        Edit
                                    </a>
                                    <form method="POST" action="{{ route('pengelola.paket-wisata.destroy', $paket) }}"
                                          onsubmit="return confirm('Hapus paket wisata ini?')">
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
                            <td colspan="6" class="px-4 py-8 text-center text-slate-500">Belum ada paket wisata.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

    <div class="mt-6">
        {{ $paketList->links() }}
    </div>
@endsection
