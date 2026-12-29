# Otto Run • Fase pengembangan

Acuan utama adalah [PRD Otto Run v0.3](PRD-Otto-Run-v0.3.md). Target MVP tetap v0.1. Lima sprint mengikuti estimasi awal sekitar lima minggu untuk satu pengembang. Durasi tiap fase dapat berbeda, terutama untuk aset dan uji HP fisik.

Kerjakan fase sesuai urutan. Centang setelah uji pada kolom terakhir lulus dan catat buktinya. Gunakan aset sederhana untuk menguji kontrol lebih awal. Simpan pengujian otomatis setiap fase agar bisa dijalankan kembali setelah perubahan.

## Status implementasi F01–F15

Nomor F mengacu ke persyaratan PRD §9. Beberapa fase di bawah juga mencakup pekerjaan lanjutan di luar persyaratan ini.

| ID | Bukti pengujian prototipe |
|---|---|
| F01 | QR terbaca di Chrome. Uji Socket.IO menolak room dan token salah serta HP kedua. Pemindaian fisik lewat LAN masih perlu diuji. |
| F02 | Izin ditolak beralih ke kontrol sentuh. Kalibrasi dan rotasi diuji dengan sensor simulasi. |
| F03 | Uji otomatis mencakup arah, sensitivitas, zona netral, penghentian input basi dan tiga orientasi layar. Sensor fisik belum diuji. |
| F04 | Uji lompatan di udara, toleransi tepi 100 ms, penyangga input 120 ms dan gerak dengan keyboard lulus. |
| F05 | Simulasi menuntaskan 300 m dari setiap titik awal segmen tanpa jatuh. Tiga zona memakai ilustrasi awal. |
| F06 | Uji penalti tunggal, tiga kali jatuh, pemulihan 45 tick dan kekebalan 75 tick lulus. |
| F07 | Uji jarak awal, jeda gerak, batas 0–32 m dan ambang tangkap 3 m lulus. |
| F08 | Uji skor jarak terjauh dan remah unik setelah mundur serta kembali ke checkpoint lulus. |
| F09 | Uji prioritas tenggat, hati nol, jarak akhir dan hasil yang terkunci lulus. |
| F10 | Intro pencurian ikan dapat dilewati di Chrome. Tampilan akhir kemenangan dan kehabisan waktu diperiksa lewat tangkapan layar. |
| F11 | Uji muat ulang halaman HP, token sesi, aksi lama, jeda dan beralih ke keyboard setelah 15 detik lulus. Gangguan Wi-Fi fisik belum diuji. |
| F12 | Dua simulasi Chrome menyelesaikan 300 m dengan keyboard dan kontrol sentuh melalui Socket.IO. Keduanya mendapat 2.800 poin, 12 remah dan tiga hati. |
| F13 | Uji main lagi, reset skor, prioritas rekor sesi dan hasil ronde lulus. |
| F14 | Musik orisinal Kejar Cicit, efek sintetis dan getaran opsional tersedia. Uji sinyal Chrome memeriksa senyap, dua pengatur volume dan jeda tanpa pemutaran ganda. Keluaran suara dan getaran perangkat fisik belum diperiksa. |
| F15 | Satu lintasan dasar dan tiga variasi diuji dari 12 titik awal per lintasan. Setiap rute penuh memiliki sedikitnya empat remah terjangkau per zona. |

Waktu simulasi memakai input terprogram dan jam uji. Target durasi 55–85 detik dan tingkat kesulitan masih perlu dinilai melalui uji pemain.

Lihat [README](README.md) untuk cara menjalankan, sertifikat HTTPS dan pengujian ulang.

## Sprint 1 — Mengendalikan Otto dari HP

