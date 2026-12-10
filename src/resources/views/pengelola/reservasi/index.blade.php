@extends('layouts.pengelola')

@section('title', 'Pantau Reservasi & Pembayaran - Nusaloka')
@section('header', 'Reservasi & Simulasi Pembayaran')

@section('content')
    <form method="GET" action="{{ route('pengelola.reservasi.index') }}" class="mb-6 flex flex-wrap items-center gap-3">
        <select name="status" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Semua Status</option>
            <option value="pending" @selected($statusFilter === 'pending')>Pending</option>
            <option value="confirmed" @selected($statusFilter === 'confirmed')>Confirmed</option>
            <option value="cancelled" @selected($statusFilter === 'cancelled')>Cancelled</option>
        </select>
        <button type="submit" class="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
            Filter
        </button>
    </form>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead class="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        <th class="px-4 py-3">ID</th>
                        <th class="px-4 py-3">Wisatawan</th>
                        <th class="px-4 py-3">Paket Wisata</th>
                        <th class="px-4 py-3">Tgl Kunjungan</th>
                        <th class="px-4 py-3">Qty & Total</th>
                        <th class="px-4 py-3">Status</th>
                        <th class="px-4 py-3">Pembayaran</th>
                        <th class="px-4 py-3 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    @forelse ($reservasiList as $res)
                        <tr>
                            <td class="px-4 py-3 font-mono text-xs">#{{ $res->id }}</td>
                            <td class="px-4 py-3">
                                <p class="font-semibold text-slate-900">{{ $res->wisatawan->nama }}</p>
                                <p class="text-xs text-slate-500">{{ $res->wisatawan->email }}</p>
                            </td>
                            <td class="px-4 py-3">{{ $res->paketWisata->nama_paket }}</td>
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
                            <td class="px-4 py-3 text-xs">
                                @if ($res->pembayaranSimulasi)
                                    {{ $res->pembayaranSimulasi->metode_simulasi }} ({{ $res->pembayaranSimulasi->status_pembayaran }})
                                @else
                                    <span class="text-slate-400">Belum bayar</span>
                                @endif
                            </td>
                            <td class="px-4 py-3 text-right">
                                <a href="{{ route('pengelola.reservasi.show', $res) }}" class="text-xs font-semibold text-teal-700 hover:underline">
                                    Detail
                                </a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="8" class="px-4 py-8 text-center text-slate-500">Belum ada data reservasi.</td>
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
