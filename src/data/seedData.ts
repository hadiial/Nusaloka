import {
  Category,
  City,
  Destination,
  Facility,
  Reservation,
  TourGuide,
  TourPackage,
  User,
} from '../types';
import labuanBajoImg from '../assets/images/labuan-bajo.jpg';
import ubudBaliImg from '../assets/images/ubud-bali.jpg';
import bromoJatimImg from '../assets/images/bromo-jatim.jpg';
import danauTobaImg from '../assets/images/danau-toba.jpg';
import borobudurImg from '../assets/images/borobudur.jpg';
import wakatobiImg from '../assets/images/wakatobi.jpg';
import pinkBeachImg from '../assets/images/pink-beach.jpg';
import lohLiangKomodoImg from '../assets/images/loh-liang-komodo.jpg';
import rajaAmpatImg from '../assets/images/raja-ampat.jpg';
import komodoPinisiBayImg from '../assets/images/komodo-pinisi-bay.jpg';

export const IMAGES = {
  heroRajaAmpat: rajaAmpatImg,
  labuanBajo: labuanBajoImg,
  ubudBali: ubudBaliImg,
  bromoJatim: bromoJatimImg,
  danauToba: danauTobaImg,
  borobudur: borobudurImg,
  wakatobi: wakatobiImg,
  komodoPinkBeach: pinkBeachImg,
  komodoTrailView: lohLiangKomodoImg,
  komodoPinisiBay: komodoPinisiBayImg,
};

export const INITIAL_USERS: User[] = [];

export const INITIAL_CITIES: City[] = [
  { id: 'city-labuan-bajo', nama_kota: 'Labuan Bajo' },
  { id: 'city-ubud', nama_kota: 'Gianyar (Ubud)' },
  { id: 'city-probolinggo', nama_kota: 'Probolinggo' },
  { id: 'city-samosir', nama_kota: 'Parapat & Samosir' },
  { id: 'city-magelang', nama_kota: 'Magelang' },
  { id: 'city-wakatobi', nama_kota: 'Wakatobi' },
  { id: 'city-raja-ampat', nama_kota: 'Raja Ampat' },
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-bahari', nama_kategori: 'Wisata Bahari' },
  { id: 'cat-gunung', nama_kategori: 'Pegunungan' },
  { id: 'cat-budaya', nama_kategori: 'Budaya & Sejarah' },
  { id: 'cat-keluarga', nama_kategori: 'Ekowisata' },
  { id: 'cat-agrowisata', nama_kategori: 'Agrowisata' },
];

export const INITIAL_FACILITIES: Facility[] = [
  { id: 'fac-parkir', nama_fasilitas: 'Area Parkir Luas' },
  { id: 'fac-toilet', nama_fasilitas: 'Toilet Umum Bersih' },
  { id: 'fac-mushola', nama_fasilitas: 'Mushola' },
  { id: 'fac-kuliner', nama_fasilitas: 'Warung & Kuliner' },
  { id: 'fac-pemandu', nama_fasilitas: 'Pusat Informasi & Pemandu' },
  { id: 'fac-spotfoto', nama_fasilitas: 'Spot Foto Ikonik' },
  { id: 'fac-dermaga', nama_fasilitas: 'Dermaga Perahu Wisata' },
  { id: 'fac-wifi', nama_fasilitas: 'Wi-Fi Area' },
  { id: 'fac-ev', nama_fasilitas: 'Stasiun Pengisian EV' },
];

export const INITIAL_GUIDES: TourGuide[] = [
  {
    id: 'guide-raka',
    nama: 'Raka Pratama',
    kontak: '+62 812-4455-6677',
  },
  {
    id: 'guide-made',
    nama: 'Made Suryawan',
    kontak: '+62 818-4455-7788',
  },
  {
    id: 'guide-bagas',
    nama: 'Bagas Prakoso',
    kontak: '+62 852-3344-6677',
  },
  {
    id: 'guide-toba',
    nama: 'Togar Nainggolan',
    kontak: '+62 813-7766-2211',
  },
  {
    id: 'guide-dewi',
    nama: 'Dewi Lestari',
    kontak: '+62 811-5566-7788',
  },
];