| Fase | Pekerjaan | Uji selesai |
|---|---|---|
| [ ] 01 | Siapkan Vite, TypeScript, Three.js, Express dan Socket.IO. Buat halaman /game dan /controller. | Build berhasil, kedua halaman terbuka dan host menampilkan arena datar. |
| [ ] 02 | Buat simulasi 60 tick/detik, gerak kiri dan kanan, berhenti serta lompat dasar dengan keyboard. | A/D atau panah menggerakkan objek uji. Melepas tombol memperlambatnya hingga berhenti. Menahan Space hanya menghasilkan satu lompatan. |
| [ ] 03 | Siapkan HTTPS LAN, lobi, QR, alamat yang bisa diedit dan satu HP per room. | HP masuk lewat QR. Kode salah dan HP kedua ditolak. Room ditutup saat host keluar. |
| [ ] 04 | Hubungkan tombol sentuh kiri, kanan dan JUMP. Pisahkan urutan pesan arah dan lompat, validasi peran, data serta laju pesan. | Bisa berlari sambil melompat. Pesan ganda, kedaluwarsa, salah peran atau sebelum siap tidak memicu aksi. Hanya satu sumber kontrol aktif. |
| [ ] 05 | Tambahkan izin sensor, kalibrasi 250 ms, RECENTER dan pilihan sentuh. | Izin ditolak tetap bisa bermain. Kalibrasi menetralkan arah. Rotasi layar meminta kalibrasi ulang. |
| [ ] 06 | Terapkan kemiringan relatif layar, filter 45 ms dan sensitivitas 0,7–1,5×. | Uji HP fisik dalam potret dan kedua posisi lanskap. Pada 1× gerak mulai di 7°, berhenti di 5°, maksimum di 25°. Tanpa pembaruan selama lebih dari 250 ms, arah kembali netral. |

**Demo pertama** — Pemain menggerakkan Otto di arena datar dengan HP, lalu mencoba kontrol sentuh dan keyboard.

## Sprint 2 — Membuat satu segmen dapur yang bisa dimainkan

| Fase | Pekerjaan | Uji selesai |
|---|---|---|
| [ ] 07 | Atur akselerasi, kendali di udara, gravitasi dan toleransi waktu lompat sesuai PRD §4.1. | Uji batas 100 ms setelah meninggalkan tepi dan 120 ms sebelum mendarat. Tidak ada lompat ganda di udara. |
| [ ] 08 | Buat lantai, dinding, platform satu arah dan deteksi jatuh pada bidang X–Y. | Otto mendarat dari atas, bisa menembus platform satu arah dari bawah dan tidak menembus dinding pada kecepatan maksimum. |
| [ ] 09 | Buat kamera samping ortografis yang mengikuti Otto saat maju, naik dan mundur. | Titik pendaratan terlihat sebelum melompat. Kamera tidak melewati batas masuk zona. |
| [ ] 10 | Gambar Otto dari depan, belakang dan samping mengikuti foto acuan lokal. Buat contoh visual anime sesuai PRD §7.2–7.3 dengan Otto, Cicit dan latar berlapis. Susun segmen dapur sekitar 25 m dengan kursi, meja dan celah. Mulai validator graf platform. | Roset dan ekor bercincin tetap terlihat saat Otto berlari dan melompat. Karakter dan pijakan terbaca dari sofa pada layar 16:9. Segmen bisa dilewati dengan HP dan keyboard. Simulasi memperhitungkan awalan dan ruang mendarat serta menolak contoh celah yang sengaja dibuat mustahil. |

**Demo kedua** — Pemain bisa berhenti di tepi meja, mundur untuk mengambil ancang-ancang, lalu melompati celah.

## Sprint 3 — Menguji satu ronde pengejaran

Gunakan lintasan uji sederhana sepanjang 300 m untuk menguji aturan akhir sebelum ketiga zona selesai.

