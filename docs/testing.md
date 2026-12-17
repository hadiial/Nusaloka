# Dokumentasi Pengujian — Nusaloka

Dokumen ini menjadi panduan resmi tim untuk menjalankan pengujian otomatis (*Feature Test* PHPUnit), pengujian manual/QA *end-to-end*, serta verifikasi integritas basis data pada proyek **Nusaloka** (PHP 8.4, Laravel 13, MySQL 8.0, Nginx, Docker Compose).

Seluruh perintah Docker pada dokumen ini dijalankan dari **root repositori** (`compose.yaml`) dengan nama layanan `app` (`nusaloka_app`), `web` (`nusaloka_web`), dan `db` (`nusaloka_db`).

---

## 1. Tools Pengujian

| Tool | Fungsi Utama | Cara Menjalankan / Menggunakan |
| :--- | :--- | :--- |
| **PHPUnit (`artisan test`)** | Menjalankan *Unit Test* dan *Feature Test* secara otomatis dan terisolasi menggunakan SQLite `:memory:` (`RefreshDatabase`). | `docker compose exec app php artisan test` |
| **Artisan Tinker** | Mengecek model Eloquent, relasi, verifikasi hash password (`Hash::check`), dan simulasi query langsung terhadap aplikasi Laravel. | `docker compose exec app php artisan tinker` |
| **MySQL CLI** | Memverifikasi isi tabel, relasi foreign key 3NF (12 tabel), dan konsistensi kuota/nominal transaksi langsung di container `nusaloka_db`. | `docker compose exec db mysql -u nusaloka_user -p nusaloka` |
| **Browser DevTools** | Menginspeksi HTTP status code (`200`, `302`, `403`, `419`, `422`), payload *form*, *cookie/session*, serta menyimulasikan manipulasi input (mis. menyisipkan field `role` atau `total` palsu). | Buka browser → tekan `F12` → tab **Network**, **Elements**, dan **Console**. |
| **Docker Compose Logs** | Memantau error PHP-FPM, akses/error Nginx, query atau error koneksi MySQL, serta exception Laravel secara *real-time*. | `docker compose logs -f app web db` |

### Contoh Perintah Operasional Tools

```bash
# 1. Menjalankan seluruh test suite (Unit + Feature)
docker compose exec app php artisan test

# 2. Menjalankan hanya Feature Test tertentu
docker compose exec app php artisan test tests/Feature/ReservationTransactionTest.php

# 3. Menjalankan satu test method spesifik menggunakan filter
docker compose exec app php artisan test --filter=test_public_registration_always_assigns_wisatawan_role_and_hashes_password

# 4. Mengecek data ringkas via Artisan Tinker
docker compose exec app php artisan tinker --execute="dump(\App\Models\User::pluck('role', 'email')->toArray());"

# 5. Masuk ke MySQL CLI pada container db
docker compose exec db mysql -u nusaloka_user -p nusaloka

# 6. Memantau log container dan log Laravel
docker compose logs -f app web
docker compose exec app tail -f storage/logs/laravel.log
```

> **Catatan Isolasi Database & Token Pengujian:** File `src/phpunit.xml` telah dikonfigurasi menggunakan `<server>` dan `<env ... force="true"/>` untuk memaksa `APP_ENV=testing`, `DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`, dan `API_TOKEN_CACHE_STORE=array`. Dengan konfigurasi ini, menjalankan `php artisan test` di dalam Docker tidak akan menghapus atau mengotori data di database MySQL pengembangan (`nusaloka`) maupun direktori token API (`storage/framework/api-tokens`).

---

## 2. Daftar Cakupan Pengujian Otomatis (`PHPUnit`)

Seluruh *Feature Test* berada di direktori `src/tests/Feature/` dan menggunakan trait `Illuminate\Foundation\Testing\RefreshDatabase`. Total cakupan saat ini: **30 test / 247 assertions** (1 *Unit Test* bawaan + 29 *Feature Test* mencakup jalur Web/Blade maupun REST API `/api/*`).

