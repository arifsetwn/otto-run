# Menjalankan Otto Run di Dokploy

Gunakan satu **Application** dengan satu domain khusus. Proses Node.js menyajikan berkas permainan, halaman kontrol HP dan Socket.IO dari alamat yang sama. Ruang dan sesi pemain disimpan di memori proses. Gunakan satu replika dan jadwalkan deploy saat tidak ada ronde aktif karena restart akan menutup semua ruang.

## 1. Hubungkan repositori

Buat Application di proyek Dokploy, lalu pilih sumber GitHub atau Git publik.

| Pengaturan | Nilai |
|---|---|
| Repository | `https://github.com/arifsetwn/otto-run.git` |
| Branch | `main` |
| Build Path | `/` (akar repositori) |
| Build Type | `Dockerfile` |
| Dockerfile Path | `Dockerfile` |
| Docker Context Path | `.` |
| Replicas | `1` |

Biarkan perintah start dan target build kosong. [Dockerfile](Dockerfile) memasang dependensi dari lockfile, membangun klien dan server, membuang dependensi pengembangan, lalu menjalankan Node.js sebagai pengguna non-root. Nilai bawaan `NODE_ENV=production` dan `PORT=3080` sudah tersedia. Tidak diperlukan basis data, volume, atau kunci API.

## 2. Atur domain dan HTTPS

1. Arahkan DNS subdomain ke server Dokploy. Ganti `otto.example.com` di panduan ini dengan nama domain Anda.
2. Di **Domains**, masukkan host `otto.example.com`, path `/` dan **Container Port** `3080`. Biarkan port internal menggunakan HTTP. Tidak perlu membuka port 3080 di firewall publik.
3. Aktifkan HTTPS dengan sertifikat Let's Encrypt di Dokploy. Traefik menangani TLS. Jangan memasang sertifikat LAN dari folder `certs/` ke container.
4. Simpan konfigurasi dan pilih **Deploy**. Periksa log build dan tunggu status sehat.

Gunakan root domain agar `/game`, `/controller`, `/socket.io/` dan aset dapat diakses pada origin yang sama. QR otomatis memakai alamat yang dibuka di browser. Untuk kontrol kemiringan, gunakan domain HTTPS yang dipercaya HP.

## 3. Verifikasi

```sh
curl -fsS https://otto.example.com/health
curl -fsS 'https://otto.example.com/socket.io/?EIO=4&transport=polling'
```

Pemeriksaan pertama harus mengembalikan HTTP 200 dengan `{"service":"otto-run"}`. Pemeriksaan kedua mengembalikan respons awal Engine.IO yang memuat `sid`. Docker juga memeriksa `/health` setiap 20 detik.

- Buka `https://otto.example.com/game` dan pindai QR di HP. Pastikan alamat di HP menggunakan domain yang sama.
- Coba kontrol sentuh, lalu izinkan sensor dan kalibrasi. Uji lompat, jeda, lanjut, dan suara.
- Jika QR tidak muncul atau koneksi terputus, periksa apakah proxy tambahan meneruskan WebSocket dan HTTP polling pada `/socket.io/` tanpa cache. Pastikan jumlah replika tetap satu.
- Jika muncul 502, periksa log aplikasi dan kesesuaian Container Port dengan `PORT`. Jika sensor ditolak, periksa sertifikat serta izin browser dan gunakan tombol sentuh sementara.

## Uji Docker lokal

```sh
docker build -t otto-run .
docker run --rm -p 127.0.0.1:13080:3080 otto-run
```

Buka [permainan lokal](http://localhost:13080/game). Untuk uji browser otomatis, jalankan `npm ci` di komputer dengan Google Chrome, lalu gunakan terminal kedua.

```sh
URL=http://localhost:13080 npm run test:e2e
```

Lihat dokumentasi Dokploy untuk [opsi build Dockerfile](https://docs.dokploy.com/docs/core/applications/build-type) dan [pengaturan domain](https://docs.dokploy.com/docs/core/domains/others).
