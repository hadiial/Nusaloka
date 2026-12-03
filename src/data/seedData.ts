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

export const IMAGES = {
  heroRajaAmpat:
    'https://lh3.googleusercontent.com/aida/ALJJyrBgSESnfHUx6egHsJjkhqjNwO9e-MOA45mDAwvrosbJu9X5dTGkJ1RYEeRgLOZLE-M_NJB3gWW9tk2Yp6gI8FbMXzq6BiVgoJiS3tUaUcHjB_bat_QBlrgXOP1n0sZ8XqWRkzRbTy3kBtrSCxF1hDDoFDKAGBg7IPpreDd0Uajk6GvWE4TDYkkrlsG-8kRA1caj3hzIWmD0AQLodX4QQuxsGlIP2SG24WLu9jQP0b9Qcggq509bIFc',
  labuanBajo:
    'https://lh3.googleusercontent.com/aida/ALJJyrB5I-1367TDqp1TWR0v4PhLyLWA7TeGpP6iW6Zj0_-ZdTnvB2TagsLylHiUIJUSfHQnxlwwDetDuxmAxg775XUhH02PeghAc2pn4q1_SvRG4Lm1aVG4n58q0kWNNjc8cggS8pUpR6F-cMADV8rkAfcKyrTwlkcyyCrM3PjjUbsfPYzX_nCz2vuFWRn9MOcyxxtviJrSCyJELs5tUDL2sYAPxG7oko6j_-qacmpQ1X5ux3Lvd5MrJvr6NQ',
  ubudBali:
    'https://lh3.googleusercontent.com/aida/ALJJyrDw8ryag0QqpEmjD2YXH_ogmzH6gk172iIDQbZ6jSs6Ssfjr7533BbepwhFw7UmAtgMweYYV6aD2wWWqB2FhDI6F7NM6bNGCUDE78-piwSk3dRxfFJ7AoZGwKuEf2tN-zjAiL1v3wTyUv5wEo4FwaQJvRCOnrPMTCfZ6kzml02IV_Doil0YbuqJebkp7xm0uzrsOkyhokzVpxMGK97bc0eEeoDiGw73thIqYOvLiq8iiGD7iDotkg',
  bromoJatim:
    'https://lh3.googleusercontent.com/aida/ALJJyrB0L1_9WfqCTYsD5DW9sZz3CfXVJURsODThB4mOuAiyBxh6VDLKDlp35-D6kmUBaoaj88C5fgFBZmVcZ8L4Vza32OA6BKZPjDvPtCJvOGGYhUbq9R8YZbJ03WxE38FQG-Qo0tEH3YLGJxgZFtlfsX4N5cL4hn4DFEVfT2YzAVxUjoSTpF9f0-oYXwYl4Pq7zCgYp8nQ6DdV9T0_sbKFl9TAOUYjL4euZxq8In3W14cH1vWtEFOZ9OvT',
  danauToba:
    'https://lh3.googleusercontent.com/aida/ALJJyrCKzT00_kdIgb2ksRxZeLTFuhX9FLPQIHMGoVsCXN6u6HZ2Yl8AlEk-IKVQ37unKSvm8JkCsFAQCItRFlD2K5_buJhQkMhN4xlE3Az0aRnq9o7f7MG2XezlE4U9zVEZNqs_oRbei_MQIjkah2S-FqaNFQiKQZwI-9eDYJwlGVIpnn0J7YiXRPryeCkNgeTSc6rwYFxBmYnr7Sm5W7r5fKcwTN2CWSLpcuPTezV4DFp_OoN2xLqEDRg',
  borobudur:
    'https://lh3.googleusercontent.com/aida/ALJJyrCdtvlNew1rKSPTsLJxJm2_qjen6XDDEC_dA9QRezlMJUB5dNrwGWO9s9l3weiGyQQhvAHM3x0vjSp9q2kECHsULO7d3NS_whbQKgNLS7v6Z1XCWJ7raOWmHdb3VXjkyumZNYP6EI0mhBQ_PznCmYLjD1VGHQRolEhRYk_MKOK0SyARlSS3aYrZdjkgO8-APAUKFWTPlkC6C93euv_JKpn0YiVAgl8nf0uyf9brh5QNU4to4BBR',
  wakatobi:
    'https://lh3.googleusercontent.com/aida/ALJJyrD2j-0FmK5LVXCev1tVBJqKjaCSLDhi7G73JfU58ccJU_zpq6pIfJC4zfub542oROZOYSQTc-V4Fi0uuUVwyStd6KS_69MQPVFvaHqidKBCndfskypNoVfGXOeW43W_mZharUNF1fh_cxjCBHfo-UYCV3kdaW8qHg9N38ZFO4YKzNyUSMD3PeR7x83m0HV9ta8uSX2DJK8hwMnBXAf_ooIysgguW2YdgVUCFWDOfajIJHSUSomx',
  komodoPinkBeach:
    'https://lh3.googleusercontent.com/aida/ALJJyrBhnPra-nhYlFbpADjAqEMfIGUxwIFgY3glBzdH-PJV4xdiAFPiEoK0efXBdERmRRJ_LkUm1EHg2ydaNtondMJaklv1qmAyf0NhuGtyHIDusCbX2ECzFz7VcuavNqA-psxcohCn8FhpzOq9g9jihoeDR7c7iOvjzT_0m9mtJ4PiVxH-WDaXzEl5Ho1RLnm9MUdiCscPF4uFVWbDpvbDPJExW-NFabjUznLbQnuxTM4T1cQzltaPWY2hRw',
  komodoTrailView:
    'https://lh3.googleusercontent.com/aida/ALJJyrCczNIrbMqfChIQZPdqJjWR7BmoILtRJBZYBFocQfg-FOiX5hFPLQym9BHI9LQ6TW_3tLgxKJm0Aea0Z5Pqd0mukRiXBh-Um_OLa_kPZPZIAV5EH1F4XUjvE1oYt09E3dQ1Zwb8wOEGT3iDjXYK7H7KdQzh52aUhjmxI0gzak5jJPWDW7WRXLKfpsHlVe6peL0HtgVt9DpBrpPlinDQYs2ORCZwWGqtm_0iM30Pnzx3nMTj4JBzztKHxtI',
  komodoPinisiBay:
    'https://lh3.googleusercontent.com/aida/ALJJyrDiOgJzyxjhKKwQzOuwT4U3ft-EXa8WHL2xmFbqHDJqnBwwkx3fnFToFR-1zcbWhibwGesRlVlgEDuncmOYq5gTjml1Gfxe9hzavb9BppfxNV9VQoIFcF3WU0SKBb_rg6_dLsgLPnya_CFgZmWhY7Xxin5w83zi5eCRe49jLscIMldxCbkL1qWThzwyTzucF4kmSsmH-CyignEpUER8D5kTM9cIm2ZIf6M_8aspjfuLyt7bAeCATeFocg',
};

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-wisatawan-1',
    name: 'Sinta Wijaya',
    username: 'sintawijaya',
    email: 'sinta.wijaya@email.com',
    phone: '0812-3456-7890',
    password: 'password123',
    role: 'wisatawan',
    avatarInitials: 'SW',
  },
  {
    id: 'usr-wisatawan-2',
    name: 'Budi Santoso',
    username: 'budisantoso',
    email: 'budi.santoso@email.com',
    phone: '0813-9876-5432',
    password: 'password123',
    role: 'wisatawan',
    avatarInitials: 'BS',
  },
  {
    id: 'usr-admin-1',
    name: 'Arif Rahmawan',
    username: 'arifadmin',
    email: 'admin@nusaloka.id',
    phone: '0811-2233-4455',
    password: 'admin123',
    role: 'admin',
    avatarInitials: 'AR',
  },
];