| File Test | Jumlah Test | Cakupan Skenario yang Diuji |
| :--- | :---: | :--- |
| `src/tests/Feature/ApiIntegrationTest.php` | 10 | 1. Request tanpa token ke endpoint API terproteksi (`/api/reservasi`, `/api/profil`, `POST /api/kota`) mengembalikan JSON `401 Unauthorized` (bukan redirect `302`).<br>2. User `wisatawan` ditolak (`403 Forbidden`) saat memanggil endpoint mutasi milik `pengelola` (`POST /api/kota`, `POST /api/kategori`).<br>3. Siklus autentikasi & profil API: `POST /api/auth/register` (mengabaikan spoofing `role`), `GET /api/auth/me`, `PUT /api/profil` (role tetap `wisatawan`), `PUT /api/profil/password`, dan `POST /api/auth/logout` mencabut token (`401`).<br>4. Privasi & kepemilikan reservasi API: `pengelola` diblokir membuat/membayar reservasi (`403`), `wisatawan_id` palsu diabaikan, `GET /api/reservasi` terfilter sesuai peran, `403` antar-wisatawan pada `show`/`bayar`/`batal`, serta pembatalan mengembalikan `sisa_kuota`.<br>5. Filter & paginasi server-side pada `GET /api/tempat-wisata` (`kota_id`, `q`, `per_page`, `page`) dan `GET /api/paket-wisata`.<br>6. `PUT /api/profil/password` menolak `current_password` salah (`422`) untuk peran `wisatawan` maupun `pengelola` tanpa mengubah `password_hash`.<br>7. Upload foto multipart pada `POST /api/tempat-wisata` menyimpan gambar valid ke disk `public` (`/storage/tempat-wisata/...`) serta menolak file non-gambar (`422` pada `foto.0`).<br>8. Ketahanan token Bearer API: `Cache::flush()` pada default cache store tidak memutus token aktif pada store khusus `api_tokens`, sementara `POST /api/auth/logout` tetap mencabut token dengan bersih.<br>9. Paket wisata kedaluwarsa (*expired package*): `POST /api/reservasi` pada paket dengan `tanggal_selesai < hari ini` ditolak (`422` pada `paket_wisata_id`) tanpa mengubah `sisa_kuota` atau menghapus data paket; data paket tetap tersimpan dan muncul pada `GET /api/paket-wisata` (untuk histori/admin), tersembunyi saat difilter `?active_only=1`, sedangkan paket yang berakhir hari ini masih dapat dipesan.<br>10. Serialisasi tanggal kalender (`YYYY-MM-DD`) tanpa pergeseran timezone UTC: `GET /api/paket-wisata/{id}` mengembalikan `tanggal_mulai` dan `tanggal_selesai` persis `YYYY-MM-DD`, pemesanan pada tanggal mulai, tanggal tengah, dan tanggal selesai semuanya berhasil (`201`) dengan `tanggal_kunjungan` identik, sedangkan tanggal di luar rentang ditolak (`422`) dengan pesan batas tanggal akurat. |
| `src/tests/Feature/AuthAndRoleTest.php` | 7 | 1. Registrasi publik (`POST /register`) selalu menetapkan `role = 'wisatawan'` meskipun request mengirim `role = 'pengelola'`, dan menyimpan password ter-hash pada kolom `password_hash`.<br>2. Login `pengelola` (`POST /login`) berhasil dengan `password_hash` valid dan diarahkan ke `/pengelola/dashboard`.<br>3. Login `wisatawan` berhasil baik menggunakan `email` maupun `username` dan diarahkan ke `/wisatawan/dashboard`.<br>4. Login ditolak (error pada field `login`, tetap `guest`) jika password salah atau akun tidak terdaftar.<br>5. User `wisatawan` diblokir (`403 Forbidden`) saat mengakses route `/pengelola/*` (`dashboard`, `profil`, `kota`, `paket-wisata`, `reservasi`).<br>6. User `pengelola` diblokir (`403 Forbidden`) saat mengakses route `/wisatawan/*` (`dashboard`, `profil`, `reservasi`).<br>7. Tamu (`guest`) yang mengakses route terproteksi `/pengelola/*` atau `/wisatawan/*` diarahkan (`302`) ke `/login`. |
| `src/tests/Feature/ProfileTest.php` | 5 | 1. `wisatawan` dapat memperbarui `nama` dan `kontak` miliknya sendiri (`PUT /wisatawan/profil`) tanpa mengubah `role` (input `role => 'pengelola'` diabaikan) dan tanpa memengaruhi user lain.<br>2. `pengelola` dapat memperbarui `nama` dan `kontak` miliknya sendiri (`PUT /pengelola/profil`) tanpa mengubah `role` (input `role => 'wisatawan'` diabaikan).<br>3. `wisatawan` dapat mengganti password (`PUT /wisatawan/profil/password`) bila `current_password` sesuai.<br>4. `pengelola` dapat mengganti password (`PUT /pengelola/profil/password`) bila `current_password` sesuai.<br>5. Penggantian password ditolak dengan error validasi `current_password` dan `password_hash` tetap tidak berubah jika `current_password` salah (untuk kedua role). |
| `src/tests/Feature/ReservationTransactionTest.php` | 6 | 1. Pembuatan reservasi (`POST /wisatawan/paket/{paketWisata}/reservasi`) menghitung `total = harga_satuan * kuantitas` sepenuhnya di backend (mengabaikan `harga_satuan`, `total`, dan `status_reservasi` palsu dari request), menyimpan snapshot `harga_satuan` yang tetap utuh walau harga paket berubah di kemudian hari, menetapkan `status_reservasi = 'pending'`, dan mengurangi `sisa_kuota` paket sebesar `kuantitas`.<br>2. Reservasi ditolak dengan error validasi `kuantitas` dan `sisa_kuota` tidak berubah bila `kuantitas > sisa_kuota`.<br>3. Simulasi pembayaran (`POST /wisatawan/reservasi/{reservasi}/bayar`) pada reservasi `pending` milik wisatawan yang sah mencatat baris di `pembayaran_simulasi` (`metode_simulasi`, `nominal`, `status_pembayaran = 'berhasil'`, `waktu_bayar`) dan mengubah `status_reservasi` menjadi `'confirmed'`.<br>4. Pembatalan reservasi (`POST /wisatawan/reservasi/{reservasi}/batal`) mengubah `status_reservasi` menjadi `'cancelled'`, mengembalikan `sisa_kuota` sebesar `kuantitas`, dan mencegah pengembalian kuota ganda jika dibatalkan ulang.<br>5. Privasi reservasi: Wisatawan A menerima `403 Forbidden` saat mencoba melihat (`GET`), membayar (`POST /bayar`), atau membatalkan (`POST /batal`) reservasi milik Wisatawan B; status reservasi, tabel `pembayaran_simulasi`, dan `sisa_kuota` tetap tidak berubah.<br>6. Penolakan reservasi web (`POST /wisatawan/paket/{paketWisata}/reservasi`) pada paket wisata kedaluwarsa tanpa mengubah `sisa_kuota` maupun menghapus record paket di database, serta verifikasi `isExpired()` dan query scope `PaketWisata::active()` mengecualikan paket kedaluwarsa dari katalog aktif publik. |
| `src/tests/Feature/ExampleTest.php` | 1 | Memastikan halaman beranda katalog publik (`GET /`) merespons HTTP `200 OK` dengan migrasi bersih (`RefreshDatabase`). |
| `src/tests/Unit/ExampleTest.php` | 1 | Sanity check dasar PHPUnit (`assertTrue(true)`). |

