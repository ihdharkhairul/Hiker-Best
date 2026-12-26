# Panduan deploy HikerBest (web + API + mobile)

Satu server Linux (Ubuntu 22.04/24.04) menjalankan tiga hal: **Laravel API + MySQL**, **web Next.js**, dan melayani **aplikasi mobile** lewat API yang sama. Ganti `API.DOMAINKAMU.COM` dan `DOMAINKAMU.COM` dengan domain/subdomain sebenarnya.

```
Pendaki (HP)  ──HTTPS──┐
Browser (web) ──HTTPS──┼─> Nginx ─┬─> api.domainmu.com  -> PHP-FPM (Laravel) -> MySQL
                       │          └─> domainmu.com      -> Next.js (port 3000)
```

Mobile dan web memakai **API dan database yang sama**. Tidak ada backend kedua.

## 0. Yang harus siap
- Server dengan akses SSH dan sudo, port 80 dan 443 terbuka.
- Dua nama (satu domain cukup): `domainmu.com` (web) dan `api.domainmu.com` (API). DNS keduanya mengarah ke IP server.
- SMTP yang bisa dijangkau dari server (untuk lupa kata sandi). Gmail SMTP diblok di jaringan lokal Anda, tetapi di server biasanya jalan.

## 1. Paket server
```bash
sudo apt update && sudo apt install -y nginx mysql-server git unzip curl \
  php8.3-fpm php8.3-cli php8.3-mysql php8.3-mbstring php8.3-xml php8.3-curl php8.3-zip php8.3-bcmath php8.3-gd php8.3-intl
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo npm i -g pm2
curl -sS https://getcomposer.org/installer | php && sudo mv composer.phar /usr/local/bin/composer
```

## 2. Database
```bash
sudo mysql -e "CREATE DATABASE hikerbest CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'hikerbest'@'localhost' IDENTIFIED BY 'GANTI_PASSWORD_KUAT';
GRANT ALL ON hikerbest.* TO 'hikerbest'@'localhost'; FLUSH PRIVILEGES;"
```
Untuk membawa data lokal: di komputer Anda `mysqldump -u root hikerbest > hikerbest.sql`, kirim ke server (`scp`), lalu `mysql -u hikerbest -p hikerbest < hikerbest.sql`. Jangan jalankan `migrate:fresh` di server.

## 3. Backend Laravel
```bash
sudo mkdir -p /var/www/hikerbest && sudo chown $USER /var/www/hikerbest
git clone <URL-REPO-ANDA> /var/www/hikerbest && cd /var/www/hikerbest/backend
composer install --no-dev --optimize-autoloader
cp .env.example .env && php artisan key:generate
```
Isi `.env` (nilai penting saja):
```
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.domainmu.com
FRONTEND_URL=https://domainmu.com
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_DATABASE=hikerbest
DB_USERNAME=hikerbest
DB_PASSWORD=GANTI_PASSWORD_KUAT
MAIL_MAILER=smtp
MAIL_HOST=...        # SMTP Anda
MAIL_PORT=587
MAIL_USERNAME=...
MAIL_PASSWORD=...    # isi hanya di server, jangan di repo
MAIL_FROM_ADDRESS="hikerbest@gmail.com"
```
Tambahan `.env` yang wajib untuk fitur Admin Gunung, CORS, dan foto bukti privat:
```
CORS_ALLOWED_ORIGINS=        # kosong bila web dan API satu domain; isi alamat web lain bila ada (pisah koma)
ADMIN_DEFAULT_PASSWORD=      # sandi awal semua akun admin<namagunung>@hikerbest.id (isi sandi kuat, lalu minta tiap admin menggantinya)
```
- `FRONTEND_URL` harus sama persis dengan alamat web (termasuk https), karena CORS hanya mengizinkan alamat itu.
- Migrasi menjadikan semua admin yang sudah ada sebagai **Super Admin**. Akun Admin Gunung dibuat oleh seeder di atas (aman dijalankan berulang, tidak mengubah sandi akun yang sudah ada).
- Foto bukti pendakian disimpan privat di `storage/app/private/proofs` dan hanya terbuka lewat link bertanda tangan (berlaku 2 jam). Folder itu harus ikut dicadangkan dan bisa ditulis `www-data`.
- Backend mempercayai proxy (Cloudflare/Nginx) lewat `X-Forwarded-*`, jadi batas percobaan login/registrasi berlaku per pengunjung dan URL foto berskema https.

`APP_URL` wajib alamat publik HTTPS karena URL foto gunung dan foto profil dibentuk darinya (aplikasi mobile ikut memakainya).
```bash
php artisan migrate --force
php artisan storage:link
php artisan files:privatize-proofs      # hanya bila ada foto bukti lama di storage/app/public/proofs
php artisan db:seed --class=MountainAdminSeeder   # satu akun Admin Gunung per gunung (lihat di bawah)
php artisan config:cache && php artisan route:cache
sudo chown -R www-data:www-data storage bootstrap/cache
```
Jadwal/antrean (jika dipakai): `* * * * * cd /var/www/hikerbest/backend && php artisan schedule:run` di crontab `www-data`.

## 4. Web Next.js
```bash
cd /var/www/hikerbest/frontend
echo "NEXT_PUBLIC_API_URL=https://api.domainmu.com/api/v1" > .env.production
npm ci && npm run build
pm2 start npm --name hikerbest-web -- start && pm2 save && pm2 startup
```
`NEXT_PUBLIC_API_URL` tertanam saat build. Kalau alamat API berubah, build ulang.