export const INITIAL_CITIES: City[] = [
  {
    id: 'city-labuan-bajo',
    name: 'Labuan Bajo',
    province: 'Nusa Tenggara Timur',
    description: 'Gerbang utama menuju Taman Nasional Komodo dan gugusan pulau eksotis Flores.',
  },
  {
    id: 'city-ubud',
    name: 'Gianyar (Ubud)',
    province: 'Bali',
    description: 'Pusat seni, budaya, terasering sawah hijau, dan retret ketenangan di Pulau Dewata.',
  },
  {
    id: 'city-probolinggo',
    name: 'Probolinggo',
    province: 'Jawa Timur',
    description: 'Akses terdekat menuju kaldera megah Gunung Bromo dan lautan pasir Tengger.',
  },
  {
    id: 'city-samosir',
    name: 'Parapat & Samosir',
    province: 'Sumatera Utara',
    description: 'Kawasan danau vulkanik terbesar di dunia dengan warisan budaya Batak Toba.',
  },
  {
    id: 'city-magelang',
    name: 'Magelang',
    province: 'Jawa Tengah',
    description: 'Rumah bagi mahakarya warisan dunia Candi Borobudur dan perbukitan Menoreh.',
  },
  {
    id: 'city-wakatobi',
    name: 'Wakatobi',
    province: 'Sulawesi Tenggara',
    description: 'Surga penyelaman kelas dunia dengan keanekaragaman terumbu karang tertinggi.',
  },
  {
    id: 'city-raja-ampat',
    name: 'Raja Ampat',
    province: 'Papua Barat Daya',
    description: 'Kepulauan karst ikonik dengan perairan jernih dan biodiversitas laut luar biasa.',
  },
];

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-bahari',
    name: 'Wisata Bahari',
    icon: 'sailing',
    description: 'Pantai berpasir putih, gugusan pulau, snorkeling, dan pelayaran laut.',
  },
  {
    id: 'cat-gunung',
    name: 'Pegunungan',
    icon: 'landscape',
    description: 'Pendakian kawah, lembah hijau, air terjun, dan taman nasional.',
  },
  {
    id: 'cat-budaya',
    name: 'Budaya & Sejarah',
    icon: 'temple_buddhist',
    description: 'Candi bersejarah, desa adat, dan situs warisan budaya Nusantara.',
  },
  {
    id: 'cat-keluarga',
    name: 'Ekowisata',
    icon: 'park',
    description: 'Wisata alam berkelanjutan, cagar alam, dan edukasi lingkungan.',
  },
  {
    id: 'cat-agrowisata',
    name: 'Agrowisata',
    icon: 'eco',
    description: 'Wisata kebun buah, perkebunan teh, dan edukasi pertanian lokal.',
  },
];

export const INITIAL_FACILITIES: Facility[] = [
  { id: 'fac-parkir', name: 'Area Parkir Luas', icon: 'local_parking' },
  { id: 'fac-toilet', name: 'Toilet Umum Bersih', icon: 'wc' },
  { id: 'fac-mushola', name: 'Mushola', icon: 'mosque' },
  { id: 'fac-kuliner', name: 'Warung & Kuliner', icon: 'restaurant' },
  { id: 'fac-pemandu', name: 'Pusat Informasi & Pemandu', icon: 'support_agent' },
  { id: 'fac-spotfoto', name: 'Spot Foto Ikonik', icon: 'photo_camera' },
  { id: 'fac-dermaga', name: 'Dermaga Perahu Wisata', icon: 'directions_boat' },
  { id: 'fac-wifi', name: 'Wi-Fi Area', icon: 'wifi' },
  { id: 'fac-ev', name: 'Stasiun Pengisian EV', icon: 'ev_station' },
];

export const INITIAL_GUIDES: TourGuide[] = [
  {
    id: 'guide-raka',
    name: 'Raka Pratama',
    specialty: 'Bahari & Ekspedisi Flores',
    experienceYears: 8,
    phone: '+62 812-4455-6677',
    email: 'raka.pratama@nusaloka.id',
    languages: 'Indonesia, Inggris',
    bio: 'Pemandu bersertifikat HPI spesialis pelayaran Labuan Bajo, Pulau Komodo, dan konservasi laut NTT.',
  },
  {
    id: 'guide-made',
    name: 'Made Suryawan',
    specialty: 'Budaya Bali & Ekowisata',
    experienceYears: 10,
    phone: '+62 818-4455-7788',
    email: 'made.suryawan@nusaloka.id',
    languages: 'Indonesia, Inggris, Jepang',
    bio: 'Kurator wisata budaya Ubud, subak Bali, dan petualangan kepulauan Nusa Penida.',
  },
  {
    id: 'guide-bagas',
    name: 'Bagas Prakoso',
    specialty: 'Vulkanologi & Pendakian Jawa',
    experienceYears: 7,
    phone: '+62 852-3344-6677',
    email: 'bagas.prakoso@nusaloka.id',
    languages: 'Indonesia, Inggris',
    bio: 'Ahli jalur pendakian Bromo Tengger Semeru dan Kawah Ijen dengan sertifikasi keselamatan gunung.',
  },
  {
    id: 'guide-toba',
    name: 'Togar Nainggolan',
    specialty: 'Sejarah Batak & Danau Toba',
    experienceYears: 9,
    phone: '+62 813-7766-2211',
    email: 'togar.nainggolan@nusaloka.id',
    languages: 'Indonesia, Inggris',
    bio: 'Pemandu lokal Samosir yang mendalami sejarah raja-raja Batak, tenun ulos, dan ekowisata geologi Toba.',
  },
  {
    id: 'guide-dewi',
    name: 'Dewi Lestari',
    specialty: 'Wisata Edukasi & Kuliner Nusantara',
    experienceYears: 6,
    phone: '+62 811-5566-7788',
    email: 'dewi.lestari@nusaloka.id',
    languages: 'Indonesia, Inggris',
    bio: 'Pemandu spesialis tur heritage kota tua, desa wisata, dan wisata kuliner Nusantara.',
  },
];