---

## 3. Tabel Skenario Uji Manual / QA (End-to-End)

### Akun Uji Bawaan (`UserSeeder`)

Pastikan database pengembangan telah dimigrasi dan di-seed (`docker compose exec app php artisan migrate --seed`) sebelum menjalankan pengujian manual.

| Peran (`role`) | Email | Username | Password |
| :--- | :--- | :--- | :--- |
| `pengelola` | `pengelola@nusaloka.id` | `admin_nusaloka` | `password123` |
| `wisatawan` (A) | `budi@nusaloka.id` | `budi_wisata` | `password123` |
| `wisatawan` (B) | `siti@nusaloka.id` | `siti_travel` | `password123` |

### Matriks Pengujian Manual / QA

| Kode Uji | Modul / Fitur | Prasyarat & Peran | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- | :--- |
| **TC-AUTH-01** | Registrasi Wisatawan & Proteksi Role | Belum login (`guest`) | 1. Buka `/register`.<br>2. Isi `nama`, `username`, `email`, `kontak`, `password`, dan `password_confirmation`.<br>3. Gunakan DevTools (**Elements**) untuk menyisipkan `<input type="hidden" name="role" value="pengelola">` di dalam form lalu submit. | Registrasi berhasil dan diarahkan ke `/wisatawan/dashboard`. Di database tabel `users`, kolom `role` tetap `'wisatawan'` (bukan `'pengelola'`) dan `password_hash` tersimpan dalam bentuk hash Bcrypt. |
| **TC-AUTH-02** | Login & Logout (`password_hash`) | Akun `pengelola` dan `wisatawan` tersedia (`guest`) | 1. Buka `/login`, masukkan kredensial salah → submit.<br>2. Login sebagai `pengelola@nusaloka.id` / `password123` → klik **Keluar** (`/logout`).<br>3. Login sebagai `budi_wisata` (via username) / `password123`. | Kredensial salah menampilkan pesan error dan sesi tetap `guest`. Login `pengelola` mengarah ke `/pengelola/dashboard`; logout mengembalikan ke `/login` dan menginvalidasi sesi. Login `wisatawan` via username berhasil menuju `/wisatawan/dashboard`. |
| **TC-AUTH-03** | Pembatasan Akses Role Middleware | Login bergantian sebagai `guest`, `wisatawan`, dan `pengelola` | 1. Sebagai `guest`, akses `/pengelola/dashboard` dan `/wisatawan/dashboard`.<br>2. Sebagai `wisatawan`, akses `/pengelola/dashboard`, `/pengelola/kota`, dan `/pengelola/reservasi`.<br>3. Sebagai `pengelola`, akses `/wisatawan/dashboard` dan `/wisatawan/reservasi`. | `guest` diarahkan (`302`) ke `/login`. `wisatawan` pada route `/pengelola/*` mendapat `403 Forbidden`. `pengelola` pada route `/wisatawan/*` mendapat `403 Forbidden`. |
| **TC-PROF-01** | Update Profil & Proteksi Kolom `role` | Login sebagai `wisatawan` dan `pengelola` | 1. Buka `/wisatawan/profil` (dan ulangi di `/pengelola/profil`).<br>2. Ubah `nama` dan `kontak` valid (8–20 karakter angka/`+`/`-`/spasi).<br>3. Sisipkan field `role` berlawanan melalui DevTools lalu submit. | Profil tersimpan dengan notifikasi sukses. `nama` dan `kontak` terbarui, sementara kolom `role` di database tidak berubah. |
| **TC-PROF-02** | Ganti Password (`current_password`) | Login sebagai `wisatawan` dan `pengelola` | 1. Pada halaman profil, isi `current_password` yang **salah** bersama password baru → submit.<br>2. Ulangi dengan `current_password` yang **benar**, password baru minimal 8 karakter, berbeda dari password lama, dan konfirmasi cocok → submit.<br>3. Logout lalu login ulang menggunakan password baru. | Percobaan pertama gagal dengan pesan error pada `current_password`. Percobaan kedua berhasil (`password_status` muncul), password lama tidak lagi berlaku, dan login dengan password baru berhasil. |
| **TC-KAT-01** | Katalog Publik & Filter Destinasi | Tanpa login (`guest`) atau login; data seeder tersedia | 1. Buka `/` atau `/destinasi`.<br>2. Pilih filter `kota_id`, pilih filter `kategori_id`, dan masukkan kata kunci di kolom pencarian `q` lalu submit.<br>3. Kombinasikan ketiga filter secara bersamaan. | Daftar destinasi hanya menampilkan data yang sesuai `kota_id`, `kategori_id`, dan cocok dengan nama/alamat pada kata kunci `q`, terurut berdasarkan rating tertinggi, dan parameter query tetap terjaga saat paginasi. |
| **TC-KAT-02** | Detail Destinasi & Paket Wisata | Tanpa login (`guest`); destinasi memiliki foto, fasilitas, `link_gmaps`, dan paket wisata | 1. Klik salah satu destinasi (`/destinasi/{id}`).<br>2. Periksa galeri `foto_tempat_wisata`, daftar `fasilitas`, dan tautan `link_gmaps`.<br>3. Buka `/paket` lalu klik salah satu paket (`/paket/{id}`). | Halaman detail destinasi menampilkan foto, daftar fasilitas, HTM, rating, dan tautan Google Maps yang valid. Halaman detail paket menampilkan `tour_guide` (nama & kontak), `harga_satuan`, `sisa_kuota`, rentang tanggal, serta daftar destinasi berurutan sesuai kolom `urutan`. |
| **TC-KAT-03** | Paket Wisata Kedaluwarsa (*Expired*) | Terdapat paket dengan `tanggal_selesai < hari ini`; uji bergantian sebagai `guest`/`wisatawan` dan `pengelola` | 1. Buka katalog publik (`/paket`), beranda (`/`), dan detail destinasi terkait.<br>2. Akses langsung URL detail paket kedaluwarsa (`/paket/{id}`) lalu coba lakukan pemesanan (termasuk via API `POST /api/reservasi` atau `POST /wisatawan/paket/{id}/reservasi`).<br>3. Login sebagai `pengelola`, lalu buka manajemen paket (`/pengelola/paket-wisata` atau `/admin/packages`), riwayat reservasi, dan laporan. | Paket dengan `tanggal_selesai < hari ini` otomatis tersembunyi di katalog publik (`/paket`, beranda, dan destinasi terkait). Pemesanan ditolak dengan pesan bahwa periode paket sudah berakhir (`422`/error validasi) tanpa mengubah `sisa_kuota` maupun menghapus data dari database. Di panel pengelola, paket tetap tampil utuh dengan badge **`Periode Berakhir`** untuk kebutuhan riwayat dan statistik. |
| **TC-ADM-01** | CRUD Data Master Panel Pengelola | Login sebagai `pengelola` | 1. Buka `/pengelola/kota`, `/pengelola/kategori`, `/pengelola/fasilitas`, dan `/pengelola/tour-guide`.<br>2. Tambah, ubah, dan hapus satu data uji di masing-masing modul.<br>3. Coba hapus data master yang masih dipakai oleh `tempat_wisata` atau `paket_wisata`. | Tambah, ubah, dan hapus data yang tidak terpakai berhasil dan tercatat di database. Data master yang masih direferensikan oleh entitas lain ditolak penghapusannya dengan pesan error yang jelas (menjaga integritas relasi). |
| **TC-ADM-02** | CRUD Destinasi & Upload Foto (`storage:link`) | Login sebagai `pengelola`; `php artisan storage:link` sudah dijalankan | 1. Buka `/pengelola/tempat-wisata/create`.<br>2. Coba unggah file non-gambar (mis. `.pdf`/`.php`) atau gambar > 2 MB → submit.<br>3. Unggah 1–2 gambar valid (`jpg`/`jpeg`/`png`/`webp`, ≤ 2 MB), pilih `kota`, `kategori`, dan `fasilitas`, lalu simpan.<br>4. Buka halaman edit destinasi dan publik `/destinasi/{id}`, lalu uji hapus salah satu foto. | Upload file non-gambar atau > 2 MB ditolak validasi (`foto.*`). Upload valid menyimpan file ke `storage/app/public/tempat-wisata/`, mencatat baris di `foto_tempat_wisata`, dan foto tampil di browser via `/storage/...`. Penghapusan foto menghapus record DB sekaligus file fisiknya. |
| **TC-ADM-03** | CRUD Paket Wisata | Login sebagai `pengelola`; minimal ada `tour_guide` dan `tempat_wisata` | 1. Buka `/pengelola/paket-wisata/create`.<br>2. Isi nama paket, pilih `tour_guide`, `harga_satuan`, `kuota_total`, `tanggal_mulai` & `tanggal_selesai`, serta pilih beberapa destinasi beserta urutannya.<br>3. Simpan, lalu uji edit dan hapus paket yang belum memiliki reservasi. | Paket wisata tersimpan di `paket_wisata` dengan `sisa_kuota = kuota_total` dan relasi terurut di `paket_wisata_destinasi`. Paket langsung muncul di katalog publik `/paket`. |
| **TC-RES-01** | Reservasi Transaksional, Kalkulasi Backend & Snapshot Harga | Login sebagai `wisatawan` (A); paket memiliki `sisa_kuota >= 3` dan `harga_satuan = 250000` | 1. Buka `/paket/{id}`.<br>2. Isi `kuantitas = 3` dan `tanggal_kunjungan` dalam rentang `tanggal_mulai` s.d. `tanggal_selesai`.<br>3. Melalui DevTools, tambahkan input palsu `total = 1` dan `harga_satuan = 100` lalu submit ke `/wisatawan/paket/{id}/reservasi`.<br>4. Ubah `harga_satuan` paket melalui akun `pengelola`, lalu cek kembali detail reservasi. | Diarahkan ke `/wisatawan/reservasi/{id}`. `status_reservasi = 'pending'`, `harga_satuan = 250000.00`, `total = 750000.00` (input palsu diabaikan), dan `sisa_kuota` paket berkurang 3. Setelah harga paket diubah pengelola, `harga_satuan` dan `total` pada reservasi lama tetap utuh (snapshot). |
| **TC-RES-02** | Validasi Kuota & Rentang Tanggal | Login sebagai `wisatawan` (A); paket memiliki `sisa_kuota = 2` | 1. Coba buat reservasi dengan `kuantitas = 5` (melebihi `sisa_kuota`).<br>2. Coba buat reservasi dengan `tanggal_kunjungan` di luar `tanggal_mulai`–`tanggal_selesai`. | Kedua percobaan ditolak dengan pesan error validasi (`kuantitas` / `tanggal_kunjungan`), tidak ada baris baru pada `reservasi`, dan `sisa_kuota` paket tetap `2`. |
| **TC-RES-03** | Simulasi Pembayaran (`pending` → `confirmed`) | Login sebagai `wisatawan` (A) pemilik reservasi `pending` | 1. Buka `/wisatawan/reservasi/{id}`.<br>2. Pilih salah satu metode (`Transfer Bank`, `QRIS`, `E-Wallet`, atau `Virtual Account`) lalu klik **Bayar Sekarang (Simulasi)**.<br>3. Cek tampilan detail reservasi dan database. | Status berubah menjadi `confirmed`. Tabel `pembayaran_simulasi` memiliki 1 baris terkait `reservasi_id` dengan `nominal = reservasi.total`, `status_pembayaran = 'berhasil'`, dan `waktu_bayar` terisi. Tombol bayar & batal tidak lagi aktif. |
| **TC-RES-04** | Pembatalan Reservasi & Pengembalian Kuota | Login sebagai `wisatawan` (A) pemilik reservasi `pending` (mis. `kuantitas = 2`) | 1. Catat `sisa_kuota` paket sebelum batal.<br>2. Klik **Batalkan Reservasi** (`POST /wisatawan/reservasi/{id}/batal`).<br>3. Kirim ulang request `POST /batal` yang sama (simulasi *double submit*). | Status reservasi berubah menjadi `cancelled` dan `sisa_kuota` paket bertambah kembali sebesar `2`. Pengiriman ulang request batal ditolak dengan pesan error tanpa menambah `sisa_kuota` dua kali. |
| **TC-RES-05** | Privasi Reservasi Antar-Wisatawan (`403`) | Wisatawan B memiliki reservasi `pending` (ID `X`); login sebagai Wisatawan A (`budi@nusaloka.id`) | 1. Akses langsung URL `GET /wisatawan/reservasi/X`.<br>2. Kirim request `POST /wisatawan/reservasi/X/bayar` dan `POST /wisatawan/reservasi/X/batal` menggunakan sesi Wisatawan A (via form/DevTools/CSRF token sesi A). | Seluruh request (lihat, bayar, batal) dari Wisatawan A terhadap reservasi milik Wisatawan B ditolak dengan HTTP `403 Forbidden`. Status reservasi B, tabel `pembayaran_simulasi`, dan `sisa_kuota` paket tetap tidak berubah. |
| **TC-RES-06** | Konsistensi Tanggal Kunjungan Batas Awal & Akhir (`off-by-one`) | Login sebagai `wisatawan` (A); paket aktif dengan periode misalnya `tanggal_mulai = 2026-12-17` dan `tanggal_selesai = 2026-12-19` (`sisa_kuota >= 2`) | 1. Buka `/paket/{id}` dan periksa label periode serta atribut `min`/`max` pada input **Tanggal Kunjungan**.<br>2. Buat reservasi dengan memilih tanggal tepat pada `tanggal_mulai` (`2026-12-17`).<br>3. Buat reservasi kedua dengan memilih tanggal tepat pada `tanggal_selesai` (`2026-12-19`).<br>4. Uji pengiriman tanggal 1 hari sebelum `tanggal_mulai` (`2026-12-16`) dan 1 hari sesudah `tanggal_selesai` (`2026-12-20`) melalui DevTools/API. | Label periode, nilai `min`/`max`, dan respons JSON API konsisten menampilkan `2026-12-17` s.d. `2026-12-19` tanpa pergeseran +1/−1 hari akibat UTC. Pemesanan tepat pada `tanggal_mulai` maupun `tanggal_selesai` sama-sama diterima dengan valid dan menyimpan `tanggal_kunjungan` identik. Tanggal di luar rentang ditolak (`422`) dengan pesan rentang tanggal yang akurat. |