| Fase | Pekerjaan | Uji selesai |
|---|---|---|
| [ ] 11 | Pisahkan posisi aktual, progres terjauh dan ID remah. Tambahkan skor dasar. | Maju 10 m dan mengambil satu remah menghasilkan 120 poin. Mundur dan kembali ke titik yang sama tidak menambah skor. |
| [ ] 12 | Tampilkan Cicit membawa ikan, jalur geraknya, indikator di luar layar dan jarak pengejaran sesuai §4.2. | Jarak awal 18 m. Setelah maju 100 m tanpa jeda dan mengambil dua remah, tersisa 11 m. Uji juga jeda 0,5 detik, batas 0–32 m dan larangan menang sebelum finis. |
| [ ] 13 | Tambahkan tiga hati, bahaya, checkpoint dan pemulihan. | Jatuh sekali mengurangi satu hati dan menambah jarak 6 m. Otto pulih setelah 0,75 detik, kebal 1,25 detik sejak awal pemulihan. Dinding biasa aman. |
| [ ] 14 | Buat hitung mundur, waktu aktif 90 detik, jeda manual, jeda saat tab tersembunyi dan keputusan finis. | Waktu berjalan saat pemulihan dan berhenti saat jeda. Di 300 m, jarak 3 m menang dan lebih dari 3 m kalah jika masih ada waktu dan hati. Hati nol atau tepat 90 detik mengalahkan finis. |
| [ ] 15 | Buat layar hasil, skor terbaik sesi, ulangi dan kembali ke lobi. | Menang dengan delapan remah menghasilkan 2.400 poin. Hasil terkunci. Ronde baru mereset seluruh status permainan dan urutan input, tetapi mempertahankan rekor sesi. |
| [ ] 16 | Buat intro pencurian ikan 4–6 detik, hitung mundur otomatis, serta dua animasi akhir. | Mulai dan lewati intro dari HP. Hitung mundur dimulai otomatis. Pemain dapat membedakan ikan kembali dan Cicit lolos. |

## Sprint 4 — Menyelesaikan misi 300 m

| Fase | Pekerjaan | Uji selesai |
|---|---|---|
| [ ] 17 | Lengkapi dapur dan teras 0–100 m dengan kecepatan maksimum 6 unit/detik. | Pemain melewati perabot, mengambil sedikitnya empat remah dan masuk gang dengan aman. |
| [ ] 18 | Bangun gang 100–200 m dengan peti, gerobak, pagar dan jalur bertingkat. | Jalur atas dan bawah tersambung kembali. Batas kecepatan 7,5 unit/detik mengikuti posisi aktual. Empat remah dapat diambil dalam satu lintasan. |
| [ ] 19 | Bangun atap 200–300 m dengan genteng bertingkat, ventilasi dan pintu akhir. | Celah bisa dilompati dengan batas kecepatan 8,5 unit/detik. Empat remah terjangkau. Tanda akhir muncul di 275 m dan finis hanya diproses sekali. |
| [ ] 20 | Validasi semua segmen dan seed MVP, termasuk sambungan zona dan checkpoint setiap 20–30 m. | Simulasi menemukan satu rute menang tanpa tabrakan dengan ≥12 remah, ≥4 per zona. Uji mulai ulang dari tiap checkpoint. Lima meter awal dan akhir tiap zona bebas bahaya berat. |
| [ ] 21 | Selaraskan ilustrasi anime ketiga zona, lobi dan hasil dengan contoh dapur. Lengkapi animasi karakter, parallax, HUD TV dan kontrol HP. | Bahaya terlihat ≥1,2 detik sebelumnya pada kecepatan maksimum. HUD tidak menutup pijakan. Ikon jelas tanpa mengandalkan warna. Tombol HP ≥44 piksel CSS. |
| [ ] 22 | Tambahkan pemantauan koneksi, jeda otomatis dan sambung ulang berbasis token. | Sensor terhenti lebih dari 1,5 detik memicu jeda. HP bisa kembali dalam 15 detik, kalibrasi ulang lalu konfirmasi lanjut. Setelah batas itu host bisa memilih keyboard atau mengakhiri ronde. Input lama tidak diputar ulang. |

