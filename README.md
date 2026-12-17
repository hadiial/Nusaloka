# Nusaloka

**Katalog Destinasi Wisata dan Pemesanan Paket Wisata Nusantara**  
Proyek Tugas Besar — **Kelompok 3 Kelas D**  
Jurusan Teknik Informatika, Universitas Islam Negeri (UIN) Sunan Gunung Djati Bandung

**Nusaloka** adalah platform web terintegrasi untuk menjelajahi katalog destinasi wisata Nusantara dan melakukan pemesanan paket wisata secara daring. Aplikasi ini menghubungkan wisatawan dengan paket perjalanan terkurasi lengkap bersama pemandu lokal (*tour guide*), validasi kuota secara transaksional, simulasi pembayaran, serta panel administrasi bagi pengelola.

---

## Fitur Utama

### Pengunjung & Wisatawan
- **Eksplorasi Destinasi Wisata:** Filter berdasarkan kota dan kategori, pencarian kata kunci, galeri multi-foto destinasi, daftar fasilitas, informasi HTM & rating, serta tautan langsung ke Google Maps.
- **Katalog Paket Wisata Aktif:** Menampilkan daftar paket wisata yang masih dalam periode aktif beserta jadwal keberangkatan, informasi *tour guide*, sisa kuota secara *real-time*, dan urutan rute destinasi.
- **Pemesanan Paket Wisata:** Validasi ketersediaan kuota secara transaksional, validasi rentang tanggal kalender (`YYYY-MM-DD`), serta perhitungan total biaya dan *snapshot* harga satuan langsung di backend.
- **Simulasi Pembayaran & Riwayat Reservasi:** Alur pembayaran simulasi (`Transfer Bank`, `QRIS`, `E-Wallet`, `Virtual Account`) yang mengubah status dari `pending` ke `confirmed`, riwayat reservasi pribadi, serta pembatalan reservasi `pending` yang otomatis mengembalikan kuota.
- **Manajemen Profil:** Pembaruan nama, kontak, serta penggantian kata sandi dengan verifikasi `current_password`.

### Pengelola (Admin)
- **Dashboard Ringkasan & Statistik:** KPI total destinasi, paket wisata, reservasi, pembayaran *pending*, pendapatan terkonfirmasi, grafik tren reservasi bulanan berbasis data aktual, paket terlaris, serta pemantauan kuota hampir habis.
- **Manajemen Data Master:** CRUD lengkap dengan paginasi untuk data **Kota**, **Kategori**, **Fasilitas**, dan **Tour Guide**.
- **Manajemen Destinasi Wisata:** CRUD destinasi wisata disertai unggah dan penghapusan multi-foto (`storage:link` + validasi tipe & ukuran file) serta relasi fasilitas.
- **Manajemen Paket Wisata:** CRUD paket wisata beserta penyusunan urutan rute destinasi (`paket_wisata_destinasi`), termasuk penyimpanan riwayat paket kedaluwarsa dengan penanda otomatis **`Periode Berakhir`**.
- **Pemantauan Reservasi & Laporan Transaksi:** Inspeksi detail reservasi wisatawan, pembatalan reservasi *pending*, rekapitulasi laporan berdasarkan periode/paket/status, serta pratinjau cetak / ekspor PDF.

---

## Tech Stack & Arsitektur

Aplikasi Nusaloka dibangun menggunakan arsitektur terkontainerisasi berbasis Docker sehingga dapat dijalankan secara seragam tanpa perlu menginstal PHP, Composer, Nginx, atau MySQL secara lokal.

| Komponen | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Backend & Framework** | PHP 8.4 + Laravel 13 | Berada di direktori `src/` (REST API `/api/*` & kompatibilitas web session) |
| **Frontend & Styling** | React + TypeScript + Vite + Tailwind CSS | SPA terintegrasi dengan Laravel Vite di direktori `src/` |
| **Database** | MySQL 8.0 | Skema 3NF (12 tabel), image `mysql:8.0` |
| **Web Server** | Nginx | Container `nusaloka_web` (`nginx:alpine`) terikat ke `127.0.0.1:8000` (`http://localhost:8000` untuk akses lokal; di balik Nginx Reverse Proxy & SSL aaPanel saat produksi) |
| **Kontainerisasi** | Docker & Docker Compose | Layanan: `app`, `web`, dan `db` dalam jaringan internal `nusaloka_net` |

