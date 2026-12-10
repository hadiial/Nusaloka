@extends('layouts.wisatawan')

@section('title', 'Reservasi Saya - Nusaloka')

@section('content')
    <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
            <h1 class="text-2xl font-bold text-slate-900">Reservasi Saya</h1>
            <p class="mt-1 text-sm text-slate-600">Daftar riwayat pemesanan paket wisata milik akun Anda.</p>
        </div>
        <a href="{{ route('katalog.paket.index') }}"
           class="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
            + Pesan Paket Baru
        </a>
    </div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead class="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        <th class="px-4 py-3">ID</th>
                        <th class="px-4 py-3">Paket Wisata</th>
                        <th class="px-4 py-3">Tanggal Kunjungan</th>
                        <th class="px-4 py-3">Qty & Harga</th>
                        <th class="px-4 py-3">Status</th>
                        <th class="px-4 py-3 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    @forelse ($reservasiList as $res)
                        <tr>
                            <td class="px-4 py-3 font-mono text-xs">#{{ $res->id }}</td>
                            <td class="px-4 py-3">
                                <p class="font-semibold text-slate-900">{{ $res->paketWisata->nama_paket }}</p>
                                <p class="text-xs text-slate-500">Guide: {{ $res->paketWisata->tourGuide->nama }}</p>
                            </td>
                            <td class="px-4 py-3 text-xs">{{ $res->tanggal_kunjungan->format('d M Y') }}</td>
                            <td class="px-4 py-3 text-xs">
                                <p>{{ $res->kuantitas }} x Rp {{ number_format($res->harga_satuan, 0, ',', '.') }}</p>
                                <p class="font-bold text-slate-900">Rp {{ number_format($res->total, 0, ',', '.') }}</p>
                            </td>
                            <td class="px-4 py-3">
                                <span class="rounded-full px-2.5 py-0.5 text-xs font-semibold
                                    {{ $res->status_reservasi === 'confirmed' ? 'bg-emerald-50 text-emerald-700' : ($res->status_reservasi === 'cancelled' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700') }}">
                                    {{ $res->status_reservasi }}
                                </span>
                            </td>
                            <td class="px-4 py-3 text-right">
                                <a href="{{ route('wisatawan.reservasi.show', $res) }}"
                                   class="rounded-lg border border-teal-700 px-3 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50">
                                    Detail
                                </a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="6" class="px-4 py-8 text-center text-slate-500">Belum ada reservasi.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

    <div class="mt-6">
        {{ $reservasiList->links() }}
    </div>
@endsection
