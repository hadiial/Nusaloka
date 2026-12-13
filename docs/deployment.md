# Panduan Deployment Production — Nusaloka

Dokumen ini menjelaskan langkah-langkah *deployment* aplikasi **Nusaloka** (PHP 8.4, Laravel 13, MySQL 8.0, Nginx) ke server **VPS Linux (Ubuntu 22.04/24.04 atau Debian 12) tanpa cPanel**, menggunakan Docker Compose (`compose.yaml`, `Dockerfile`, `docker/nginx/default.conf`) dan alur Git.

---

## 1. Arsitektur Layanan Production

Seluruh layanan aplikasi berjalan di dalam container Docker pada jaringan *bridge* internal `nusaloka_net` sesuai definisi `compose.yaml`:

```text
Internet (HTTPS :443 / HTTP :80)
        │
        ▼
[ Host Nginx Reverse Proxy + SSL Certbot (Opsional saat domain tersedia) ]
        │  proxy_pass http://127.0.0.1:8000
        ▼
┌───────────────────────────────── nusaloka_net ─────────────────────────────────┐
│                                                                                │
│  ┌──────────────────────┐  FastCGI :9000  ┌──────────────────────┐             │
│  │  web (nusaloka_web)  │ ──────────────► │  app (nusaloka_app)  │             │
│  │  nginx:alpine        │                 │  php:8.4-fpm         │             │
│  │  port 8000 -> 80     │                 │  Laravel 13 (./src)  │             │
│  └──────────────────────┘                 └──────────┬───────────┘             │
│                                                      │ MySQL :3306 (internal)  │
│                                                      ▼                         │
│                                           ┌──────────────────────┐             │
│                                           │  db (nusaloka_db)    │             │
│                                           │  mysql:8.0           │             │
│                                           │  vol: nusaloka_db_data             │
│                                           └──────────────────────┘             │
└────────────────────────────────────────────────────────────────────────────────┘
```

| Service (`compose.yaml`) | Nama Container | Image / Build | Peran & Isolasi |
| :--- | :--- | :--- | :--- |
| `app` | `nusaloka_app` | Multi-stage build dari `Dockerfile` (`node:22-alpine` → `php:8.4-fpm`) | Stage pertama mem-build aset produksi React/TypeScript + Tailwind CSS (`src/package.json` → `src/public/build/manifest.json`). Stage runtime menjalankan aplikasi Laravel 13 dari `./src:/var/www/html` dengan ekstensi PHP (`pdo_mysql`, `mbstring`, `exif`, `pcntl`, `bcmath`, `gd`, `zip`) dan Composer. Hanya melayani FastCGI pada port internal `9000`. |
| `web` | `nusaloka_web` | `nginx:alpine` | Web server container dengan konfigurasi `./docker/nginx/default.conf`. Menyajikan aset publik (`/var/www/html/public`) dan meneruskan skrip `.php` ke `app:9000`. Mengekspos port host `8000:80`. |
| `db` | `nusaloka_db` | `mysql:8.0` | Server basis data MySQL 8.0 yang **tidak diekspos ke publik** (hanya dapat diakses oleh container lain dalam jaringan `nusaloka_net` via hostname `db:3306`). Data persisten disimpan pada *named volume* `nusaloka_db_data`. |

---

## 2. Persiapan Server VPS (Tanpa cPanel)

### 2.1. Update Sistem & Buat User Non-Root (`sudo`)

Masuk ke VPS sebagai `root` pada konfigurasi awal, perbarui paket sistem, lalu buat user non-root (misalnya `deploy`) agar operasional harian tidak menggunakan `root`.

```bash
apt update && apt upgrade -y
apt install -y git curl ca-certificates gnupg ufw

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

### 2.2. Konfigurasi Firewall (`ufw`)

Buka hanya port yang benar-benar dibutuhkan publik: SSH (`22`), HTTP (`80`), dan HTTPS (`443`). Pastikan port database `3306` **tidak pernah dibuka** ke publik.

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing

sudo ufw allow 22/tcp comment 'SSH'
sudo ufw allow 80/tcp comment 'HTTP'
sudo ufw allow 443/tcp comment 'HTTPS'

# Pastikan port MySQL tidak terbuka ke publik
sudo ufw deny 3306/tcp

# Aktifkan firewall dan verifikasi aturan
sudo ufw enable
sudo ufw status verbose
```

