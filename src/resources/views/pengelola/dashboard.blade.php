@extends('layouts.pengelola')

@section('title', 'Dashboard Pengelola - Nusaloka')
@section('header', 'Dashboard Pengelola')

@section('content')
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-medium text-slate-500">Tempat Wisata</p>
            <p class="mt-2 text-2xl font-bold text-slate-900">{{ $stats['tempat_wisata'] }}</p>
        </div>
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-medium text-slate-500">Paket Wisata</p>
            <p class="mt-2 text-2xl font-bold text-slate-900">{{ $stats['paket_wisata'] }}</p>
        </div>
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-medium text-slate-500">Tour Guide</p>
            <p class="mt-2 text-2xl font-bold text-slate-900">{{ $stats['tour_guide'] }}</p>
        </div>
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-medium text-slate-500">Reservasi Pending</p>
            <p class="mt-2 text-2xl font-bold text-amber-600">{{ $stats['reservasi_pending'] }}</p>
        </div>
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-medium text-slate-500">Reservasi Confirmed</p>
            <p class="mt-2 text-2xl font-bold text-emerald-700">{{ $stats['reservasi_confirmed'] }}</p>
        </div>
    </div>

    <section class="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="flex items-center justify-between">
            <h2 class="text-base font-semibold text-slate-900">Reservasi Terbaru</h2>
            <a href="{{ route('pengelola.reservasi.index') }}" class="text-sm font-medium text-teal-700 hover:underline">Lihat semua</a>
        </div>

        @if ($recentReservasi->isEmpty())
            <p class="mt-4 text-sm text-slate-500">Belum ada data reservasi.</p>
        @else
            <div class="mt-4 overflow-x-auto">
                <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead class="text-xs uppercase text-slate-500">
                        <tr>
                            <th class="py-2 pr-4">ID</th>
                            <th class="py-2 pr-4">Wisatawan</th>
                            <th class="py-2 pr-4">Paket Wisata</th>
                            <th class="py-2 pr-4">Total</th>
                            <th class="py-2 pr-4">Status</th>
                            <th class="py-2">Aksi</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        @foreach ($recentReservasi as $res)
                            <tr>
                                <td class="py-2.5 pr-4 font-mono text-xs">#{{ $res->id }}</td>
                                <td class="py-2.5 pr-4">{{ $res->wisatawan->nama }}</td>
                                <td class="py-2.5 pr-4">{{ $res->paketWisata->nama_paket }}</td>
                                <td class="py-2.5 pr-4 font-semibold">Rp {{ number_format($res->total, 0, ',', '.') }}</td>
                                <td class="py-2.5 pr-4">{{ $res->status_reservasi }}</td>
                                <td class="py-2.5">
                                    <a href="{{ route('pengelola.reservasi.show', $res) }}" class="text-teal-700 hover:underline">Detail</a>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </section>
@endsection
