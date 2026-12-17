@extends('layouts.wisatawan')

@section('title', 'Dashboard Wisatawan - Nusaloka')

@section('content')
    <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
            <h1 class="text-2xl font-bold text-slate-900">Halo, {{ auth()->user()->nama }}</h1>
            <p class="mt-1 text-sm text-slate-600">Pantau reservasi paket wisata Anda atau jelajahi destinasi baru di Nusaloka.</p>
        </div>
        <a href="{{ route('katalog.paket.index') }}"
           class="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
            Jelajahi Paket Wisata
        </a>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-medium text-slate-500">Total Reservasi</p>
            <p class="mt-2 text-2xl font-bold text-slate-900">{{ $stats['total'] }}</p>
        </div>
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-medium text-slate-500">Menunggu Pembayaran (Pending)</p>
            <p class="mt-2 text-2xl font-bold text-amber-600">{{ $stats['pending'] }}</p>
        </div>
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-medium text-slate-500">Terkonfirmasi (Confirmed)</p>
            <p class="mt-2 text-2xl font-bold text-emerald-700">{{ $stats['confirmed'] }}</p>
        </div>
    </div>

    <section class="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="flex items-center justify-between">
            <h2 class="text-base font-semibold text-slate-900">Reservasi Terbaru Anda</h2>
            <a href="{{ route('wisatawan.reservasi.index') }}" class="text-sm font-medium text-teal-700 hover:underline">Lihat semua</a>
        </div>

        @if ($recentReservasi->isEmpty())
            <p class="mt-4 text-sm text-slate-500">Anda belum memiliki reservasi paket wisata.</p>
        @else
            <div class="mt-4 overflow-x-auto">
                <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead class="text-xs uppercase text-slate-500">
                        <tr>
                            <th class="py-2 pr-4">ID</th>
                            <th class="py-2 pr-4">Paket Wisata</th>
                            <th class="py-2 pr-4">Tgl Kunjungan</th>
                            <th class="py-2 pr-4">Total</th>
                            <th class="py-2 pr-4">Status</th>
                            <th class="py-2">Aksi</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        @foreach ($recentReservasi as $res)
                            <tr>
                                <td class="py-2.5 pr-4 font-mono text-xs">#{{ $res->id }}</td>
                                <td class="py-2.5 pr-4 font-medium">{{ $res->paketWisata->nama_paket }}</td>
                                <td class="py-2.5 pr-4 text-xs">{{ $res->tanggal_kunjungan->format('d M Y') }}</td>
                                <td class="py-2.5 pr-4 font-semibold">Rp {{ number_format($res->total, 0, ',', '.') }}</td>
                                <td class="py-2.5 pr-4">{{ $res->status_reservasi }}</td>
                                <td class="py-2.5">
                                    <a href="{{ route('wisatawan.reservasi.show', $res) }}" class="text-teal-700 hover:underline">Detail</a>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </section>
@endsection
