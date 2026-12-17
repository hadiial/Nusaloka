<?php

namespace App\Http\Controllers\Wisatawan;

use App\Http\Controllers\Controller;
use App\Models\Reservasi;
use Illuminate\Http\Request;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function index(Request $request): View
    {
        $userId = $request->user()->id;

        return view('wisatawan.dashboard', [
            'stats' => [
                'total' => Reservasi::where('wisatawan_id', $userId)->count(),
                'pending' => Reservasi::where('wisatawan_id', $userId)->where('status_reservasi', 'pending')->count(),
                'confirmed' => Reservasi::where('wisatawan_id', $userId)->where('status_reservasi', 'confirmed')->count(),
            ],
            'recentReservasi' => Reservasi::with(['paketWisata', 'pembayaranSimulasi'])
                ->where('wisatawan_id', $userId)
                ->latest()
                ->limit(5)
                ->get(),
        ]);
    }
}