export const INITIAL_DESTINATIONS: Destination[] = [
  {
    id: 'dest-komodo',
    name: 'Taman Nasional Komodo & Pulau Padar',
    cityId: 'city-labuan-bajo',
    categoryId: 'cat-bahari',
    htm: 150000,
    rating: 4.9,
    reviewCount: 1240,
    address: 'Kepulauan Komodo, Kec. Komodo, Kab. Manggarai Barat, NTT',
    openHours: '06:00 – 17:30 WITA',
    mapsUrl: 'https://maps.google.com/?q=Pulau+Padar+Labuan+Bajo',
    description:
      'Situs Warisan Dunia UNESCO yang memadukan panorama puncak bukit savana Pulau Padar, perairan biru jernih tiga teluk, Pink Beach yang langka, serta habitat alami komodo di alam liar.',
    facilityIds: ['fac-dermaga', 'fac-pemandu', 'fac-spotfoto', 'fac-toilet', 'fac-kuliner'],
    featured: true,
    createdAt: '2026-01-12',
    photos: [
      {
        id: 'ph-komodo-1',
        url: IMAGES.labuanBajo,
        caption: 'Panorama puncak bukit Pulau Padar saat matahari pagi menyinari tiga teluk ikonik',
      },
      {
        id: 'ph-komodo-2',
        url: IMAGES.komodoPinkBeach,
        caption: 'Pantai Merah (Pink Beach) dengan pasir kemerahan dan terumbu karang dangkal',
      },
      {
        id: 'ph-komodo-3',
        url: IMAGES.komodoTrailView,
        caption: 'Jalur trekking savana di kawasan konservasi Taman Nasional Komodo',
      },
      {
        id: 'ph-komodo-4',
        url: IMAGES.komodoPinisiBay,
        caption: 'Kapal layar Pinisi berlabuh tenang di teluk biru Kepulauan Komodo',
      },
    ],
  },
  {
    id: 'dest-ubud',
    name: 'Terasering Sawah Tegallalang, Ubud',
    cityId: 'city-ubud',
    categoryId: 'cat-budaya',
    htm: 50000,
    rating: 4.8,
    reviewCount: 980,
    address: 'Jl. Raya Tegallalang, Kec. Tegallalang, Kab. Gianyar, Bali',
    openHours: '07:00 – 18:00 WITA',
    mapsUrl: 'https://maps.google.com/?q=Tegallalang+Rice+Terrace+Ubud',
    description:
      'Lanskap terasering hijau bertingkat dengan sistem irigasi tradisional Subak khas Bali yang dikelilingi pohon kelapa, kafe artistik, dan jalur jalan kaki pagi yang sejuk.',
    facilityIds: ['fac-parkir', 'fac-toilet', 'fac-kuliner', 'fac-spotfoto', 'fac-wifi'],
    featured: true,
    createdAt: '2026-01-18',
    photos: [
      {
        id: 'ph-ubud-1',
        url: IMAGES.ubudBali,
        caption: 'Hamparan terasering sawah Tegallalang diselimuti cahaya pagi Bali',
      },
    ],
  },
  {
    id: 'dest-bromo',
    name: 'Kawah Gunung Bromo & Penanjakan',
    cityId: 'city-probolinggo',
    categoryId: 'cat-gunung',
    htm: 54000,
    rating: 4.9,
    reviewCount: 1560,
    address: 'Taman Nasional Bromo Tengger Semeru, Kab. Probolinggo, Jawa Timur',
    openHours: '24 Jam (Puncak Sunrise 04:30 – 07:00 WIB)',
    mapsUrl: 'https://maps.google.com/?q=Gunung+Bromo+Probolinggo',
    description:
      'Pengalaman menyaksikan matahari terbit keemasan di atas lautan kabut dan kaldera Tengger, dilanjutkan melintasi Pasir Berbisik dan mendaki tangga menuju bibir Kawah Bromo.',
    facilityIds: ['fac-parkir', 'fac-toilet', 'fac-mushola', 'fac-kuliner', 'fac-pemandu', 'fac-spotfoto'],
    featured: true,
    createdAt: '2026-02-02',
    photos: [
      {
        id: 'ph-bromo-1',
        url: IMAGES.bromoJatim,
        caption: 'Matahari terbit di atas kaldera Tengger dan kepulan asap Gunung Bromo',
      },
    ],
  },
  {
    id: 'dest-toba',
    name: 'Danau Toba & Bukit Holbung, Samosir',
    cityId: 'city-samosir',
    categoryId: 'cat-keluarga',
    htm: 25000,
    rating: 4.7,
    reviewCount: 740,
    address: 'Pulau Samosir & Kawasan Parapat, Kab. Samosir, Sumatera Utara',
    openHours: '06:00 – 19:00 WIB',
    mapsUrl: 'https://maps.google.com/?q=Danau+Toba+Samosir',
    description:
      'Danau kaldera vulkanik terbesar di dunia dengan perbukitan hijau memukau, desa tradisional Batak Toba, pertunjukan sigale-gale, dan suasana sejuk ramah keluarga.',
    facilityIds: ['fac-parkir', 'fac-toilet', 'fac-kuliner', 'fac-dermaga', 'fac-spotfoto'],
    featured: true,
    createdAt: '2026-02-14',
    photos: [
      {
        id: 'ph-toba-1',
        url: IMAGES.danauToba,
        caption: 'Pemandangan perairan biru Danau Toba dari punggung Bukit Holbung Samosir',
      },
    ],
  },
  {
    id: 'dest-borobudur',
    name: 'Candi Borobudur & Bukit Punthuk Setumbu',
    cityId: 'city-magelang',
    categoryId: 'cat-budaya',
    htm: 50000,
    rating: 4.9,
    reviewCount: 2110,
    address: 'Jl. Badrawati, Kw. Candi Borobudur, Kab. Magelang, Jawa Tengah',
    openHours: '06:30 – 17:00 WIB',
    mapsUrl: 'https://maps.google.com/?q=Candi+Borobudur+Magelang',
    description:
      'Candi Buddha terbesar di dunia dari abad ke-9 dengan ratusan relief batu andesit dan stupa ikonik menghadap pegunungan Menoreh serta Gunung Merapi.',
    facilityIds: ['fac-parkir', 'fac-toilet', 'fac-mushola', 'fac-kuliner', 'fac-pemandu', 'fac-wifi'],
    featured: true,
    createdAt: '2026-02-20',
    photos: [
      {
        id: 'ph-borobudur-1',
        url: IMAGES.borobudur,
        caption: 'Stupa puncak Candi Borobudur di balik kabut tipis pagi hari',
      },
    ],
  },
  {
    id: 'dest-wakatobi',
    name: 'Taman Nasional Laut Wakatobi',
    cityId: 'city-wakatobi',
    categoryId: 'cat-bahari',
    htm: 100000,
    rating: 4.8,
    reviewCount: 530,
    address: 'Pulau Hoga & Wangi-Wangi, Kab. Wakatobi, Sulawesi Tenggara',
    openHours: '07:00 – 17:30 WITA',
    mapsUrl: 'https://maps.google.com/?q=Taman+Nasional+Wakatobi',
    description:
      'Jantung Segitiga Terumbu Karang dunia dengan visibilitas air kristal, ratusan spesies ikan karang warna-warni, dan permukiman unik Suku Bajo di atas laut.',
    facilityIds: ['fac-dermaga', 'fac-pemandu', 'fac-toilet', 'fac-kuliner', 'fac-spotfoto'],
    featured: true,
    createdAt: '2026-03-04',
    photos: [
      {
        id: 'ph-wakatobi-1',
        url: IMAGES.wakatobi,
        caption: 'Perairan pirus jernih dan gugusan atol di Taman Nasional Wakatobi',
      },
    ],
  },
  {
    id: 'dest-piaynemo',
    name: 'Kepulauan Karst Piaynemo, Raja Ampat',
    cityId: 'city-raja-ampat',
    categoryId: 'cat-bahari',
    htm: 200000,
    rating: 5.0,
    reviewCount: 860,
    address: 'Distrik Waigeo Barat Kepulauan, Kab. Raja Ampat, Papua Barat Daya',
    openHours: '07:00 – 17:00 WIT',
    mapsUrl: 'https://maps.google.com/?q=Piaynemo+Raja+Ampat',
    description:
      'Gugusan pulau batu kapur karst hijau zamrud yang tersebar di laguna pirus jernih Raja Ampat, lengkap dengan dek pandang ikonik dan Telaga Bintang.',
    facilityIds: ['fac-dermaga', 'fac-pemandu', 'fac-spotfoto', 'fac-toilet'],
    featured: false,
    createdAt: '2026-03-11',
    photos: [
      {
        id: 'ph-piaynemo-1',
        url: IMAGES.heroRajaAmpat,
        caption: 'Laguna zamrud dan gugusan bukit karst Piaynemo dari puncak dek pandang',
      },
    ],
  },
];

