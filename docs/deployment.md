# Panduan Deployment Production — Nusaloka

Dokumen ini menjelaskan langkah-langkah *deployment* aplikasi **Nusaloka** (PHP 8.4, Laravel 13, React/TypeScript Vite, MySQL 8.0, Nginx) ke server **VPS Linux Ubuntu 24.04 LTS dengan Control Panel aaPanel** (spesifikasi referensi: 4 vCPU, 4 GB RAM, 30 GB NVMe, IP Dedicated), menggunakan **Docker Compose** (`compose.yaml`, `Dockerfile`, `docker/nginx/default.conf`) di balik **Nginx Reverse Proxy & SSL Let's Encrypt milik aaPanel**.

---

## 1. Arsitektur Layanan Production

Seluruh layanan aplikasi berjalan terisolasi di dalam container Docker pada jaringan *bridge* internal `nusaloka_net` sesuai definisi `compose.yaml`. Container `web` (`nusaloka_web`) hanya mengikat port ke `127.0.0.1:8000`, sehingga seluruh trafik publik masuk melalui Nginx Reverse Proxy & SSL Let's Encrypt yang dikelola oleh **aaPanel**:

```text
Internet (HTTPS :443 / HTTP :80)
        │
        ▼
[ Host Nginx Reverse Proxy + SSL Let's Encrypt (aaPanel) ]
        │  proxy_pass http://127.0.0.1:8000
        ▼
┌───────────────────────────────── nusaloka_net ─────────────────────────────────┐
│                                                                                │
│  ┌───────────────────────────┐  FastCGI :9000  ┌──────────────────────┐        │
│  │  web (nusaloka_web)       │ ──────────────► │  app (nusaloka_app)  │        │
│  │  nginx:alpine             │                 │  php:8.4-fpm         │        │
│  │  127.0.0.1:8000 -> 80     │                 │  Laravel 13 (./src)  │        │
│  └───────────────────────────┘                 └──────────┬───────────┘        │
│                                                           │ MySQL :3306        │
│                                                           │ (internal only)    │
│                                                           ▼                    │
│                                                ┌──────────────────────┐        │
│                                                │  db (nusaloka_db)    │        │
│                                                │  mysql:8.0           │        │
│                                                │  vol: nusaloka_db_data        │
│                                                └──────────────────────┘        │
└────────────────────────────────────────────────────────────────────────────────┘
```

| Service (`compose.yaml`) | Nama Container | Image / Build | Peran & Isolasi |
| :--- | :--- | :--- | :--- |
| `app` | `nusaloka_app` | Multi-stage build dari `Dockerfile` (`node:22-alpine` → `php:8.4-fpm`) | Stage pertama mem-build aset produksi React/TypeScript + Tailwind CSS (`src/package.json` → `src/public/build/manifest.json`). Stage runtime menjalankan aplikasi Laravel 13 dari `./src:/var/www/html` dengan ekstensi PHP (`pdo_mysql`, `mbstring`, `exif`, `pcntl`, `bcmath`, `gd`, `zip`) dan Composer. Hanya melayani FastCGI pada port internal `9000`. |
| `web` | `nusaloka_web` | `nginx:alpine` | Web server container dengan konfigurasi `./docker/nginx/default.conf`. Menyajikan aset publik (`/var/www/html/public`) dan meneruskan skrip `.php` ke `app:9000`. Mengekspos port **hanya ke localhost** (`127.0.0.1:8000:80`) agar tidak dapat diakses langsung dari internet melewati aaPanel. |
| `db` | `nusaloka_db` | `mysql:8.0` | Server basis data MySQL 8.0 yang **tidak diekspos ke publik** (hanya dapat diakses oleh container lain dalam jaringan `nusaloka_net` via hostname `db:3306`). Data persisten disimpan pada *named volume* `nusaloka_db_data`. |

---

## 2. Persiapan Server VPS (Ubuntu 24.04 LTS + aaPanel)

### 2.1. Spesifikasi Server, Update Sistem & User Non-Root (`sudo`)

