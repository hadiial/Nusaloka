<?php

namespace App\Http\Controllers\Pengelola;

use App\Http\Controllers\Controller;
use App\Models\PaketWisata;
use App\Models\Reservasi;
use App\Models\TempatWisata;
use App\Models\TourGuide;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function index(): View
    {
        return view('pengelola.dashboard', [
            'stats' => [
                'tempat_wisata' => TempatWisata::count(),
                'paket_wisata' => PaketWisata::count(),
                'tour_guide' => TourGuide::count(),
                'reservasi_pending' => Reservasi::where('status_reservasi', 'pending')->count(),
                'reservasi_confirmed' => Reservasi::where('status_reservasi', 'confirmed')->count(),
            ],
            'recentReservasi' => Reservasi::with(['wisatawan', 'paketWisata'])
                ->latest()
                ->limit(5)
                ->get(),
        ]);
    }
}