---

## Struktur Direktori

```text
nusaloka/
├── src/                        # Aplikasi Laravel 13 + Frontend React/TypeScript SPA
│   ├── app/                    # Controllers (Api/, Pengelola/, Wisatawan/), Models, Middleware
│   ├── assets/                 # Aset gambar & logo resmi Nusaloka (teal & cream)
│   ├── components/             # Komponen reusable React (Navbar, AdminLayout, BrandMark, dll.)
│   ├── context/                # State global & integrasi API React (AppContext.tsx)
│   ├── database/               # Migrations (12 tabel 3NF) & Seeders
│   ├── pages/                  # Halaman React (public/, auth/, booking/, admin/)
│   ├── public/                 # Entrypoint publik, favicon, storage symlink, hasil build Vite
│   ├── resources/              # Entrypoint SPA (spa.blade.php) & views/assets Laravel
│   ├── routes/                 # Definisi route web.php & api.php
│   ├── tests/                  # Automated PHPUnit Unit & Feature Tests
│   ├── utils/                  # Helper API & formatter tanggal kalender/mata uang
│   ├── package.json            # Dependensi & skrip build frontend (Vite + React)
│   └── vite.config.js          # Konfigurasi Laravel Vite Plugin
├── database/                   # Skrip SQL inisialisasi & dokumentasi skema database
├── design/                     # Referensi prototipe UI/UX HTML
├── docker/
│   └── nginx/
│       └── default.conf        # Konfigurasi virtual host Nginx container
├── docs/
│   ├── deployment.md           # Dokumentasi panduan deployment (Ubuntu 24.04 + aaPanel + Docker)
│   └── testing.md              # Dokumentasi skenario & panduan pengujian (PHPUnit + QA)
├── Dockerfile                  # Multi-stage build (Node 22 Vite build → PHP 8.4-FPM)
├── compose.yaml                # Orkestrasi layanan Docker (app, web 127.0.0.1:8000, db)
├── .env.example                # Template environment variable untuk Docker Compose (root)
├── package.json                # Skrip lint/type-check TypeScript di root
├── tsconfig.json               # Konfigurasi TypeScript
└── README.md                   # Dokumentasi utama proyek
```

---

## Panduan Setup Lokal (Docker)

Pastikan **Git** dan **Docker** (Docker Desktop di Windows/macOS atau Docker Engine + Docker Compose di Linux) sudah terpasang dan berjalan di perangkat Anda. Anda **tidak perlu** menginstal PHP, Composer, Nginx, atau MySQL secara lokal.

### 1. Clone Repositori

```bash
git clone https://github.com/hadiial/nusaloka.git
cd nusaloka
```

### 2. Konfigurasi Environment (`.env` Root & `src/.env`)

Salin file `.env.example` di root proyek menjadi `.env`:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
Copy-Item src\.env.example src\.env
```

**Linux / macOS / Git Bash:**
```bash
cp .env.example .env
cp src/.env.example src/.env
```

Pastikan konfigurasi aplikasi dan database pada `src/.env` mengarah ke service `db` milik Docker Compose:

```env
APP_URL=http://localhost:8000
APP_TIMEZONE=Asia/Jakarta