Lingkungan produksi berjalan di **VPS Linux Ubuntu 24.04 LTS** (4 vCPU, 4 GB RAM, 30 GB NVMe, IP Dedicated) dengan **aaPanel** sebagai control panel pengelola Nginx host, SSL Let's Encrypt, dan pemantauan sistem.

Perbarui paket sistem dan siapkan user non-root (misalnya `deploy`) untuk operasional SSH dan deployment harian:

```bash
apt update && apt upgrade -y
apt install -y git curl ca-certificates gnupg

# Buat user non-root dan berikan hak sudo
adduser deploy
usermod -aG sudo deploy

# Salin authorized_keys SSH dari root ke user deploy (jika login memakai SSH key)
mkdir -p /home/deploy/.ssh
cp /root/.ssh/authorized_keys /home/deploy/.ssh/authorized_keys
chown -R deploy:deploy /home/deploy/.ssh
chmod 700 /home/deploy/.ssh
chmod 600 /home/deploy/.ssh/authorized_keys
```

Uji login SSH di terminal baru menggunakan `ssh deploy@<IP_VPS>` sebelum menutup sesi `root`.

> **Peringatan Penting (Hindari Konflik Port `80`/`443`):** Karena **aaPanel** sudah mengelola layanan **Nginx** dan **Let's Encrypt SSL** pada host VPS, **jangan menginstal paket `nginx` atau `certbot` terpisah via `apt`**. Instalasi Nginx/Certbot manual di luar aaPanel akan bentrok pada port `80` dan `443` dengan Nginx bawaan aaPanel.

### 2.2. Konfigurasi Firewall (`ufw` / Security aaPanel)

Pastikan hanya port layanan yang diperlukan yang terbuka ke publik: SSH (`22`), HTTP (`80`), HTTPS (`443`), serta port login panel aaPanel (sesuai port kustom yang dikonfigurasi saat instalasi aaPanel). Pastikan port database **`3306`** dan port internal aplikasi **`8000`** **tidak dibuka ke publik**.

Jika mengelola firewall melalui `ufw` (atau sinkron melalui menu **Security → Firewall** di aaPanel):

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing

sudo ufw allow 22/tcp comment 'SSH'
sudo ufw allow 80/tcp comment 'HTTP (aaPanel Nginx)'
sudo ufw allow 443/tcp comment 'HTTPS (aaPanel Nginx)'
# Ganti <PORT_AAPANEL> dengan port panel aaPanel Anda (sebaiknya batasi ke IP admin bila memungkinkan)
sudo ufw allow <PORT_AAPANEL>/tcp comment 'aaPanel Web UI'

# Pastikan port MySQL dan port internal Docker web tidak terbuka ke publik
sudo ufw deny 3306/tcp
sudo ufw deny 8000/tcp

# Aktifkan firewall dan verifikasi aturan
sudo ufw enable
sudo ufw status verbose
```

> **Catatan Isolasi Port `8000`:** Karena `compose.yaml` sudah mengikat container `nusaloka_web` ke `"127.0.0.1:8000:80"`, Docker tidak membuka port `8000` pada antarmuka jaringan publik (`0.0.0.0`), sehingga trafik eksternal wajib melalui HTTPS aaPanel.

### 2.3. Instalasi Docker Engine & Docker Compose Plugin

Docker dapat dipasang melalui **aaPanel → App Store → Docker Manager** atau langsung dari repositori resmi Docker untuk Ubuntu 24.04 LTS:

```bash
# Tambahkan GPG key resmi Docker
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# Tambahkan repository APT Docker untuk Ubuntu 24.04 LTS
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Izinkan user deploy menjalankan Docker tanpa sudo
sudo usermod -aG docker deploy
```

Keluar lalu login ulang sebagai `deploy`, kemudian verifikasi instalasi:

```bash
docker --version
docker compose version
```

---

## 3. Konfigurasi Environment & Keamanan

### 3.1. Clone Repositori & Checkout Branch Produksi

Siapkan direktori aplikasi di `/var/www/nusaloka` dan tarik branch produksi (`main`):

```bash
sudo mkdir -p /var/www/nusaloka
sudo chown -R deploy:deploy /var/www/nusaloka

