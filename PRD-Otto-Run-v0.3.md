# Product Requirements Document (PRD)
# Otto Run
**Versi:** 0.3 (revisi nama dan tahapan pengembangan, MVP game tetap v0.1) · **Status:** Usulan MVP untuk validasi · **Tanggal:** 28 Desember 2026

**Revisi 0.3** — Nama game Otto Run diambil dari nama kucing pemilik proyek. Nama protagonis Otto masih berupa usulan.

**Revisi 0.2** — Mengganti runner 3D tiga jalur menjadi platformer side-scrolling 2.5D dengan gerak horizontal kontinu, lompatan dan platform bertingkat. Cerita, karakter, QR pairing, controller HP, Chase System dan tiga lokasi utama dipertahankan.

> Seekor kucing mengejar tikus pencuri ikan gorengnya dari dapur, melewati gang kampung, hingga atap rumah. Pemain memiringkan smartphone untuk berlari ke kiri/kanan dan menekan JUMP untuk melompati rintangan, lalu merebut kembali ikan goreng sebelum tikus mencapai tempat persembunyiannya.

## Perluasan setelah MVP

Spesifikasi ronde 300 m di bawah berlaku untuk Level 1. Alur saat ini mendukung mulai, lewati intro, jeda, lanjut, main lagi, kembali ke lobi dan pemilihan level dari HP. Setelah intro, pemain langsung masuk hitung mundur.