export const INITIAL_PACKAGES: TourPackage[] = [
  // ── 1. Taman Nasional Komodo & Pulau Padar (3 paket) ──
  {
    id: 'pkg-komodo-3d2n',
    title: 'Pelayaran Pulau Padar & Komodo',
    subtitle: 'Pelayaran kapal Phinisi kabin AC menuju Pulau Padar, Pink Beach, & Manta Point',
    guideId: 'guide-raka',
    cityId: 'city-labuan-bajo',
    startDate: '2026-12-18',
    endDate: '2026-12-20',
    durationLabel: '3 Hari 2 Malam',
    tripTag: 'Kapal Pinisi',
    pricePerPerson: 3450000,
    totalQuota: 12,
    remainingQuota: 4,
    coverUrl: IMAGES.labuanBajo,
    description:
      'Nikmati pelayaran eksklusif 3 hari 2 malam mengarungi perairan Taman Nasional Komodo menggunakan kapal Phinisi modern. Cocok untuk pelancong solo, pasangan, maupun grup kecil.',
    inclusions: [
      'Menginap 2 malam di Kapal Phinisi Kabin AC',
      'Makan lengkap 7x (sarapan, makan siang, makan malam) & snack sore',
      'Alat snorkeling lengkap & jaket pelampung',
      'Pemandu wisata berlisensi & dokumentasi foto/drone',
      'Antar-jemput Bandara Komodo – Pelabuhan',
    ],
    exclusions: [
      'Tiket pesawat menuju Labuan Bajo',
      'Tiket masuk Taman Nasional Komodo (WNA/WNI)',
      'Pengeluaran pribadi & tip kru kapal',
    ],
    itinerary: [
      {
        destinationId: 'dest-komodo',
        dayLabel: 'Hari 1',
        spotTitle: 'Pulau Padar',
        photoUrl: IMAGES.labuanBajo,
        activityNote:
          'Pendakian menuju puncak pandang tiga teluk serta menikmati matahari terbenam dari atas kapal pinisi.',
      },
      {
        destinationId: 'dest-komodo',
        dayLabel: 'Hari 2',
        spotTitle: 'Pantai Pink (Long Beach)',
        photoUrl: IMAGES.komodoPinkBeach,
        activityNote:
          'Snorkeling di taman terumbu karang dangkal dan bersantai di hamparan pasir merah muda alami.',
      },
      {
        destinationId: 'dest-komodo',
        dayLabel: 'Hari 3',
        spotTitle: 'Loh Liang — Pulau Komodo',
        photoUrl: IMAGES.komodoTrailView,
        activityNote:
          'Trekking jalur sabana bersama ranger bersertifikat untuk mengamati komodo di habitat aslinya sebelum kembali ke pelabuhan.',
      },
    ],
    createdAt: '2026-02-01',
  },
  // ── 2. Kawah Gunung Bromo (paket flagship #2 untuk Home) ──
  {
    id: 'pkg-bromo-2d1n',
    title: 'Ekspedisi Sunrise Bromo & Malang',
    subtitle: 'Perjalanan Jeep 4x4 menuju Penanjakan, Kawah Bromo, dan Padang Savana',
    guideId: 'guide-bagas',
    cityId: 'city-probolinggo',
    startDate: '2026-12-22',
    endDate: '2026-12-23',
    durationLabel: '2 Hari 1 Malam',
    tripTag: 'Jip 4x4',
    pricePerPerson: 1250000,
    totalQuota: 15,
    remainingQuota: 9,
    coverUrl: IMAGES.bromoJatim,
    description:
      'Paket singkat namun berkesan menyaksikan keajaiban matahari terbit Gunung Bromo dari titik pandang terbaik bersama pengemudi Jeep berpengalaman.',
    inclusions: [
      'Sewa Jeep Hardtop 4x4 privat kawasan Bromo',
      'Penginapan 1 malam homestay hangat area Cemoro Lawang',
      'Tiket masuk TNBTS & sarapan pagi hangat',
      'Pemandu lokal & air mineral selama tur',
    ],
    exclusions: ['Sewa kuda menuju kaki kawah (opsional)', 'Jaket tebal pribadi'],
    itinerary: [
      {
        destinationId: 'dest-bromo',
        dayLabel: 'Hari 1',
        activityNote:
          'Bertemu di Stasiun/Terminal Probolinggo, menuju penginapan Cemoro Lawang & istirahat awal.',
      },
      {
        destinationId: 'dest-bromo',
        dayLabel: 'Hari 2',
        activityNote:
          '03:00 WIB berangkat menuju Bukit Penanjakan, lanjut Kawah Bromo, Pasir Berbisik, & Bukit Teletubbies.',
      },
    ],
    createdAt: '2026-02-15',
  },
  // ── 3. Taman Nasional Laut Wakatobi (paket flagship #3 untuk Home) ──
  {
    id: 'pkg-wakatobi-4d3m',
    title: 'Eksplorasi Terumbu Karang Wakatobi',
    subtitle: 'Snorkeling & ekowisata atol karang Pulau Hoga, Tomia, dan kampung Suku Bajo',
    guideId: 'guide-raka',
    cityId: 'city-wakatobi',
    startDate: '2026-12-26',
    endDate: '2026-12-29',
    durationLabel: '4 Hari 3 Malam',
    tripTag: 'Resor Pantai',
    pricePerPerson: 4200000,
    totalQuota: 10,
    remainingQuota: 2,
    coverUrl: IMAGES.wakatobi,
    description:
      'Jelajahi jantung Segitiga Terumbu Karang dunia di Wakatobi dengan akses langsung ke taman laut Pulau Hoga, Sombu Dive, dan budaya Suku Bajo Mola.',
    inclusions: [
      'Akomodasi resor pantai Pulau Wangi-Wangi & Hoga (3 malam)',
      'Perahu wisata antar pulau & pemandu snorkeling bersertifikat',
      'Makan lengkap 3x sehari & perlengkapan snorkeling',
      'Antar-jemput Bandara Matahora Wakatobi',
    ],
    exclusions: ['Tiket pesawat menuju Wakatobi', 'Sewa peralatan selam penuh (opsional)'],
    itinerary: [
      {
        destinationId: 'dest-wakatobi',
        dayLabel: 'Hari 1',
        activityNote:
          'Penjemputan Bandara Matahora, check-in resor pantai, dan sunset di Dermaga Sombu.',
      },
      {
        destinationId: 'dest-wakatobi',
        dayLabel: 'Hari 2',
        activityNote:
          'Snorkeling penuh di gugusan karang Pulau Hoga & kunjungan perkampungan laut Suku Bajo Mola.',
      },
      {
        destinationId: 'dest-wakatobi',
        dayLabel: 'Hari 3–4',
        activityNote:
          'Eksplorasi Pantai Cemara & Pulau Kapota sebelum transfer kembali ke bandara.',
      },
    ],
    createdAt: '2026-03-04',
  },

  // ── Tambahan Komodo ──
  {
    id: 'pkg-komodo-2d1n',
    title: 'Sailing Trip Komodo Akhir Pekan',
    subtitle: 'Wisata kilat speedboat menuju Pulau Padar, Pink Beach, dan Pulau Komodo',
    guideId: 'guide-dewi',
    cityId: 'city-labuan-bajo',
    startDate: '2026-12-26',
    endDate: '2026-12-27',
    durationLabel: '2 Hari 1 Malam',
    tripTag: 'Speedboat',
    pricePerPerson: 2250000,
    totalQuota: 14,
    remainingQuota: 9,
    coverUrl: IMAGES.komodoPinkBeach,
    description:
      'Solusi liburan akhir pekan bagi wisatawan dengan waktu terbatas namun tetap ingin menaklukkan spot ikonik Taman Nasional Komodo.',
    inclusions: [
      'Speedboat ber-AC PP & hotel bintang 3 di Labuan Bajo (1 malam)',
      'Makan siang bento di kapal & air mineral',
      'Alat snorkeling & pemandu lokal berlisensi',
    ],
    exclusions: ['Tiket pesawat & tiket masuk TN Komodo'],
    itinerary: [
      {
        destinationId: 'dest-komodo',
        dayLabel: 'Hari 1',
        activityNote:
          'Penjemputan pagi, sailing menuju Pulau Padar, Pink Beach, dan Pulau Komodo (Loh Liang).',
      },
      {
        destinationId: 'dest-komodo',
        dayLabel: 'Hari 2',
        activityNote:
          'Snorkeling pagi di Pulau Kanawa & belanja oleh-oleh Labuan Bajo sebelum ke bandara.',
      },
    ],
    createdAt: '2026-03-06',
  },
  {
    id: 'pkg-komodo-4d3n',
    title: 'Ekspedisi Komodo & Rinca Privat',
    subtitle: 'Pelayaran privat menyeluruh ke Pulau Padar, Rinca, dan Taman Laut Taka Makassar',
    guideId: 'guide-raka',
    cityId: 'city-labuan-bajo',
    startDate: '2027-01-02',
    endDate: '2027-01-05',
    durationLabel: '4 Hari 3 Malam',
    tripTag: 'Privat',
    pricePerPerson: 4900000,
    totalQuota: 8,
    remainingQuota: 6,
    coverUrl: IMAGES.komodoPinisiBay,
    description:
      'Ekspedisi eksklusif untuk rombongan kecil dengan fleksibilitas waktu di setiap pulau dan jalur trekking Pulau Rinca maupun Padar.',
    inclusions: [
      'Charter kapal Phinisi privat 4H3M dengan kru lengkap',
      'Full-board meals & BBQ makan malam di dek kapal',
      'Dokumentasi profesional kamera & drone',
    ],
    exclusions: ['Tiket pesawat menuju Labuan Bajo', 'Asuransi perjalanan pribadi'],
    itinerary: [
      {
        destinationId: 'dest-komodo',
        dayLabel: 'Hari 1–2',
        activityNote:
          'Trekking Pulau Rinca, melihat kelelawar di Pulau Kalong, dan sunrise Pulau Padar.',
      },
      {
        destinationId: 'dest-komodo',
        dayLabel: 'Hari 3–4',
        activityNote:
          'Snorkeling Manta Point, Pink Beach, Siaba Besar, dan kembali ke Pelabuhan Labuan Bajo.',
      },
    ],
    createdAt: '2026-03-08',
  },

  // ── Tambahan Bromo ──
  {
    id: 'pkg-bromo-midnight',
    title: 'Midnight Bromo Panorama Express',
    subtitle: 'Tur subuh Jeep 4x4 langsung ke Penanjakan, Kawah Bromo, dan Pasir Berbisik',
    guideId: 'guide-bagas',
    cityId: 'city-probolinggo',
    startDate: '2026-12-28',
    endDate: '2026-12-28',
    durationLabel: '1 Hari',
    tripTag: 'Jip Privat',
    pricePerPerson: 650000,
    totalQuota: 12,
    remainingQuota: 3,
    coverUrl: IMAGES.bromoJatim,
    description:
      'Perjalanan semalam penuh energi tanpa perlu menginap, ideal bagi pelancong dari Surabaya atau Malang menuju puncak sunrise Bromo.',
    inclusions: [
      'Jeep Hardtop 4x4 privat kawasan TNBTS',
      'Tiket masuk kawasan Bromo & pemandu lokal',
      'Sarapan hangat kopi/teh khas Tengger',
    ],
    exclusions: ['Sewa kuda menuju tangga kawah', 'Transportasi dari luar Probolinggo'],
    itinerary: [
      {
        destinationId: 'dest-bromo',
        dayLabel: 'Hari 1',
        activityNote:
          'Penjemputan 01:00 WIB, sunrise di Bukit Penanjakan, lanjut Kawah Bromo & Lautan Pasir hingga siang.',
      },
    ],
    createdAt: '2026-03-10',
  },
  {
    id: 'pkg-bromo-ijen-3d2n',
    title: 'Ekspedisi Bromo & Savana Tengger 3H2M',
    subtitle: 'Jelajah kaldera Bromo, Air Terjun Madakaripura, dan Bukit Kingkong',
    guideId: 'guide-bagas',
    cityId: 'city-probolinggo',
    startDate: '2027-01-08',
    endDate: '2027-01-10',
    durationLabel: '3 Hari 2 Malam',
    tripTag: 'Overland',
    pricePerPerson: 2350000,
    totalQuota: 10,
    remainingQuota: 7,
    coverUrl: IMAGES.bromoJatim,
    description:
      'Kombinasi wisata fotografi kaldera Bromo dari dua titik pandang sunrise serta petualangan alam Jawa Timur.',
    inclusions: [
      'Hotel nyaman kawasan Bromo (2 malam) & Jeep 4x4',
      'Makan 5x selama tur & tiket masuk resmi TNBTS',
      'Pemandu pendakian & dokumentasi perjalanan',
    ],
    exclusions: ['Tiket kereta/pesawat ke Jawa Timur'],
    itinerary: [
      {
        destinationId: 'dest-bromo',
        dayLabel: 'Hari 1–2',
        activityNote:
          'Kunjungan Air Terjun Madakaripura, check-in, dan sunrise di Bukit Penanjakan serta Kawah Bromo.',
      },
      {
        destinationId: 'dest-bromo',
        dayLabel: 'Hari 3',
        activityNote:
          'Eksplorasi pagi Padang Savana & Bukit Teletubbies sebelum kembali ke Probolinggo.',
      },
    ],
    createdAt: '2026-03-12',
  },

  // ── Tambahan Wakatobi ──
  {
    id: 'pkg-wakatobi-3d2m',
    title: 'Snorkeling Pulau Hoga & Suku Bajo',
    subtitle: 'Tur bahari 3H2M menikmati terumbu karang dangkal Pulau Hoga dan Kampung Mola',
    guideId: 'guide-raka',
    cityId: 'city-wakatobi',
    startDate: '2027-01-09',
    endDate: '2027-01-11',
    durationLabel: '3 Hari 2 Malam',
    tripTag: 'Boat Lokal',
    pricePerPerson: 3100000,
    totalQuota: 12,
    remainingQuota: 8,
    coverUrl: IMAGES.wakatobi,
    description:
      'Nikmati kejernihan laut Wakatobi dari Pulau Hoga dan interaksi budaya autentik bersama masyarakat Suku Bajo.',
    inclusions: [
      'Homestay tepi laut Pulau Hoga & Wangi-Wangi (2 malam)',
      'Perahu sewa antar pulau & set snorkeling lengkap',
      'Makan 6x hidangan laut segar khas Wakatobi',
    ],
    exclusions: ['Tiket pesawat menuju Bandara Matahora'],
    itinerary: [
      {
        destinationId: 'dest-wakatobi',
        dayLabel: 'Hari 1–2',
        activityNote:
          'Menyeberang ke Pulau Hoga, snorkeling di 3 titik karang utama, dan tur budaya Suku Bajo.',
      },
      {
        destinationId: 'dest-wakatobi',
        dayLabel: 'Hari 3',
        activityNote:
          'Relaksasi di Pantai Sousu Wangi-Wangi sebelum pengantaran ke bandara.',
      },
    ],
    createdAt: '2026-03-13',
  },
  {
    id: 'pkg-wakatobi-diving-5d4m',
    title: 'Diving Atol Wangi-Wangi & Tomia',
    subtitle: 'Paket eksklusif penyelaman kelas dunia menyusuri dinding karang Wakatobi',
    guideId: 'guide-made',
    cityId: 'city-wakatobi',
    startDate: '2027-01-16',
    endDate: '2027-01-20',
    durationLabel: '5 Hari 4 Malam',
    tripTag: 'Privat',
    pricePerPerson: 5850000,
    totalQuota: 8,
    remainingQuota: 6,
    coverUrl: IMAGES.wakatobi,
    description:
      'Dirancang untuk penyelam dan pecinta laut yang ingin menjangkau titik selam terbaik antara Wangi-Wangi, Kaledupa, dan Tomia.',
    inclusions: [
      'Resor pantai bintang 4 (4 malam) & speed boat diving',
      '6x sesi fun dive / guided snorkeling bersama divemaster',
      'Makan harian & transportasi bandara PP',
    ],
    exclusions: ['Tiket penerbangan domestik', 'Sertifikasi selam baru'],
    itinerary: [
      {
        destinationId: 'dest-wakatobi',
        dayLabel: 'Hari 1–3',
        activityNote:
          'Penyelaman di Sombu Reef, House Reef Hoga, serta penyeberangan menuju gugusan karang Tomia.',
      },
      {
        destinationId: 'dest-wakatobi',
        dayLabel: 'Hari 4–5',
        activityNote:
          'Diving pagi di Roma Reef, sunset Bukit Kahyangan, dan transfer pulang.',
      },
    ],
    createdAt: '2026-03-14',
  },

  // ── 4. Terasering Sawah Tegallalang, Ubud (3 paket) ──
  {
    id: 'pkg-ubud-4d3n',
    title: 'Explore Ubud & Heritage Bali',
    subtitle: 'Jelajah terasering Tegallalang, desa budaya Ubud, dan pesisir tenang Bali',
    guideId: 'guide-made',
    cityId: 'city-ubud',
    startDate: '2026-12-20',
    endDate: '2026-12-23',
    durationLabel: '4 Hari 3 Malam',
    tripTag: 'Resor Butik',
    pricePerPerson: 2850000,
    totalQuota: 15,
    remainingQuota: 2,
    coverUrl: IMAGES.ubudBali,
    description:
      'Perpaduan perjalanan budaya, alam hijau Ubud, dan kuliner autentik Bali dengan akomodasi boutique resort yang nyaman.',
    inclusions: [
      'Akomodasi boutique hotel bintang 4 di Ubud (3 malam)',
      'Transportasi privat Hiace/Innova full AC & BBM',
      'Sarapan harian & 2x makan siang khas Bali',
      'Tiket masuk seluruh objek wisata sesuai jadwal',
    ],
    exclusions: ['Tiket pesawat ke Bandara Ngurah Rai', 'Makan malam pilihan pribadi'],
    itinerary: [
      {
        destinationId: 'dest-ubud',
        dayLabel: 'Hari 1',
        activityNote:
          'Penjemputan bandara, check-in resort Ubud, jalan sore menyusuri Campuhan Ridge Walk.',
      },
      {
        destinationId: 'dest-ubud',
        dayLabel: 'Hari 2–4',
        activityNote:
          'Pagi di Terasering Sawah Tegallalang, kunjungan Pura Tirta Empul, & lokakarya seni Ubud.',
      },
    ],
    createdAt: '2026-02-08',
  },
  {
    id: 'pkg-ubud-2d1n',
    title: 'Retret Alam & Subak Tegallalang',
    subtitle: 'Liburan singkat menyusuri jalur hijau terasering Subak dan kopi luwak Gianyar',
    guideId: 'guide-made',
    cityId: 'city-ubud',
    startDate: '2026-12-27',
    endDate: '2026-12-28',
    durationLabel: '2 Hari 1 Malam',
    tripTag: 'Mobil Privat',
    pricePerPerson: 1450000,
    totalQuota: 12,
    remainingQuota: 8,
    coverUrl: IMAGES.ubudBali,
    description:
      'Pelarian akhir pekan yang menenangkan di tengah hamparan sawah bertingkat Tegallalang dan udara segar perbukitan Ubud.',
    inclusions: [
      'Vila taman asri di kawasan Ubud Utara (1 malam)',
      'Mobil privat AC + pengemudi & pemandu lokal',
      'Sarapan & sesi mencicipi kopi tradisional Bali',
    ],
    exclusions: ['Tiket pesawat menuju Bali', 'Wahana ayunan foto opsional'],
    itinerary: [
      {
        destinationId: 'dest-ubud',
        dayLabel: 'Hari 1',
        activityNote:
          'Trekking pagi di Terasering Sawah Tegallalang dan kunjungan perkebunan kopi artisan.',
      },
      {
        destinationId: 'dest-ubud',
        dayLabel: 'Hari 2',
        activityNote:
          'Jalan santai di Pasar Seni Ubud dan santap siang dengan pemandangan lembah Ayung.',
      },
    ],
    createdAt: '2026-03-15',
  },
  {
    id: 'pkg-ubud-culinary-3d2n',
    title: 'Tur Seni, Pura & Kuliner Ubud',
    subtitle: 'Eksplorasi warisan seni lukis Gianyar, sawah Tegallalang, dan kuliner lokal',
    guideId: 'guide-dewi',
    cityId: 'city-ubud',
    startDate: '2027-01-04',
    endDate: '2027-01-06',
    durationLabel: '3 Hari 2 Malam',
    tripTag: 'Privat',
    pricePerPerson: 2150000,
    totalQuota: 10,
    remainingQuota: 7,
    coverUrl: IMAGES.ubudBali,
    description:
      'Tur privat bagi pencinta budaya dan kuliner yang ingin merasakan sisi autentik Ubud di luar keramaian.',
    inclusions: [
      'Akomodasi hotel butik Ubud (2 malam)',
      'Kelas memasak masakan Bali & tur Tegallalang pagi',
      'Transportasi privat & tiket masuk semua situs',
    ],
    exclusions: ['Tiket penerbangan menuju Denpasar'],
    itinerary: [
      {
        destinationId: 'dest-ubud',
        dayLabel: 'Hari 1–2',
        activityNote:
          'Kunjungan Terasering Tegallalang saat matahari pagi, Pura Gunung Kawi, dan kelas masak Bali.',
      },
      {
        destinationId: 'dest-ubud',
        dayLabel: 'Hari 3',
        activityNote:
          'Kunjungan galeri seni Ubud dan pengantaran menuju Bandara Ngurah Rai.',
      },
    ],
    createdAt: '2026-03-16',
  },

  // ── 5. Danau Toba & Bukit Holbung, Samosir (3 paket) ──
  {
    id: 'pkg-toba-3d2n',
    title: 'Paket Keluarga Danau Toba & Samosir',
    subtitle: 'Wisata santai lintas danau, bukit Holbung, dan desa adat Batak Toba',
    guideId: 'guide-toba',
    cityId: 'city-samosir',
    startDate: '2026-12-19',
    endDate: '2026-12-21',
    durationLabel: '3 Hari 2 Malam',
    tripTag: 'Ferry & MPV',
    pricePerPerson: 2150000,
    totalQuota: 16,
    remainingQuota: 11,
    coverUrl: IMAGES.danauToba,
    description:
      'Liburan keluarga bernuansa sejuk di tepi Danau Toba dan Pulau Samosir dengan ritme perjalanan yang nyaman untuk anak hingga orang tua.',
    inclusions: [
      'Hotel tepi danau di Samosir (2 malam)',
      'Penyeberangan kapal ferry & kendaraan wisata ber-AC',
      'Makan 6x termasuk sajian kuliner khas Danau Toba',
      'Pemandu wisata ramah keluarga',
    ],
    exclusions: ['Tiket pesawat menuju Bandara Silangit / Kualanamu'],
    itinerary: [
      {
        destinationId: 'dest-toba',
        dayLabel: 'Hari 1',
        activityNote:
          'Penyeberangan ke Pulau Samosir, check-in resort tepi danau, santai sore menikmati angin Toba.',
      },
      {
        destinationId: 'dest-toba',
        dayLabel: 'Hari 2–3',
        activityNote:
          'Eksplorasi Bukit Holbung, Air Terjun Efrata, dan Desa Adat Tomok sebelum kembali ke Parapat.',
      },
    ],
    createdAt: '2026-02-22',
  },
  {
    id: 'pkg-toba-2d1n',
    title: 'Jelajah Bukit Holbung & Desa Tomok',
    subtitle: 'Wisata alam punggung bukit hijau Samosir serta pertunjukan budaya Batak',
    guideId: 'guide-toba',
    cityId: 'city-samosir',
    startDate: '2026-12-29',
    endDate: '2026-12-30',
    durationLabel: '2 Hari 1 Malam',
    tripTag: 'Kapal Danau',
    pricePerPerson: 1350000,
    totalQuota: 14,
    remainingQuota: 4,
    coverUrl: IMAGES.danauToba,
    description:
      'Paket ringkas menikmati panorama Bukit Holbung dan berlayar melintasi perairan tenang Danau Toba menuju Samosir.',
    inclusions: [
      'Penginapan tepi danau Tuk-Tuk Samosir (1 malam)',
      'Sewa kapal penyeberangan & kendaraan lokal',
      'Makan 3x & tiket masuk kawasan wisata',
    ],
    exclusions: ['Tiket pesawat menuju Sumatera Utara'],
    itinerary: [
      {
        destinationId: 'dest-toba',
        dayLabel: 'Hari 1',
        activityNote:
          'Menyusuri Desa Tomok, menari Tortor bersama Sigale-gale, dan bermalam di Tuk-Tuk.',
      },
      {
        destinationId: 'dest-toba',
        dayLabel: 'Hari 2',
        activityNote:
          'Pendakian ringan pagi ke Bukit Holbung dengan panorama kaldera Toba 360 derajat.',
      },
    ],
    createdAt: '2026-03-17',
  },
  {
    id: 'pkg-toba-ekowisata-4d3n',
    title: 'Pesona Kaldera Toba & Air Terjun Efrata',
    subtitle: 'Ekowisata lengkap menyusuri geosite UNESCO Kaldera Toba dan tenun ulos',
    guideId: 'guide-toba',
    cityId: 'city-samosir',
    startDate: '2027-01-12',
    endDate: '2027-01-15',
    durationLabel: '4 Hari 3 Malam',
    tripTag: 'Privat',
    pricePerPerson: 2950000,
    totalQuota: 10,
    remainingQuota: 7,
    coverUrl: IMAGES.danauToba,
    description:
      'Perjalanan privat mendalam mengunjungi situs geologi Kaldera Toba, Bukit Sibea-bea, Air Terjun Efrata, dan perbukitan Holbung.',
    inclusions: [
      'Resor tepi Danau Toba (3 malam) & mobil privat full AC',
      'Pemandu sejarah Batak & geowisata Toba',
      'Sarapan harian & 3x makan siang khas lokal',
    ],
    exclusions: ['Tiket pesawat menuju Silangit/Medan'],
    itinerary: [
      {
        destinationId: 'dest-toba',
        dayLabel: 'Hari 1–2',
        activityNote:
          'Penjemputan Bandara Silangit, Bukit Sibea-bea, dan trekking sore Bukit Holbung.',
      },
      {
        destinationId: 'dest-toba',
        dayLabel: 'Hari 3–4',
        activityNote:
          'Air Terjun Efrata, Kampung Ulos Hutaraja, serta relaksasi di tepi Danau Toba.',
      },
    ],
    createdAt: '2026-03-18',
  },

  // ── 6. Candi Borobudur & Bukit Punthuk Setumbu (3 paket) ──
  {
    id: 'pkg-java-heritage-2d1n',
    title: 'Borobudur Sunrise & Merapi Heritage',
    subtitle: 'Menjelajahi keagungan Candi Borobudur dan lanskap sejarah Jawa Tengah',
    guideId: 'guide-dewi',
    cityId: 'city-magelang',
    startDate: '2026-12-21',
    endDate: '2026-12-22',
    durationLabel: '2 Hari 1 Malam',
    tripTag: 'Mobil & Andong',
    pricePerPerson: 1650000,
    totalQuota: 10,
    remainingQuota: 0,
    coverUrl: IMAGES.borobudur,
    description:
      'Tur budaya mendalam di Magelang menikmati kabut pagi dari Punthuk Setumbu dan tur relief Candi Borobudur bersama pemandu sejarah.',
    inclusions: [
      'Hotel butik kawasan Borobudur (1 malam)',
      'Tiket masuk kawasan Candi Borobudur & Punthuk Setumbu',
      'Transportasi lokal & pemandu sejarah',
    ],
    exclusions: ['Tiket kereta api / pesawat menuju Yogyakarta'],
    itinerary: [
      {
        destinationId: 'dest-borobudur',
        dayLabel: 'Hari 1',
        activityNote:
          'Tiba di Magelang, tur desa wisata Candirejo menggunakan andong tradisional.',
      },
      {
        destinationId: 'dest-borobudur',
        dayLabel: 'Hari 2',
        activityNote:
          'Sunrise di Punthuk Setumbu dan tur arsitektur relief Candi Borobudur.',
      },
    ],
    createdAt: '2026-03-01',
  },
  {
    id: 'pkg-borobudur-1d',
    title: 'Wisata Relief Candi & Desa Candirejo',
    subtitle: 'Tur seharian menyusuri stupa Borobudur, Candi Pawon, dan desa asri Magelang',
    guideId: 'guide-dewi',
    cityId: 'city-magelang',
    startDate: '2026-12-28',
    endDate: '2026-12-28',
    durationLabel: '1 Hari',
    tripTag: 'Tur Sepeda',
    pricePerPerson: 780000,
    totalQuota: 15,
    remainingQuota: 9,
    coverUrl: IMAGES.borobudur,
    description:
      'Aktivitas budaya seharian dengan pemandu terakreditasi menelusuri makna relief Karmawibhangga dan bersepeda santai di pedesaan Magelang.',
    inclusions: [
      'Tiket naik struktur Candi Borobudur & sandal upanat',
      'Sepeda wisata & andong di Desa Candirejo',
      'Makan siang kuliner Jawa tradisional',
    ],
    exclusions: ['Akomodasi penginapan'],
    itinerary: [
      {
        destinationId: 'dest-borobudur',
        dayLabel: 'Hari 1',
        activityNote:
          'Sesi pagi di Candi Borobudur bersama pemandu sejarah, lanjut bersepeda menyusuri sawah & sentra gerabah.',
      },
    ],
    createdAt: '2026-03-19',
  },
  {
    id: 'pkg-borobudur-menoreh-3d2n',
    title: 'Eksplorasi Borobudur & Perbukitan Menoreh',
    subtitle: 'Perjalanan warisan sejarah Syailendra, Punthuk Setumbu, dan kopi Menoreh',
    guideId: 'guide-bagas',
    cityId: 'city-magelang',
    startDate: '2027-01-07',
    endDate: '2027-01-09',
    durationLabel: '3 Hari 2 Malam',
    tripTag: 'Privat',
    pricePerPerson: 2450000,
    totalQuota: 12,
    remainingQuota: 3,
    coverUrl: IMAGES.borobudur,
    description:
      'Tur privat bernuansa tenang memadukan wisata sejarah Candi Borobudur dengan keindahan alam perbukitan Menoreh di Magelang.',
    inclusions: [
      'Resor bernuansa alam di sekitar Borobudur (2 malam)',
      'Mobil privat AC & pemandu sejarah berlisensi',
      'Tiket sunrise Punthuk Setumbu & naik Candi Borobudur',
    ],
    exclusions: ['Tiket kereta api / pesawat menuju YIA'],
    itinerary: [
      {
        destinationId: 'dest-borobudur',
        dayLabel: 'Hari 1–2',
        activityNote:
          'Check-in resor, sunrise Punthuk Setumbu, dan tur komprehensif Candi Borobudur serta Candi Mendut.',
      },
      {
        destinationId: 'dest-borobudur',
        dayLabel: 'Hari 3',
        activityNote:
          'Menikmati kopi seduh di perbukitan Menoreh sebelum kembali ke stasiun/bandara.',
      },
    ],
    createdAt: '2026-03-20',
  },

  // ── 7. Kepulauan Karst Piaynemo, Raja Ampat (3 paket) ──
  {
    id: 'pkg-piaynemo-4d3m',
    title: 'Liveaboard Piaynemo & Laguna Zamrud',
    subtitle: 'Pelayaran eksklusif menuju puncak dek Piaynemo, Telaga Bintang, dan Pasir Timbul',
    guideId: 'guide-raka',
    cityId: 'city-raja-ampat',
    startDate: '2026-12-22',
    endDate: '2026-12-25',
    durationLabel: '4 Hari 3 Malam',
    tripTag: 'Kapal Wisata',
    pricePerPerson: 6450000,
    totalQuota: 10,
    remainingQuota: 3,
    coverUrl: IMAGES.heroRajaAmpat,
    description:
      'Paket terbaik menyusuri ikon Raja Ampat dari gugusan bukit karst Piaynemo hingga perairan sebening kaca di Desa Wisata Arborek.',
    inclusions: [
      'Resor atas air di Waigeo/Kri (3 malam) & speedboat privat',
      'Makan lengkap 3x sehari & perlengkapan snorkeling',
      'Pemandu lokal Papua & biaya sandar kampung wisata',
    ],
    exclusions: [
      'Tiket pesawat ke Bandara Domine Eduard Osok Sorong',
      'Kartu Jasa Lingkungan Raja Ampat (PIN KJL)',
    ],
    itinerary: [
      {
        destinationId: 'dest-piaynemo',
        dayLabel: 'Hari 1',
        activityNote:
          'Penyeberangan kapal cepat dari Sorong ke Waisai, check-in resor, dan snorkeling dermaga.',
      },
      {
        destinationId: 'dest-piaynemo',
        dayLabel: 'Hari 2–3',
        activityNote:
          'Mendaki dek pandang Piaynemo, Telaga Bintang, Yenbuba, Pasir Timbul, dan Desa Arborek.',
      },
      {
        destinationId: 'dest-piaynemo',
        dayLabel: 'Hari 4',
        activityNote:
          'Foto pagi di Friwen Wall dan kembali menuju Pelabuhan Sorong.',
      },
    ],
    createdAt: '2026-03-21',
  },
  {
    id: 'pkg-piaynemo-3d2m',
    title: 'Island Hopping Piaynemo & Telaga Bintang',
    subtitle: 'Tur kilat speedboat menjelajahi Piaynemo, Kali Biru, dan Sauwandarek',
    guideId: 'guide-raka',
    cityId: 'city-raja-ampat',
    startDate: '2027-01-03',
    endDate: '2027-01-05',
    durationLabel: '3 Hari 2 Malam',
    tripTag: 'Speedboat',
    pricePerPerson: 4850000,
    totalQuota: 12,
    remainingQuota: 8,
    coverUrl: IMAGES.heroRajaAmpat,
    description:
      'Perjalanan terstruktur 3 hari 2 malam berfokus pada titik panorama ikonik Piaynemo dan kejernihan sungai Kali Biru Mayalibit.',
    inclusions: [
      'Homestay nyaman di Waisai/Waigeo (2 malam)',
      'Speedboat island hopping & pemandu bersertifikat',
      'Makan 7x & dokumentasi foto perjalanan',
    ],
    exclusions: ['Tiket pesawat Sorong PP & PIN KJL Raja Ampat'],
    itinerary: [
      {
        destinationId: 'dest-piaynemo',
        dayLabel: 'Hari 1–2',
        activityNote:
          'Ferry ke Waisai, island hopping penuh ke Piaynemo, Telaga Bintang, dan Kampung Sauwandarek.',
      },
      {
        destinationId: 'dest-piaynemo',
        dayLabel: 'Hari 3',
        activityNote:
          'Kunjungan Kali Biru Warsambin dan transfer kapal kembali ke Sorong.',
      },
    ],
    createdAt: '2026-03-22',
  },
  {
    id: 'pkg-piaynemo-5d4m',
    title: 'Ekspedisi Raja Ampat & Wayag Privat',
    subtitle: 'Petualangan laut menyeluruh dari karst Piaynemo hingga laguna Wayag Utara',
    guideId: 'guide-made',
    cityId: 'city-raja-ampat',
    startDate: '2027-01-14',
    endDate: '2027-01-18',
    durationLabel: '5 Hari 4 Malam',
    tripTag: 'Privat',
    pricePerPerson: 8200000,
    totalQuota: 8,
    remainingQuota: 6,
    coverUrl: IMAGES.heroRajaAmpat,
    description:
      'Ekspedisi privat eksklusif menyatukan dua ikon terbesar Raja Ampat—gugusan karst Piaynemo dan puncak laguna Wayag—bersama kru profesional.',
    inclusions: [
      'Penginapan resor pulau (4 malam) & charter speedboat twin-engine',
      'Full-board meals, buah segar, & air minum isi ulang',
      'Alat snorkeling, pelampung, & pemandu lokal berlisensi',
    ],
    exclusions: ['Tiket pesawat Sorong PP & PIN Konservasi Raja Ampat'],
    itinerary: [
      {
        destinationId: 'dest-piaynemo',
        dayLabel: 'Hari 1–2',
        activityNote:
          'Eksplorasi Piaynemo, Telaga Bintang, dan titik snorkeling karang keras di Selat Dampier.',
      },
      {
        destinationId: 'dest-piaynemo',
        dayLabel: 'Hari 3–5',
        activityNote:
          'Pelayaran menuju Wayag Puncak 1 & 2, berenang bersama hiu jinak, dan kembali ke Sorong.',
      },
    ],
    createdAt: '2026-03-23',
  },
];