git clone https://github.com/hadiial/nusaloka.git /var/www/nusaloka
cd /var/www/nusaloka
git checkout main
```

### 3.2. Salin & Atur File `.env` (Root) dan `src/.env`

Aplikasi membutuhkan **dua** file `.env`:
1. `.env` di root repositori (dibaca oleh `compose.yaml` untuk container `app` dan `db`).
2. `src/.env` di folder Laravel (dibaca oleh framework Laravel).

```bash
cp .env.example .env
cp src/.env.example src/.env
```

Edit file `.env` di root repositori (`nano .env`) dan gunakan kredensial yang kuat serta acak (ganti `nusaloka.example.com` dengan domain produksi Anda):

```env
APP_NAME=Nusaloka
APP_ENV=production
APP_DEBUG=false
APP_URL=https://nusaloka.example.com

DB_CONNECTION=mysql
DB_HOST=db
DB_PORT=3306
DB_DATABASE=nusaloka
DB_USERNAME=nusaloka_user
DB_PASSWORD=GANTI_DENGAN_PASSWORD_KUAT_MIN_24_KARAKTER

MYSQL_ROOT_PASSWORD=GANTI_DENGAN_ROOT_PASSWORD_KUAT_BERBEDA
MYSQL_DATABASE=nusaloka
MYSQL_USER=nusaloka_user
MYSQL_PASSWORD=GANTI_DENGAN_PASSWORD_KUAT_MIN_24_KARAKTER
```

Edit file `src/.env` (`nano src/.env`) dan pastikan seluruh konfigurasi aplikasi, zona waktu, serta database sinkron dengan `.env` root:

```env
APP_NAME=Nusaloka
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_TIMEZONE=Asia/Jakarta
APP_URL=https://nusaloka.example.com

LOG_CHANNEL=stack
LOG_LEVEL=warning

DB_CONNECTION=mysql
DB_HOST=db
DB_PORT=3306
DB_DATABASE=nusaloka
DB_USERNAME=nusaloka_user
DB_PASSWORD=GANTI_DENGAN_PASSWORD_KUAT_MIN_24_KARAKTER

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database
```

Kunci izin akses file `.env` agar hanya bisa dibaca oleh pemilik user:

```bash
chmod 600 .env src/.env
```

> **Peringatan Keamanan:**
> - **Jangan pernah melakukan `git add` atau `git commit` pada file `.env` maupun `src/.env`.** Keduanya sudah dikecualikan di `.gitignore` dan `src/.gitignore`.
> - Pastikan `APP_ENV=production` dan `APP_DEBUG=false` selalu aktif di server produksi agar *stack trace* dan informasi sensitif tidak pernah tampil ke pengguna.
> - Nilai `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` pada `src/.env` **wajib identik** dengan `MYSQL_DATABASE`, `MYSQL_USER`, dan `MYSQL_PASSWORD` pada `.env` root.

---

## 4. Build, Migrasi & Optimasi Aplikasi

Jalankan seluruh perintah berikut dari direktori root proyek (`/var/www/nusaloka`):

### 4.1. Build Image & Jalankan Container

```bash
docker compose up -d --build
```

Pastikan ketiga container (`nusaloka_app`, `nusaloka_web`, `nusaloka_db`) berstatus `Up` dan `nusaloka_web` hanya terikat pada `127.0.0.1:8000->80/tcp`:

```bash
docker compose ps
```

### 4.2. Instalasi Dependensi Production, Build Aset Frontend & Generate `APP_KEY`

Karena `compose.yaml` me-mount direktori host `./src:/var/www/html` (dan `src/vendor/` serta `src/public/build/` tidak di-commit ke Git), pastikan dependensi Composer dan hasil build aset Vite produksi tersedia pada direktori ter-mount:

```bash
# 1. Instal dependensi Composer tanpa paket dev
docker compose exec app composer install --no-dev --optimize-autoloader

