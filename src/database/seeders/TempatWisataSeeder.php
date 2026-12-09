<?php

namespace Database\Seeders;

use App\Models\Fasilitas;
use App\Models\FotoTempatWisata;
use App\Models\Kategori;
use App\Models\Kota;
use App\Models\TempatWisata;
use Illuminate\Database\Seeder;

class TempatWisataSeeder extends Seeder
{
    /**
     * Seed data tempat_wisata beserta foto_tempat_wisata dan tempat_wisata_fasilitas.
     */
    public function run(): void
    {
        $kotaByNama = Kota::pluck('id', 'nama_kota');
        $kategoriByNama = Kategori::pluck('id', 'nama_kategori');
        $fasilitasByNama = Fasilitas::pluck('id', 'nama_fasilitas');

        $destinasiList = [
            [
                'kota' => 'Bandung',
                'kategori' => 'Alam',
                'nama' => 'Kawah Putih Ciwidey',
                'alamat' => 'Jl. Raya Soreang - Ciwidey Km. 25, Sugihmukti, Pasirjambu, Kabupaten Bandung, Jawa Barat',
                'link_gmaps' => 'https://maps.google.com/?q=Kawah+Putih+Ciwidey',
                'deskripsi' => 'Danau kawah vulkanik dengan air berwarna putih kehijauan yang dikelilingi pegunungan sejuk di Bandung Selatan.',
                'htm' => 28000.00,
                'rating' => 4.7,
                'foto' => [
                    [
                        'url_foto' => 'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=1200&q=80',
                        'keterangan' => 'Pemandangan danau Kawah Putih Ciwidey di pagi hari',
                    ],
                    [
                        'url_foto' => 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
                        'keterangan' => 'Jalur dermaga kayu menuju tepi kawah',
                    ],
                ],
                'fasilitas' => ['Area Parkir', 'Toilet Bersih', 'Mushola', 'Pusat Informasi', 'Spot Foto'],
            ],
            [
                'kota' => 'Bandung',
                'kategori' => 'Kuliner',
                'nama' => 'Jalan Braga',
                'alamat' => 'Jl. Braga, Sumur Bandung, Kota Bandung, Jawa Barat',
                'link_gmaps' => 'https://maps.google.com/?q=Jalan+Braga+Bandung',
                'deskripsi' => 'Kawasan ikonik bergaya arsitektur kolonial dengan deretan kafe, kuliner legendaris, galeri seni, dan spot foto estetik.',
                'htm' => 0.00,
                'rating' => 4.6,
                'foto' => [
                    [
                        'url_foto' => 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
                        'keterangan' => 'Suasana deretan kafe dan bangunan klasik di Jalan Braga',
                    ],
                ],
                'fasilitas' => ['Area Parkir', 'Warung/Kafe', 'Spot Foto', 'Akses Wi-Fi'],
            ],
            [
                'kota' => 'Yogyakarta',
                'kategori' => 'Budaya',
                'nama' => 'Candi Prambanan',
                'alamat' => 'Jl. Raya Solo - Yogyakarta No. 16, Kranggan, Bokoharjo, Prambanan, Sleman, DI Yogyakarta',
                'link_gmaps' => 'https://maps.google.com/?q=Candi+Prambanan+Yogyakarta',
                'deskripsi' => 'Kompleks candi Hindu terbesar di Indonesia yang ditetapkan sebagai Situs Warisan Dunia UNESCO dengan relief kisah Ramayana.',
                'htm' => 50000.00,
                'rating' => 4.8,
                'foto' => [
                    [
                        'url_foto' => 'https://images.unsplash.com/photo-1584810359583-96fc3448beaa?auto=format&fit=crop&w=1200&q=80',
                        'keterangan' => 'Kompleks utama Candi Prambanan saat sore hari',
                    ],
                    [
                        'url_foto' => 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1200&q=80',
                        'keterangan' => 'Detail arsitektur batu candi Prambanan',
                    ],
                ],
                'fasilitas' => ['Area Parkir', 'Toilet Bersih', 'Mushola', 'Pusat Informasi', 'Spot Foto'],
            ],
            [
                'kota' => 'Yogyakarta',
                'kategori' => 'Edukasi',
                'nama' => 'Taman Pintar Yogyakarta',
                'alamat' => 'Jl. Panembahan Senopati No. 1-3, Ngupasan, Gondomanan, Kota Yogyakarta, DI Yogyakarta',
                'link_gmaps' => 'https://maps.google.com/?q=Taman+Pintar+Yogyakarta',
                'deskripsi' => 'Wahana wisata edukasi sains dan teknologi interaktif untuk pelajar serta keluarga di pusat Kota Yogyakarta.',
                'htm' => 24000.00,
                'rating' => 4.5,
                'foto' => [
                    [
                        'url_foto' => 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1200&q=80',
                        'keterangan' => 'Area pameran edukasi interaktif Taman Pintar',
                    ],
                ],
                'fasilitas' => ['Area Parkir', 'Toilet Bersih', 'Mushola', 'Pusat Informasi', 'Akses Wi-Fi'],
            ],
            [
                'kota' => 'Bali',
                'kategori' => 'Bahari',
                'nama' => 'Pantai Kuta',
                'alamat' => 'Jl. Pantai Kuta, Kuta, Kabupaten Badung, Bali',
                'link_gmaps' => 'https://maps.google.com/?q=Pantai+Kuta+Bali',
                'deskripsi' => 'Pantai pasir putih populer di Bali dengan ombak yang ramah untuk berselancar serta panorama matahari terbenam yang memukau.',
                'htm' => 0.00,
                'rating' => 4.6,
                'foto' => [
                    [
                        'url_foto' => 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
                        'keterangan' => 'Panorama senja di garis pantai Kuta, Bali',
                    ],
                ],
                'fasilitas' => ['Area Parkir', 'Toilet Bersih', 'Warung/Kafe', 'Spot Foto'],
            ],
            [
                'kota' => 'Malang',
                'kategori' => 'Alam',
                'nama' => 'Gunung Bromo',
                'alamat' => 'Taman Nasional Bromo Tengger Semeru, Kabupaten Malang, Jawa Timur',
                'link_gmaps' => 'https://maps.google.com/?q=Gunung+Bromo+Jawa+Timur',
                'deskripsi' => 'Destinasi gunung berapi ikonik dengan lautan pasir, sabana Bukit Teletubbies, dan pemandangan matahari terbit terbaik di Jawa Timur.',
                'htm' => 35000.00,
                'rating' => 4.9,
                'foto' => [
                    [
                        'url_foto' => 'https://images.unsplash.com/photo-1589309736404-2e142a2acdf0?auto=format&fit=crop&w=1200&q=80',
                        'keterangan' => 'Matahari terbit di kawasan kaldera Gunung Bromo',
                    ],
                    [
                        'url_foto' => 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
                        'keterangan' => 'Hamparan lautan pasir menuju kawah Bromo',
                    ],
                ],
                'fasilitas' => ['Area Parkir', 'Toilet Bersih', 'Mushola', 'Warung/Kafe', 'Spot Foto'],
            ],
        ];

        foreach ($destinasiList as $item) {
            $tempat = TempatWisata::updateOrCreate(
                ['nama' => $item['nama']],
                [
                    'kota_id' => $kotaByNama[$item['kota']],
                    'kategori_id' => $kategoriByNama[$item['kategori']],
                    'alamat' => $item['alamat'],
                    'link_gmaps' => $item['link_gmaps'],
                    'deskripsi' => $item['deskripsi'],
                    'htm' => $item['htm'],
                    'rating' => $item['rating'],
                ]
            );

            foreach ($item['foto'] as $foto) {
                FotoTempatWisata::updateOrCreate(
                    [
                        'tempat_wisata_id' => $tempat->id,
                        'url_foto' => $foto['url_foto'],
                    ],
                    [
                        'keterangan' => $foto['keterangan'],
                    ]
                );
            }

            $fasilitasIds = collect($item['fasilitas'])
                ->map(fn (string $nama) => $fasilitasByNama[$nama])
                ->all();

            $tempat->fasilitas()->sync($fasilitasIds);
        }
    }
}
