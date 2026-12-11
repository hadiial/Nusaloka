@extends('layouts.pengelola')

@section('title', 'Detail Reservasi #' . $reservasi->id . ' - Nusaloka')
@section('header', 'Detail Reservasi #' . $reservasi->id)

@section('content')
    <div class="mb-4">
        <a href="{{ route('pengelola.reservasi.index') }}" class="text-sm font-medium text-teal-700 hover:underline">
            &larr; Kembali ke Daftar Reservasi
        </a>
    </div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="text-base font-semibold text-slate-900">Informasi Reservasi</h2>
            <dl class="mt-4 space-y-2 text-sm">
                <div class="flex justify-between"><dt class="text-slate-500">Wisatawan</dt><dd class="font-semibold">{{ $reservasi->wisatawan->nama }} ({{ $reservasi->wisatawan->kontak ?? '-' }})</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Paket Wisata</dt><dd class="font-semibold">{{ $reservasi->paketWisata->nama_paket }}</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Tour Guide</dt><dd>{{ $reservasi->paketWisata->tourGuide->nama }}</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Tanggal Kunjungan</dt><dd>{{ $reservasi->tanggal_kunjungan->format('d M Y') }}</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Kuantitas</dt><dd>{{ $reservasi->kuantitas }} orang</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Harga Satuan (Snapshot)</dt><dd>Rp {{ number_format($reservasi->harga_satuan, 0, ',', '.') }}</dd></div>
                <div class="flex justify-between border-t border-slate-100 pt-2"><dt class="font-semibold text-slate-700">Total</dt><dd class="font-bold text-teal-700">Rp {{ number_format($reservasi->total, 0, ',', '.') }}</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Status Reservasi</dt><dd class="font-semibold">{{ $reservasi->status_reservasi }}</dd></div>
            </dl>

            @if ($reservasi->status_reservasi === 'pending')
                <form method="POST" action="{{ route('pengelola.reservasi.cancel', $reservasi) }}" class="mt-6"
                      onsubmit="return confirm('Batalkan reservasi ini dan kembalikan kuota paket?')">
                    @csrf
                    <button type="submit" class="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
                        Batalkan Reservasi
                    </button>
                </form>
            @endif
        </section>

        <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="text-base font-semibold text-slate-900">Data Pembayaran Simulasi</h2>
            @if ($reservasi->pembayaranSimulasi)
                <dl class="mt-4 space-y-2 text-sm">
                    <div class="flex justify-between"><dt class="text-slate-500">Metode Simulasi</dt><dd class="font-semibold">{{ $reservasi->pembayaranSimulasi->metode_simulasi }}</dd></div>
                    <div class="flex justify-between"><dt class="text-slate-500">Nominal</dt><dd class="font-semibold">Rp {{ number_format($reservasi->pembayaranSimulasi->nominal, 0, ',', '.') }}</dd></div>
                    <div class="flex justify-between"><dt class="text-slate-500">Status Pembayaran</dt><dd class="font-semibold text-emerald-700">{{ $reservasi->pembayaranSimulasi->status_pembayaran }}</dd></div>
                    <div class="flex justify-between"><dt class="text-slate-500">Waktu Bayar</dt><dd>{{ optional($reservasi->pembayaranSimulasi->waktu_bayar)->format('d M Y H:i') ?? '-' }}</dd></div>
                </dl>
            @else
                <p class="mt-4 text-sm text-slate-500">Belum ada transaksi pembayaran simulasi untuk reservasi ini.</p>
            @endif
        </section>
    </div>
@endsection
