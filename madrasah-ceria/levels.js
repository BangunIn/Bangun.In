/*
 * Levels and their lesson content (TK A, MI class 3 to 6). TK B content is in data.js.
 * Each line is: question | picture or text | right answer | wrong | wrong
 * Teachers can edit, add or remove lines; maths questions are generated below.
 */
var LEVELS = (function () {
  'use strict';

  var list = [['tka', 'TK A'], ['tkb', 'TK B'], ['mi3', 'MI 3'], ['mi4', 'MI 4'], ['mi5', 'MI 5'], ['mi6', 'MI 6']]
    .map(function (l) { return { id: l[0], name: l[1] }; });

  function parse(lines) {
    return lines.map(function (line) {
      var p = line.split('|');
      return { q: p[0], show: p[1], a: p[2], o: p.slice(3) };
    });
  }

  var raw = {};

  // ---- TK A: one idea per question, big pictures ---------------------------
  raw['tka.bahasa'] = [
    'Ini gambar apa?|🐟|ikan|topi|buku', 'Ini gambar apa?|⚽|bola|sapi|meja', 'Ini gambar apa?|🐄|sapi|ikan|bola',
    'Ini gambar apa?|🏠|rumah|sepeda|pohon', 'Ini gambar apa?|🍌|pisang|apel|sendok'
  ];
  raw['tka.quran'] = [
    'Kitab suci kita adalah…|📖|Al-Qur\'an|Koran|Komik', 'Sebelum membaca, kita ucapkan…|🤲|Bismillah|Aduh|Dadah',
    'Al-Qur\'an kita pegang dengan…|🤲|Tangan bersih|Tangan kotor|Kaki'
  ];
  raw['tka.akidah'] = [
    'Siapa yang menciptakan kita?|✨|Allah|Robot|Boneka', 'Dapat kue, kita ucapkan…|🍰|Alhamdulillah|Aduh|Tidak mau',
    'Dibantu teman, kita ucapkan…|🤝|Terima kasih|Pergi sana|Diam saja', 'Kepada Ayah dan Bunda kita…|👪|Sayang|Teriak|Cemberut'
  ];
  raw['tka.arab'] = [
    '"Ummi" artinya…|👩|ibuku|ayahku|bukuku', '"Abi" artinya…|👨|ayahku|ibuku|rumahku', '"Kitaabun" artinya…|📘|buku|bola|ikan'
  ];
  raw['tka.seni'] = [
    'Ini warna apa?|🔴|Merah|Biru|Hijau', 'Ini warna apa?|🔵|Biru|Merah|Kuning', 'Ini warna apa?|🟡|Kuning|Hijau|Merah',
    'Untuk mewarnai kita pakai…|🖼️|🖍️ Krayon|🥄 Sendok|🧦 Kaus kaki'
  ];
  raw['tka.alam'] = [
    'Ini bentuk apa?|🔴|Lingkaran|Segitiga|Persegi', 'Ini bentuk apa?|🔺|Segitiga|Lingkaran|Persegi',
    'Ini bentuk apa?|🟦|Persegi|Lingkaran|Segitiga', 'Mana yang besar?|🐘 🐜|Gajah|Semut|Lalat',
    'Hewan yang bisa terbang…|☁️|🐦 Burung|🐟 Ikan|🐄 Sapi'
  ];

  // ---- MI: used by every class --------------------------------------------
  raw['mi.adab'] = [
    'Bertemu guru, kita…|👩‍🏫|Memberi salam dan hormat|Pura-pura tidak lihat|Berlari',
    'Saat guru menjelaskan, kita…|👂|Menyimak|Mengobrol|Bermain', 'Teman berbeda pendapat, kita…|💬|Menghargai|Mengejek|Memusuhi',
    'Meminjam barang teman harus…|✏️|Izin dulu|Diam-diam|Memaksa', 'Menemukan uang di kelas, kita…|💵|Serahkan ke guru|Simpan sendiri|Buat jajan'
  ];

  // ---- MI class 3 ----------------------------------------------------------
  raw['mi3.quran'] = [
    'Surat Al-Fatihah terdiri dari berapa ayat?|📖|7|5|6', 'Surat Al-Kautsar terdiri dari berapa ayat?|📖|3|4|5',
    'Surat An-Nas artinya…|👥|Manusia|Waktu subuh|Keikhlasan', 'Harakat fathah berbunyi…|ـَ|a|i|u', 'Harakat kasrah berbunyi…|ـِ|i|a|u'
  ];
  raw['mi3.akidah'] = [
    'Asmaul Husna "Ar-Razzaq" artinya Maha…|🌾|Pemberi rezeki|Pengampun|Mendengar', 'Malaikat penyampai wahyu adalah…|👼|Jibril|Mikail|Israfil',
    'Jumlah malaikat yang wajib diketahui…|🔢|10|5|25', 'Berkata apa adanya disebut…|🗣️|Jujur|Riya|Dengki', 'Sifat suka menyombongkan diri disebut…|😤|Takabur|Tawadhu|Sabar'
  ];
  raw['mi3.fikih'] = [
    'Shalat fardhu sehari semalam ada…|🕌|5 waktu|3 waktu|7 waktu', 'Jumlah rakaat shalat Subuh…|🌅|2|3|4',
    'Shalat berjamaah dipimpin oleh…|🧎|Imam|Makmum|Muazin', 'Yang membatalkan wudhu…|💧|Buang angin|Tersenyum|Membaca buku', 'Seruan tanda masuk waktu shalat…|📣|Adzan|Khutbah|Takbiran'
  ];
  raw['mi3.ski'] = [
    'Nabi Muhammad lahir di kota…|🕋|Makkah|Madinah|Thaif', 'Ayah Nabi Muhammad bernama…|👨|Abdullah|Abu Thalib|Abdul Muthalib',
    'Ibu Nabi Muhammad bernama…|👩|Aminah|Khadijah|Fatimah', 'Nabi lahir pada Tahun…|🐘|Gajah|Unta|Kuda', 'Ibu susu Nabi Muhammad…|🤱|Halimah|Aisyah|Maryam'
  ];
  raw['mi3.arab'] = [
    '"Madrasatun" artinya…|مَدْرَسَةٌ|sekolah|masjid|pasar', '"Maktabun" artinya…|مَكْتَبٌ|meja|kursi|pintu', '"Kursiyyun" artinya…|كُرْسِيٌّ|kursi|meja|jendela',
    '"Baabun" artinya…|بَابٌ|pintu|atap|lantai', '"Tsalaatsatun" artinya…|ثَلَاثَةٌ|tiga|empat|lima'
  ];
  raw['mi3.pancasila'] = [
    'Sila pertama Pancasila…|⭐|Ketuhanan Yang Maha Esa|Persatuan Indonesia|Keadilan sosial', 'Lambang sila ketiga adalah…|🌳|Pohon beringin|Bintang|Rantai',
    'Lambang negara Indonesia…|🦅|Garuda Pancasila|Harimau|Komodo', 'Contoh sikap sila ke-4…|🗳️|Musyawarah|Memaksakan kehendak|Berkelahi', 'Semboyan negara kita…|🇮🇩|Bhinneka Tunggal Ika|Merdeka belajar|Maju terus'
  ];
  raw['mi3.indonesia'] = [
    'Kalimat tanya diakhiri tanda…|✍️|Tanda tanya (?)|Titik (.)|Koma (,)', 'Sinonim "pandai" adalah…|🧠|pintar|malas|lambat',
    'Antonim "tinggi" adalah…|📏|rendah|panjang|besar', 'Gagasan utama paragraf disebut…|📄|ide pokok|judul buku|daftar isi', 'Kata tanya untuk tempat…|🗺️|di mana|kapan|siapa'
  ];
  raw['mi3.ipas'] = [
    'Tumbuhan membuat makanan lewat…|🌿|fotosintesis|penguapan|pembekuan', 'Bagian tumbuhan yang menyerap air…|🌱|akar|bunga|buah',
    'Air membeku menjadi…|🧊|benda padat|gas|cahaya', 'Matahari terbit dari arah…|🌅|timur|barat|utara', 'Hewan pemakan tumbuhan disebut…|🐄|herbivora|karnivora|omnivora'
  ];
  raw['mi3.inggris'] = [
    '"Book" artinya…|📘|buku|pintu|meja', '"Good morning" artinya…|🌅|selamat pagi|selamat malam|sampai jumpa', 'Bahasa Inggris "merah"…|🔴|red|blue|green',
    'Bahasa Inggris "lima"…|✋|five|four|nine', '"My mother" artinya…|👩|ibuku|ayahku|adikku'
  ];
  raw['mi3.pjok'] = [
    'Sebelum olahraga kita…|🤸|Pemanasan|Tidur|Makan banyak', 'Gerak berpindah tempat disebut…|🏃|lokomotor|diam|manipulatif',
    'Setelah berolahraga sebaiknya…|💧|Minum air putih|Tidak minum|Langsung tidur', 'Permainan bola yang memakai kaki…|⚽|Sepak bola|Bola basket|Bulu tangkis'
  ];
  raw['mi3.seni'] = [
    'Warna primer adalah…|🎨|merah, kuning, biru|hijau, jingga, ungu|hitam, putih, abu', 'Alat musik tiup…|🎵|Seruling|Gendang|Gitar',
    'Karya dari potongan kertas ditempel…|✂️|Kolase|Patung|Tari', 'Rebana dimainkan dengan cara…|🥁|Dipukul|Ditiup|Dipetik'
  ];

  // ---- MI class 4 ----------------------------------------------------------
  raw['mi4.quran'] = [
    'Surat Al-\'Ashr berbicara tentang…|⏳|Waktu|Gajah|Buah tin', 'Surat Al-Fil menceritakan pasukan…|🐘|bergajah|berkuda|berunta',
    'Nun mati bertemu huruf ba dibaca…|نْ ب|Iqlab|Izhar|Idgham', 'Izhar artinya dibaca…|🗣️|jelas|dengung panjang|dilebur', 'Surat At-Tin diawali sumpah demi buah…|🍈|tin dan zaitun|kurma dan anggur|apel dan delima'
  ];
  raw['mi4.akidah'] = [
    'Kitab yang diturunkan kepada Nabi Musa…|📜|Taurat|Zabur|Injil', 'Kitab Zabur diturunkan kepada Nabi…|📜|Daud|Isa|Musa',
    '"Al-Ghaffar" artinya Maha…|🤲|Pengampun|Perkasa|Mengetahui', 'Jumlah rasul yang wajib diketahui…|🔢|25|10|40', 'Menahan diri saat mendapat musibah disebut…|😌|Sabar|Tamak|Kikir'
  ];
  raw['mi4.fikih'] = [
    'Zakat fitrah dikeluarkan pada bulan…|🌙|Ramadhan|Muharram|Rajab', 'Makanan pokok zakat fitrah di Indonesia…|🍚|Beras|Garam|Gula',
    'Orang yang berhak menerima zakat disebut…|🤲|Mustahik|Muzaki|Amil zalim', 'Orang yang mengeluarkan zakat disebut…|💰|Muzaki|Mustahik|Musafir', 'Shalat Jumat hukumnya bagi laki-laki baligh…|🕌|Wajib|Makruh|Haram'
  ];
  raw['mi4.ski'] = [
    'Wahyu pertama turun di Gua…|⛰️|Hira|Tsur|Uhud', 'Wahyu pertama adalah surat…|📖|Al-\'Alaq ayat 1-5|Al-Fatihah|An-Nas',
    'Istri pertama Nabi Muhammad…|👩|Khadijah|Aisyah|Hafshah', 'Sahabat yang menemani Nabi hijrah…|🐪|Abu Bakar|Bilal|Zaid', 'Nabi hijrah dari Makkah ke…|🕌|Madinah|Thaif|Syam'
  ];
  raw['mi4.arab'] = [
    '"Mu\'allimun" artinya…|مُعَلِّمٌ|guru|murid|dokter', '"Tilmiidzun" artinya…|تِلْمِيْذٌ|murid|guru|petani', '"Usratun" artinya…|أُسْرَةٌ|keluarga|kelas|rumah',
    '"Hadiiqatun" artinya…|حَدِيْقَةٌ|taman|dapur|pasar', 'Kata tunjuk untuk laki-laki "ini"…|👉|هٰذَا|هٰذِهِ|تِلْكَ'
  ];
  raw['mi4.pancasila'] = [
    'UUD dasar negara kita disahkan tahun…|📜|1945|1928|1998', 'Sumpah Pemuda diperingati tanggal…|🤝|28 Oktober|17 Agustus|10 November',
    'Contoh hak anak di sekolah…|🏫|Mendapat pelajaran|Menyapu halaman|Menaati tata tertib', 'Contoh kewajiban di rumah…|🏠|Membantu orang tua|Mendapat mainan|Minta uang jajan', 'Lambang sila kedua…|⛓️|Rantai emas|Padi dan kapas|Kepala banteng'
  ];
  raw['mi4.indonesia'] = [
    'Cerita tentang hewan yang bisa bicara…|🦊|fabel|biografi|berita', 'Awalan pada kata "berlari" adalah…|🏃|ber-|me-|ter-',
    'Teks berisi langkah-langkah disebut teks…|📋|prosedur|puisi|dongeng', 'Kalimat yang berisi perintah diakhiri…|❗|tanda seru|tanda tanya|titik dua', 'Kata baku yang benar…|✅|apotek|apotik|apotik-an'
  ];
  raw['mi4.ipas'] = [
    'Gaya yang membuat benda jatuh ke bawah…|🍎|gravitasi|magnet|gesek', 'Magnet dapat menarik benda dari…|🧲|besi|kayu|plastik',
    'Daur hidup kupu-kupu dimulai dari…|🦋|telur|kepompong|ulat', 'Perubahan air menjadi uap disebut…|☁️|menguap|membeku|mencair', 'Kegiatan menghasilkan barang disebut…|🏭|produksi|konsumsi|distribusi'
  ];
  raw['mi4.inggris'] = [
    '"Library" artinya…|📚|perpustakaan|kantin|lapangan', 'Bahasa Inggris "hari Senin"…|📅|Monday|Sunday|Friday', '"I am hungry" artinya…|🍽️|Saya lapar|Saya haus|Saya lelah',
    '"What time is it?" menanyakan…|🕐|waktu|nama|alamat', 'Bahasa Inggris "dapur"…|🍳|kitchen|bedroom|garden'
  ];
  raw['mi4.pjok'] = [
    'Jumlah pemain satu tim sepak bola…|⚽|11|6|5', 'Jumlah pemain satu tim bola voli di lapangan…|🏐|6|11|5',
    'Makanan sumber protein…|🥚|telur|gula|minyak', 'Gerakan lari jarak pendek disebut…|🏃|sprint|maraton|jalan santai'
  ];
  raw['mi4.seni'] = [
    'Tari Saman berasal dari…|💃|Aceh|Bali|Papua', 'Angklung dimainkan dengan cara…|🎋|digoyang|ditiup|digesek',
    'Gambar pemandangan alam termasuk karya…|🖼️|dua dimensi|tiga dimensi|suara', 'Warna hijau campuran dari…|🎨|biru dan kuning|merah dan biru|merah dan putih'
  ];

  // ---- MI class 5 ----------------------------------------------------------
  raw['mi5.quran'] = [
    'Surat Al-Ma\'un mengajarkan kita peduli pada…|🤲|anak yatim dan miskin|harta sendiri|permainan', 'Surat Al-Humazah melarang sifat suka…|🚫|mengumpat dan mencela|menolong|bersedekah',
    'Idgham bighunnah: hurufnya terkumpul dalam…|يَنْمُو|ya, nun, mim, wawu|lam dan ra|ba saja', 'Mim mati bertemu ba dibaca…|مْ ب|Ikhfa syafawi|Izhar syafawi|Iqlab', 'Huruf qalqalah terkumpul dalam…|قُطْبُ جَدٍّ|ق ط ب ج د|ي ن م و|ل ر'
  ];
  raw['mi5.akidah'] = [
    'Hari akhir disebut juga hari…|🌋|kiamat|raya|pasar', 'Contoh kiamat sugra (kecil)…|🌧️|kematian seseorang|hancurnya seluruh alam|matahari terbit',
    '"Al-Muhyi" artinya Maha…|🌱|Menghidupkan|Mematikan|Menghitung', 'Membicarakan keburukan orang lain disebut…|🤫|ghibah|sedekah|tawakal', 'Berserah kepada Allah setelah berusaha disebut…|🤲|tawakal|putus asa|sombong'
  ];
  raw['mi5.fikih'] = [
    'Haji dilaksanakan pada bulan…|🕋|Dzulhijjah|Ramadhan|Safar', 'Mengelilingi Ka\'bah tujuh kali disebut…|🕋|tawaf|sa\'i|wukuf',
    'Berlari kecil antara Shafa dan Marwah…|⛰️|sa\'i|tawaf|tahallul', 'Hewan kurban disembelih pada hari raya…|🐐|Idul Adha|Idul Fitri|Maulid', 'Jual beli yang jujur hukumnya…|🛒|boleh (halal)|haram|wajib'
  ];
  raw['mi5.ski'] = [
    'Perang pertama umat Islam adalah Perang…|🛡️|Badar|Uhud|Khandaq', 'Peristiwa Fathu Makkah artinya…|🕋|pembebasan Makkah|hijrah ke Habasyah|turunnya wahyu',
    'Khalifah pertama adalah…|👳|Abu Bakar|Umar bin Khattab|Ali bin Abi Thalib', 'Khalifah yang membukukan mushaf standar…|📖|Utsman bin Affan|Umar bin Khattab|Muawiyah', 'Kalender Hijriah ditetapkan pada masa khalifah…|📅|Umar bin Khattab|Abu Bakar|Ali bin Abi Thalib'
  ];
  raw['mi5.arab'] = [
    '"Mustasyfaa" artinya…|مُسْتَشْفَى|rumah sakit|perpustakaan|pasar', '"Maktabatun" artinya…|مَكْتَبَةٌ|perpustakaan|kantor pos|kantin', '"As-saa\'atu" artinya jam atau…|السَّاعَةُ|pukul|hari|bulan',
    '"Yadzhabu" artinya…|يَذْهَبُ|dia pergi|dia makan|dia tidur', '"Yaqra-u" artinya…|يَقْرَأُ|dia membaca|dia menulis|dia bermain'
  ];
  raw['mi5.pancasila'] = [
    'Pembuat undang-undang di tingkat pusat…|🏛️|DPR bersama Presiden|Kepala desa|RT', 'Wilayah Indonesia dipimpin gubernur disebut…|🗺️|provinsi|kecamatan|desa',
    'Keberagaman suku sebaiknya…|🤝|dihargai|dipertentangkan|dihilangkan', 'Gotong royong contoh pengamalan sila…|🌳|ketiga (persatuan)|pertama|tidak ada', 'Proklamasi dibacakan oleh…|📢|Ir. Soekarno|Ki Hajar Dewantara|Cut Nyak Dien'
  ];
  raw['mi5.indonesia'] = [
    'Kata penghubung sebab-akibat…|🔗|karena|atau|sedangkan', 'Pertanyaan ADIKSIMBA "mengapa" mencari…|🤔|alasan|tempat|orang',
    'Iklan bertujuan untuk…|📣|menawarkan sesuatu|menceritakan mimpi|memberi nilai', 'Pantun memiliki pola sajak…|🎤|a-b-a-b|a-b-c-d|a-a-b-c', 'Ringkasan bacaan berisi…|📝|hal-hal penting|semua kalimat|judul saja'
  ];
  raw['mi5.ipas'] = [
    'Organ untuk memompa darah…|❤️|jantung|paru-paru|lambung', 'Organ pernapasan manusia…|🫁|paru-paru|ginjal|hati',
    'Pencernaan makanan dimulai di…|👄|mulut|usus besar|lambung', 'Perpindahan panas matahari ke bumi…|☀️|radiasi|konduksi|konveksi', 'Rantai makanan dimulai dari…|🌾|produsen (tumbuhan)|pemangsa puncak|pengurai'
  ];
  raw['mi5.inggris'] = [
    '"She is reading" artinya…|📖|Dia sedang membaca|Dia sudah tidur|Dia akan makan', 'Lawan kata "expensive"…|💰|cheap|big|tall', '"Turn left" artinya…|⬅️|belok kiri|belok kanan|jalan lurus',
    'Bentuk lampau dari "go"…|🚶|went|goed|going', '"How much is it?" menanyakan…|🏷️|harga|umur|jarak'
  ];
  raw['mi5.pjok'] = [
    'Start lari jarak pendek yang dipakai…|🏃|start jongkok|start tidur|start duduk', 'Permainan bulu tangkis memakai…|🏸|raket dan kok|tongkat dan bola|net saja',
    'Zat gizi sumber tenaga utama…|🍚|karbohidrat|vitamin|air', 'Gerak renang gaya dada mirip gerak…|🐸|katak|kupu-kupu|lumba-lumba'
  ];
  raw['mi5.seni'] = [
    'Tangga nada "do re mi fa sol la si"…|🎼|diatonis|pentatonis|ritmis', 'Gamelan Jawa banyak memakai tangga nada…|🎶|pentatonis|kromatis|diatonis minor',
    'Kaligrafi adalah seni…|🖋️|menulis indah|menari|memahat', 'Batik dibuat dengan menahan warna memakai…|🕯️|malam (lilin)|lem kertas|minyak'
  ];
  raw['mi5.koding'] = [
    'Urutan langkah untuk menyelesaikan masalah…|🧩|algoritma|kata sandi|layar', 'Perintah yang diulang-ulang disebut…|🔁|perulangan|percabangan|penyimpanan',
    '"Jika hujan, bawa payung" adalah contoh…|☔|percabangan|perulangan|variabel', 'Kata sandi sebaiknya…|🔒|dirahasiakan|dibagikan ke semua|ditulis di papan', 'Kecerdasan artifisial belajar dari…|🤖|data|makanan|cuaca kamar'
  ];

  // ---- MI class 6 ----------------------------------------------------------
  raw['mi6.quran'] = [
    'Surat Al-Qadr menjelaskan malam…|🌙|Lailatul Qadar|Isra Mikraj|Nisfu Syaban', 'Surat Al-Bayyinah artinya…|💡|Bukti yang nyata|Kemenangan|Hari pembalasan',
    'Mad thabi\'i dibaca sepanjang…|📏|2 harakat|6 harakat|tidak dipanjangkan', 'Alif lam syamsiyah, lam-nya dibaca…|الشَّمْس|dilebur|jelas|didengungkan panjang', 'Alif lam qamariyah, lam-nya dibaca…|الْقَمَر|jelas|dilebur|dibuang'
  ];
  raw['mi6.akidah'] = [
    'Iman kepada takdir disebut iman kepada…|⚖️|qada dan qadar|kitab|malaikat', 'Takdir yang tidak dapat diubah…|⏳|takdir mubram|takdir muallaq|ikhtiar',
    'Usaha sungguh-sungguh manusia disebut…|💪|ikhtiar|pasrah tanpa usaha|riya', 'Menghargai pemeluk agama lain disebut…|🤝|toleransi|fanatik buta|dengki', '"Al-\'Adl" artinya Maha…|⚖️|Adil|Lembut|Mulia'
  ];
  raw['mi6.fikih'] = [
    'Daging hewan halal harus disembelih dengan menyebut…|🔪|nama Allah|nama penjual|nama pasar', 'Pinjam-meminjam dalam fikih disebut…|🤝|\'ariyah|riba|gasab',
    'Mengambil hak orang tanpa izin disebut…|🚫|gasab|hibah|infaq', 'Memberi barang tanpa imbalan disebut…|🎁|hibah|sewa|gadai', 'Barang temuan sebaiknya…|🔎|diumumkan|langsung dimiliki|dijual'
  ];
  raw['mi6.ski'] = [
    'Jumlah Khulafaur Rasyidin…|👳|4|3|5', 'Khalifah terakhir Khulafaur Rasyidin…|👳|Ali bin Abi Thalib|Utsman bin Affan|Umar bin Khattab',
    'Penyebar Islam di Jawa dikenal sebagai…|🕌|Wali Songo|Panca Sila|Tri Dharma', 'Wali yang berdakwah memakai wayang…|🎭|Sunan Kalijaga|Sunan Ampel|Sunan Gunung Jati', 'Pendiri Muhammadiyah…|🏫|KH. Ahmad Dahlan|KH. Hasyim Asy\'ari|Buya Hamka'
  ];
  raw['mi6.arab'] = [
    '"Riyaadhatun" artinya…|رِيَاضَةٌ|olahraga|liburan|pelajaran', '"Mihnatun" artinya…|مِهْنَةٌ|pekerjaan|hobi|makanan', '"Thabiibun" artinya…|طَبِيْبٌ|dokter|polisi|pedagang',
    '"Fallaahun" artinya…|فَلَّاحٌ|petani|nelayan|guru', '"Ghadan" artinya…|غَدًا|besok|kemarin|sekarang'
  ];
  raw['mi6.pancasila'] = [
    'ASEAN didirikan pada tahun…|🌏|1967|1945|1998', 'Norma yang bersumber dari agama disebut norma…|🕌|agama|kesopanan|kebiasaan',
    'Pancasila sebagai dasar negara ditetapkan…|📜|18 Agustus 1945|1 Juni 1945|28 Oktober 1928', 'Lembaga yang mengadili perkara…|⚖️|pengadilan|sekolah|koperasi', 'Lambang sila kelima…|🌾|padi dan kapas|rantai|bintang'
  ];
  raw['mi6.indonesia'] = [
    'Teks yang berisi pendapat dan alasan untuk meyakinkan…|🗣️|teks persuasi|teks prosedur|dongeng', 'Riwayat hidup seseorang yang ditulis orang lain…|📘|biografi|autobiografi|fiksi',
    'Majas "angin berbisik" disebut…|🍃|personifikasi|hiperbola|perbandingan angka', 'Bagian akhir pidato disebut…|🎤|penutup|pembuka|isi', 'Fakta adalah hal yang…|🔎|dapat dibuktikan|hanya dugaan|hanya perasaan'
  ];
  raw['mi6.ipas'] = [
    'Planet terdekat dengan Matahari…|☀️|Merkurius|Venus|Mars', 'Perputaran Bumi pada porosnya disebut…|🌍|rotasi|revolusi|gerhana',
    'Akibat revolusi Bumi…|📅|pergantian musim|siang dan malam|angin darat', 'Benda yang dapat menghantarkan listrik…|⚡|tembaga|karet|kayu kering', 'Gerhana matahari terjadi saat … di antara Matahari dan Bumi|🌑|Bulan|Mars|awan'
  ];
  raw['mi6.inggris'] = [
    '"I will study tonight" terjadi…|🌙|nanti malam|kemarin|tadi pagi', 'Bentuk "lebih tinggi"…|📏|taller|more tall|tallest', '"Because" artinya…|🔗|karena|tetapi|atau',
    'Bentuk lampau dari "eat"…|🍽️|ate|eated|eating', '"Healthy food" artinya…|🥗|makanan sehat|makanan mahal|makanan cepat saji'
  ];
  raw['mi6.pjok'] = [
    'Induk organisasi sepak bola Indonesia…|⚽|PSSI|PBSI|PASI', 'Gaya lompat jauh salah satunya…|🤸|gaya jongkok|gaya dada|gaya punggung',
    'Cara menjaga kebugaran jantung…|❤️|olahraga teratur|begadang|duduk seharian', 'Pertolongan pertama luka kecil…|🩹|bersihkan lalu tutup|diberi tanah|dibiarkan kotor'
  ];
  raw['mi6.seni'] = [
    'Pameran karya di sekolah disebut pameran…|🖼️|kelas atau sekolah|dunia|pasar', 'Lagu "Ampar-Ampar Pisang" dari…|🍌|Kalimantan Selatan|Jawa Barat|Maluku',
    'Tinggi rendah bunyi disebut…|🎵|nada|tempo|warna', 'Cepat lambat lagu disebut…|⏱️|tempo|nada|irama warna'
  ];
  raw['mi6.koding'] = [
    'Gambar alur langkah program disebut…|🔀|diagram alir|peta buta|poster', 'Tempat menyimpan nilai dalam program…|📦|variabel|tombol daya|kursor',
    'Mencari dan memperbaiki kesalahan program…|🐞|debugging|mengunduh|mencetak', 'Jawaban dari kecerdasan artifisial sebaiknya…|🤖|diperiksa lagi|selalu dipercaya|disebarkan langsung', 'Data pribadi di internet sebaiknya…|🔒|dijaga|dibagikan|dijual'
  ];

  var banks = {};
  Object.keys(raw).forEach(function (k) { banks[k] = parse(raw[k]); });

  // ---- generated maths ------------------------------------------------------

  function r(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }
  // A numeric question; wrong options are near the answer and never equal to it.
  function num(q, show, answer, unit, gap) {
    var u = unit || '', g = gap || 1;
    var low = answer - g;
    return { q: q, show: show, a: answer + u, o: [(answer + g) + u, (low === answer || (answer >= 0 && low < 0) ? answer + 2 * g : low) + u] };
  }

  var maths = {
    mi3: [
      function () { var a = r(2, 9), b = r(2, 9); return num('Hasil perkalian ini…', a + ' × ' + b, a * b, '', a); },
      function () { var b = r(2, 9), c = r(2, 9); return num('Hasil pembagian ini…', (b * c) + ' : ' + b, c); },
      function () { var a = r(125, 480), b = r(115, 420); return num('Hasil penjumlahan ini…', a + ' + ' + b, a + b, '', 10); },
      function () { var a = r(500, 900), b = r(120, 480); return num('Hasil pengurangan ini…', a + ' − ' + b, a - b, '', 10); },
      function () { var h = r(2, 9), p = r(1, 9), s = r(1, 9); return num('Bilangan ' + h + ' ratusan, ' + p + ' puluhan, ' + s + ' satuan…', '🧮', h * 100 + p * 10 + s, '', 10); },
      function () { var a = r(2, 9), b = r(2, 6); return num(a + ' kotak, tiap kotak ' + b + ' kue. Semuanya…', '🧁', a * b, ' kue', 2); }
    ],
    mi4: [
      function () { var a = r(12, 48), b = r(3, 9); return num('Hasil perkalian ini…', a + ' × ' + b, a * b, '', b); },
      function () { var p = r(6, 25), l = r(3, 12); return num('Luas persegi panjang ini…', p + ' cm × ' + l + ' cm', p * l, ' cm²', l); },
      function () { var s = r(4, 25); return num('Keliling persegi dengan sisi ' + s + ' cm…', '⬜', 4 * s, ' cm', 4); },
      function () { var d = r(5, 12), a = r(1, d - 3), b = r(1, 2); return { q: 'Jumlahkan pecahan ini…', show: a + '/' + d + ' + ' + b + '/' + d, a: (a + b) + '/' + d, o: [(a + b + 1) + '/' + d, (a + b) + '/' + (2 * d)] }; },
      function () { var b = r(3, 9), c = r(11, 40); return num('Hasil pembagian ini…', (b * c) + ' : ' + b, c, '', 2); },
      function () { var m = r(2, 9); return num(m + ' meter sama dengan…', '📏', m * 100, ' cm', 50); }
    ],
    mi5: [
      function () { var p = [10, 20, 25, 50][r(0, 3)], n = r(2, 12) * 20; return num(p + '% dari ' + n + ' adalah…', '％', p * n / 100, '', 5); },
      function () { var p = r(3, 12), l = r(2, 8), t = r(2, 9); return num('Volume balok ini…', p + ' × ' + l + ' × ' + t + ' cm', p * l * t, ' cm³', p * l); },
      function () { var k = r(30, 80), j = r(2, 5); return num('Jarak ' + (k * j) + ' km ditempuh ' + j + ' jam. Kecepatannya…', '🚗', k, ' km/jam', 5); },
      function () { var a = r(125, 360), b = r(11, 24); return num('Hasil perkalian ini…', a + ' × ' + b, a * b, '', 10); },
      function () { var j = r(1, 4), m = r(1, 11) * 5; return num(j + ' jam ' + m + ' menit sama dengan…', '🕐', j * 60 + m, ' menit', 10); },
      function () { var h = r(3, 20) * 1000, d = [10, 20, 25, 50][r(0, 3)]; return num('Harga Rp' + h + ', diskon ' + d + '%. Bayarnya (rupiah)…', '🏷️', h - h * d / 100, '', 500); }
    ],
    mi6: [
      function () { var a = r(2, 15), b = r(16, 30); return num('Hasil bilangan bulat ini…', a + ' − ' + b, a - b, '', 1); },
      function () { var m = r(60, 90), d = r(2, 8); return num('Rata-rata dari ' + (m - d) + ', ' + m + ', dan ' + (m + d) + '…', '📊', m, '', 2); },
      function () { var j = 7 * r(1, 4); return num('Keliling lingkaran berjari-jari ' + j + ' cm (π = 22/7)…', '⭕', 44 * j / 7, ' cm', 22); },
      function () { var a = r(3, 9), b = r(2, 9), c = r(2, 9); return num('Kerjakan sesuai urutan operasi…', a + ' + ' + b + ' × ' + c, a + b * c, '', 2); },
      function () { var a = r(2, 12); return num('Kuadrat dari ' + a + ' adalah…', a + '²', a * a, '', a); },
      function () { var j = 7 * r(1, 3), t = r(5, 12); return num('Volume tabung r = ' + j + ' cm, t = ' + t + ' cm (π = 22/7)…', '🥫', 22 * j * j * t / 7, ' cm³', 154); }
    ]
  };

  // Each call gives a fresh set, going round the question types of the class.
  var make = {};
  Object.keys(maths).forEach(function (level) {
    make[level + '.mtk'] = function (rounds) {
      var list = [], start = r(0, maths[level].length - 1);
      for (var i = 0; i < rounds; i++) list.push(maths[level][(start + i) % maths[level].length]());
      return list;
    };
  });
  // TK A counts no further than five.
  make['tka.angka'] = function (rounds) {
    var things = ['🍎', '⭐', '🐟', '🎈', '🌷'], list = [];
    for (var i = 0; i < rounds; i++) {
      var n = r(1, 5), t = things[r(0, things.length - 1)];
      list.push({ q: 'Ada berapa? Ayo hitung!', show: t.repeat(n), a: String(n), o: [String(n + 1), String(n === 1 ? 3 : n - 1)] });
    }
    return list;
  };

  // Used by themes.js and banks-more.js to add questions to a bank.
  function add(key, lines) { banks[key] = (banks[key] || []).concat(parse(lines)); }

  return { list: list, banks: banks, make: make, add: add, themes: [] };
})();
