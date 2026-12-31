/*
 * Weekly themes for TK A and TK B.
 * Titles, topics and daily project names follow the RPPM TK B 2025 (semester 1 and 2)
 * published free by PAUD Jateng, https://www.paud.id. The questions were written for this game.
 * Fields: title, topic, five daily projects (separated by ;), questions.
 * Each question: question | picture | right answer | wrong | wrong
 */
(function () {
  'use strict';

  function week(semester, n, title, topic, projects, questions) {
    var id = semester + '-' + (n < 10 ? '0' : '') + n;
    LEVELS.themes.push({ id: id, semester: semester, week: n, title: title, topic: topic, projects: projects.split(';') });
    LEVELS.add('tema.' + id, questions);
  }

  // ---- Semester 1 ----------------------------------------------------------
  week(1, 1, 'Kenalkan Ini Aku', 'Diriku / Identitas', 'Melatih Koordinasi;Membuat Boneka Jari Keluarga;Gitar dari Kardus Daur Ulang;Eksperimen Penyerapan Air;Tracing Sesuai Angka', [
    'Kita melihat dengan…|👀|Mata|Telinga|Hidung', 'Kita mendengar dengan…|👂|Telinga|Mata|Mulut', 'Kita mencium bau dengan…|👃|Hidung|Kaki|Mata',
    'Saat berkenalan, kita menyebut…|🤝|Nama|Nomor sepatu|Warna pintu', 'Jari di satu tangan ada…|✋|5|4|6', 'Ayah, Ibu, dan anak adalah…|👪|Keluarga|Kelas|Pasar'
  ]);
  week(1, 2, 'Aku Cinta Indonesia', 'Tanah Air / Indonesia', 'Burung Garuda Teknik Percikan;Memindahkan Gelas dengan Kipas;Bermain Menara Jenga;Mengenal Huruf dan Bunyi;Miniatur Lapangan Sepak Bola', [
    'Bendera Indonesia berwarna…|🇮🇩|Merah putih|Biru putih|Hijau kuning', 'Lambang negara kita adalah burung…|🦅|Garuda|Merpati|Beo',
    'Lagu kebangsaan kita…|🎵|Indonesia Raya|Pelangi|Balonku', 'Negara tempat kita tinggal…|🗺️|Indonesia|Sekolah|Taman', 'Warna atas bendera kita…|🇮🇩|Merah|Putih|Biru', 'Saat menyanyikan lagu kebangsaan, kita…|🧍|Berdiri tegak|Berlarian|Tidur'
  ]);
  week(1, 3, 'Kita Indonesia Sesungguhnya', 'Tanah Air / Kebinekaan', 'Burung Garuda dari Stik Es Krim;Pengenalan Huruf dengan Kolase;Kolase Peta Indonesia dari Kapas;Membuat Gantungan Keluarga;Es Pisang Hijau dari Plastisin', [
    'Teman berbeda warna kulit, kita…|🤝|Tetap berteman|Mengejek|Menjauh', 'Indonesia punya banyak…|🏝️|Pulau|Planet|Bulan',
    'Teman memakai bahasa daerah, kita…|🗣️|Menghargai|Menertawakan|Melarang', 'Gambar seluruh wilayah disebut…|🗺️|Peta|Foto|Cermin', 'Es pisang hijau dibuat dari buah…|🍌|Pisang|Apel|Anggur', 'Walau berbeda, kita tetap…|❤️|Bersatu|Bertengkar|Berpisah'
  ]);
  week(1, 4, 'Merayakan Kemerdekaan', 'Projek: Aku Cinta Indonesia', 'Sejarah Kemerdekaan;Mengenal Simbol Negara;Karya Seni Patriotik;Festival Permainan;Parade Budaya', [
    'Hari Kemerdekaan Indonesia tanggal…|📅|17 Agustus|1 Januari|2 Mei', 'Presiden pertama kita…|🎙️|Ir. Soekarno|Ki Hajar Dewantara|R.A. Kartini',
    'Lomba 17-an yang memakai karung…|🏃|Balap karung|Tarik tambang|Makan kerupuk', 'Tarik tambang dilakukan secara…|🪢|Bersama-sama|Sendirian|Sambil tidur', 'Saat kalah lomba, kita…|🙂|Tetap gembira|Marah|Merusak hadiah', 'Bendera dinaikkan di…|🚩|Tiang|Selokan|Lemari'
  ]);
  week(1, 5, 'Keindahan Pakaian Adat Nusantara', 'Tanah Air / Pakaian Adat', 'Membuat Jam Tangan dari Gelas Kertas;Lompat, Lewat, dan Putar;Lompat Sesuai Instruksi;Kolase Rumah Gadang dari Biji;Melengkapi Urutan Gambar', [
    'Rumah Gadang berasal dari…|🏠|Sumatera Barat|Papua|Bali', 'Kebaya dipakai oleh…|👗|Perempuan|Mobil|Kucing',
    'Pakaian adat sebaiknya kita…|👘|Jaga dan hargai|Buang|Coret-coret', 'Alat untuk melihat waktu…|⌚|Jam|Sisir|Sendok', 'Peci dipakai di…|🧢|Kepala|Tangan|Kaki', 'Kain batik punya gambar yang disebut…|🎨|Motif|Sepatu|Roda'
  ]);
  week(1, 6, 'Lingkunganku Bersih Hidupku Sehat', 'Diriku / Kebersihan', 'Seni Kreatif Ampas Kelapa;Mengambil Pompom dengan Botol;Menggiring Gelas dengan Sedotan;Kerajinan Cap Tangan Hutan;Membawa Gelas dengan Lidi', [
    'Sampah dibuang di…|🗑️|Tempat sampah|Sungai|Lantai', 'Sebelum makan kita cuci…|🧼|Tangan|Sepatu|Tas', 'Gigi disikat supaya…|🪥|Bersih dan sehat|Berlubang|Kotor',
    'Lingkungan bersih membuat kita…|🌳|Sehat|Sakit|Mengantuk', 'Alat untuk menyapu lantai…|🧹|Sapu|Garpu|Sisir', 'Mandi memakai air dan…|🛁|Sabun|Kecap|Pasir'
  ]);
  week(1, 7, 'Rumahku Surga Kecilku', 'Lingkungan / Rumahku', 'Rumah Gadang dari Daun;Menyusun Huruf RUMAHKU;Memindahkan Bola Sambil Merangkak;Menyusun Puzzle;Permainan Sasaran Air', [
    'Kita tidur di…|🛏️|Kamar tidur|Dapur|Teras', 'Ibu memasak di…|🍳|Dapur|Kamar mandi|Garasi', 'Kita mandi di…|🚿|Kamar mandi|Ruang tamu|Halaman',
    'Tamu duduk di…|🛋️|Ruang tamu|Sumur|Atap', 'Huruf pertama kata "rumah"…|🏠|r|m|h', 'Sebelum masuk rumah, kita ucapkan…|🚪|Assalamualaikum|Selamat tidur|Dadah'
  ]);
  week(1, 8, 'Serunya Bermain di Taman Sekolah', 'Lingkungan / Sekolahku', 'Memindahkan Kerucut dengan Kaki;Kipas Matahari dari Piring Kertas;Coding Warna;Roket Nama Sendiri;Kamera Mainan', [
    'Orang yang mengajar di sekolah…|👩‍🏫|Guru|Pilot|Nelayan', 'Saat bermain ayunan, kita…|🛝|Bergantian|Berebut|Mendorong kuat', 'Tempat membaca buku di sekolah…|📚|Perpustakaan|Kantin|Parkiran',
    'Selesai bermain, mainan kita…|🧸|Kembalikan|Tinggalkan|Lempar', 'Ini warna apa?|🟢|Hijau|Merah|Ungu', 'Alat untuk memotret…|📷|Kamera|Gayung|Palu'
  ]);
  week(1, 9, 'Petualangan Kebun Binatang', 'Binatang / Kebun Binatang', 'Membuat Kandang Binatang;Menghias Cangkang Telur;Membuat Harimau Lucu;Membuat Payung Bentuk Katak;Jalur Sensori Tutup Botol', [
    'Hewan berleher panjang…|🌳|🦒 Jerapah|🐘 Gajah|🐒 Monyet', 'Hewan yang punya belalai…|🌿|🐘 Gajah|🐅 Harimau|🦓 Zebra', 'Harimau memiliki bulu bercorak…|🐅|Loreng|Kotak-kotak|Polos hijau',
    'Telur keluar dari…|🥚|Ayam|Kucing|Sapi', 'Hewan yang suka melompat dan hidup dekat air…|💧|🐸 Katak|🐢 Kura-kura|🐍 Ular', 'Di kebun binatang kita tidak boleh…|🚫|Mengganggu hewan|Melihat hewan|Berjalan tertib'
  ]);
  week(1, 10, 'Kehidupan di Bawah Laut', 'Binatang / Binatang Air', 'Kolase Ikan dari Cup Cake;Kerajinan Hiu Piring Kertas;Puzzle Berdasarkan Angka;Isi Sesuai Jumlah;Menjatuhkan Bola dengan Air', [
    'Ikan bernapas dengan…|🐟|Insang|Hidung|Telinga', 'Ikan bergerak di air dengan cara…|🌊|Berenang|Terbang|Berlari', 'Hewan laut bergigi tajam…|🌊|🦈 Hiu|🐔 Ayam|🐇 Kelinci',
    'Hewan laut berkaki delapan…|🌊|🐙 Gurita|🐠 Ikan|🐳 Paus', 'Air laut rasanya…|🧂|Asin|Manis|Pedas', 'Ada berapa ikan?|🐟🐟🐟|3|2|4'
  ]);
  week(1, 11, 'Binatang Darat di Sekitar Kita', 'Binatang / Binatang Darat', 'Ayam Bersuara;Balap Lari Kelinci dan Kura-Kura;Mengambil Bola dengan Tongkat;Mengelompokkan Binatang;Landak dari Tanah Liat', [
    'Suara ayam jantan…|🐓|Kukuruyuk|Meong|Mbek', 'Suara kucing…|🐈|Meong|Guk guk|Moo', 'Mana yang lebih cepat?|🏁|🐇 Kelinci|🐢 Kura-kura|🐌 Siput',
    'Badan landak penuh dengan…|🦔|Duri|Bulu lembut|Sisik', 'Sapi memberi kita…|🐄|Susu|Madu|Telur', 'Ayam makan…|🌽|Jagung|Batu|Sabun'
  ]);
  week(1, 12, 'Sayangi Semua Makhluk Ciptaan Tuhan', 'Binatang / Sayang Binatang', 'Kipas Berbentuk Merak;Membuat Kandang Binatang;Menuang Air ke Gelas;Membalik Posisi Sesuai Angka;Kerajinan Pop Up Kelinci', [
    'Yang menciptakan semua hewan…|✨|Allah|Manusia|Robot', 'Kucing lapar, kita…|🐱|Beri makan|Tendang|Usir', 'Burung merak punya ekor yang…|🦚|Indah|Tidak ada|Seperti roda',
    'Menyiksa hewan itu…|🚫|Tidak boleh|Boleh saja|Bagus', 'Kelinci suka makan…|🐇|Wortel|Permen|Ikan', 'Setelah memegang hewan, kita…|🧼|Cuci tangan|Langsung makan|Usap mata'
  ]);
  week(1, 13, 'Isi Piringku dengan Makanan Sehat', 'Kebutuhanku / Makan dan Minum', 'Bermain Peran Memasak Gado-Gado;Lompat Melewati Bola;Memindahkan Bola dengan Satu Tangan;Permainan Olahraga Anak;Menggiring Bola Zig-zag', [
    'Mana yang termasuk sayur?|🥗|🥕 Wortel|🍬 Permen|🍩 Donat', 'Nasi memberi kita…|🍚|Tenaga|Sakit gigi|Kantuk', 'Telur dan ikan baik untuk…|🥚|Pertumbuhan|Mewarnai|Tidur siang',
    'Gado-gado dibuat dari sayur dan bumbu…|🥜|Kacang|Cokelat|Sabun', 'Minuman paling sehat…|🥤|Air putih|Soda|Sirup terus', 'Makan sambil…|🪑|Duduk|Berlari|Berbaring'
  ]);
  week(1, 14, 'Aku Bisa Berpakaian dan Bersepatu', 'Kebutuhanku / Pakaian', 'Air Selalu Mendatar;Lompat Zig-zag Menghindari Rintangan;Cocokkan dan Tempel;Bowling Angka;Pencarian Kata', [
    'Sepatu dipakai di…|👟|Kaki|Kepala|Tangan', 'Kaus kaki dipakai … sepatu|🧦|Sebelum|Sesudah|Tanpa', 'Saat hujan kita memakai…|🌧️|Jas hujan|Baju renang|Selimut',
    'Kancing baju dipasang dengan…|👕|Jari|Hidung|Lutut', 'Saat shalat, pakaian kita harus…|🕌|Bersih dan menutup aurat|Kotor|Basah', 'Saat tidur kita memakai…|🌙|Baju tidur|Seragam|Jas hujan'
  ]);
  week(1, 15, 'Air untuk Kehidupan', 'Mitigasi Bencana / Air', 'Menghitung dengan Manik-Manik;Mencari Angka dalam Air;Membuat Mikroskop Air;Eksperimen Air Naik di Toples;Sains Pelangi Naik', [
    'Kita memakai air untuk…|💧|Minum dan mandi|Menyalakan lampu|Menggambar api', 'Kran air setelah dipakai harus…|🚰|Ditutup|Dibiarkan mengalir|Dilepas',
    'Air hujan banyak meluap bisa menyebabkan…|🌊|Banjir|Gempa|Api', 'Supaya tidak banjir, sampah jangan dibuang di…|🏞️|Sungai|Tempat sampah|Bak sampah', 'Saat banjir, kita pergi ke tempat yang…|⛰️|Tinggi|Lebih rendah|Dalam sungai', 'Air yang bersih warnanya…|🥛|Bening|Cokelat|Hitam'
  ]);
  week(1, 16, 'Mengapa Api Tidak Boleh Disentuh', 'Mitigasi Bencana / Api', 'Menggelindingkan Bola;Mencocokkan Huruf Awal dengan Gambar;Belajar Mengenal Jam;Jamur dari Botol Plastik;Senter Karakter', [
    'Api rasanya…|🔥|Panas|Dingin|Asin', 'Anak kecil bermain korek api itu…|🚫|Berbahaya|Seru dan aman|Disuruh guru', 'Jika ada kebakaran, kita…|🧯|Panggil orang dewasa|Bersembunyi di lemari|Mendekati api',
    'Petugas pemadam kebakaran membawa…|🚒|Selang air|Pancing|Kuas', 'Banyak asap, kita berjalan sambil…|💨|Merunduk|Melompat|Berdiri jinjit', 'Jarum pendek pada jam menunjuk…|🕒|Jam|Menit|Hari'
  ]);
  week(1, 17, 'Udara di Sekitar Kita', 'Mitigasi Bencana / Udara', 'Telepon dari Bahan Daur Ulang;Memasukkan Bola ke Gelas;Mencocokkan Gambar;Eksperimen Balon, Garam, dan Merica;Anemometer Sederhana', [
    'Kita bernapas menghirup…|🌬️|Udara|Air|Pasir', 'Balon yang ditiup berisi…|🎈|Udara|Batu|Nasi', 'Udara yang bergerak disebut…|🍃|Angin|Hujan|Embun',
    'Asap membuat udara menjadi…|🏭|Kotor|Segar|Wangi', 'Pohon membuat udara…|🌳|Segar|Berasap|Bau', 'Anemometer untuk mengukur…|🌀|Kecepatan angin|Berat badan|Panas api'
  ]);
  week(1, 18, 'Merawat Bumi Tempat Kita Tinggal', 'Mitigasi Bencana / Bumi', 'Mengoper Tongkat dengan Kaki;Membuat Dispenser Air;Seismograf Sederhana;Kolase Pohon Beringin dari Tisu;Mengukur Isi dan Kapasitas', [
    'Saat gempa di dalam kelas, kita berlindung di bawah…|🪑|Meja yang kuat|Jendela kaca|Lemari tinggi', 'Saat gempa, kepala harus…|🙆|Dilindungi|Dibiarkan|Disandarkan ke kaca',
    'Setelah gempa berhenti, kita keluar ke…|🌳|Tanah lapang|Dalam lift|Bawah tiang', 'Menanam pohon membuat bumi…|🌱|Hijau|Gundul|Gersang', 'Botol plastik bekas bisa…|♻️|Didaur ulang|Dibuang ke laut|Dibakar di kamar', 'Ciptaan Allah tempat kita tinggal…|🌍|Bumi|Matahari|Bintang'
  ]);

  // ---- Semester 2 ----------------------------------------------------------
  week(2, 1, 'Dari Mana Asalnya Air Hujan', 'Cuaca / Hujan', 'Sains Siklus Air;Gunting, Cocokkan, dan Tempel;Jatuhkan dan Tangkap Bola Sesuai Angka;Permainan Sensori Membuat Salju;Melatih Otak', [
    'Hujan turun dari…|🌧️|Awan|Tanah|Pohon', 'Air laut yang terkena panas akan…|☀️|Menguap|Membatu|Terbakar', 'Saat hujan kita memakai…|☔|Payung|Kipas|Kacamata renang',
    'Setelah hujan, tanah menjadi…|🌱|Basah|Kering|Panas', 'Doa saat hujan memohon hujan yang…|🤲|Bermanfaat|Merusak|Berisik', 'Sebelum hujan, langit sering…|☁️|Mendung|Cerah sekali|Berbintang'
  ]);
  week(2, 2, 'Menjelajahi Awan dan Cuaca', 'Cuaca / Langit', 'Helm Ruang Angkasa;Mencocokkan Angka dan Gambar;Mengelompokkan Bola Sesuai Warna;Menggunting Rambut Sesuai Angka;Alat Pengeruk Sampah', [
    'Ini cuaca apa?|☀️|Cerah|Hujan|Mendung', 'Ini cuaca apa?|🌧️|Hujan|Cerah|Berangin', 'Ini benda langit apa?|☁️|Awan|Bulan|Bintang',
    'Orang yang pergi ke luar angkasa…|🚀|Astronot|Nelayan|Petani', 'Saat cuaca panas, kita sebaiknya…|🥵|Banyak minum|Pakai jaket tebal|Menyalakan api', 'Saat ada petir, kita…|⛈️|Masuk rumah|Berteduh di bawah pohon|Main di lapangan'
  ]);
  week(2, 3, 'Indahnya Warna Pelangi', 'Cuaca / Pelangi', 'Pelangi dalam Gelas;Sains Pelangi Menari;Menyusun Pola Bentuk Geometri;Membuat Labirin Kelereng;Huruf yang Hilang', [
    'Pelangi sering muncul setelah…|🌈|Hujan|Malam|Gempa', 'Jumlah warna pelangi…|🌈|7|3|10', 'Ini warna apa?|🟣|Ungu|Merah|Kuning',
    'Lanjutkan pola: merah, biru, merah, …|🔴🔵🔴|Biru|Merah|Hijau', 'Huruf vokal di bawah ini…|🔤|a|k|m', 'Yang menciptakan pelangi…|✨|Allah|Tukang cat|Komputer'
  ]);
  week(2, 4, 'Indahnya Bulan dan Bintang', 'Alam Semesta / Bulan Bintang', 'Matahari Mosaik Stik Es Krim;Melukis dengan Kuas Panjang;Lebih Besar dan Kurang Dari;Mengikuti Gerakan;Membuat Air Pancur', [
    'Bulan dan bintang terlihat pada…|🌙|Malam hari|Siang terik|Di dalam tas', 'Ini apa?|⭐|Bintang|Bulan|Awan', 'Mana yang lebih banyak?|⭐⭐⭐⭐ atau ⭐⭐|4 bintang|2 bintang|Sama',
    'Mana yang lebih sedikit?|🌙 atau 🌙🌙🌙|1 bulan|3 bulan|Sama', 'Awal puasa ditandai dengan melihat…|🌙|Bulan sabit|Pelangi|Matahari terbit', 'Bulan tampak bercahaya karena sinar…|🌕|Matahari|Lampu jalan|Senter'
  ]);
  week(2, 5, 'Hangatnya Mentari', 'Alam Semesta / Matahari', 'Membuat Oven Tenaga Surya;Eksperimen Bingkai Bayangan;Ritme Musik dengan Sendok;Menuang Air dengan Seutas Tali;Tantangan Menara Tertinggi', [
    'Matahari terbit pada…|🌅|Pagi hari|Tengah malam|Sore hari', 'Matahari membuat jemuran…|👕|Kering|Basah|Sobek', 'Bayangan muncul karena cahaya…|🚶|Terhalang|Dimakan|Dicuci',
    'Kita tidak boleh menatap matahari karena bisa merusak…|🕶️|Mata|Sepatu|Rambut', 'Matahari memberi kita cahaya dan…|☀️|Panas|Salju|Hujan', 'Matahari tenggelam pada…|🌇|Sore hari|Pagi hari|Siang hari'
  ]);
  week(2, 6, 'Arah Mata Angin', 'Alam Semesta / Mata Angin', 'Jam Matahari Sederhana;Kipas Angin dari Gelas Kertas;Meniup Bola di Atas Air;Mengeluarkan Bola dari Labirin;Memindahkan Bola ke Tempat Lain', [
    'Matahari terbit dari arah…|🌅|Timur|Barat|Utara', 'Matahari terbenam di arah…|🌇|Barat|Timur|Selatan', 'Jumlah arah utama mata angin…|🧭|4|2|7',
    'Alat penunjuk arah…|🧭|Kompas|Timbangan|Termos', 'Lawan arah utara…|🧭|Selatan|Timur|Barat', 'Kipas membuat…|🌀|Angin|Hujan|Api'
  ]);
  week(2, 7, 'Jalan Sehat di Alun-Alun', 'Rekreasi / Tempat Rekreasi', 'Memindahkan Bola dalam Simpai;Menara Sesuai Urutan;Bunga Bergoyang;Percobaan Gelembung;Memasang Sesuai Gambar', [
    'Hari tanpa kendaraan untuk olahraga disebut…|🚴|Car free day|Hari ujian|Hari tidur', 'Saat jalan sehat kita memakai…|👟|Sepatu olahraga|Sandal basah|Selimut', 'Tempat berlibur yang banyak pasir dan ombak…|🌊|Pantai|Gunung|Sawah',
    'Saat rekreasi, sampah kita…|🗑️|Buang di tempat sampah|Tinggalkan|Kubur di pasir', 'Kalau terpisah dari Ayah Ibu, kita…|👮|Minta tolong petugas|Ikut orang asing|Lari jauh', 'Sebelum bepergian kita membaca…|🤲|Doa|Koran|Tidak apa-apa'
  ]);
  week(2, 8, 'Siapkan Perlengkapan Rekreasi', 'Rekreasi / Perlengkapan', 'Sate Balon Tanpa Pecah;Mengenal Cara Kerja Organ Tubuh;Bentuk Tubuh dari Benda Lepas;Mobil Bertenaga Angin;Membuat Buku Mini', [
    'Bekal minum dibawa dalam…|🧴|Botol minum|Sepatu|Topi', 'Supaya tidak kepanasan, kita memakai…|☀️|Topi|Sarung bantal|Ember', 'Barang bawaan dimasukkan ke…|🎒|Tas|Kulkas|Selokan',
    'Organ untuk bernapas…|🫁|Paru-paru|Lutut|Rambut', 'Jantung berfungsi memompa…|❤️|Darah|Angin|Pasir', 'Kita berjalan dengan…|🚶|Kaki|Telinga|Hidung'
  ]);
  week(2, 9, 'Ramadhan di Sekolahku', 'Projek: Kita Semua Bersaudara', 'Pemahaman Dasar Ramadhan;Menumbuhkan Empati Lewat Cerita;Membuat Kalender Ramadhan;Lentera Cahaya Kebaikan;Keragaman Tradisi Keluarga', [
    'Di bulan Ramadhan umat Islam…|🌙|Berpuasa|Berlibur terus|Tidak shalat', 'Makan sebelum subuh saat puasa disebut…|🍚|Sahur|Berbuka|Jajan', 'Makan saat Maghrib saat puasa disebut…|🌇|Berbuka|Sahur|Sarapan',
    'Shalat malam khusus bulan Ramadhan…|🕌|Tarawih|Dhuha|Jumat', 'Setelah Ramadhan kita merayakan…|🎉|Idul Fitri|Ulang tahun|Tahun baru', 'Berbagi takjil kepada orang lain itu…|🤝|Perbuatan baik|Dilarang|Sia-sia'
  ]);
  week(2, 10, 'Berkebun Itu Menyenangkan', 'Tanaman / Kebun', 'Bola dan Kerucut;Kepala Rumput dari Cangkang Telur;Koordinasi Dua Tangan;Lambang dan Nama Bilangan;Meniru Gerakan pada Gambar', [
    'Benih ditanam di…|🌱|Tanah|Kaca|Kertas', 'Tanaman disiram dengan…|🚿|Air|Minyak|Sirup', 'Bagian tanaman yang di dalam tanah…|🌳|Akar|Daun|Bunga',
    'Alat untuk menyiram tanaman…|🪴|Gembor|Sendok|Gunting kuku', 'Tanaman butuh cahaya…|☀️|Matahari|Senter mainan|Lilin kue', 'Lambang bilangan "lima"…|✋|5|3|8'
  ]);
  week(2, 11, 'Makan Buah agar Sehat dan Kuat', 'Tanaman / Buah', 'Tracing Alur;Sains Gelas Ajaib;Melukis dengan Balon;Ulat Berjalan;Mengecap Sesuai Angka dan Warna', [
    'Buah yang kulitnya kuning dan panjang…|🍽️|🍌 Pisang|🍉 Semangka|🍇 Anggur', 'Ini buah apa?|🍊|Jeruk|Apel|Mangga', 'Daging buah semangka berwarna…|🍉|Merah|Biru|Hitam',
    'Buah banyak mengandung…|🥝|Vitamin|Debu|Plastik', 'Sebelum dimakan, buah harus…|🚰|Dicuci|Dijemur di jalan|Dicat', 'Ulat akan berubah menjadi…|🐛|Kupu-kupu|Kucing|Ikan'
  ]);
  week(2, 12, 'Aku Suka Makan Sayur', 'Tanaman / Sayur', 'Menusuk Plastik Anti Bocor;Mengeluarkan Bola dari Gelas;Mengenal Huruf Vokal dan Konsonan;Bermain Coding;Menenun Sayuran', [
    'Ini sayur apa?|🥦|Brokoli|Wortel|Jagung', 'Sayur yang berwarna jingga…|🥕|Wortel|Bayam|Kol', 'Sayur berdaun hijau untuk sayur bening…|🥬|Bayam|Kentang|Jagung',
    'Jumlah huruf vokal…|🔤|5|3|10', 'Yang termasuk huruf konsonan…|🔤|b|a|i', 'Sayur membuat badan…|💪|Sehat|Lemas|Sakit gigi'
  ]);
  week(2, 13, 'Berlayar Bersama Nahkoda', 'Transportasi / Laut', 'Kapal Berjalan;Tarik Jangan Sampai Jatuh;Menembak Bola;Menuang dan Memindahkan Pompom;Membuat Bentuk Sesuai Benda', [
    'Kapal berjalan di…|🚢|Air|Rel|Udara', 'Orang yang mengemudikan kapal…|⚓|Nahkoda|Pilot|Masinis', 'Tempat kapal berhenti…|🏗️|Pelabuhan|Bandara|Stasiun',
    'Perahu kecil digerakkan dengan…|🛶|Dayung|Pedal|Sayap', 'Untuk keselamatan di kapal kita memakai…|🦺|Pelampung|Selimut|Topi ulang tahun', 'Benda ringan di air akan…|🎈|Mengapung|Tenggelam|Terbakar'
  ]);
  week(2, 14, 'Terbang Bersama Pilot', 'Transportasi / Udara', 'Membuat Helikopter;Roket Terbang;Belajar Mengenal Bentuk;Menggunting Zig-zag;Balon Udara', [
    'Pesawat terbang di…|✈️|Udara|Laut|Jalan tol', 'Orang yang mengemudikan pesawat…|👨‍✈️|Pilot|Sopir|Nahkoda', 'Tempat pesawat berangkat…|🛫|Bandara|Terminal bus|Dermaga',
    'Kendaraan udara berbaling-baling di atas…|🌀|🚁 Helikopter|🚗 Mobil|🚲 Sepeda', 'Di dalam pesawat kita memakai…|💺|Sabuk pengaman|Sepatu roda|Helm proyek', 'Ini bentuk apa?|🔺|Segitiga|Lingkaran|Persegi'
  ]);
  week(2, 15, 'Tertib di Jalan Raya', 'Transportasi / Darat', 'Membangun Jalan Berkelok;Mobil Tenaga Udara;Berdiri di Papan yang Ditarik;Menutup Angka dengan Tutup Botol;Memilah Sesuai Jenis', [
    'Kereta api berjalan di atas…|🚆|Rel|Sungai|Awan', 'Lampu hijau artinya…|🚦|Jalan|Berhenti|Tidur', 'Naik motor harus memakai…|🏍️|Helm|Peci saja|Mahkota',
    'Sepeda punya roda…|🚲|2|4|1', 'Pejalan kaki berjalan di…|🚶|Trotoar|Tengah jalan|Rel', 'Orang yang mengemudikan kereta…|🚉|Masinis|Pilot|Nahkoda'
  ]);
  week(2, 16, 'Aku Punya Cita-Cita', 'Pekerjaan / Jenis Pekerjaan', 'Membalik Mangkuk dan Menaruh Bola;Membuat Stetoskop;Menginjak Warna Sesuai Perintah;Menirukan Pola;Membuat Tank Mainan', [
    'Orang yang mengobati orang sakit…|🩺|Dokter|Petani|Sopir', 'Orang yang menanam padi…|🌾|Petani|Dokter|Pilot', 'Yang menjaga keamanan…|👮|Polisi|Koki|Penjahit',
    'Koki pekerjaannya…|👨‍🍳|Memasak|Mengecat|Berlayar', 'Stetoskop dipakai oleh…|🩺|Dokter|Nelayan|Tukang kayu', 'Untuk meraih cita-cita kita harus…|📚|Rajin belajar|Malas|Bermain terus'
  ]);
  week(2, 17, 'Mengenal Alat Kerja', 'Pekerjaan / Perlengkapan Kerja', 'Menyortir Sesuai Ukuran;Menggerakkan Bola Bersama;Mengenal Ukuran;Gerobak Teka-Teki;Menyulam Sesuai Pola', [
    'Alat untuk memukul paku…|🔨|Palu|Gunting|Kuas', 'Penjahit memakai…|🧵|Jarum dan benang|Cangkul|Jala', 'Nelayan menangkap ikan dengan…|🐟|Jala|Stetoskop|Gergaji',
    'Alat untuk mengukur panjang…|📏|Penggaris|Sendok|Payung', 'Mana yang lebih panjang?|✏️|Pensil baru|Penghapus kecil|Kancing', 'Alat petani untuk mengolah tanah…|🌾|Cangkul|Pulpen|Mikrofon'
  ]);
  week(2, 18, 'Aku Petani Cilik', 'Pekerjaan / Petani Cilik', 'Membuat Kincir dari Stik Es Krim;Menghitung dengan Penjepit Baju;Meletakkan Huruf pada Tempatnya;Kegiatan Coding;Melengkapi Huruf yang Hilang', [
    'Nasi berasal dari tanaman…|🍚|Padi|Jagung|Singkong', 'Padi ditanam di…|🌾|Sawah|Laut|Jalan', 'Hewan yang membantu membajak sawah…|🚜|Kerbau|Kucing|Ayam',
    'Lengkapi: pa…|🌾|di|bu|ko', 'Ada berapa?|🥕🥕🥕🥕🥕|5|4|6', 'Sebelum panen, petani … tanamannya|💧|Merawat|Menginjak|Membuang'
  ]);
})();