# 2. Build aset produksi React/Vite ke src/public/build/manifest.json
#    (Menggunakan container Node sementara agar tidak perlu instalasi Node.js di host VPS)
docker run --rm -v "$(pwd)/src:/app" -w /app node:22-alpine sh -c "npm ci && npm run build"

# 3. Pastikan file dev hot-reload tidak tertinggal agar spa.blade.php memakai manifest produksi
rm -f src/public/hot
```

> **Catatan Build Image vs Bind-Mount:** `Dockerfile` sudah menggunakan *multi-stage build* (`node:22-alpine` → `php:8.4-fpm`) yang membangun `public/build/manifest.json` dan menghapus `public/hot` di dalam image. Namun karena `compose.yaml` memakai *bind mount* `./src:/var/www/html`, menjalankan build aset ke `./src/public/build` di atas memastikan direktori host yang di-mount selalu memiliki manifest terbaru.

Jika `APP_KEY` pada `src/.env` masih kosong, generate kunci enkripsi Laravel:

```bash
docker compose exec app php artisan key:generate --force
```

### 4.3. Atur Izin Tulis Direktori `storage` & `bootstrap/cache`

Pastikan user `www-data` (PHP-FPM) memiliki hak tulis pada direktori penyimpanan, log, upload foto destinasi, dan cache Laravel:

```bash
docker compose exec app chown -R www-data:www-data storage bootstrap/cache
docker compose exec app chmod -R 775 storage bootstrap/cache
```

### 4.4. Migrasi Database, Seeder Awal, Storage Link & Optimasi

```bash
# 1. Jalankan seluruh migrasi 12 tabel (flag --force wajib di APP_ENV=production)
docker compose exec app php artisan migrate --force

# 2. (KHUSUS INISIALISASI AWAL) Isi data awal akun pengelola & katalog dasar
docker compose exec app php artisan db:seed --force

# 3. Buat symlink public/storage -> storage/app/public untuk menampilkan foto tempat wisata
docker compose exec app php artisan storage:link

# 4. Cache konfigurasi, route, view, dan event untuk performa optimal di production
docker compose exec app php artisan optimize
```

> **Penting Setelah Seeding Awal:**
> - Segera login sebagai akun `pengelola` (`pengelola@nusaloka.id`) lalu ganti password bawaan melalui halaman profil menggunakan kata sandi produksi yang kuat. Jangan menjalankan `db:seed` berulang kali pada server yang sudah memiliki data pengguna produksi.
> - **Pastikan data paket wisata awal memiliki tanggal aktif (`tanggal_selesai >= hari ini`):** Aplikasi otomatis menyembunyikan paket wisata yang `tanggal_selesai`-nya sudah terlewati dari katalog publik (`/paket`, beranda, dan destinasi terkait) serta menolak pemesanannya, sementara datanya tetap tersimpan utuh di database dan terlihat di panel pengelola dengan badge `Periode Berakhir`. Sesuaikan tanggal paket awal di seeder atau perbarui melalui panel pengelola agar katalog publik langsung menampilkan paket aktif.

### 4.5. Verifikasi Aplikasi Lokal di VPS

```bash
curl -I http://127.0.0.1:8000
```

Pastikan respons mengembalikan `HTTP/1.1 200 OK`.

---

## 5. Konfigurasi Domain, Reverse Proxy & SSL Produksi via aaPanel

Seluruh pengaturan domain produksi, *Reverse Proxy* ke container `nusaloka_web` (`127.0.0.1:8000`), dan sertifikat **SSL Let's Encrypt** dikelola langsung melalui **aaPanel** (menggunakan Nginx bawaan aaPanel, **bukan** instalasi Nginx/Certbot manual via `apt`).

> **Catatan Placeholder Domain:** Ganti `nusaloka.example.com` pada panduan di bawah ini dengan nama domain produksi Anda yang sebenarnya.

### 5.1. Persiapan DNS & Layanan Nginx aaPanel

1. Pada panel DNS registrar/Cloudflare, arahkan **`A` record** untuk domain produksi (`nusaloka.example.com`, dan opsional `www.nusaloka.example.com`) ke **IP Dedicated VPS**.
2. Masuk ke dashboard **aaPanel → App Store** dan pastikan layanan **Nginx** sudah terpasang serta berstatus **Running** pada port `80` dan `443`.

### 5.2. Tambahkan Website di aaPanel

1. Buka menu **Website → Add site**.
2. Isi konfigurasi berikut:
   - **Domain name:** `nusaloka.example.com`
   - **PHP Version:** `Static` (karena PHP 8.4 berjalan di dalam container `nusaloka_app`)
   - **Database / FTP:** Tidak perlu dibuat (MySQL berjalan terisolasi di container `nusaloka_db`)
3. Klik **Submit**.

### 5.3. Konfigurasi Reverse Proxy ke `http://127.0.0.1:8000`