## Sprint 5 — Menguji dan menyiapkan rilis

| Fase | Pekerjaan | Uji selesai |
|---|---|---|
| [ ] 23 | Jalankan unit, integrasi dan uji dua browser dengan waktu simulasi terkontrol. | Ulangi skenario menang, kalah karena jarak, waktu habis, hati habis, koneksi putus dan coba lagi. Selesaikan misi dengan keyboard dan sentuh. |
| [ ] 24 | Ukur performa, batasi objek yang dirender, gunakan ulang objek dan sesuaikan kualitas. | Catat perangkat dan hasil 1080p. Target median 60 FPS, p95 ≤33 ms per frame, ≤100 draw calls dan ≤50 ribu segitiga terlihat. Jalankan 10 ronde tanpa kebocoran status atau room. |
| [ ] 25 | Uji laptop/TV dan HP fisik melalui Wi-Fi. Catat versi Chrome Android dan Safari iOS yang tersedia. | Tuntaskan misi dengan HP nyata. Target pairing ≤10 detik, kalibrasi ≤5 detik dan p95 input hingga tampilan ≤100 ms. Gunakan video cepat atau pengukuran tersinkron. Catat perangkat yang belum diuji. |
| [ ] 26 | Lakukan uji pemain dengan persetujuan dan data anonim. Sesuaikan kontrol dan rintangan, lalu ulangi pengujian terdampak. | Bandingkan dengan target durasi 55–85 detik, pairing ≥90%, paham kontrol ≥80%, menang dalam dua percobaan ≥60% dan sukarela mengulang ≥70%. Catat penyebab kegagalan. |
| [ ] 27 | Audit F01–F13 dan kemas kode sumber, lockfile, build, README HTTPS, lisensi aset serta laporan uji. | Semua P0 lulus. Penyimpangan target kinerja tercatat. Paket bisa dijalankan dari instalasi bersih tanpa menyertakan kunci privat atau data sensor mentah. |

## Pelacakan persyaratan

| ID PRD | Fase utama |
|---|---|
| F01 • Pairing | 03–04 |
| F02–F03 • Sensor dan arah | 05–06, 22, 25 |
| F04 • Lompat | 02, 04, 07 |
| F05 • Platform dan tiga zona | 08–10, 17–21 |
| F06 • Bahaya dan pemulihan | 13, 20 |
| F07–F08 • Pengejaran, remah dan skor | 11–12, 15, 19 |
| F09 • Waktu dan hasil akhir | 14, 23 |
| F10 • Cerita | 16, 21 |
| F11 • Sambung ulang | 22–23 |
| F12 • Keyboard dan sentuh | 02, 04–05, 23 |
| F13 • Hasil dan ulangi | 15, 23–24 |

## Setelah MVP

- [x] **F14** — Tambahkan efek suara, tombol senyap dan getaran opsional. Uji permainan tanpa dukungan getaran.
- [ ] **F15** — Tambahkan minimal tiga variasi lintasan berbasis seed. Jalankan kembali validator dan uji rute kemenangan untuk setiap variasi.

### Peta dan Level 2

- [x] Pemain bisa memulai dan mengendalikan ronde dari HP tanpa menekan tombol di TV. Intro langsung diikuti hitung mundur.
- [x] Kemenangan di Level 1 membuka pasar. Pilihan level disinkronkan dengan HP. Rekor bintang tersimpan di browser host.
- [x] Empat variasi Level 2 mencapai finis 360 m dengan tiga bintang dalam simulasi. Uji Chrome mencakup pembukaan level lewat HP, muat ulang host dan penyelesaian pasar dengan keyboard.
- [ ] Uji kesulitan pasar dan keterbacaan rintangan di TV dengan HP fisik.

Usulan P2 lainnya ada di [PRD §12](PRD-Otto-Run-v0.3.md#12-roadmap-dan-backlog).