export const INITIAL_DESTINATIONS: Destination[] = [
  {
    id: 'dest-komodo',
    nama: 'Taman Nasional Komodo & Pulau Padar',
    kota_id: 'city-labuan-bajo',
    kategori_id: 'cat-bahari',
    htm: 150000,
    rating: 4.9,
    alamat: 'Kepulauan Komodo, Kec. Komodo, Kab. Manggarai Barat, NTT',
    link_gmaps: 'https://maps.google.com/?q=Pulau+Padar+Labuan+Bajo',
    deskripsi:
      'Situs Warisan Dunia UNESCO yang memadukan panorama puncak bukit savana Pulau Padar, perairan biru jernih tiga teluk, Pink Beach yang langka, serta habitat alami komodo di alam liar.',
    fasilitas_ids: ['fac-dermaga', 'fac-pemandu', 'fac-spotfoto', 'fac-toilet', 'fac-kuliner'],
    foto: [
      {
        id: 'ph-komodo-1',
        url_foto: IMAGES.labuanBajo,
        keterangan: 'Panorama puncak bukit Pulau Padar saat matahari pagi menyinari tiga teluk ikonik',
      },
      {
        id: 'ph-komodo-2',
        url_foto: IMAGES.komodoPinkBeach,
        keterangan: 'Pantai Merah (Pink Beach) dengan pasir kemerahan dan terumbu karang dangkal',
      },
      {
        id: 'ph-komodo-3',
        url_foto: IMAGES.komodoTrailView,
        keterangan: 'Jalur trekking savana di kawasan konservasi Taman Nasional Komodo',
      },
      {
        id: 'ph-komodo-4',
        url_foto: IMAGES.komodoPinisiBay,
        keterangan: 'Kapal layar Pinisi berlabuh tenang di teluk biru Kepulauan Komodo',
      },
    ],
  },
  {
    id: 'dest-ubud',
    nama: 'Terasering Sawah Tegallalang, Ubud',
    kota_id: 'city-ubud',
    kategori_id: 'cat-budaya',
    htm: 50000,
    rating: 4.8,
    alamat: 'Jl. Raya Tegallalang, Kec. Tegallalang, Kab. Gianyar, Bali',
    link_gmaps: 'https://maps.google.com/?q=Tegallalang+Rice+Terrace+Ubud',
    deskripsi:
      'Lanskap terasering hijau bertingkat dengan sistem irigasi tradisional Subak khas Bali yang dikelilingi pohon kelapa, kafe artistik, dan jalur jalan kaki pagi yang sejuk.',
    fasilitas_ids: ['fac-parkir', 'fac-toilet', 'fac-kuliner', 'fac-spotfoto', 'fac-wifi'],
    foto: [
      {
        id: 'ph-ubud-1',
        url_foto: IMAGES.ubudBali,
        keterangan: 'Hamparan terasering sawah Tegallalang diselimuti cahaya pagi Bali',
      },
    ],
  },
  {
    id: 'dest-bromo',
    nama: 'Kawah Gunung Bromo & Penanjakan',
    kota_id: 'city-probolinggo',
    kategori_id: 'cat-gunung',
    htm: 54000,
    rating: 4.9,
    alamat: 'Taman Nasional Bromo Tengger Semeru, Kab. Probolinggo, Jawa Timur',
    link_gmaps: 'https://maps.google.com/?q=Gunung+Bromo+Probolinggo',
    deskripsi:
      'Pengalaman menyaksikan matahari terbit keemasan di atas lautan kabut dan kaldera Tengger, dilanjutkan melintasi Pasir Berbisik dan mendaki tangga menuju bibir Kawah Bromo.',
    fasilitas_ids: ['fac-parkir', 'fac-toilet', 'fac-mushola', 'fac-kuliner', 'fac-pemandu', 'fac-spotfoto'],
    foto: [
      {
        id: 'ph-bromo-1',
        url_foto: IMAGES.bromoJatim,
        keterangan: 'Matahari terbit di atas kaldera Tengger dan kepulan asap Gunung Bromo',
      },
    ],
  },
  {
    id: 'dest-toba',
    nama: 'Danau Toba & Bukit Holbung, Samosir',
    kota_id: 'city-samosir',
    kategori_id: 'cat-keluarga',
    htm: 25000,
    rating: 4.7,
    alamat: 'Pulau Samosir & Kawasan Parapat, Kab. Samosir, Sumatera Utara',
    link_gmaps: 'https://maps.google.com/?q=Danau+Toba+Samosir',
    deskripsi:
      'Danau kaldera vulkanik terbesar di dunia dengan perbukitan hijau memukau, desa tradisional Batak Toba, pertunjukan sigale-gale, dan suasana sejuk ramah keluarga.',
    fasilitas_ids: ['fac-parkir', 'fac-toilet', 'fac-kuliner', 'fac-dermaga', 'fac-spotfoto'],
    foto: [
      {
        id: 'ph-toba-1',
        url_foto: IMAGES.danauToba,
        keterangan: 'Pemandangan perairan biru Danau Toba dari punggung Bukit Holbung Samosir',
      },
    ],
  },
  {
    id: 'dest-borobudur',
    nama: 'Candi Borobudur & Bukit Punthuk Setumbu',
    kota_id: 'city-magelang',
    kategori_id: 'cat-budaya',
    htm: 50000,
    rating: 4.9,
    alamat: 'Jl. Badrawati, Kw. Candi Borobudur, Kab. Magelang, Jawa Tengah',
    link_gmaps: 'https://maps.google.com/?q=Candi+Borobudur+Magelang',
    deskripsi:
      'Candi Buddha terbesar di dunia dari abad ke-9 dengan ratusan relief batu andesit dan stupa ikonik menghadap pegunungan Menoreh serta Gunung Merapi.',
    fasilitas_ids: ['fac-parkir', 'fac-toilet', 'fac-mushola', 'fac-kuliner', 'fac-pemandu', 'fac-wifi'],
    foto: [
      {
        id: 'ph-borobudur-1',
        url_foto: IMAGES.borobudur,
        keterangan: 'Stupa puncak Candi Borobudur di balik kabut tipis pagi hari',
      },
    ],
  },
  {
    id: 'dest-wakatobi',
    nama: 'Taman Nasional Laut Wakatobi',
    kota_id: 'city-wakatobi',
    kategori_id: 'cat-bahari',
    htm: 100000,
    rating: 4.8,
    alamat: 'Pulau Hoga & Wangi-Wangi, Kab. Wakatobi, Sulawesi Tenggara',
    link_gmaps: 'https://maps.google.com/?q=Taman+Nasional+Wakatobi',
    deskripsi:
      'Jantung Segitiga Terumbu Karang dunia dengan visibilitas air kristal, ratusan spesies ikan karang warna-warni, dan permukiman unik Suku Bajo di atas laut.',
    fasilitas_ids: ['fac-dermaga', 'fac-pemandu', 'fac-toilet', 'fac-kuliner', 'fac-spotfoto'],
    foto: [
      {
        id: 'ph-wakatobi-1',
        url_foto: IMAGES.wakatobi,
        keterangan: 'Perairan pirus jernih dan gugusan atol di Taman Nasional Wakatobi',
      },
    ],
  },
  {
    id: 'dest-piaynemo',
    nama: 'Kepulauan Karst Piaynemo, Raja Ampat',
    kota_id: 'city-raja-ampat',
    kategori_id: 'cat-bahari',
    htm: 200000,
    rating: 5.0,
    alamat: 'Distrik Waigeo Barat Kepulauan, Kab. Raja Ampat, Papua Barat Daya',
    link_gmaps: 'https://maps.google.com/?q=Piaynemo+Raja+Ampat',
    deskripsi:
      'Gugusan pulau batu kapur karst hijau zamrud yang tersebar di laguna pirus jernih Raja Ampat, lengkap dengan dek pandang ikonik dan Telaga Bintang.',
    fasilitas_ids: ['fac-dermaga', 'fac-pemandu', 'fac-spotfoto', 'fac-toilet'],
    foto: [
      {
        id: 'ph-piaynemo-1',
        url_foto: IMAGES.heroRajaAmpat,
        keterangan: 'Laguna zamrud dan gugusan bukit karst Piaynemo dari puncak dek pandang',
      },
    ],
  },
];