1. Pada daftar situs aaPanel, klik nama domain `nusaloka.example.com` untuk membuka **Site Settings**.
2. Pilih tab **Reverse Proxy → Add Reverse Proxy**:
   - **Proxy name:** `nusaloka`
   - **Target URL:** `http://127.0.0.1:8000`
   - **Sent Domain:** `$host`
   - Aktifkan toggle **Enable Reverse Proxy**, lalu klik **Save**.
3. Klik **Config** pada aturan Reverse Proxy yang baru dibuat (atau tab **Config** pada Site Settings) dan pastikan batas ukuran unggahan serta header penerusan proxy sudah terpasang dengan benar untuk mendukung upload multi-foto tempat wisata (validasi aplikasi: maks 2 MB/foto):

```nginx
# Pastikan di dalam blok server {} situs aaPanel tersedia:
client_max_body_size 25M;

# Konfigurasi blok Reverse Proxy aaPanel:
location ^~ /
{
    proxy_pass http://127.0.0.1:8000;
    proxy_http_version 1.1;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    proxy_read_timeout 60s;
    proxy_connect_timeout 60s;
}
```

4. Klik **Save** lalu reload Nginx dari dashboard aaPanel.

### 5.4. Aktifkan SSL Let's Encrypt & Force HTTPS di aaPanel