> **Catatan:** Jika belum memasang Nginx *reverse proxy* di host VPS dan ingin mengakses aplikasi langsung melalui `http://<IP_VPS>:8000` sementara waktu, Anda dapat membuka port `8000/tcp` secara temporer (`sudo ufw allow 8000/tcp`), lalu segera menutupnya (`sudo ufw delete allow 8000/tcp`) setelah reverse proxy HTTPS aktif.

### 2.3. Instalasi Docker Engine & Docker Compose Plugin

Pasang Docker Engine resmi beserta plugin `docker compose` (Ubuntu/Debian):

```bash
# Tambahkan GPG key resmi Docker
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# Tambahkan repository APT Docker (ganti 'ubuntu' dengan 'debian' jika memakai Debian)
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

Edit file `.env` di root repositori (`nano .env`) dan gunakan password yang kuat serta acak:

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

Edit file `src/.env` (`nano src/.env`) dan pastikan seluruh konfigurasi aplikasi & database sinkron dengan `.env` root:

```env
APP_NAME=Nusaloka
APP_ENV=production
APP_KEY=
APP_DEBUG=false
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

Pastikan ketiga container (`nusaloka_app`, `nusaloka_web`, `nusaloka_db`) berstatus `Up`:

```bash
docker compose ps
```

### 4.2. Instalasi Dependensi Production, Build Aset Frontend & Generate `APP_KEY`

Karena `compose.yaml` me-mount direktori host `./src:/var/www/html` (dan `src/vendor/` serta `src/public/build/` tidak di-commit ke Git), pastikan dependensi Composer dan hasil build aset Vite produksi tersedia pada direktori ter-mount:

```bash
# 1. Instal dependensi Composer tanpa paket dev
docker compose exec app composer install --no-dev --optimize-autoloader

# 2. Build aset produksi React/Vite ke src/public/build/manifest.json
#    (Jika Node.js tersedia di host VPS, jalankan dari root repo; atau gunakan container node sementara)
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

> **Penting Setelah Seeding Awal:** Segera login sebagai akun `pengelola` (`pengelola@nusaloka.id`) lalu ganti password bawaan melalui halaman `/pengelola/profil` menggunakan kata sandi produksi yang kuat. Jangan menjalankan `db:seed` berulang kali pada server yang sudah memiliki data pengguna produksi.

### 4.5. Verifikasi Aplikasi Lokal di VPS

```bash
curl -I http://127.0.0.1:8000
```

Pastikan respons mengembalikan `HTTP/1.1 200 OK`.

---

## 5. Reverse Proxy & HTTPS (Opsional Saat Domain Tersedia)

Saat domain (misalnya `nusaloka.example.com`) sudah diarahkan (*A record*) ke IP publik VPS, pasang Nginx di **host VPS** sebagai *reverse proxy* ke container `web` (`127.0.0.1:8000`) lalu aktifkan HTTPS gratis dengan **Certbot (Let's Encrypt)**.

### 5.1. Pasang Nginx & Certbot di Host VPS

```bash
sudo apt update
sudo apt install -y nginx certbot python3-certbot-nginx
```

### 5.2. Konfigurasi Server Block Nginx Host

Buat file `/etc/nginx/sites-available/nusaloka`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name nusaloka.example.com;

    # Izinkan upload multi-foto tempat wisata (validasi aplikasi: maks 2 MB/foto)
    client_max_body_size 25M;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_read_timeout 60s;
        proxy_connect_timeout 60s;
    }
}
```

Aktifkan konfigurasi, uji sintaks, lalu reload Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/nusaloka /etc/nginx/sites-enabled/nusaloka
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

### 5.3. Pasang Sertifikat SSL Let's Encrypt

```bash
sudo certbot --nginx -d nusaloka.example.com --redirect --agree-tos -m admin@example.com
```

Verifikasi mekanisme perpanjangan otomatis sertifikat:

```bash
sudo certbot renew --dry-run
```

> **Hardening Opsional:** Agar port `8000` container `web` hanya dapat diakses dari `localhost` VPS (tidak bisa diakses langsung via `http://<IP_VPS>:8000` melewati Docker iptables), Anda dapat membuat file override `compose.override.yaml` di VPS (tidak perlu di-commit) atau mengganti mapping port di `compose.yaml` menjadi `"127.0.0.1:8000:80"`, lalu jalankan `docker compose up -d`.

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

Buat skrip `/usr/local/bin/backup-nusaloka.sh`:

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
