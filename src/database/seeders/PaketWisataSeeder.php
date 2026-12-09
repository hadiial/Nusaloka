<?php

namespace Database\Seeders;

use App\Models\PaketWisata;
use App\Models\PaketWisataDestinasi;
use App\Models\TempatWisata;
use App\Models\TourGuide;
use App\Models\User;
use Illuminate\Database\Seeder;

class PaketWisataSeeder extends Seeder
{
    /**
     * Seed data paket_wisata beserta paket_wisata_destinasi berurutan.
     */
    public function run(): void
    {
        $pengelola = User::where('role', 'pengelola')->firstOrFail();
        $guideByNama = TourGuide::pluck('id', 'nama');
        $tempatByNama = TempatWisata::pluck('id', 'nama');

        $paketList = [
            [
                'nama_paket' => 'Jelajah Bandung Selatan & Braga 2H1M',
                'tour_guide' => 'Raka Pratama',
                'deskripsi' => 'Paket wisata akhir pekan menikmati kesejukan Kawah Putih Ciwidey dilanjutkan wisata kuliner dan foto di kawasan klasik Jalan Braga.',
                'harga_satuan' => 450000.00,
                'kuota_total' => 20,
                'sisa_kuota' => 20,
                'tanggal_mulai' => now()->addDays(7)->toDateString(),
                'tanggal_selesai' => now()->addDays(9)->toDateString(),
                'destinasi' => [
                    1 => 'Kawah Putih Ciwidey',
                    2 => 'Jalan Braga',
                ],
            ],
            [
                'nama_paket' => 'Wisata Budaya & Edukasi Yogyakarta 2H1M',
                'tour_guide' => 'Dewi Lestari',
                'deskripsi' => 'Perjalanan edukatif dan budaya mengunjungi kemegahan Candi Prambanan serta wahana sains interaktif di Taman Pintar Yogyakarta.',
                'harga_satuan' => 550000.00,
                'kuota_total' => 15,
                'sisa_kuota' => 15,
                'tanggal_mulai' => now()->addDays(14)->toDateString(),
                'tanggal_selesai' => now()->addDays(16)->toDateString(),
                'destinasi' => [
                    1 => 'Candi Prambanan',
                    2 => 'Taman Pintar Yogyakarta',
                ],
            ],
            [
                'nama_paket' => 'Eksplorasi Alam Bromo & Bahari Bali 4H3M',
                'tour_guide' => 'Agus Setiawan',
                'deskripsi' => 'Paket petualangan lintas Jawa Timur dan Bali, diawali berburu matahari terbit di Gunung Bromo lalu bersantai menikmati senja di Pantai Kuta.',
                'harga_satuan' => 1250000.00,
                'kuota_total' => 12,
                'sisa_kuota' => 12,
                'tanggal_mulai' => now()->addDays(21)->toDateString(),
                'tanggal_selesai' => now()->addDays(24)->toDateString(),
                'destinasi' => [
                    1 => 'Gunung Bromo',
                    2 => 'Pantai Kuta',
                ],
            ],
        ];

        foreach ($paketList as $item) {
            $paket = PaketWisata::updateOrCreate(
                ['nama_paket' => $item['nama_paket']],
                [
                    'pengelola_id' => $pengelola->id,
                    'tour_guide_id' => $guideByNama[$item['tour_guide']],
                    'deskripsi' => $item['deskripsi'],
                    'harga_satuan' => $item['harga_satuan'],
                    'kuota_total' => $item['kuota_total'],
                    'sisa_kuota' => $item['sisa_kuota'],
                    'tanggal_mulai' => $item['tanggal_mulai'],
                    'tanggal_selesai' => $item['tanggal_selesai'],
                ]
            );

            foreach ($item['destinasi'] as $urutan => $namaTempat) {
                PaketWisataDestinasi::updateOrCreate(
                    [
                        'paket_wisata_id' => $paket->id,
                        'tempat_wisata_id' => $tempatByNama[$namaTempat],
                    ],
                    [
                        'urutan' => $urutan,
                    ]
                );
            }
        }
    }
}