---

## 4. Verifikasi Konsistensi Database

Setelah menjalankan rangkaian pengujian manual/QA, masuk ke MySQL CLI pada container `nusaloka_db`:

```bash
docker compose exec db mysql -u nusaloka_user -p nusaloka
```

Jalankan query verifikasi berikut untuk memastikan integritas relasi dan aturan bisnis 3NF tetap terjaga:

### 4.1. Audit Konsistensi Kuota `paket_wisata` vs `reservasi`

Memastikan `kuota_total - sisa_kuota` pada setiap paket selalu sama dengan total `kuantitas` reservasi aktif (`pending` dan `confirmed`), sedangkan reservasi `cancelled` tidak menahan kuota.

```sql
SELECT
    p.id AS paket_id,
    p.nama_paket,
    p.kuota_total,
    p.sisa_kuota,
    (p.kuota_total - p.sisa_kuota) AS kuota_terpakai_kolom,
    COALESCE(SUM(CASE
        WHEN r.status_reservasi IN ('pending', 'confirmed') THEN r.kuantitas
        ELSE 0
    END), 0) AS kuota_terpakai_reservasi_aktif,
    CASE
        WHEN (p.kuota_total - p.sisa_kuota) = COALESCE(SUM(CASE
            WHEN r.status_reservasi IN ('pending', 'confirmed') THEN r.kuantitas
            ELSE 0
        END), 0) THEN 'OK'
        ELSE 'MISMATCH'
    END AS status_audit
FROM paket_wisata p
LEFT JOIN reservasi r ON r.paket_wisata_id = p.id
GROUP BY p.id, p.nama_paket, p.kuota_total, p.sisa_kuota
ORDER BY p.id;
```