export const INITIAL_PACKAGES: TourPackage[] = [
  {
    id: 'pkg-komodo-3d2n',
    pengelola_id: 'usr-admin-1',
    tour_guide_id: 'guide-raka',
    nama_paket: 'Pelayaran Pulau Padar & Komodo',
    deskripsi:
      'Nikmati pelayaran eksklusif 3 hari 2 malam mengarungi perairan Taman Nasional Komodo menggunakan kapal Phinisi modern.',
    harga_satuan: 3450000,
    kuota_total: 12,
    sisa_kuota: 4,
    tanggal_mulai: '2026-12-18',
    tanggal_selesai: '2026-12-20',
    destinasi: [{ tempat_wisata_id: 'dest-komodo', urutan: 1 }],
  },
  {
    id: 'pkg-bromo-2d1n',
    pengelola_id: 'usr-admin-1',
    tour_guide_id: 'guide-bagas',
    nama_paket: 'Ekspedisi Sunrise Bromo & Malang',
    deskripsi:
      'Perjalanan Jeep 4x4 menuju Penanjakan, Kawah Bromo, dan Padang Savana bersama pemandu lokal.',
    harga_satuan: 1450000,
    kuota_total: 16,
    sisa_kuota: 7,
    tanggal_mulai: '2026-12-21',
    tanggal_selesai: '2026-12-22',
    destinasi: [{ tempat_wisata_id: 'dest-bromo', urutan: 1 }],
  },
];

export const INITIAL_RESERVATIONS: Reservation[] = [];
