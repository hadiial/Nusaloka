<?php

namespace App\Http\Controllers\Pengelola;

use App\Http\Controllers\Controller;
use App\Models\PaketWisata;
use App\Models\Reservasi;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;

class ReservasiController extends Controller
{
    public function index(Request $request): View
    {
        $validated = $request->validate([
            'status' => ['nullable', 'in:pending,confirmed,cancelled'],
        ]);

        $query = Reservasi::with(['wisatawan', 'paketWisata', 'pembayaranSimulasi'])
            ->latest();

        if (! empty($validated['status'])) {
            $query->where('status_reservasi', $validated['status']);
        }

        return view('pengelola.reservasi.index', [
            'reservasiList' => $query->paginate(12)->withQueryString(),
            'statusFilter' => $validated['status'] ?? '',
        ]);
    }

    public function show(Reservasi $reservasi): View
    {
        $reservasi->load([
            'wisatawan',
            'paketWisata.tourGuide',
            'paketWisata.destinasi.kota',
            'pembayaranSimulasi',
        ]);

        return view('pengelola.reservasi.show', [
            'reservasi' => $reservasi,
        ]);
    }

    public function cancel(Reservasi $reservasi): RedirectResponse
    {
        $result = DB::transaction(function () use ($reservasi): string {
            $lockedReservasi = Reservasi::whereKey($reservasi->id)->lockForUpdate()->firstOrFail();

            if ($lockedReservasi->status_reservasi === 'cancelled') {
                return 'already_cancelled';
            }

            if ($lockedReservasi->status_reservasi === 'confirmed') {
                return 'already_confirmed';
            }

            $lockedPaket = PaketWisata::whereKey($lockedReservasi->paket_wisata_id)
                ->lockForUpdate()
                ->firstOrFail();

            $lockedPaket->increment('sisa_kuota', $lockedReservasi->kuantitas);
            $lockedReservasi->update(['status_reservasi' => 'cancelled']);

            return 'cancelled';
        });

        if ($result === 'already_cancelled') {
            return back()->with('error', 'Reservasi sudah dibatalkan sebelumnya.');
        }

        if ($result === 'already_confirmed') {
            return back()->with('error', 'Reservasi yang sudah dikonfirmasi tidak dapat dibatalkan.');
        }

        return back()->with('status', 'Reservasi berhasil dibatalkan dan kuota paket telah dikembalikan.');
    }
}
