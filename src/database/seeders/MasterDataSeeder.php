<?php

namespace Database\Seeders;

use App\Models\Fasilitas;
use App\Models\Kategori;
use App\Models\Kota;
use App\Models\TourGuide;
use Illuminate\Database\Seeder;

class MasterDataSeeder extends Seeder
{
    /**
     * Seed data master: kota, kategori, fasilitas, dan tour_guide.
     */
    public function run(): void
    {
        $kotaList = [
            'Bandung',
            'Yogyakarta',
            'Bali',
            'Malang',
            'Lombok',
        ];

        foreach ($kotaList as $namaKota) {
            Kota::firstOrCreate(['nama_kota' => $namaKota]);
        }

        $kategoriList = [
            'Alam',
            'Budaya',
            'Kuliner',
            'Edukasi',
            'Bahari',
        ];

        foreach ($kategoriList as $namaKategori) {
            Kategori::firstOrCreate(['nama_kategori' => $namaKategori]);
        }

        $fasilitasList = [
            'Area Parkir',
            'Toilet Bersih',
            'Mushola',
            'Pusat Informasi',
            'Warung/Kafe',
            'Spot Foto',
            'Akses Wi-Fi',
        ];

        foreach ($fasilitasList as $namaFasilitas) {
            Fasilitas::firstOrCreate(['nama_fasilitas' => $namaFasilitas]);
        }

        $tourGuides = [
            [
                'nama' => 'Raka Pratama',
                'kontak' => '081311223344',
            ],
            [
                'nama' => 'Dewi Lestari',
                'kontak' => '081355667788',
            ],
            [
                'nama' => 'Agus Setiawan',
                'kontak' => '081399887766',
            ],
        ];

        foreach ($tourGuides as $guide) {
            TourGuide::updateOrCreate(
                ['nama' => $guide['nama']],
                ['kontak' => $guide['kontak']]
            );
        }
    }
}