1. Masih di **Site Settings** untuk `nusaloka.example.com`, buka tab **SSL → Let's Encrypt**.
2. Pilih metode verifikasi (**File verification** atau **DNS verification**), centang domain `nusaloka.example.com`, lalu klik **Apply**.
3. Setelah sertifikat terbit dan aktif, aktifkan tombol **Force HTTPS** di pojok kanan atas tab SSL agar seluruh akses `http://` otomatis dialihkan ke `https://`.
4. Pastikan tugas cron perpanjangan otomatis sertifikat SSL bawaan aaPanel (**Cron → Renew Let's Encrypt cert**) berstatus aktif.

### 5.5. Verifikasi Akses Produksi & Isolasi Port

```bash
# 1. Verifikasi domain produksi merespons HTTPS 200 OK
curl -I https://nusaloka.example.com

# 2. Verifikasi redirect HTTP -> HTTPS berjalan (301/302)
curl -I http://nusaloka.example.com

# 3. Verifikasi port 8000 hanya listen di 127.0.0.1 (bukan 0.0.0.0)
ss -tlnp | grep 8000
```

---

## 6. Alur Update / Redeploy & Backup Database

### 6.1. Alur Update / Redeploy dari Branch Produksi (`main`)

Setiap kali rilis baru digabungkan ke branch `main`, jalankan langkah berikut dari `/var/www/nusaloka`:

```bash
cd /var/www/nusaloka

# 1. (Disarankan) Backup database terlebih dahulu sebelum migrasi
mkdir -p /var/backups/nusaloka
source .env
docker compose exec -T db mysqldump -u "$MYSQL_USER" -p"$MYSQL_PASSWORD" --single-transaction "$MYSQL_DATABASE" \
  | gzip > "/var/backups/nusaloka/pre_deploy_$(date +%F_%H%M%S).sql.gz"

# 2. Tarik kode terbaru dari branch produksi
git fetch origin main
git checkout main
git pull origin main

# 3. Rebuild container jika ada perubahan pada Dockerfile/compose.yaml (aman dijalankan setiap rilis)
docker compose up -d --build

# 4. Sinkronisasi dependensi Composer production & build ulang aset React/Vite
docker compose exec app composer install --no-dev --optimize-autoloader
docker run --rm -v "$(pwd)/src:/app" -w /app node:22-alpine sh -c "npm ci && npm run build"
rm -f src/public/hot

# 5. Jalankan migrasi baru (jika ada)
docker compose exec app php artisan migrate --force

# 6. Segarkan cache aplikasi dan pastikan permission tetap valid
#    (Token Bearer API disimpan pada store terpisah `storage/framework/api-tokens`,
#     sehingga sesi API aktif tidak ikut terhapus saat `optimize:clear` dijalankan)
docker compose exec app chown -R www-data:www-data storage bootstrap/cache
docker compose exec app php artisan optimize:clear
docker compose exec app php artisan optimize

# 7. Verifikasi status container dan log
docker compose ps
docker compose logs --tail=50 app web
```

### 6.2. Backup & Restore Database Berkala (`mysqldump`)

Untuk menjaga keamanan data transaksi (`reservasi`, `pembayaran_simulasi`, `paket_wisata`) di container `nusaloka_db`, lakukan backup berkala menggunakan `mysqldump` dengan opsi `--single-transaction` agar tidak mengunci tabel InnoDB selama proses backup.

**Backup manual:**

```bash
cd /var/www/nusaloka
mkdir -p /var/backups/nusaloka
source .env

docker compose exec -T db mysqldump \
  -u "$MYSQL_USER" \
  -p"$MYSQL_PASSWORD" \
  --single-transaction \
  --routines \
  --triggers \
  "$MYSQL_DATABASE" \
  | gzip > "/var/backups/nusaloka/nusaloka_$(date +%F_%H%M%S).sql.gz"
```

**Otomatisasi backup harian via `cron` (pukul 02.00 setiap hari + retensi 14 hari):**

Buat skrip `/usr/local/bin/backup-nusaloka.sh` (dapat dijadwalkan via `crontab -e` maupun menu **Cron → Shell Script** di aaPanel):

```bash
#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/nusaloka"
BACKUP_DIR="/var/backups/nusaloka"
mkdir -p "$BACKUP_DIR"

set -a
source "$APP_DIR/.env"
set +a

TIMESTAMP="$(date +%F_%H%M%S)"
docker compose -f "$APP_DIR/compose.yaml" exec -T db mysqldump \
  -u "$MYSQL_USER" \
  -p"$MYSQL_PASSWORD" \
  --single-transaction \
  --routines \
  --triggers \
  "$MYSQL_DATABASE" \
  | gzip > "$BACKUP_DIR/nusaloka_${TIMESTAMP}.sql.gz"

# Hapus file backup yang lebih lama dari 14 hari
find "$BACKUP_DIR" -type f -name "nusaloka_*.sql.gz" -mtime +14 -delete
```

Berikan izin eksekusi dan jadwalkan di crontab user `deploy`:

```bash
sudo chmod +x /usr/local/bin/backup-nusaloka.sh
crontab -e
```

Tambahkan baris berikut:

```cron
0 2 * * * /usr/local/bin/backup-nusaloka.sh >> /var/backups/nusaloka/backup.log 2>&1
```

**Restore dari file backup `.sql.gz`:**

```bash
cd /var/www/nusaloka
source .env

gunzip -c /var/backups/nusaloka/nusaloka_YYYY-MM-DD_HHMMSS.sql.gz \
  | docker compose exec -T db mysql -u "$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"
```
