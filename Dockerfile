# Stage 1: Build aset produksi React/TypeScript + Tailwind CSS (Vite)
FROM node:22-alpine AS frontend

WORKDIR /app

COPY src/package.json src/package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY src/vite.config.js ./
COPY src/main.tsx src/App.tsx src/types.ts src/index.css ./
COPY src/assets ./assets
COPY src/components ./components
COPY src/context ./context
COPY src/pages ./pages
COPY src/utils ./utils
COPY src/resources ./resources

RUN npm run build

# Stage 2: Runtime PHP 8.4-FPM untuk aplikasi Laravel 13
FROM php:8.4-fpm

# Install dependency sistem dan ekstensi PHP yang dibutuhkan Laravel & upload gambar
RUN apt-get update && apt-get install -y \
    git \
    curl \
    unzip \
    libpng-dev \
    libjpeg62-turbo-dev \
    libwebp-dev \
    libfreetype6-dev \
    libonig-dev \
    libxml2-dev \
    libzip-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd zip \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Salin Composer dari image resmi
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Salin file composer dulu agar layer cache Docker lebih efisien saat build
COPY src/composer.json src/composer.lock ./
RUN composer install --no-dev --optimize-autoloader --no-scripts

# Salin seluruh kode aplikasi Laravel dari folder src/
COPY src/ .

# Pastikan file hot-reload dev tidak terbawa ke production dan salin hasil build Vite
RUN rm -f /var/www/html/public/hot
COPY --from=frontend /app/public/build /var/www/html/public/build

# Set kepemilikan dan permission direktori storage & cache Laravel
RUN mkdir -p /var/www/html/storage/framework/api-tokens /var/www/html/storage/framework/api-tokens-locks \
    && chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache \
    && chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

EXPOSE 9000
CMD ["php-fpm"]