DB_CONNECTION=mysql
DB_HOST=db
DB_PORT=3306
DB_DATABASE=nusaloka
DB_USERNAME=nusaloka_user
DB_PASSWORD=changeme_secret
```

> **Catatan:** Nilai `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` pada `src/.env` harus sama persis dengan `MYSQL_DATABASE`, `MYSQL_USER`, dan `MYSQL_PASSWORD` pada file `.env` di root.

### 3. Build & Jalankan Container Docker

Jalankan perintah berikut dari root direktori proyek:

```bash
docker compose up -d --build
```

Tunggu hingga proses build image selesai dan seluruh container (`nusaloka_app`, `nusaloka_web`, `nusaloka_db`) berstatus `Up`.

### 4. Set Permission, Migrasi Database, Storage Link, & Akses Aplikasi

1. Set kepemilikan dan permission folder `storage` serta `bootstrap/cache` di dalam container `app`:

   ```bash
   docker compose exec app chown -R www-data:www-data storage bootstrap/cache
   docker compose exec app chmod -R 775 storage bootstrap/cache
   ```

2. Jika `APP_KEY` pada `src/.env` masih kosong, generate application key terlebih dahulu:

   ```bash
   docker compose exec app php artisan key:generate
   ```

3. Jalankan migrasi dan seeder database:

   ```bash
   docker compose exec app php artisan migrate --seed
   ```

4. Buat symlink `public/storage` ke `storage/app/public` agar foto destinasi yang diunggah dapat diakses oleh browser:

   ```bash
   docker compose exec app php artisan storage:link
   ```

5. Build aset frontend React/Vite (jika folder `src/public/build` belum tersedia di host):

   ```bash
   npm --prefix src install
   npm --prefix src run build
   ```

6. Buka aplikasi di browser melalui:

   **[http://localhost:8000](http://localhost:8000)** *(container `nusaloka_web` terikat ke `127.0.0.1:8000` agar aman di balik Nginx Reverse Proxy & SSL aaPanel saat deployment produksi, sekaligus tetap dapat diakses secara lokal via `localhost:8000`)*.

### Perintah Docker Harian yang Sering Digunakan

| Kebutuhan | Perintah |
| :--- | :--- |
| Cek status container | `docker compose ps` |
| Lihat log aplikasi / Nginx / DB | `docker compose logs -f` |
| Jalankan seluruh test PHPUnit | `docker compose exec app php artisan test` |
| Masuk ke shell container `app` | `docker compose exec app bash` |
| Jalankan perintah Artisan | `docker compose exec app php artisan <perintah>` |
| Jalankan Composer di container | `docker compose exec app composer <perintah>` |
| Hentikan seluruh container | `docker compose down` |

---

## Akun Demo Bawaan (`UserSeeder`)

Setelah menjalankan `php artisan migrate --seed`, akun berikut dapat langsung digunakan untuk mencoba seluruh alur aplikasi di lingkungan lokal:

| Peran (`role`) | Email | Username | Password |
| :--- | :--- | :--- | :--- |
| `pengelola` (Admin) | `pengelola@nusaloka.id` | `admin_nusaloka` | `password123` |
| `wisatawan` (A) | `budi@nusaloka.id` | `budi_wisata` | `password123` |
| `wisatawan` (B) | `siti@nusaloka.id` | `siti_travel` | `password123` |

> **Catatan Keamanan:** Kredensial di atas hanya ditujukan untuk pengujian lokal. Di lingkungan produksi, segera ganti password akun `pengelola` setelah inisialisasi awal.

---

## Ringkasan Skema Database 3NF (12 Tabel)

Basis data Nusaloka dirancang mengikuti kaidah **Third Normal Form (3NF)** yang terdiri dari 12 tabel berikut:

| No. | Nama Tabel | Kolom Utama & Relasi |
| :---: | :--- | :--- |
| 1 | `users` | `id`, `email`, `password_hash`, `role`, `username`, `nama`, `kontak` |
| 2 | `kota` | `id`, `nama_kota` |
| 3 | `kategori` | `id`, `nama_kategori` |
| 4 | `tempat_wisata` | `id`, `kota_id`, `kategori_id`, `nama`, `alamat`, `link_gmaps`, `deskripsi`, `htm`, `rating` |
| 5 | `foto_tempat_wisata` | `id`, `tempat_wisata_id`, `url_foto`, `keterangan` |
| 6 | `fasilitas` | `id`, `nama_fasilitas` |
| 7 | `tempat_wisata_fasilitas` | `id`, `tempat_wisata_id`, `fasilitas_id` |
| 8 | `tour_guide` | `id`, `nama`, `kontak` |
| 9 | `paket_wisata` | `id`, `pengelola_id`, `tour_guide_id`, `nama_paket`, `deskripsi`, `harga_satuan`, `kuota_total`, `sisa_kuota`, `tanggal_mulai`, `tanggal_selesai` |
| 10 | `paket_wisata_destinasi` | `id`, `paket_wisata_id`, `tempat_wisata_id`, `urutan` |
| 11 | `reservasi` | `id`, `wisatawan_id`, `paket_wisata_id`, `kuantitas`, `tanggal_kunjungan`, `harga_satuan`, `total`, `status_reservasi` |
| 12 | `pembayaran_simulasi` | `id`, `reservasi_id`, `metode_simulasi`, `nominal`, `status_pembayaran`, `waktu_bayar` |

---

## Aturan Bisnis Inti & Keamanan

Seluruh fitur dalam sistem mematuhi aturan bisnis dan standar keamanan berikut:

1. **Peran Pengguna (Role):**
   - Tabel `users` hanya memiliki dua nilai `role`: `pengelola` (admin) dan `wisatawan`. Registrasi publik selalu menetapkan `role = 'wisatawan'`.
   - `tour_guide` merupakan tabel data master tanpa akses login.

2. **Validasi Kuota Transaksional (Anti Race Condition):**
   - Pengecekan ketersediaan `sisa_kuota` dan pembuatan record `reservasi` dibungkus dalam `DB::transaction()` menggunakan penguncian baris (`lockForUpdate()`).

3. **Perhitungan Harga di Backend & Snapshot Harga:**
   - Nilai `total = harga_satuan * kuantitas` dihitung sepenuhnya di sisi backend (input `total` dari form/browser diabaikan).
   - Nilai `harga_satuan` dari `paket_wisata` disimpan sebagai **snapshot** pada tabel `reservasi` saat reservasi dibuat agar perubahan harga paket di kemudian hari tidak mengubah nilai transaksi lama.

4. **Siklus Status Reservasi & Kuota:**
   - `pending`: Status awal saat reservasi dibuat (`sisa_kuota` paket berkurang sesuai `kuantitas`).
   - `confirmed`: Status setelah proses `pembayaran_simulasi` berhasil.
   - `cancelled`: Status saat reservasi dibatalkan (`sisa_kuota` paket dikembalikan sesuai `kuantitas`).

5. **Paket Wisata Kedaluwarsa (*Expired*):**
   - Paket wisata dengan `tanggal_selesai < hari ini` otomatis disembunyikan dari katalog publik (`/paket`, beranda, dan destinasi terkait) serta ditolak saat dipesan (`422`).
   - Data paket tetap tersimpan utuh di database dan tetap ditampilkan di panel pengelola dengan status/badge **`Periode Berakhir`** untuk kebutuhan riwayat, laporan, dan statistik.

6. **Konsistensi Tanggal Kalender (`YYYY-MM-DD`):**
   - Rentang jadwal keberangkatan (`tanggal_mulai` s.d. `tanggal_selesai`) dan `tanggal_kunjungan` diproses serta diserialisasi secara konsisten sebagai tanggal kalender murni `YYYY-MM-DD` (casting `date:Y-m-d` di backend dan parsing kalender lokal di frontend) tanpa pergeseran timezone UTC, sehingga pemesanan tepat pada `tanggal_mulai` maupun `tanggal_selesai` selalu valid.

7. **Privasi Reservasi:**
   - Data reservasi bersifat privat: pengguna dengan role `wisatawan` hanya diizinkan mengakses atau memproses reservasi miliknya sendiri (`wisatawan_id == auth()->id()`).

8. **Standar Keamanan Aplikasi:**
   - Menggunakan Eloquent ORM / Query Builder (tanpa raw SQL tanpa parameter binding).
   - Menerapkan autentikasi Bearer token terisolasi (`api_tokens` store) pada endpoint `/api/*`, validasi role (`pengelola` vs `wisatawan`), serta validasi tipe, ukuran, dan ekstensi untuk unggah gambar.
   - Proteksi CSRF (`@csrf`) aktif pada form sesi web dan escaping output mencegah XSS.
   - File `.env` dan kredensial rahasia dikecualikan dari repositori.

---

## Dokumentasi Tambahan

- Panduan Deployment Production (Ubuntu 24.04 + aaPanel + Docker): [docs/deployment.md](docs/deployment.md)
- Panduan & Skenario Pengujian (PHPUnit 30 Test / 247 Assertions + QA): [docs/testing.md](docs/testing.md)