export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'res-1',
    bookingCode: 'NLK-20261218-042',
    userId: 'usr-wisatawan-1',
    touristName: 'Sinta Wijaya',
    touristEmail: 'sinta.wijaya@email.com',
    touristPhone: '0812-3456-7890',
    packageId: 'pkg-komodo-3d2n',
    visitDate: '2026-05-15',
    peopleCount: 2,
    unitPrice: 3450000,
    totalPrice: 6900000,
    reservationStatus: 'Confirmed',
    paymentStatus: 'Berhasil',
    paymentMethod: 'Transfer Bank',
    notes: 'Mohon kabin lantai atas bila tersedia.',
    createdAt: '2026-04-02T09:30:00',
    paidAt: '2026-04-02T09:42:00',
  },
  {
    id: 'res-2',
    bookingCode: 'NLK-20261221-019',
    userId: 'usr-wisatawan-1',
    touristName: 'Sinta Wijaya',
    touristEmail: 'sinta.wijaya@email.com',
    touristPhone: '0812-3456-7890',
    packageId: 'pkg-bromo-2d1n',
    visitDate: '2026-06-05',
    peopleCount: 3,
    unitPrice: 1150000,
    totalPrice: 3450000,
    reservationStatus: 'Pending',
    paymentStatus: 'Menunggu Pembayaran',
    createdAt: '2026-04-10T14:15:00',
  },
  {
    id: 'res-3',
    bookingCode: 'NLK-20261214-008',
    userId: 'usr-wisatawan-1',
    touristName: 'Sinta Wijaya',
    touristEmail: 'sinta.wijaya@email.com',
    touristPhone: '0812-3456-7890',
    packageId: 'pkg-toba-3d2n',
    visitDate: '2026-06-12',
    peopleCount: 2,
    unitPrice: 2150000,
    totalPrice: 4300000,
    reservationStatus: 'Cancelled',
    paymentStatus: 'Dibatalkan',
    paymentMethod: 'QRIS',
    createdAt: '2026-03-22T11:05:00',
  },
  {
    id: 'res-4',
    bookingCode: 'NLK-20261224-051',
    userId: 'usr-wisatawan-2',
    touristName: 'Budi Santoso',
    touristEmail: 'budi.santoso@email.com',
    touristPhone: '0813-9876-5432',
    packageId: 'pkg-ubud-4d3n',
    visitDate: '2026-05-22',
    peopleCount: 4,
    unitPrice: 2850000,
    totalPrice: 11400000,
    reservationStatus: 'Confirmed',
    paymentStatus: 'Berhasil',
    paymentMethod: 'E-Wallet',
    createdAt: '2026-04-12T16:20:00',
    paidAt: '2026-04-12T16:25:00',
  },
  {
    id: 'res-5',
    bookingCode: 'NLK-20261226-063',
    userId: 'usr-wisatawan-2',
    touristName: 'Budi Santoso',
    touristEmail: 'budi.santoso@email.com',
    touristPhone: '0813-9876-5432',
    packageId: 'pkg-java-heritage-2d1n',
    visitDate: '2026-06-19',
    peopleCount: 2,
    unitPrice: 1650000,
    totalPrice: 3300000,
    reservationStatus: 'Confirmed',
    paymentStatus: 'Berhasil',
    paymentMethod: 'Kartu Kredit',
    createdAt: '2026-04-14T10:10:00',
    paidAt: '2026-04-14T10:12:00',
  },
];