## 5. Nginx + HTTPS
`/etc/nginx/sites-available/hikerbest`:
```nginx
server {
  server_name api.domainmu.com;
  root /var/www/hikerbest/backend/public;
  index index.php;
  client_max_body_size 20M;           # unggah foto bukti pendakian
  location / { try_files $uri $uri/ /index.php?$query_string; }
  location ~ \.php$ { include snippets/fastcgi-php.conf; fastcgi_pass unix:/run/php/php8.3-fpm.sock; }
  location ~ /\.(?!well-known) { deny all; }
}
server {
  server_name domainmu.com www.domainmu.com;
  location / { proxy_pass http://127.0.0.1:3000; proxy_set_header Host $host; proxy_set_header X-Forwarded-Proto $scheme; }
}
```
```bash
sudo ln -s /etc/nginx/sites-available/hikerbest /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d domainmu.com -d www.domainmu.com -d api.domainmu.com
```

## 6. Uji server
```bash
curl https://api.domainmu.com/api/v1/mountains     # harus 200 berisi daftar gunung
```
Buka `https://domainmu.com`, login, lalu buat satu booking uji.

## 7. Aplikasi mobile (APK rilis)
Alamat API diberikan saat build, tidak ada rahasia di dalam APK:
```powershell
cd mobile
keytool -genkey -v -keystore hikerbest-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias hikerbest
flutter build apk --release --dart-define=API_BASE_URL=https://api.domainmu.com/api/v1
```
- Simpan file `.jks` dan kata sandinya di tempat aman dan **jangan** di-commit. Kehilangannya berarti tidak bisa memperbarui aplikasi di Play Store.
- Penandatanganan rilis diatur di `mobile/android/app/build.gradle*` lewat `key.properties` (belum disiapkan; saya bisa bantu menambahkannya).
- Hasil: `mobile/build/app/outputs/flutter-apk/app-release.apk`. Untuk Play Store pakai `flutter build appbundle`.
- Server tanpa HTTPS tidak bisa dipakai APK rilis (cleartext hanya diizinkan di mode debug).

## 8. Keamanan sebelum dibuka ke publik
- `APP_DEBUG=false`, `.env` tidak ada di repo, password database kuat.
- Ganti kata sandi akun admin bawaan seed.
- Firewall: `sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw enable` (port 3306 dan 3000 tidak dibuka ke luar).
- Cadangkan database rutin: `mysqldump hikerbest | gzip > backup-$(date +%F).sql.gz` lewat cron.
- Akun admin sebaiknya ditolak di aplikasi mobile; saat ini penolakan dilakukan di sisi aplikasi. Penolakan di sisi server belum dibuat (perlu perubahan backend dan izin Anda).
- Setelah seeder, minta tiap Admin Gunung mengganti sandi awal. Super Admin bisa menonaktifkan atau mengganti sandi mereka dari menu **Admin Gunung**.

## 9. Pembaruan berikutnya
```bash
cd /var/www/hikerbest && git pull
cd backend && composer install --no-dev -o && php artisan migrate --force && php artisan files:privatize-proofs && php artisan config:cache && php artisan route:cache
cd ../frontend && npm ci && npm run build && pm2 restart hikerbest-web
```

---

## Lampiran A: satu domain `hikerbest.sikc.my.id` (web di `/`, API di `/api`)

Status pemeriksaan (Cloudflare di depan, halaman awal masih "Hello World"): domain aktif tetapi belum ada aplikasi HikerBest di server. Pakai satu domain saja, tanpa subdomain `api`.

Nilai yang dipakai:
| Tempat | Nilai |
|---|---|
| Laravel `.env` | `APP_URL=https://hikerbest.sikc.my.id` dan `FRONTEND_URL=https://hikerbest.sikc.my.id` |
| `frontend/.env.production` | `NEXT_PUBLIC_API_URL=https://hikerbest.sikc.my.id/api/v1` |
| Build APK | `--dart-define=API_BASE_URL=https://hikerbest.sikc.my.id/api/v1` |

Nginx (menggantikan dua blok server di bagian 5):
```nginx
server {
  server_name hikerbest.sikc.my.id;
  client_max_body_size 20M;
  root /var/www/hikerbest/backend/public;

  # API dan berkas unggahan dilayani Laravel
  location ~ ^/(api|storage|sanctum)(/|$) {
    include snippets/fastcgi-php.conf;
    fastcgi_pass unix:/run/php/php8.3-fpm.sock;
    fastcgi_param SCRIPT_FILENAME /var/www/hikerbest/backend/public/index.php;
    fastcgi_param SCRIPT_NAME /index.php;
  }
  # Selain itu: web Next.js
  location / { proxy_pass http://127.0.0.1:3000; proxy_set_header Host $host; proxy_set_header X-Forwarded-Proto $scheme; }
}
```
Foto di `/storage/...` bisa juga dilayani langsung oleh Nginx dari `backend/public/storage` supaya lebih cepat (pakai `location /storage/ { alias /var/www/hikerbest/backend/storage/app/public/; }`).

Catatan Cloudflare:
- Mode SSL/TLS pilih **Full (strict)** setelah sertifikat terpasang di server (certbot atau Cloudflare Origin Certificate). Mode "Flexible" bisa menyebabkan pengalihan HTTPS berulang.
- Unggahan foto dibatasi 100 MB per permintaan di paket gratis Cloudflare; batas aplikasi kita 20 MB, jadi aman.

Kalau hostingnya **hosting bersama (cPanel/DirectAdmin)** dan bukan VPS: Next.js tidak bisa berjalan di sana. Pilihannya: (1) Laravel + MySQL di hosting itu (arahkan document root ke `backend/public`), web Next.js di Vercel/Cloudflare Pages dengan `NEXT_PUBLIC_API_URL` menunjuk ke API tadi; atau (2) pindah ke VPS. Mobile tidak terpengaruh, tetap hanya butuh alamat API HTTPS.
