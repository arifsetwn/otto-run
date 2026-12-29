# Otto Run

Cicit mencuri ikan goreng Otto! Kejar si tikus dari dapur, lewati gang kampung, lalu rebut kembali ikannya di atap rumah.

Otto Run adalah game platformer 2.5D untuk satu pemain. Buka permainan di laptop atau tampilkan di TV lewat HDMI. Gunakan keyboard atau pindai kode QR untuk menjadikan HP sebagai pengendali tanpa memasang aplikasi.

![Otto mengejar Cicit yang membawa ikan goreng di dapur](docs/game.png)

**Target ronde** — Capai finis sebelum 90 detik dengan setidaknya satu hati. Jarak Otto dari Cicit saat finis harus 3 meter atau kurang.

## Peta Petualangan

Buka **Peta** di lobi atau pilih level di HP setelah memilih kontrol. Masing-masing level punya empat variasi lintasan yang bisa dipilih di layar utama.

| Level | Panjang | Rute |
|---|---|---|
| 1 · Operasi Ikan Goreng | 300 m | Dapur, gang kampung, atap rumah |
| 2 · Kekacauan di Pasar | 360 m | Pasar sayur, pasar ikan, atap kios |

Kemenangan pertama di Level 1 membuka pasar. Tekan **Ke pasar** di layar hasil untuk langsung melanjutkan. Menang dengan satu hati memberi satu bintang, sedangkan dua hati atau lebih memberi dua bintang. Untuk tiga bintang, pertahankan ketiga hati dan kumpulkan minimal 12 remah.

Bintang terbaik tiap level disimpan di `localStorage` browser TV atau laptop. Berganti HP tidak menghapus progres. Jika penyimpanan browser diblokir, progres hanya bertahan sampai halaman dimuat ulang. Rekor skor dihitung terpisah per level untuk sesi saat ini.

### Tips melewati pasar

![Otto melompati gerobak untuk mengambil ikan emas di pasar sayur](docs/pasar.png)

- **Pasar sayur, 0–120 m.** Lompati gerobak yang bergerak dan waspadai semangka yang menggelinding.
- **Pasar ikan, 120–240 m.** Otto lebih lama berhenti di lantai biru yang licin. Lompati ikan yang muncul di jalur.
- **Atap kios, 240–360 m.** Naiki papan bergerak dan terus berlari di atas terpal bergambar panah untuk memantul melewati celah lebar.
- Ikan emas memberi 500 poin. Kaleng sarden bergambar petir menambah kecepatan maksimum 20% dan memberi kekebalan selama lima detik. Jika Otto jatuh saat kebal, ia kembali ke titik aman tanpa kehilangan hati atau tambahan jarak pengejaran.

## Deploy ke Dokploy

Ikuti [panduan deploy Otto Run](DOKPLOY.md). Gunakan **Application** dengan [Dockerfile](Dockerfile), port internal `3080`, satu replika, dan domain HTTPS pada path `/`. Status aplikasi dapat diperiksa melalui `/health`.

## Mulai bermain

Siapkan Git, Node.js 22 atau lebih baru, npm, dan browser dengan WebGL2.

```sh
git clone https://github.com/arifsetwn/otto-run.git
cd otto-run
npm ci
npm run dev
```

