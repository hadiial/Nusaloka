# Nusaloka

**Katalog Destinasi Wisata dan Pemesanan Paket Wisata**  
Proyek Tugas Besar — **Kelompok 3 Kelas D**  
Jurusan Teknik Informatika, Universitas Islam Negeri (UIN) Sunan Gunung Djati Bandung

---

## Tech Stack & Arsitektur

Aplikasi Nusaloka dibangun menggunakan arsitektur terkontainerisasi berbasis Docker sehingga seluruh tim dapat menjalankan environment yang seragam tanpa perlu menginstal PHP, Composer, Nginx, atau MySQL secara lokal.

| Komponen | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Backend & Framework** | PHP 8.4 + Laravel 13 | Berada di direktori `src/` |
| **Frontend & Styling** | Blade + Tailwind CSS | Server-side rendering & utility-first CSS |
| **Database** | MySQL 8.0 | Skema 3NF (12 tabel), image `mysql:8.0` |
| **Web Server** | Nginx | Reverse proxy ke PHP-FPM (`nginx:alpine`) pada port `8000` |
| **Kontainerisasi** | Docker & Docker Compose | Layanan: `app`, `web`, dan `db` dalam jaringan `nusaloka_net` |

---

## Struktur Direktori

```text
nusaloka/
├── src/                        # Kode aplikasi Laravel 13 (Controllers, Models, Views, Migrations, dll.)
├── database/                   # Skrip SQL inisialisasi & dokumentasi skema database
├── docker/
│   └── nginx/
│       └── default.conf        # Konfigurasi virtual host Nginx
├── docs/
│   ├── deployment.md           # Dokumentasi panduan deployment
│   └── testing.md              # Dokumentasi skenario & panduan pengujian
├── Dockerfile                  # Konfigurasi image PHP 8.4 + ekstensi Laravel untuk container app
├── compose.yaml                # Orkestrasi layanan Docker (app, web, db)
├── .env.example                # Template environment variable untuk Docker Compose (root)
└── README.md                   # Dokumentasi utama proyek
```

---

## Panduan Setup Lokal Setelah `git clone`

Pastikan **Git** dan **Docker** (Docker Desktop di Windows/macOS atau Docker Engine + Docker Compose di Linux) sudah terpasang dan berjalan di perangkat Anda. Anda **tidak perlu** menginstal PHP, Composer, Nginx, atau MySQL secara lokal.

### 1. Clone Repositori & Checkout ke `develop`

```bash
git clone https://github.com/hadiial/nusaloka.git
cd nusaloka
git checkout develop
```

### 2. Konfigurasi Environment (`.env` Root & `src/.env`)

Salin file `.env.example` di root proyek menjadi `.env`:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**Linux / macOS / Git Bash:**
```bash
cp .env.example .env
```

Sesuaikan nilai kredensial pada `.env` di root (jika diperlukan), lalu pastikan file `src/.env` juga tersedia (salin dari `src/.env.example` jika belum ada) dan arahkan konfigurasi database-nya ke service `db` milik Docker Compose:

```env
APP_URL=http://localhost:8000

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

Tunggu hingga proses build image selesai dan seluruh container (`nusaloka_app`, `nusaloka_web`, `nusaloka_db`) berstatus `running` / `healthy`.

### 4. Set Permission, Migrasi Database, & Akses Aplikasi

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

4. Buka aplikasi di browser melalui:

   **[http://localhost:8000](http://localhost:8000)**

### Perintah Docker Harian yang Sering Digunakan

| Kebutuhan | Perintah |
| :--- | :--- |
| Cek status container | `docker compose ps` |
| Lihat log aplikasi / Nginx / DB | `docker compose logs -f` |
| Masuk ke shell container `app` | `docker compose exec app bash` |
| Jalankan perintah Artisan | `docker compose exec app php artisan <perintah>` |
| Jalankan Composer di container | `docker compose exec app composer <perintah>` |
| Hentikan seluruh container | `docker compose down` |

---

## Alur Kerja Git Tim (Branching & Pull Request)

Untuk menjaga stabilitas kode selama pengembangan kolaboratif, seluruh anggota tim **wajib** mengikuti alur kerja berikut:

1. **Struktur Branch Utama:**
   - `main` — Dikunci khusus untuk **rilis stabil / deployment**. Dilarang melakukan push langsung ke `main`.
   - `develop` — Branch **integrasi utama** tempat seluruh fitur digabungkan sebelum dirilis.

2. **Membuat Feature Branch:**
   Setiap anggota wajib membuat branch baru dari `develop` sebelum mulai ngoding. Gunakan penamaan yang deskriptif sesuai modul:
   - `feature/backend-core`
   - `feature/frontend-wisatawan`
   - `feature/admin-panel`
   - `feature/qa-docs`

   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/nama-fitur-anda
   ```

3. **Sinkronisasi Sebelum Push & Pull Request:**
   Sebelum melakukan `git push` atau membuka Pull Request (PR) ke `develop`, wajib menarik pembaruan terbaru dari `develop` dan menyelesaikan konflik secara lokal jika ada:

   ```bash
   git pull origin develop
   ```

4. **Larangan Keras:**
   - **Dilarang keras melakukan commit file `.env`** maupun `src/.env` ke repositori. Pastikan kredensial rahasia tidak pernah ditulis langsung (*hardcoded*) di dalam kode.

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

Seluruh fitur dalam sistem wajib mematuhi aturan bisnis dan standar keamanan berikut:

1. **Peran Pengguna (Role):**
   - Tabel `users` hanya memiliki dua nilai `role`: `pengelola` (1 akun admin) dan `wisatawan`.
   - `tour_guide` merupakan tabel data master tanpa akses login.

2. **Validasi Kuota Transaksional (Anti Race Condition):**
   - Pengecekan ketersediaan `sisa_kuota` dan pembuatan record `reservasi` **wajib** dibungkus dalam `DB::transaction()` menggunakan penguncian baris (`lockForUpdate()`).

3. **Perhitungan Harga di Backend & Snapshot Harga:**
   - Nilai `total = harga_satuan * kuantitas` **wajib** dihitung di sisi backend. Input `total` dari form/browser harus diabaikan.
   - Nilai `harga_satuan` dari `paket_wisata` disimpan sebagai **snapshot** pada tabel `reservasi` saat reservasi dibuat agar perubahan harga paket di kemudian hari tidak mengubah nilai transaksi lama.

4. **Siklus Status Reservasi & Kuota:**
   - `pending`: Status awal saat reservasi dibuat (`sisa_kuota` paket berkurang sesuai `kuantitas`).
   - `confirmed`: Status setelah proses `pembayaran_simulasi` berhasil.
   - `cancelled`: Status saat reservasi dibatalkan (`sisa_kuota` paket dikembalikan sesuai `kuantitas`).

5. **Privasi Reservasi:**
   - Data reservasi bersifat privat: pengguna dengan role `wisatawan` hanya diizinkan mengakses atau memproses reservasi miliknya sendiri (`wisatawan_id == auth()->id()`).

6. **Standar Keamanan Aplikasi:**
   - Gunakan Eloquent ORM / Query Builder (hindari raw SQL tanpa parameter binding).
   - Terapkan validasi input yang ketat serta validasi tipe, ukuran, dan ekstensi untuk upload gambar.
   - Pastikan proteksi CSRF (`@csrf`) dan XSS (Blade escaping `{{ }}`) aktif di seluruh form dan tampilan.
   - Jangan pernah melakukan hardcode kredensial rahasia di dalam source code.

---

## Dokumentasi Tambahan

- Panduan Deployment: [docs/deployment.md](docs/deployment.md)
- Panduan & Skenario Pengujian: [docs/testing.md](docs/testing.md)