Level 2 **Kekacauan di Pasar** terbuka saat pemain menang di Level 1. Tiga zona sepanjang 120 m mencakup pasar sayur, pasar ikan dan atap kios. Ronde tetap 90 detik dengan checkpoint setiap 30 m. Lihat [aturan bintang, ikan emas dan sarden](README.md#peta-petualangan).

## 1. Ringkasan produk

| Atribut | Definisi |
|---|---|
| Judul game | Otto Run |
| Genre | 2.5D side-scrolling arcade platformer / chase parkour berbasis misi |
| Perspektif | Side view dengan kamera orthographic mengikuti karakter; gameplay pada bidang X–Y |
| Platform | Web browser desktop untuk game display; smartphone sebagai controller |
| Pemain | 1 pemain per room pada MVP |
| Target | Keluarga, anak dengan pendampingan, remaja dan pemain kasual |
| Durasi | Maksimum 90 detik waktu aktif per ronde; target selesai 55–85 detik |
| Gaya | Anime 2.5D khas Mancing Mania dan Bebek Mabur (Duck Hunt Arena), parallax ringan, komedi, warna hangat, suasana kampung Indonesia |
| Distribusi | Prototipe LAN melalui HTTPS, tanpa instalasi aplikasi di HP |
| Stack | Three.js, TypeScript, Vite, Node.js, Express, Socket.IO |
| Acuan teknis | Menggunakan kembali pola pairing, server, sensor, kalibrasi dan smoothing Duck Hunt Arena; gameplay dan aset kucing dibuat baru |

### 1.1 Visi dan proposisi nilai
Menyajikan pengalaman parkour arcade yang mudah dipelajari dalam hitungan detik, menuntut timing dan koordinasi gerak, serta memiliki tujuan cerita yang jelas: merebut kembali ikan goreng yang dicuri. Keunikan: dua layar (TV dan HP), gerakan smartphone, ekspresi kucing dan tikus, dan setting keseharian lokal.

### 1.2 Sasaran MVP
1. Memastikan motion controller dapat dipakai untuk navigasi tanpa melihat HP terus-menerus.
2. Menyediakan satu misi pengejaran utuh yang bisa dimenangkan atau diulang.
3. Memastikan lintasan selalu memiliki solusi parkour yang dapat dicapai pemain dengan kontrol yang tersedia.
4. Membuktikan koneksi host-controller real-time dan fallback keyboard/touch.
5. Membuat pemain ingin mengulang untuk memperoleh skor yang lebih tinggi.

### 1.3 Non-goals MVP
Tidak membangun gerak bebas sumbu Z, kamera perspektif bebas, open world, combat, multiplayer simultan, akun, monetisasi, leaderboard online, procedural parkour bebas, fisika ragdoll, atau toko kosmetik. Tidak menggunakan karakter, level, aset, atau musik dari game yang sudah ada. Selain judul game, nama karakter dan parameter adalah usulan desain, bukan hasil riset pengguna.

## 2. Narasi dan karakter

### 2.1 Pembuka
Otto, kucing perak berbintik hitam yang rakus tetapi menggemaskan, menunggu ikan goreng hangat di atas piring. Ketika Otto menutup mata untuk menikmati aromanya, tikus abu-abu bernama Cicit menyambar seekor ikan dan kabur melalui jendela. Otto terkejut, melompat dari bangku, dan mengejarnya. Intro 4–6 detik, dapat dilewati. Tidak ada dialog wajib; gunakan ekspresi, animasi, dan teks singkat.

### 2.2 Konflik
Cicit berada beberapa meter di depan (atau ditunjukkan indikator arah apabila di luar layar), membawa ikan goreng yang kebesaran. Ia meninggalkan remah ikan dan melintasi gang, gerobak, pagar, dan atap rumah. Otto harus mengikuti jejaknya dengan menghindari rintangan, melompat, dan mengumpulkan remah untuk memperkecil jarak pengejaran.

### 2.3 Klimaks dan akhir
Pada 300 m, Cicit mencapai pintu persembunyian. Bila jarak pengejaran ≤3 m, Otto otomatis meraih ikan dengan animasi singkat; Cicit berlari kabur tanpa cedera, Otto menikmati ikan. Jika jarak >3 m, waktu habis, atau hati habis, Cicit lolos dan muncul opsi coba lagi. Komedi tanpa kekerasan grafis.

| Karakter | Peran | Kebutuhan visual/animasi |
|---|---|---|
| Otto | Protagonis yang dapat dikendalikan | Berlari, belok, antisipasi jump, melompat, mendarat, tersandung, selebrasi, ekspresi kalah |
| Cicit | Antagonis/target pengejaran | Berlari membawa ikan, lompat kecil, menoleh, masuk persembunyian, menjatuhkan ikan saat kalah |
| Ikan goreng | Tujuan misi dan simbol cerita | Model ikan cokelat keemasan, terlihat jelas saat dibawa Cicit |
| Remah ikan | Collectible gameplay | Ikon/model remah berkilau, feedback +100 dan indikator mendekat |

## 3. Experience dan core loop

**Lobby → pairing QR → kalibrasi/keyboard → intro → countdown → pengejaran side-scrolling → final/timeout/game over → hasil → ulangi atau lobby.**

Core loop:
1. Otto berlari ke kanan saat HP dimiringkan ke kanan; tilt kiri untuk kembali atau mengatur posisi lompatan, netral untuk berhenti. Tidak ada auto-run wajib.
2. Pemain membaca platform, ketinggian, celah, rintangan dan posisi Cicit di depan.
3. Tekan JUMP untuk menaiki meja, melompati kotak, menyeberangi celah, atau mendarat pada atap bertingkat.
4. Ambil remah ikan untuk skor dan mendekati Cicit.
5. Hindari tabrakan atau jatuh agar tidak kehilangan hati dan jarak.
6. Capai pintu persembunyian dengan gap ≤3 m dan raih ikan goreng.

Gaya permainan mengambil prinsip umum platformer klasik: kamera samping, kontrol kiri/kanan, jump, platform, collectible dan timing. Level, karakter, aset, antarmuka, musik serta desain rintangan dibuat orisinal; tidak meniru level, karakter atau aset Super Mario Bros.

## 4. Mekanisme gameplay

### 4.1 Gerakan dan physics 2D
- Gameplay berlangsung pada bidang X–Y: X horizontal, Y vertikal, Z tetap untuk collider. Model/sprite dapat memiliki kedalaman visual, tetapi tidak digunakan untuk navigasi. Tidak ada tiga jalur atau lane switching.
- Pemain mengontrol gerak horizontal kontinu. Tilt kanan untuk arah positif X, tilt kiri untuk negatif X; posisi netral target velocity 0. Kecepatan mengikuti besaran tilt (lihat 6.2), dibatasi maksimum sesuai zona. Akselerasi awal 24 unit/s², deselerasi 32 unit/s², air control 75% dari akselerasi dasar; target kontrol responsif tanpa teleport.
- JUMP hanya saat grounded atau coyote time. Satu tap memicu satu jump; tidak ada double jump atau auto-repeat. Jump buffer 120 ms, coyote time 100 ms. Saat airborne pemain masih bisa mengatur arah horizontal.
- Parameter awal: vertical velocity 7,8 unit/s, gravitasi 20 unit/s²; waktu udara pada ketinggian sama sekitar 0,78 s, tinggi puncak sekitar 1,52 unit (sebelum memperhitungkan collider). Platform wajib didesain terhadap lintasan tersebut, bukan hanya tinggi nominal.
- Solid terrain, platform atas/bawah dengan AABB, platform one-way bila sesuai (mendarat dari atas, boleh lewat dari bawah), celah dan fall boundary. Rintangan di depan dapat dilompati atau dilewati melalui platform alternatif. Tidak ada combat; pendaratan pada obstacle berbahaya tetap penalti.
- Kamera orthographic mengikuti X secara halus, dengan sedikit follow Y terbatas ketika level bertingkat, look-ahead ke arah tujuan kanan; tidak dikendalikan pemain. Kamera dapat mengikuti saat mundur, tetapi dibatasi pada zona aktif/checkpoint masuk untuk mencegah keluar map.
- Progres misi s adalah posisi X terjauh valid (high-water mark), dibatasi 0–300 m. Posisi aktual x dapat mundur. Skor jarak, collectible dan progres tidak dapat difarm dengan bolak-balik atau respawn.
- Setelah memilih kontrol, pemain bisa memulai permainan dan melewati intro dari HP tanpa klik di TV.

### 4.2 Sistem pengejaran tikus
Pisahkan x aktual Otto, progres maksimum s, dan jarak pengejaran g. Gap merupakan abstraksi progres misi, bukan simulasi dua fisika bebas. Cicit dirender di depan Otto pada jalur/platform yang valid, menggunakan animasi interpolasi dan jump waypoint; bila di luar kamera, tampilkan indikator arah serta g. Gap nol sebelum final membuka status siap menangkap; Cicit tetap mengejar pintu persembunyian.

| Peristiwa | Efek terhadap gap (meter simulasi) |
|---|---:|
| Awal ronde | g = 18 |
| Setiap 1 m progres X baru | −0,03 |
| Mengambil satu remah | −2 |
| Diam/mundur atau belum melampaui posisi terjauh selama >0,5 s | +0,4 m per detik waktu aktif (setelah grace 0,5 s; bukan ketika recovery/pause) |
| Tabrakan / jatuh | +6 |
| Rentang | 0–32; clamp setelah setiap update |
| Kondisi tangkap | s ≥300 m pada finish trigger, g ≤3 m, hati >0 dan waktu belum habis |

Rumus: g = clamp(g − 0,03 × Δprogres − 2 × remah baru + 6 × penalti baru + 0,4 × waktu idle/mundur yang memenuhi syarat, 0, 32). Reset penghitung idle ketika ada progres baru, recovery atau pause. Δprogres selalu nonnegatif; tidak ada pengurangan gap hanya karena berjalan ulang.

Cicit tidak dapat ditangkap sebelum lokasi final. Tanda final muncul sejak 275 m. Gap >3 m ketika finish berarti Cicit lolos. Tidak langsung kalah saat mencapai batas gap 32; masih dapat mengejar. Minimal 12 remah tersedia dan dapat diambil secara sah pada satu rute kemenangan. Tanpa penalti/idle, 3 remah cukup (18−9−6=3); dua penalti membutuhkan minimal 9 remah jika clamp tidak memengaruhi urutan kejadian. Uji rute aktual termasuk waktu berhenti, mundur, recovery, dan clamp.

### 4.3 Rintangan dan pemulihan
| Rintangan | Zona | Respons |
|---|---|---|
| Kotak kardus, kursi, meja | Dapur/teras | Lompat, naik platform, atau berjalan di bawah meja yang cukup tinggi |
| Pot tanaman, keranjang, gerobak | Gang | Lompat bertahap pada peti/platform yang dapat dinaiki |
| Genangan / celah kecil | Gang/atap | Lompat melalui celah; rute alternatif aman jika disediakan |
| Pagar pendek | Gang | Lompat atau gunakan peti sebagai pijakan |
| Ventilasi dan genteng bertingkat | Atap | Timing jump dan memilih platform atas/bawah |
| Celah antar atap | Atap | Jump; jarak dan beda tinggi tervalidasi dengan speed, collider dan margin pendaratan |

Otto mulai dengan 3 hati. Hanya kontak dengan hazard yang ditandai atau jatuh melewati batas yang memberi penalti (−1 hati, +6 m gap). Kontak dengan dinding/platform solid biasa menghentikan gerak sesuai collision, bukan otomatis kehilangan hati. Penalty menghentikan gerak sekitar 0,75 detik dan memulihkan Otto pada checkpoint aman terakhir; high-water mark tetap, sehingga tidak menambah skor untuk jarak lama. Tidak mengurangi hati dua kali pada kejadian sama; 1,25 detik imunitas sejak recovery mulai dengan feedback kedip. Timer tetap berjalan selama recovery. Apabila hati nol, segera kalah. Tidak ada animasi cedera eksplisit.

### 4.4 Skor dan hasil
- Skor progres kumulatif: 2 × floor(s), dengan s sebagai high-water mark progres, bukan total jarak bolak-balik.
- Remah: 100 poin per objek unik, tidak dihitung ulang saat respawn.
- Bonus menang: 1.000 poin.
- Total = 2 × floor(s) + 100 × jumlah remah unik + 1.000 jika berhasil.
- Tidak ada pengurangan skor ketika tabrakan; akibatnya sudah ada pada hati dan gap.
- Hasil menampilkan status, skor, jarak, remah, sisa hati, waktu aktif, gap final, dan skor terbaik sesi (memory host; terhapus bila refresh). Jika skor seri, untuk tampilan best run prioritaskan status menang lalu waktu menang lebih cepat.
- Contoh menang pada 300 m, 8 remah: 600 + 800 + 1.000 = 2.400 poin (kondisi gap tetap wajib).

### 4.5 Batas waktu dan prioritas keputusan
Timer 90 detik mulai setelah countdown; tidak termasuk intro dan pause koneksi. Win pada frame mencapai s=300 jika g≤3, hati>0 dan waktu sebelum deadline. Pada fixed tick: validasi deadline dan hati, selesaikan gerakan/collision/collectible, terapkan penalti dan update gap, lalu evaluasi finish; kekalahan karena hati nol mengalahkan finish. Semua perubahan terminal idempotent. Ronde tidak berlanjut sesudah selesai.

## 5. Level design

Kamera samping memperlihatkan platform yang memiliki kedalaman visual, tetapi rute bersifat dua dimensi. Lintasan linear dari kiri ke kanan terdiri dari platform yang bertingkat, jalur bawah/atas alternatif, ramp dan celah. Tidak menggunakan layout dari game lain.

| Zona | Progres X | Max speed | Visual | Mekanisme baru |
|---|---:|---:|---|---|
| 1. Dapur dan teras | 0–100 m | 6 unit/s | Piring, meja, kursi, kardus, jendela | Belajar gerak horizontal, jump, platform dan remah |
| 2. Gang kampung | 100–200 m | 7,5 unit/s | Gerobak, jemuran, pot, pagar, peti | Platform bertingkat, jalur atas/bawah, celah pendek |
| 3. Atap rumah | 200–300 m | 8,5 unit/s | Genteng, ventilasi, pemandangan kampung | Perubahan elevasi, gap lebih menantang, final |

Waktu transit teoretis di tanah datar pada max speed: 100/6 + 100/7,5 + 100/8,5 ≈41,8 detik, belum termasuk akselerasi, jump, berhenti, platform, recovery dan eksplorasi; target clear aktual 55–85 detik sehingga timer 90 detik perlu dituning melalui playtest. Kecepatan zona ditentukan posisi aktual. Transition zona melalui platform/ramp yang aman; minimal 5 m awal/akhir tiap zona bebas hazard berat.

### 5.1 Desain lintasan yang dapat diselesaikan
- MVP menggunakan platform/segmen hand-authored dan variasi seed tervalidasi, bukan random obstacle bebas. Seed dapat direproduksi untuk pengujian.
- Validator reachability berbasis graf platform: node landing surface, edge lompatan yang feasible berdasarkan kecepatan, akselerasi, gravitasi, beda elevasi, lebar collider, margin landing, timing dan input. Pastikan setiap chunk terhubung ke chunk berikutnya, termasuk checkpoint.
- Gap awal sekitar 1,5–3 m; obstacle bertingkat harus berada dalam tinggi/jangkauan jump aktual. Batas nominal horizontal pada permukaan sejajar ≈ max speed × airtime, dikurangi margin; beda elevasi mengubah airtime. Verifikasi melalui simulasi, bukan hanya rumus nominal. Tidak ada obstacle wajib di area landing atau pola jump mustahil.
- Minimal 12 remah pada satu rute kemenangan tanpa collision, setidaknya 4 per zona. Remah opsional mengikuti kurva jump atau rute alternatif yang jelas.
- Checkpoint aman sebelum segmen sulit, sekitar setiap 20–30 m; tetap dapat diselesaikan saat recovery, hindari respawn ke hazard.
- Viewport memberi look-ahead kanan, target telegraph ≥1,2 detik sebelum hazard pada max speed; uji posisi kamera dan keterbacaan TV. Tidak gunakan blind jump ke platform di luar layar.
- Rendering chunk di sekitar kamera saja; simpan data logical terrain/collectible dan state ID unik, pool/cull objek visual supaya backtracking tetap berfungsi.

## 6. Smartphone motion controller

### 6.1 Pemetaan input

| Aksi | Input HP | Fallback keyboard |
|---|---|---|
| Berlari kiri | Tilt/roll ke kiri selama ditahan | Tahan A/panah kiri |
| Berlari kanan | Tilt/roll ke kanan selama ditahan | Tahan D/panah kanan |
| Berhenti | Kembali netral | Lepas tombol |
| Lompat | Tap tombol JUMP besar | Space |
| Kalibrasi | RECENTER dalam posisi netral | Tidak perlu |
| Pause/resume | Tombol pause pada host | Escape |
| Mode sensor gagal | Tombol kiri/kanan dan JUMP di touch controller | Keyboard |

Primary pose: pegang HP nyaman dalam portrait atau landscape, orientasi layar disesuaikan; pemain tidak perlu menunjuk TV. HP berfungsi seperti kemudi. Hindari gerakan ekstrem atau ayunan; jump dilakukan dengan tap. Gesture jump berbasis accelerometer bukan syarat kelulusan MVP dan hanya akan diuji opt-in setelah kontrol utama stabil.

### 6.2 Sensor dan filter
- DeviceOrientation API memberi orientasi yang biasanya telah difusi oleh OS/browser; jangan mengasumsikan terdapat raw gyro atau raw accelerometer pada semua perangkat.
- Konversi quaternion ZXY dan kompensasi screen orientation; ambil roll relatif terhadap kalibrasi dengan sumbu yang sudah disesuaikan. Uji sign untuk portrait dan dua landscape. Tidak menggunakan yaw world sebagai kontrol utama.
- DeviceMotion API membaca percepatan linear jika tersedia untuk indikator stabilitas kalibrasi (opsional: magnitude <0,8 m/s² selama 250 ms); bila tidak tersedia, konfirmasi netral tetap berjalan dengan orientasi. Tidak mengintegrasikan acceleration untuk menentukan posisi.
- Kalibrasi: kumpulkan sampel orientasi selama 250 ms (atau satu sampel valid sebagai fallback yang diberi status), pilih referensi, reset input axis dan filter. Perubahan screen orientation dan stream sensor terhenti >1,5 s membatalkan readiness.
- Exponential smoothing time constant awal 45 ms; deadzone ±5° pada sensitivitas 1×. Roll efektif = roll × sensitivitas (0,7–1,5×). Aktifkan steering pada |roll efektif|≥7°, kembali netral pada |roll efektif|≤5° (hysteresis). Saat aktif, axis = sign(roll) × clamp((|roll efektif|−5)/20, 0, 1), mencapai max pada 25°. Target vx = axis × max speed. Setelah recenter, axis harus nol. Tidak memerlukan kembali netral untuk terus berlari; perubahan tilt mengubah arah/kecepatan.
- Sampling internal mengikuti browser (target 30–60 Hz); status sensor valid dan instruksi permission jelas. Axis analog terbaru dikirim 20–30 Hz melalui event volatile termasuk saat netral, jump discrete reliable. Heartbeat/liveness 10 Hz; host zero-kan axis bila update axis tidak diterima >250 ms, pause bila sensor/koneksi stale >1,5 s. Host memilih tepat satu sumber input aktif agar keyboard/fallback tidak menggandakan gerak.
- RECENTER dilakukan saat pause atau sebelum bermain. Bila demikian selama ronde, host pause dan meminta konfirmasi resume setelah ready. Pergantian controller tidak tiba-tiba menjalankan cat.

### 6.3 Antarmuka HP
Status room, prompt izin sensor, indikator tilt/arah, sensitivitas, pilihan touch, tombol JUMP yang dapat dijangkau satu tangan, RECENTER, dan status koneksi. Saat bermain, UI utama hanya JUMP, arah, hati, gap dan koneksi. Tidak perlu melihat HP untuk mengetahui posisi Otto. Feedback getaran singkat opsional jika API tersedia dan tidak mengganggu. Tombol aksesibel, ukuran tap ≥44 CSS px.

## 7. Antarmuka host dan art direction

### 7.1 Layar
1. **Lobby:** judul, ilustrasi Otto/Cicit, QR dan kode room, status koneksi, pilihan keyboard, alamat controller yang dapat diedit, tombol mulai dan fullscreen.
2. **Intro** menampilkan pencurian ikan. Hitung mundur dimulai otomatis setelah intro selesai atau dilewati.
3. **In-game:** kamera orthographic side-scrolling mengikuti Otto; Cicit terlihat di depan membawa ikan; HUD skor, timer, 3 hati, gap, progres zona. Tanda rute dan sinyal hop, indikator collectible.
4. **Pause:** teks sebab pause dan status sambung ulang; resume hanya jika input tersedia/ready; tombol keluar.
5. **Hasil:** animasi ikan kembali atau tikus lolos, score, gap, best session, retry dan lobby.

HUD tidak menghalangi lintasan. Kamera 16:9 target, aspect adaptif. Animasi kamera halus (tanpa camera shake agresif). Warna/platform aman dan peringatan dilengkapi bentuk/ikon, tidak hanya warna. Bahasa Indonesia, teks singkat terbaca dari TV. Palet hangat terracotta, hijau daun, biru langit dan aksen ikan keemasan. Model/sprite kucing dan tikus orisinal, proporsi chibi, animasi ekspresif. Platform foreground terlihat jelas, midground bangunan dan background langit/pegunungan memakai parallax (faktor sekitar 0,35 dan 0,10 terhadap camera X). Gunakan sprite atlas, bidang bertekstur ilustrasi anime, material bersama, pencahayaan ambient/directional ringan atau unlit; tidak perlu real-time shadows, SSAO, bloom atau perspektif bebas. MVP gunakan aset orisinal atau berlisensi yang terdokumentasi. Efek bunyi nonverbal SFX opsional (P1), mute tersedia jika ditambahkan; musik bukan P0.

### 7.2 Gaya anime Otto Run

Acuan visualnya adalah ilustrasi danau Mancing Mania dan sawah Merapi di Bebek Mabur. Pertahankan cahaya matahari yang cerah, awan putih menjulang, gradasi biru langit dan hijau pepohonan yang kaya. Buat ilustrasi baru untuk kampung Otto. Kedalaman 2.5D muncul dari gerak lapisan latar saat kamera mengikuti Otto.

- **Dapur dan teras** — Cahaya pagi masuk lewat jendela kayu, menyinari ikan goreng dan uap tipis di atas piring. Dari jendela terlihat genteng merah dan pohon pisang.
- **Gang kampung** — Bayangan daun jatuh di tembok terang. Jemuran bergerak pelan di belakang jalur lari. Beri garis tepi yang jelas pada peti dan gerobak yang bisa dipijak.
- **Atap rumah** — Pandangan terbuka ke gunung biru, awan besar dan deretan atap terakota. Kurangi kontras bangunan jauh agar celah antaratap terbaca dari sofa.
- **Otto dan Cicit** — Gunakan ilustrasi anime chibi dengan kontur bersih dan bayangan dua tingkat. Telinga Otto menegak saat ikan dicuri, ekornya menyeimbangkan tubuh ketika melompat. Cicit sesekali menoleh sambil kerepotan membawa ikan besar.
- **Lobi dan hasil** — Gunakan ilustrasi ekspresif dengan palet yang sama. Sisakan bidang tenang di sekitar judul, QR dan skor. Saat bermain, remah keemasan dan siluet karakter harus mudah dikenali di depan latar yang rinci.

### 7.3 Referensi karakter utama

Gunakan foto acuan lokal Otto untuk menggambar karakter anime orisinal. Foto dan tulisan pada foto tidak masuk ke aset permainan.

- **Depan** — Telinga tegak, garis hitam dari dahi ke kepala, garis pipi tegas, moncong dan dada terang. Perbesar sedikit mata untuk memperjelas ekspresi.
- **Belakang** — Pertahankan garis gelap memanjang di tengah punggung, diapit bintik berbentuk roset dengan bagian tengah lebih terang.
- **Samping** — Untuk adegan bermain, pertahankan tubuh ramping dan lincah, bulu dasar perak, roset hitam di sisi badan, kaki bergaris dan ekor panjang bercincin dengan ujung hitam. Sederhanakan roset menjadi beberapa bentuk besar agar terbaca dari TV. Jaga letaknya tetap melekat pada badan selama animasi.

## 8. Arsitektur teknis

    HP /controller   ── Socket.IO HTTPS ── Node.js / Room Manager
                                                │
                                      Socket.IO │
                                                ▼
                                  Host /game (Three.js)
                                  fixed-step gameplay
                                  rendering + HUD

- Server mengelola room, satu host/satu controller, join token, role check, validasi payload, rate limit, status liveness, serta pengiriman event. Host menjadi authority gameplay MVP; skor tidak dipercaya untuk kompetisi publik.
- Fixed-step simulasi target 60 tick/s memakai accumulator dibatasi agar tidak spiral saat tab lag; rendering via requestAnimationFrame. Timer aktif monoton, freeze eksplisit ketika pause atau tab hidden. Semua aksi diberi tick/sequence untuk menghindari duplikasi dan backlog.
- Physics dan semua collision dihitung di X–Y dengan swept AABB atau fixed-step/substep teruji, termasuk landing dari atas dan jatuh. Pisahkan collider dari mesh/sprite. Three.js OrthographicCamera menghadap bidang XY; kedalaman Z hanya untuk layering foreground/midground/background. Kamera smooth follow dan look-ahead; Cicit mengikuti waypoint platform yang valid, bukan pathfinding bebas. Pakai frustum/chunk culling, atlas dan pooling; DPR cap 1,5 dan kualitas adaptif. Anggaran awal ≤100 draw calls dan ≤50 ribu triangle tampak; ukur dengan renderer.info dan frame timing pada laptop referensi. 2.5D tidak otomatis lebih ringan jika aset/postprocess berat.
- QR menyertakan URL HTTPS yang dapat dijangkau HP dan kode room. Jangan gunakan localhost dari HP. TLS menggunakan sertifikat tepercaya LAN; fallback keyboard untuk HTTP lokal. Host disconnect membatalkan room; controller disconnect membuat ronde pause, grace 15 detik untuk rejoin/recenter kemudian host memilih mengakhiri ronde atau fallback keyboard. Token sesi memungkinkan controller yang sama masuk kembali. Data sensor mentah tidak disimpan.
- Reuse dari Duck Hunt Arena: pola HTTPS/Express, room Socket.IO, QR pairing, permission sensor, quaternion, smoothing, fallback touch/mouse (adaptasi menjadi keyboard/touch). Tidak mengasumsikan kode lama langsung kompatibel; refactor mapping orientasi menjadi axis horizontal kontinu plus aksi jump discrete. Bangun side-scrolling platformer scene, obstacle, chase, scoring baru.

### 8.1 Kontrak event (usulan)

| Event | Arah | Data minimum / tujuan |
|---|---|---|
| room:create | Host→server | Create, reply code + host session |
| player:join | HP→server | code, token, reply status/session |
| player:ready | HP→server→host | ready, mode, calibrationValid |
| player:axis | HP→server→host | roundId, seq, axis ∈ [−1,1], clientTime; volatile, latest-wins |
| player:input | HP→server→host | roundId, seq, action: jump, clientTime; reliable |
| player:heartbeat | HP→server→host | connected, sensorFresh, seq |
| game:state | Host→server→HP | phase, score, hearts, gap, remaining, distance, zone, roundId |
| game:result | Host→server→HP | result, reason, score, elapsed, distance, crumbs, gap |
| room:closed | Server→HP | room expired/host disconnected |
| player:connection | Server→host | connected, ready |

Server menolak role salah, sequence lama/duplikat, aksi yang tidak dikenal, payload terlalu besar, dan event ketika belum siap. Axis volatile dengan separate per-stream seq, latest-wins dan timeout netral; jump discrete reliable dengan ack/seq. Abaikan event basi setelah disconnect/rejoin atau roundId berganti; jangan replay queued actions. Rate-limit axis 30 Hz target (toleransi burst), jump mengikuti cooldown host. State HUD 5–10 Hz dan saat event penting. Ping diagnostik mengukur round-trip; estimasi RTT bukan end-to-end sensor-to-render.

### 8.2 Struktur modul

    otto-run/
      src/
        game/          # PlatformerScene, GameLoop, Camera, Chase, Score
        entities/      # Cat, Mouse, Fish, Obstacle
        systems/       # Input, Physics2D, Collision, PlatformGraph, Animation, Audio (P1)
        controller/    # Sensor, Calibration, TiltMapping, MobileUI
        shared/        # Types, events, constants, validation
        ui/            # Lobby, HUD, Results
      server/          # HTTP(S), Socket, Rooms
      assets/          # Original/authorized assets + license manifest
      tests/           # unit, integration, E2E
      certs/           # no private keys in distribution
      README.md

## 9. Functional requirements dan acceptance criteria

| ID | Prioritas | Persyaratan | Acceptance criteria |
|---|---|---|---|
| F01 | P0 | Room dan pairing QR | HP valid masuk room yang benar; kode salah ditolak; controller kedua ditolak; status benar |
| F02 | P0 | Sensor, izin, kalibrasi | Sensor valid mengaktifkan ready; permission gagal memberi fallback touch; recenter reset; rotasi layar meminta recalibration |
| F03 | P0 | Steering tilt kontinu | Tilt kiri/kanan menghasilkan vx bertanda benar, tahan tilt mempertahankan gerakan, netral membuat target vx nol, sensitivitas mengubah speed, noise deadzone tidak menggerakkan cat, stale axis berhenti |
| F04 | P0 | Jump | Satu tap menghasilkan satu jump saat grounded; airborne tap tidak double jump; jump buffer/coyote time teruji |
| F05 | P0 | Gameplay platformer 2.5D dan 3 zona | Gerak XY, kamera samping mengikuti, Z tidak memengaruhi collider; zone berganti pada 100/200 m; platform dapat dinaiki, celah dapat dilompati; lintasan valid 300 m |
| F06 | P0 | Rintangan, collision, recovery | Collision mengurangi satu hati dan gap bertambah 6; imunitas mencegah double penalty; recover aman; hati nol mengakhiri permainan |
| F07 | P0 | Cicit dan chase meter | Cicit membawa ikan terlihat di depan; gap konsisten dengan formula; saat 300 m ambang final bekerja; gap clamp |
| F08 | P0 | Collectible dan scoring | Remah unik memberi 100 poin dan −2 m gap; hitungan jarak tidak berulang; bonus hanya ketika menang |
| F09 | P0 | Timer, goal, game over | Timer 90 detik waktu aktif; hasil win/loss sesuai batas; score tidak berubah setelah terminal; pause freeze |
| F10 | P0 | Intro dan ending | Pencurian ikan jelas; intro dapat dilewati; animasi menang/kalah berbeda dan non-grafis |
| F11 | P0 | Recovery koneksi | Disconnect/stale sensor pause dalam 1,5 s target untuk sensor stale (deteksi putus berdasarkan heartbeat); reconnect ≤15 s dapat ready ulang; tidak ada replay aksi |
| F12 | P0 | Keyboard/touch fallback | Permainan dapat diselesaikan tanpa sensor; A/D/Space dan tombol touch punya aksi ekuivalen |
| F13 | P0 | Restart/hasil | Retry reset semua state, collider, seq/roundId dan timer; hasil menunjukkan alasan menang/kalah; best session benar |
| F14 | P1 | Audio/haptic | SFX orisinal atau berlisensi, mute; getaran bukan syarat gameplay |
| F15 | P1 | Variasi visual dan track | Minimal 3 seed tambahan tervalidasi; variasi tidak memutus jalur aman |

## 10. Non-functional requirements

| Aspek | Target validasi (bukan hasil aktual) |
|---|---|
| Rendering | Target median 60 FPS, p95 frame time ≤33 ms pada laptop referensi yang dicatat, 1080p Chrome/Edge; ≤100 draw calls dan ≤50 ribu triangle tampak sebagai budget awal; kualitas turun adaptif |
| Respons kontrol | Target p95 sensor threshold/tap-to-render ≤100 ms pada LAN privat; ukur video ber-frame-rate tinggi atau instrumentasi sinkron, bukan hanya ping |
| Pairing | Target ≤10 detik dari buka URL hingga terhubung (di luar konfigurasi TLS/permission) |
| Kalibrasi | Target ≤5 detik setelah sensor valid |
| Stabilitas | 10 ronde kontinu tanpa crash, state bocor, duplikasi skor, atau room leak |
| Privasi | Tidak merekam sensor mentah, lokasi, nama atau identitas; token sesi lokal; koneksi HTTPS |
| Aksesibilitas | Fallback non-motion, petunjuk jelas, kontras, tombol besar, mute jika audio ditambahkan |
| Kompatibilitas | Target Chrome Android dan Safari iOS pada perangkat bersensor yang telah memberi izin; Chrome/Edge desktop WebGL2; catat versi dan perangkat uji |
| Keamanan | Host/controller role isolation, input validation dan rate limit; LAN privat; belum production anti-cheat/autentikasi |
| Packaging | Dependency lockfile, build production, source code, panduan mkcert HTTPS, checklist HP/laptop |

## 11. Success metrics (pilot)
Target usulan yang akan diukur pada pilot, bukan angka hasil pengujian:
- ≥90% peserta pilot (misal 10 peserta) berhasil pairing dan masuk permainan dengan HP; catat kegagalan izin/TLS.
- ≥80% memahami tiga aksi inti setelah melihat petunjuk kontrol (demonstrasikan satu kiri, satu kanan, satu jump).
- ≥60% menang dalam dua percobaan pertama pada mode standar; periksa apakah kesulitan seimbang.
- ≥70% memilih mencoba ronde kedua secara sukarela.
- Catat penyebab game over, jumlah reset/rekalibrasi, p95 latency, p95 frame time, dan komentar kenyamanan. Data pilot anonim dengan persetujuan; tidak menyimpan sensor mentah.

## 12. Roadmap dan backlog

Rincian pekerjaan dan uji tiap fase tersedia di [Fase Pengembangan Otto Run](FASE-PENGEMBANGAN.md).

| Sprint | Estimasi | Output dan exit gate |
|---|---|---|
| S1: Proof of control | 1 minggu | QR/HTTPS reuse, sensor tilt hysteresis, jump, keyboard, test pairing dan arah di HP fisik |
| S2: Vertical slice | 1 minggu | Otto gerak XY, orthographic side scrolling, jump dan platform collision; satu segmen dapur playable dan tervalidasi |
| S3: Chase + story | 1 minggu | Cicit membawa ikan, formula gap, collectible, skor, lives, timer, intro dan ending |
| S4: Full mission | 1 minggu | 3 zona, 300 m, platform graph reachability, tuning, HUD responsive, pause/reconnect |
| S5: QA + release | 1 minggu | Unit/integration/E2E, pilot HP/laptop, laporan performa, README/ZIP release |

Estimasi lima minggu untuk satu developer yang sudah mengenal stack; bergantung pada art asset dan akses perangkat. Prioritas P0 wajib sebelum P1. Rilis lanjutan (P2): chapter tambahan (pasar, sawah), mode endless setelah misi tamat, rival mouse AI yang lebih dinamis, kucing unlockable, multiplayer race, leaderboard online dengan server-authoritative scoring.

## 13. Testing plan dan definition of done

### Unit
- Orientation sign portrait/landscape, deadzone, hysteresis, continuous axis, netral dan deceleration, calibration reset, stale axis/sample. Uji perpindahan zone dan high-water mark saat backtracking.
- State machine, input dedup, jump grounded/buffer, gap (clamp dan urutan), heart/immunity, skor unik, timer dan finish boundary.
- Track validator untuk semua chunk dan seed MVP; route bisa mengumpulkan ≥12 remah yang dipersyaratkan, platform reachability dan jump landing; fixed tick/collision pada speed maksimum.

### Integration
- HTTPS room create/join, salah room, controller kedua, ready, input/ack, reconnect/token, state, room cleanup.
- Uji roundId lama, delayed jump, rate limit, controller belum ready dan host disconnect.

### End-to-end
- Browser host + mobile viewport dengan synthetic sensor; alur pairing, tilt/jump, collectible, collision, menang/kalah, pause/reconnect, retry, keyboard fallback. Simulasikan timer/fixed clock untuk reproducibility.
- Satu rute deterministic menang dan satu gagal karena gap; skenario timeout dan hati nol; periksa hasil tidak berubah setelah terminal.

### Uji perangkat fisik
- Laptop/TV via HDMI dan Wi-Fi lokal; HTTPS trusted; Android Chrome dan iOS Safari jika perangkat tersedia. Uji permission nyata, semua arah/pose, pause sensor stale, koneksi buruk, latency, keterbacaan TV, ergonomi tombol JUMP.
- Lakukan pilot, perbaiki threshold/jarak obstacle berdasarkan data. Laporkan keterbatasan perangkat yang belum diuji.

### Definition of done
Semua F01–F13 lulus acceptance; satu misi utuh dapat dimainkan dengan HP nyata dan keyboard; tidak ada lintasan mustahil dalam set MVP; test suite lulus; hasil menang/kalah dapat diulang tanpa bug terminal; target performa diukur atau deviasi terdokumentasi; semua aset orisinal/berlisensi; paket source/build/README/hasil pengujian dapat dijalankan oleh pihak lain.

## 14. Risiko dan keputusan terbuka

| Risiko | Mitigasi |
|---|---|
| Tilt salah arah pada HP/device berbeda | Quaternion screen-relative, uji portrait dan landscape, pilihan invert bila diperlukan |
| Sensor/permission tidak tersedia | HTTPS tepercaya, penjelasan izin, touch/keyboard |
| Gerakan drift/aksi berganda | Hysteresis, deadzone, latest-axis/timeout, seq dedup pada jump |
| Track terlalu sulit atau mustahil | Segmen authored, validator reachability, test seed, telegraph |
| Tikus terasa tidak adil | Gap transparan, bonus remah, cue final, playtest formula |
| Collision tidak sesuai tampilan | Hitbox terpisah, debug overlay dan collision test |
| Lag/disconnect | Heartbeat, pause, grace reconnect, no stale replay |
| Art/model mahal | Uji satu adegan anime di dapur sejak fase 10, lalu gunakan kembali lapisan dan siklus animasi |

Usulan awal yang masih dapat disesuaikan meliputi nama karakter, setting kampung Indonesia, gerakan horizontal kontinu (bukan auto-run), durasi 90 detik, panjang baru 300 m, koefisien gap baru, skor, threshold, tingkat kesulitan, target pilot dan roadmap. Semua dapat dituning sebelum implementasi; cerita kucing mengejar tikus karena ikan goreng dicuri adalah kebutuhan utama yang dipertahankan. PRD ini merupakan rencana produk, belum source code atau hasil pengembangan Otto Run.