Buka [lobi Otto Run](http://localhost:3080/game). Pilih salah satu dari empat lintasan, lalu tekan **Main dengan keyboard** untuk langsung mencoba. Setelah intro, hitung mundur tiga detik langsung dimulai.

| Gerakan | Keyboard | HP |
|---|---|---|
| Berlari | Tahan A/D atau ←/→ | Miringkan HP ke kiri atau kanan, atau tahan tombol arah |
| Berhenti | Lepaskan tombol arah | Kembalikan HP ke posisi netral atau lepaskan tombol |
| Melompat | Spasi | Ketuk **LOMPAT** |
| Jeda atau lanjut | Esc | Ketuk **Jeda** atau **Lanjut** di HP |

**Tips lompatan pertama** — Sambil berlari, lompat sekitar dua meter sebelum peti. Untuk menyeberangi celah, lompat sekitar satu meter sebelum tepi.

## Menghubungkan HP

1. Sambungkan laptop dan HP ke jaringan Wi-Fi privat yang sama.
2. Pindai QR di lobi. Jika tautan tidak terbuka, gunakan **Alamat LAN** untuk memasukkan alamat server yang dapat dijangkau HP, misalnya `http://192.168.1.10:3080`. Sesuaikan IP dengan laptop dan pindai ulang QR.
3. Di HP, pilih **Tombol sentuh** atau **Kalibrasi**. Kontrol kemiringan memerlukan [HTTPS](#sensor-melalui-https-lan). Pegang HP mendekati datar dan diam saat kalibrasi.
4. Ketuk **Mulai permainan** di HP. Intro dapat dilewati dari HP. Setelah ronde berakhir, ketuk **Main lagi** atau **Lobi** di HP. Jika layar HP diputar, kalibrasi ulang sebelum melanjutkan.

Satu ruang hanya menerima satu HP. Jangan membagikan QR saat ruang masih aktif.

## Aturan permainan

- Tekan **Lewati** untuk melewati intro. Waktu ronde mulai berjalan setelah hitung mundur tiga detik.
- Bintang emas menandai remah ikan. Setiap remah unik bernilai 100 poin dan mengurangi jarak 2 m. Maju satu meter baru bernilai dua poin dan mengurangi jarak 0,03 m. Bila Otto berhenti atau mundur lebih dari setengah detik, Cicit menjauh 0,4 m per detik.
- Lompati tanda bahaya dan celah. Jika tersandung atau jatuh, Otto kehilangan satu dari tiga hati, tertinggal 6 m dan kembali ke titik aman. Waktu tetap berjalan selama pemulihan. Pijakan kayu aman.
- Menang memberi bonus 1.000 poin. **Main lagi** mengulang lintasan yang sama. **Lobi** membuka pilihan lintasan. Rekor sesi bertahan sampai halaman host dimuat ulang.
- Saat HP putus, ronde dijeda. Buka kembali tab yang sama dan pilih ulang kontrol. Tekan **Lanjut** di HP atau di host. Setelah 15 detik tanpa kontrol yang siap, host dapat beralih ke keyboard. Tekan **Lobi** untuk mengakhiri ronde.
- Tombol **Suara** di layar permainan mengatur senyap untuk musik dan efek sekaligus. Tekan **Jeda** untuk mengatur volume musik dan efek secara terpisah. Pengaturan bertahan selama halaman host terbuka. HP yang mendukung getaran memberi umpan balik singkat ketika memperoleh remah atau kehilangan hati.

## Musik dan efek suara

Musik orisinal *Kejar Cicit* mulai saat pemain memulai permainan jika browser mengizinkan audio. Musik mengalun lebih pelan selama intro dan hitung mundur. Saat dijeda, musik berhenti dan posisi pemutaran disimpan. Saat ronde berakhir, musik berganti dengan bunyi kemenangan atau kekalahan.

Berkas `public/kejar-cicit.mp3` berdurasi 30 detik dan berulang otomatis. Komposisi 16 birama pada 128 BPM, dengan melodi perkusi bernada, akor petik, bas dan drum, dibuat di `scripts/music.mjs`. Untuk membuat ulang MP3 setelah menyunting komposisi, pasang FFmpeg dengan libmp3lame dan jalankan `node scripts/music.mjs`. Pemain tidak memerlukan FFmpeg.

Efek Web Audio meliputi suara Cicit, hitung mundur, mulai, lompat, mendarat, remah, benturan, jatuh, pergantian zona, 25 meter terakhir, lima detik terakhir dan hasil ronde. Semua audio diputar di host.

## Sensor melalui HTTPS LAN

HTTP lokal dapat dipakai untuk keyboard dan sentuh. Browser HP memerlukan konteks aman untuk sensor. Server otomatis menggunakan HTTPS bila tersedia pasangan `certs/key.pem` dan `certs/cert.pem` yang dipercaya perangkat. Contoh dengan mkcert yang sudah dikonfigurasi, ganti alamat IP dengan IP LAN laptop.

```sh
mkdir -p certs
mkcert -key-file certs/key.pem -cert-file certs/cert.pem localhost 127.0.0.1 192.168.1.10
npm run dev
```

Mulai ulang server, lalu buka [lobi HTTPS](https://localhost:3080/game). Laptop dan HP perlu mempercayai penerbit sertifikat. Simpan kunci privat di laptop. Jika izin sensor ditolak, gunakan tombol sentuh.

## Pengembangan

Aplikasi memakai TypeScript, Three.js dan Vite. Server Node.js menjalankan Express dan Socket.IO untuk menghubungkan layar permainan dengan HP. Server ini harus aktif selama permainan berlangsung.

| Lokasi | Isi |
|---|---|
| [src/host.ts](src/host.ts) dan [src/phone.ts](src/phone.ts) | Layar permainan dan kontrol HP |
| [src/physics.ts](src/physics.ts) dan [src/mission.ts](src/mission.ts) | Lintasan, gerakan, pengejaran dan skor |
| [src/scene.ts](src/scene.ts) dan [src/sound.ts](src/sound.ts) | Tampilan dan audio |
| [server/](server/) | Koneksi, ruang permainan dan validasi input |
| [tests/](tests/) | Pengujian logika, koneksi dan browser |

`npm run dev` membangun aplikasi sekali lalu menjalankan server pada port 3080. Setelah mengubah tampilan, jalankan `npm run build` dan muat ulang halaman. Setelah mengubah server atau sertifikat, jalankan ulang `npm start`. Variabel lingkungan `PORT` dapat digunakan untuk mengganti port.

Baca [PRD Otto Run](PRD-Otto-Run-v0.3.md) untuk rancangan game dan [fase pengembangan](FASE-PENGEMBANGAN.md) untuk status fitur F01–F15.

## Pengujian

- `npm run build` memeriksa TypeScript dan membuat folder `dist/`.
- `npm test` menjalankan pengujian aturan, lintasan 300 m dan 360 m, bintang, sarden, serta fisika pasar, dan server lokal sementara.
- `npm run test:e2e` membutuhkan server aktif dan Google Chrome. Untuk HTTPS, gunakan `URL=https://localhost:3080 npm run test:e2e`. Pengujian ini membaca QR, membuka halaman kontrol di browser kedua dalam konteks yang sama, menyimulasikan sensor, dan menguji keyboard. Gambar uji tersimpan di `.cache/`.
- `npm run test:audio` memeriksa sinyal Web Audio di Chrome, pengaturan volume, jeda, lanjut, senyap, dan jumlah pemutar musik aktif. Jalankan saat server sudah aktif.
- `npm run test:finish` menjalankan ronde penuh di Chrome dengan jam simulasi. Uji ini memakai kontrol keyboard dan halaman sentuh melalui Socket.IO, membuka pasar, memuat ulang halaman untuk memeriksa progres, dan menyelesaikan Level 2.
- Uji fisik yang masih diperlukan meliputi pemindaian QR dari jaringan lokal, izin sensor Chrome Android dan Safari iOS, potret dan dua posisi lanskap, kepekaan, rotasi, serta keterbacaan dari sofa.

## Aset

Ilustrasi SVG Otto, Cicit, ikan dan latar dibuat untuk proyek ini. Efek suara dibuat dengan osilator Web Audio. Font Epilogue berasal dari Fontsource.