> **Hasil yang diharapkan:** Seluruh baris memiliki `status_audit = 'OK'` dan tidak ada nilai `sisa_kuota < 0` atau `sisa_kuota > kuota_total`.

### 4.2. Audit Kalkulasi Backend (`total = harga_satuan * kuantitas`) & Snapshot Harga

Memastikan setiap baris pada tabel `reservasi` memiliki nilai `total` yang akurat berdasarkan `harga_satuan` snapshot.

```sql
SELECT
    r.id AS reservasi_id,
    r.wisatawan_id,
    r.paket_wisata_id,
    r.kuantitas,
    r.harga_satuan AS snapshot_harga_satuan,
    p.harga_satuan AS harga_paket_saat_ini,
    r.total,
    ROUND(r.harga_satuan * r.kuantitas, 2) AS total_seharusnya,
    r.status_reservasi
FROM reservasi r
JOIN paket_wisata p ON p.id = r.paket_wisata_id
WHERE r.total <> ROUND(r.harga_satuan * r.kuantitas, 2);
```

> **Hasil yang diharapkan:** `Empty set` (0 baris bermasalah).

### 4.3. Audit Integritas `reservasi` vs `pembayaran_simulasi`

Memastikan seluruh reservasi berstatus `confirmed` memiliki tepat satu catatan `pembayaran_simulasi` yang berhasil dengan nominal identik, dan tidak ada reservasi `pending` atau `cancelled` yang tercatat memiliki pembayaran berhasil.

