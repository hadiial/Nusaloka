@extends('layouts.wisatawan')

@section('title', 'Detail Reservasi #' . $reservasi->id . ' - Nusaloka')

@section('content')
    <div class="mb-4">
        <a href="{{ route('wisatawan.reservasi.index') }}" class="text-sm font-medium text-teal-700 hover:underline">
            &larr; Kembali ke Reservasi Saya
        </a>
    </div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div class="flex items-center justify-between">
                <h1 class="text-xl font-bold text-slate-900">Reservasi #{{ $reservasi->id }}</h1>
                <span class="rounded-full px-3 py-1 text-xs font-semibold
                    {{ $reservasi->status_reservasi === 'confirmed' ? 'bg-emerald-50 text-emerald-700' : ($reservasi->status_reservasi === 'cancelled' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700') }}">
                    {{ strtoupper($reservasi->status_reservasi) }}
                </span>
            </div>

            <dl class="mt-5 space-y-2.5 text-sm">
                <div class="flex justify-between"><dt class="text-slate-500">Paket Wisata</dt><dd class="font-semibold">{{ $reservasi->paketWisata->nama_paket }}</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Tour Guide</dt><dd>{{ $reservasi->paketWisata->tourGuide->nama }} ({{ $reservasi->paketWisata->tourGuide->kontak ?? '-' }})</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Tanggal Kunjungan</dt><dd>{{ $reservasi->tanggal_kunjungan->format('d M Y') }}</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Jumlah Peserta</dt><dd>{{ $reservasi->kuantitas }} orang</dd></div>
                <div class="flex justify-between"><dt class="text-slate-500">Harga Satuan (Snapshot)</dt><dd>Rp {{ number_format($reservasi->harga_satuan, 0, ',', '.') }}</dd></div>
                <div class="flex justify-between border-t border-slate-100 pt-2.5">
                    <dt class="font-semibold text-slate-700">Total Pembayaran</dt>
                    <dd class="text-base font-bold text-teal-700">Rp {{ number_format($reservasi->total, 0, ',', '.') }}</dd>
                </div>
            </dl>

            <div class="mt-6 border-t border-slate-100 pt-4">
                <h2 class="text-sm font-semibold text-slate-900">Rute Destinasi</h2>
                <ol class="mt-2 list-inside list-decimal space-y-1 text-xs text-slate-600">
                    @foreach ($reservasi->paketWisata->destinasi as $dest)
                        <li>{{ $dest->nama }} ({{ $dest->kota->nama_kota }})</li>
                    @endforeach
                </ol>
            </div>
        </section>

        <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="text-lg font-semibold text-slate-900">Simulasi Pembayaran</h2>

            @if ($reservasi->status_reservasi === 'pending')
                <p class="mt-1 text-sm text-slate-600">Pilih metode simulasi untuk menyelesaikan pembayaran sebesar <strong>Rp {{ number_format($reservasi->total, 0, ',', '.') }}</strong>.</p>

                <form method="POST" action="{{ route('wisatawan.reservasi.bayar', $reservasi) }}" class="mt-5 space-y-4">
                    @csrf
                    <div>
                        <label for="metode_simulasi" class="block text-sm font-medium text-slate-700">Metode Pembayaran Simulasi</label>
                        <select id="metode_simulasi" name="metode_simulasi" required
                                class="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                            <option value="">-- Pilih Metode --</option>
                            @foreach ($metodeList as $metode)
                                <option value="{{ $metode }}" @selected(old('metode_simulasi') === $metode)>{{ $metode }}</option>
                            @endforeach
                        </select>
                        @error('metode_simulasi')
                            <p class="mt-1 text-xs text-red-600">{{ $message }}</p>
                        @enderror
                    </div>

                    <button type="submit"
                            class="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
                        Bayar Sekarang (Simulasi)
                    </button>
                </form>

                <div class="mt-6 border-t border-slate-100 pt-5">
                    <form method="POST" action="{{ route('wisatawan.reservasi.batal', $reservasi) }}"
                          onsubmit="return confirm('Batalkan reservasi ini? Kuota paket akan dikembalikan.')">
                        @csrf
                        <button type="submit"
                                class="w-full rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
                            Batalkan Reservasi
                        </button>
                    </form>
                </div>
            @elseif ($reservasi->status_reservasi === 'confirmed' && $reservasi->pembayaranSimulasi)
                <div class="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                    Pembayaran telah terkonfirmasi.
                </div>
                <dl class="mt-4 space-y-2 text-sm">
                    <div class="flex justify-between"><dt class="text-slate-500">Metode</dt><dd class="font-semibold">{{ $reservasi->pembayaranSimulasi->metode_simulasi }}</dd></div>
                    <div class="flex justify-between"><dt class="text-slate-500">Nominal</dt><dd class="font-semibold">Rp {{ number_format($reservasi->pembayaranSimulasi->nominal, 0, ',', '.') }}</dd></div>
                    <div class="flex justify-between"><dt class="text-slate-500">Status</dt><dd class="font-semibold text-emerald-700">{{ $reservasi->pembayaranSimulasi->status_pembayaran }}</dd></div>
                    <div class="flex justify-between"><dt class="text-slate-500">Waktu Bayar</dt><dd>{{ optional($reservasi->pembayaranSimulasi->waktu_bayar)->format('d M Y H:i') ?? '-' }}</dd></div>
                </dl>
            @else
                <div class="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    Reservasi ini telah dibatalkan. Kuota telah dikembalikan ke paket wisata.
                </div>
            @endif
        </section>
    </div>
@endsection