```sql
-- 1. Cek reservasi confirmed yang belum punya pembayaran berhasil atau nominalnya berbeda
SELECT
    r.id AS reservasi_id,
    r.total AS total_reservasi,
    ps.nominal AS nominal_bayar,
    ps.status_pembayaran,
    ps.waktu_bayar
FROM reservasi r
LEFT JOIN pembayaran_simulasi ps ON ps.reservasi_id = r.id
WHERE r.status_reservasi = 'confirmed'
  AND (
      ps.id IS NULL
      OR ps.status_pembayaran <> 'berhasil'
      OR ps.nominal <> r.total
      OR ps.waktu_bayar IS NULL
  );

-- 2. Cek pembayaran berhasil yang menempel pada reservasi non-confirmed
SELECT
    r.id AS reservasi_id,
    r.status_reservasi,
    ps.metode_simulasi,
    ps.nominal,
    ps.status_pembayaran
FROM pembayaran_simulasi ps
JOIN reservasi r ON r.id = ps.reservasi_id
WHERE ps.status_pembayaran = 'berhasil'
  AND r.status_reservasi <> 'confirmed';
```

> **Hasil yang diharapkan:** Kedua query mengembalikan `Empty set` (0 anomali).

### 4.4. Ringkasan Data Transaksi Terbaru

```sql
SELECT
    r.id,
    u.username AS wisatawan,
    p.nama_paket,
    r.kuantitas,
    r.harga_satuan,
    r.total,
    r.status_reservasi,
    ps.metode_simulasi,
    ps.status_pembayaran,
    ps.waktu_bayar
FROM reservasi r
JOIN users u ON u.id = r.wisatawan_id
JOIN paket_wisata p ON p.id = r.paket_wisata_id
LEFT JOIN pembayaran_simulasi ps ON ps.reservasi_id = r.id
ORDER BY r.created_at DESC
LIMIT 15;
```
