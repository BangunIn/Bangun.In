/*
 * Characters, places, the daily routine and lesson content.
 * Parents and teachers can change times, activities and questions here
 * without touching the game code. Prayer times differ per region.
 */
var DATA = (function () {
  'use strict';

  var SKIN = [0xf2c09a, 0xe0a875, 0xc98f62];

  var kids = [
    { name: 'Alif', look: { skin: SKIN[1], hair: 0x292524, peci: 0x111827, shirt: 0x0d9488, pants: 0x134e4a } },
    { name: 'Zahra', look: { skin: SKIN[0], hijab: 0xec4899, shirt: 0xf9a8d4, pants: 0x9d174d, dress: true } },
    { name: 'Bima', look: { skin: SKIN[2], hair: 0x1c1917, shirt: 0xffffff, stripes: 0xef4444, pants: 0x1e3a8a, glasses: true } },
    { name: 'Nabila', look: { skin: SKIN[1], hijab: 0x8b5cf6, shirt: 0xc4b5fd, pants: 0x5b21b6, dress: true } },
    { name: 'Umar', look: { skin: SKIN[0], hair: 0x78350f, peci: 0xf8fafc, shirt: 0xf8fafc, pants: 0x1d4ed8 } },
    { name: 'Siti', look: { skin: SKIN[2], hijab: 0xfacc15, shirt: 0x22c55e, pants: 0x166534, dress: true } }
  ];

  var teachers = [
    { name: 'Bu Hana', look: { skin: SKIN[0], hijab: 0x0f766e, shirt: 0x14b8a6, pants: 0x115e59, dress: true, scale: 1.25 } },
    { name: 'Pak Ridwan', look: { skin: SKIN[1], hair: 0x1c1917, peci: 0x111827, shirt: 0x65a30d, pants: 0x3f3f46, scale: 1.28 } }
  ];

  var parents = {
    bunda: { name: 'Bunda', look: { skin: SKIN[1], hijab: 0xbe123c, shirt: 0xfb7185, pants: 0x881337, dress: true, scale: 1.25 } },
    ayah: { name: 'Ayah', look: { skin: SKIN[2], hair: 0x1c1917, peci: 0x111827, shirt: 0x2563eb, pants: 0x1f2937, scale: 1.28 } }
  };

  // Places in the 3D world. The school is around z = 0, home is around z = 37.
  var places = [
    { id: 'gerbang', name: 'Gerbang Sekolah', x: 0, z: 12 },
    { id: 'wudhu', name: 'Tempat Wudhu', x: -10, z: 8 },
    { id: 'mushola', name: 'Masjid Madrasah', x: -13, z: -2 },
    { id: 'iqra', name: 'Kelas Hijaiyah', x: -6, z: -11 },
    { id: 'angka', name: 'Huruf & Angka', x: 6, z: -11 },
    { id: 'taman', name: 'Taman Sains', x: 13, z: -2 },
    { id: 'kantin', name: 'Kantin Sehat', x: 10, z: 8 },
    { id: 'sampah', name: 'Bank Sampah', x: 0, z: -15 },
    { id: 'jalan', name: 'Jalan Raya', x: 0, z: 22 },
    { id: 'kamar', name: 'Kamar Tidur', x: -6.8, z: 37.8 },
    { id: 'mandi', name: 'Kamar Mandi', x: 7, z: 37.8 },
    { id: 'salat', name: 'Masjid', x: -12, z: 30 },
    { id: 'makan', name: 'Ruang Makan', x: 6, z: 43.4 },
    { id: 'keluarga', name: 'Ruang Keluarga', x: -6.3, z: 43.4 }
  ];

  // [emoji, label, pose, optional spoken text such as a short prayer, optional thing in the hand,
  //  optional spot where it is done: 'kasur', 'kamar', 'mandi', 'teras' or 'salim']
  // Wudhu and prayer follow the Muhammadiyah guidance (Himpunan Putusan Tarjih). Have a teacher check changes.
  var wudhu = [
    ['🤲', 'Bismillah, cuci tangan', 'cuci', '', 'air'], ['💧', 'Berkumur', 'kumur', '', 'air'], ['👃', 'Bersihkan hidung', 'hidung'],
    ['😊', 'Basuh wajah', 'muka', '', 'air'], ['💪', 'Tangan sampai siku', 'cuci', '', 'air'], ['💇', 'Usap kepala', 'kepala'],
    ['👂', 'Usap telinga', 'telinga'], ['🦶', 'Kaki sampai mata kaki', 'kaki', '', 'air'], ['🙏', 'Doa setelah wudhu', 'doa']
  ];
  // These steps make up the first rakaat and the closing; the rakaats between are played by the game.
  var shalat = [
    ['🙌', 'Takbiratul ihram', 'takbir'], ['📜', 'Doa iftitah', 'sedekap'], ['📖', 'Al-Fatihah dan surat', 'sedekap'],
    ['🙇', 'Rukuk', 'ruku'], ['🧍', "I'tidal", 'berdiri'], ['⬇️', 'Sujud pertama', 'sujud'],
    ['🧎', 'Duduk antara dua sujud', 'duduk'], ['⏬', 'Sujud kedua', 'sujud'],
    ['☝️', 'Tasyahud akhir', 'tasyahud', '', 'telunjuk'], ['👋', 'Salam kanan dan kiri', 'salam']
  ];
  var bangun = [
    ['🤲', 'Doa bangun tidur', 'doa', "Alhamdulillaahil ladzii ahyaanaa ba'da maa amaatanaa wa ilaihin nusyuur"],
    ['🛏️', 'Rapikan tempat tidur', 'rapi', '', 'selimut'], ['🥛', 'Minum sambil duduk', 'minum', '', 'gelas', 'kasur'], ['🤗', 'Salam kepada Bunda', 'salim', '', '', 'salim']
  ];
  var mandi = [
    ['🚪', 'Baca doa, lalu masuk', 'doa', "Allaahumma innii a'uudzu bika minal khubutsi wal khabaa-its"],
    ['🚿', 'Siram badan', 'siram', '', 'gayung'], ['🧼', 'Pakai sabun', 'cuci', '', 'sabun'],
    ['💦', 'Bilas sampai bersih', 'siram', '', 'gayung'], ['🧺', 'Keringkan dengan handuk', 'muka', '', 'handuk'], ['👕', 'Pakai baju bersih', 'pegang', '', 'baju']
  ];
  var sampaiRumah = [
    ['👋', 'Ucapkan salam', 'sapa', 'Assalaamu\'alaikum', '', 'teras'], ['👟', 'Lepas dan rapikan sepatu', 'kaki', '', 'sepatu', 'teras'],
    ['🎒', 'Simpan tas', 'pegang', '', 'tas', 'kamar'],
    ['🧼', 'Cuci tangan dan kaki', 'cuci', '', 'air', 'mandi'], ['👕', 'Ganti baju', 'pegang', '', 'baju', 'kamar']
  ];
  var senam = [
    ['🧍', 'Berdiri tegak', 'berdiri'], ['🙆', 'Tangan ke atas', 'senang'], ['🤸', 'Bungkukkan badan', 'kaki'],
    ['👐', 'Ayunkan tangan', 'cuci'], ['😌', 'Tarik napas dan doa', 'doa']
  ];
  var tidur = [
    ['🪥', 'Sikat gigi', 'kumur', '', 'sikat', 'mandi'], ['👚', 'Pakai baju tidur', 'pegang', '', 'piyama', 'kamar'], ['💧', 'Berwudhu', 'muka', '', 'air', 'mandi'],
    ['🤲', 'Doa sebelum tidur', 'dudukdoa', 'Bismikallaahumma ahyaa wa bismika amuut', '', 'kasur'], ['😴', 'Tidur miring ke kanan', 'tidur']
  ];

  // Everyday routines are played by the game after one tap; only learning and play ask for answers.
  var makanSteps = [
    ['🧼', 'Cuci tangan', 'cuci', '', 'air'], ['🤲', 'Bismillah', 'doa', 'Bismillaah'], ['🍚', 'Makan dengan tangan kanan', 'suap', '', 'sendok'],
    ['🥛', 'Minum sambil duduk', 'minum', '', 'gelas'], ['😋', 'Alhamdulillah', 'doa', 'Alhamdulillaah']
  ];
  var AUTO = {
    'Sarapan': makanSteps, 'Makan Siang': makanSteps, 'Makan Malam': makanSteps, 'Istirahat & Bekal': makanSteps,
    'Siapkan Tas & Pamit': [['📚', 'Masukkan buku', 'pegang', '', 'buku'], ['🍱', 'Masukkan bekal', 'pegang', '', 'tas'],
      ['🎒', 'Pakai tas', 'berdiri', '', 'ransel'], ['🤗', 'Pamit dan salim', 'salim']],
    'Salam Pagi': [['👋', 'Ucapkan salam', 'sapa', "Assalaamu'alaikum"], ['🤗', 'Salim kepada guru', 'salim'], ['😊', 'Senyum dan semangat', 'senang']],
    'Pulang Sekolah': [['📚', 'Rapikan buku', 'pegang', '', 'buku'], ['🎒', 'Pakai tas', 'berdiri', '', 'ransel'], ['👋', 'Pamit kepada guru', 'sapa', "Assalaamu'alaikum"]],
    'Infaq Jumat': [['🪙', 'Siapkan uang infaq', 'pegang', '', 'koin'], ['📦', 'Masukkan ke kotak infaq', 'sodor', '', 'koin'], ['🤲', 'Berdoa', 'doa']],
    'Mendengarkan Khutbah': [['🕌', 'Duduk menghadap khatib', 'duduk'], ['👂', 'Diam dan menyimak', 'duduk'], ['🤲', 'Mengaminkan doa', 'dudukdoa']]
  };

  // Each question: q = spoken and shown, show = picture or text, a = answer, o = wrong options.
  function Q(q, show, a, o) { return { q: q, show: show, a: a, o: o }; }

  var banks = {
    khutbah: [
      Q('Saat khatib berkhutbah, kita…', '🕌', 'Diam dan menyimak', ['Mengobrol', 'Berlarian']),
      Q('Shalat Jumat dikerjakan…', '🤝', 'Berjamaah di masjid', ['Sendirian di kamar', 'Sambil bermain']),
      Q('Sebelum ke masjid, baju kita sebaiknya…', '👕', 'Bersih dan rapi', ['Kotor', 'Basah']),
      Q('Masuk masjid, kita mendahulukan kaki…', '🦶', 'Kanan', ['Kiri', 'Keduanya melompat']),
      Q('Shalat Jumat berapa rakaat?', '☪️', '2', ['4', '3'])
    ],
    bendera: [
      Q('Warna bendera Indonesia adalah…', '🇮🇩', 'Merah putih', ['Biru kuning', 'Hijau hitam']),
      Q('Saat bendera dinaikkan, kita…', '🚩', 'Berdiri tegak dan hormat', ['Berlarian', 'Tiduran']),
      Q('Lagu kebangsaan kita adalah…', '🎵', 'Indonesia Raya', ['Balonku', 'Cicak di dinding']),
      Q('Negara kita bernama…', '🗺️', 'Indonesia', ['Sekolah', 'Pasar'])
    ],
    infaq: [
      Q('Hari Jumat kita belajar berbagi lewat…', '🪙', 'Infaq', ['Jajan banyak', 'Disimpan sembunyi']),
      Q('Berinfaq dilakukan dengan…', '💚', 'Ikhlas', ['Marah', 'Pamer']),
      Q('Uang infaq dimasukkan ke…', '📦', 'Kotak infaq', ['Selokan', 'Tempat sampah']),
      Q('Teman yang kesusahan sebaiknya kita…', '🤝', 'Bantu', ['Ejek', 'Tinggalkan'])
    ],
    silaturahmi: [
      Q('Berkunjung ke rumah Nenek namanya…', '👵', 'Silaturahmi', ['Upacara', 'Ujian']),
      Q('Sampai di rumah saudara, kita mengucapkan…', '🚪', 'Assalamualaikum', ['Selamat tidur', 'Dadah']),
      Q('Kepada Kakek dan Nenek kita bicara dengan…', '👴', 'Sopan dan lembut', ['Berteriak', 'Cemberut']),
      Q('Diberi hadiah, kita mengucapkan…', '🎁', 'Terima kasih', ['Kurang!', 'Diam saja'])
    ],
    bahasa: [
      Q('Kata "bola" diawali suku kata…', '⚽', 'bo', ['la', 'ba']),
      Q('Kata "buku" diakhiri suku kata…', '📘', 'ku', ['bu', 'ka']),
      Q('Gambar ini namanya…', '🐄', 'sapi', ['sate', 'topi']),
      Q('Huruf pertama kata "ikan" adalah…', '🐟', 'i', ['a', 'k']),
      Q('Lengkapi: ro…', '🍞', 'ti', ['da', 'sa']),
      Q('Lawan kata "besar" adalah…', '🐘 🐜', 'kecil', ['tinggi', 'berat']),
      Q('Saat teman bercerita, kita…', '👂', 'Mendengarkan', ['Memotong', 'Pergi'])
    ],
    quran: [
      Q('Kitab suci umat Islam adalah…', '📖', "Al-Qur'an", ['Koran', 'Buku gambar']),
      Q('Surat pertama dalam Al-Qur’an adalah…', '1️⃣', 'Al-Fatihah', ['An-Nas', 'Al-Ikhlas']),
      Q('Sebelum membaca Al-Qur’an, kita membaca…', '🤲', "Ta'awudz dan basmalah", ['Salam perpisahan', 'Tidak membaca apa-apa']),
      Q('"Qul huwallaahu ahad" adalah awal surat…', '🌙', 'Al-Ikhlas', ['Al-Fatihah', 'An-Nas']),
      Q('Al-Qur’an kita pegang dengan…', '🤲', 'Bersih dan sopan', ['Tangan kotor', 'Dilempar'])
    ],
    akidah: [
      Q('Tuhan kita adalah…', '✨', 'Allah', ['Matahari', 'Bulan']),
      Q('Nabi terakhir kita adalah…', '🕌', 'Nabi Muhammad', ['Nabi Adam', 'Nabi Nuh']),
      Q('Rukun Islam ada…', '✋', '5', ['6', '3']),
      Q('Rukun iman ada…', '✋☝️', '6', ['5', '2']),
      Q('Ar-Rahman artinya Allah Maha…', '💖', 'Pengasih', ['Tidur', 'Lupa']),
      Q('Saat mendapat nikmat, kita mengucapkan…', '🎁', 'Alhamdulillah', ['Aduh', 'Biasa saja'])
    ],
    arab: [
      Q('"Kitaabun" artinya…', 'كِتَابٌ', 'buku', ['rumah', 'pena']),
      Q('"Qalamun" artinya…', 'قَلَمٌ', 'pena', ['buku', 'pintu']),
      Q('"Baitun" artinya…', 'بَيْتٌ', 'rumah', ['sekolah', 'buku']),
      Q('"Ummun" artinya…', 'أُمٌّ', 'ibu', ['ayah', 'adik']),
      Q('"Abun" artinya…', 'أَبٌ', 'ayah', ['ibu', 'kakak']),
      Q('"Waahidun" artinya…', 'وَاحِدٌ', 'satu', ['dua', 'tiga']),
      Q('"Itsnaani" artinya…', 'اِثْنَانِ', 'dua', ['satu', 'lima'])
    ],
    seni: [
      Q('Merah dicampur kuning menjadi…', '🔴🟡', 'Jingga', ['Biru', 'Hitam']),
      Q('Biru dicampur kuning menjadi…', '🔵🟡', 'Hijau', ['Merah', 'Putih']),
      Q('Untuk mewarnai, kita memakai…', '🖍️', 'Krayon', ['Sendok', 'Sandal']),
      Q('Alat musik yang dipukul adalah…', '🎶', '🥁 Rebana', ['🖌️ Kuas', '📏 Penggaris']),
      Q('Kertas digunting memakai…', '📄', '✂️ Gunting', ['🥄 Sendok', '🧽 Spons'])
    ],
    siap: [
      Q('Apa yang dimasukkan ke dalam tas sekolah?', '🎒', 'Buku dan bekal', ['Bantal', 'Panci']),
      Q('Sebelum berangkat, kita pamit kepada…', '🏠', 'Ayah dan Bunda', ['Televisi', 'Sepatu']),
      Q('Sepatu dipakai di…', '👟', 'Kaki', ['Kepala', 'Tangan']),
      Q('Sebelum berangkat, rambut dan baju harus…', '🪞', 'Rapi', ['Berantakan', 'Basah']),
      Q('Keluar rumah kita membaca…', '🚪', 'Bismillah', ['Selamat tidur', 'Aduh'])
    ],
    berangkat: [
      Q('Menyeberang jalan sebaiknya lewat…', '🚶', 'Zebra cross', ['Tengah tikungan', 'Mana saja']),
      Q('Sebelum menyeberang kita melihat…', '👀', 'Kanan dan kiri', ['Ke langit', 'Ke sepatu']),
      Q('Lampu lalu lintas merah artinya…', '🚦', 'Berhenti', ['Jalan terus', 'Berlari']),
      Q('Berjalan di pinggir jalan sebaiknya di…', '🛣️', 'Trotoar atau tepi', ['Tengah jalan', 'Atas selokan']),
      Q('Orang tak dikenal menawari tumpangan. Kamu…', '🙅', 'Menolak dan menjauh', ['Ikut saja', 'Menerima hadiahnya'])
    ],
    salam: [
      Q('Bu guru mengucap Assalamualaikum. Apa jawabanmu?', '👋', 'Waalaikumsalam', ['Selamat tidur', 'Diam saja']),
      Q('Sampai di sekolah, kepada guru kita…', '🏫', 'Salam dan senyum', ['Berlari lewat', 'Cemberut']),
      Q('Kalau dibantu teman, kita mengucapkan…', '🤝', 'Terima kasih', ['Sudah sana', 'Tidak mau']),
      Q('Kalau tidak sengaja menabrak teman, kita bilang…', '😯', 'Maaf ya', ['Salahmu', 'Hahaha']),
      Q('Temanmu jatuh. Apa yang kamu lakukan?', '🤕', 'Menolongnya', ['Menertawakan', 'Pergi saja']),
      Q('Warna bendera Indonesia adalah…', '🇮🇩', 'Merah putih', ['Biru kuning', 'Hijau hitam'])
    ],
    alam: [
      Q('Bentuk apakah ini?', '🔴', 'Lingkaran', ['Segitiga', 'Persegi']),
      Q('Bentuk apakah ini?', '🔺', 'Segitiga', ['Lingkaran', 'Persegi']),
      Q('Bentuk apakah ini?', '🟦', 'Persegi', ['Segitiga', 'Lingkaran']),
      Q('Warna daun yang segar adalah…', '🍃', 'Hijau', ['Ungu', 'Hitam']),
      Q('Siapakah yang menciptakan bunga dan pohon?', '🌷', 'Allah', ['Robot', 'Komputer']),
      Q('Tanaman perlu apa supaya tumbuh?', '🌱', 'Air dan matahari', ['Permen', 'Sabun']),
      Q('Mana yang lebih besar?', '🐘 🐜', 'Gajah', ['Semut', 'Sama besar'])
    ],
    makan: [
      Q('Sebelum makan kita membaca…', '🍽️', 'Bismillah', ['Selamat tinggal', 'Aduh']),
      Q('Setelah makan kita mengucapkan…', '😋', 'Alhamdulillah', ['Astaga', 'Halo']),
      Q('Kita makan dengan tangan…', '✋', 'Kanan', ['Kiri', 'Kaki']),
      Q('Adab makan yang baik adalah sambil…', '🪑', 'Duduk', ['Berlari', 'Melompat']),
      Q('Mana makanan yang sehat?', '🥗', '🥦 Sayur', ['🍬 Permen terus', '🥤 Soda terus']),
      Q('Sebelum makan, tangan harus…', '🧼', 'Dicuci', ['Dikotori', 'Disembunyikan']),
      Q('Setelah makan, piring kotor kita…', '🍽️', 'Bawa ke tempat cuci', ['Tinggal di lantai', 'Lempar'])
    ],
    pulang: [
      Q('Sebelum pulang, mainan dan kursi kita…', '🧸', 'Rapikan', ['Berantakan', 'Lempar']),
      Q('Pulang sekolah, kepada guru kita…', '👩‍🏫', 'Pamit dan salam', ['Lari diam-diam', 'Teriak']),
      Q('Sebelum pulang, barang yang dibawa harus…', '🎒', 'Diperiksa', ['Ditinggal', 'Dibuang'])
    ],
    jalanpulang: [
      Q('Pulang sekolah sendiri, kita…', '🏠', 'Langsung ke rumah', ['Mampir ke sungai', 'Bermain di jalan']),
      Q('Menyeberang jalan lewat…', '🚸', 'Zebra cross', ['Tengah tikungan', 'Mana saja']),
      Q('Orang tak dikenal mengajak pergi. Kamu…', '🙅', 'Menolak dan cari bantuan', ['Ikut saja', 'Diam saja']),
      Q('Kalau tersesat, minta tolong kepada…', '👮', 'Polisi atau guru', ['Orang yang sembunyi', 'Tidak siapa-siapa'])
    ],
    rumah: [
      Q('Bunda sedang menyapu. Kamu…', '🧹', 'Membantu', ['Mengotori', 'Pura-pura tidur']),
      Q('Selesai bermain, mainan kita…', '🧩', 'Bereskan', ['Biarkan', 'Injak']),
      Q('Ayah sedang bicara, kita…', '🗣️', 'Mendengarkan', ['Berteriak', 'Menutup telinga']),
      Q('Adik ingin meminjam mainan. Kamu…', '👶', 'Berbagi', ['Merebut', 'Memukul']),
      Q('Menonton layar sebaiknya…', '📺', 'Sebentar saja', ['Seharian', 'Sambil tidur'])
    ]
  };

  var hijaiyah = [
    ['ا', 'alif'], ['ب', 'ba'], ['ت', 'ta'], ['ث', 'tsa'], ['ج', 'jim'], ['ح', 'ha'], ['خ', 'kho'], ['د', 'dal'],
    ['ذ', 'dzal'], ['ر', 'ro'], ['ز', 'zai'], ['س', 'sin'], ['ش', 'syin'], ['ص', 'shod'], ['ع', "'ain"], ['ف', 'fa'],
    ['ق', 'qof'], ['ك', 'kaf'], ['ل', 'lam'], ['م', 'mim'], ['ن', 'nun'], ['و', 'wawu'], ['ي', 'ya']
  ];

  var words = [['A', 'Apel', '🍎'], ['B', 'Bola', '⚽'], ['C', 'Cicak', '🦎'], ['D', 'Domba', '🐑'], ['G', 'Gajah', '🐘'],
    ['I', 'Ikan', '🐟'], ['J', 'Jeruk', '🍊'], ['K', 'Kuda', '🐎'], ['M', 'Mangga', '🥭'], ['P', 'Pisang', '🍌'],
    ['R', 'Rumah', '🏠'], ['S', 'Sapi', '🐄'], ['T', 'Topi', '🧢'], ['U', 'Ular', '🐍']];

  var rubbish = [
    { e: '🍌', n: 'Kulit pisang', organic: true }, { e: '🍂', n: 'Daun kering', organic: true },
    { e: '🍎', n: 'Sisa apel', organic: true }, { e: '🥬', n: 'Sisa sayur', organic: true },
    { e: '🥤', n: 'Gelas plastik', organic: false }, { e: '🥫', n: 'Kaleng', organic: false },
    { e: '🍾', n: 'Botol', organic: false }, { e: '🛍️', n: 'Kantong plastik', organic: false }
  ];

  var SIAP = 'Persiapan Sekolah', JALAN = 'Berangkat Sekolah', SEKOLAH = 'Di Sekolah',
    PULANG = 'Pulang Sekolah', RUMAH = 'Di Rumah', MALAM = 'Waktu Malam';

  // The daily routine, in time order. 'with' is who accompanies the child.
  function A(time, phase, place, icon, name, hello, extra) {
    var a = { id: time.replace(':', ''), time: time, phase: phase, place: place, icon: icon, name: name, hello: hello,
      with: phase === SEKOLAH || phase === PULANG ? 'guru' : phase === JALAN ? 'sendiri' : 'bunda' };
    for (var k in extra) a[k] = extra[k];
    return a;
  }
  var urut = function (steps, side) { return { type: 'urut', steps: steps, side: side }; };
  var quiz = function (bank, rounds) { return { type: 'pilih', bank: bank, rounds: rounds || 3 }; };
  var sholat = urut(shalat, true);
  var masjid = { type: 'urut', steps: shalat, side: true, with: 'ayah' };

  var routine = [
    A('04:30', SIAP, 'kamar', '⏰', 'Bangun Tidur', 'Selamat pagi! Waktunya bangun tidur.', { type: 'urut', steps: bangun, asleep: true }),
    A('04:45', SIAP, 'mandi', '💧', 'Wudhu Subuh', 'Ayo berwudhu dulu sebelum shalat Subuh.', urut(wudhu)),
    A('05:00', SIAP, 'salat', '🕌', 'Shalat Subuh', 'Shalat Subuh dua rakaat di masjid bersama Ayah.', masjid),
    A('05:15', SIAP, 'salat', '📖', 'Ngaji Pagi', 'Setelah shalat, kita mengaji sebentar di masjid.', { type: 'pilih', bank: 'hijaiyah', rounds: 3, with: 'ayah' }),
    A('05:45', SIAP, 'mandi', '🛁', 'Mandi Pagi', 'Waktunya mandi supaya badan segar.', urut(mandi)),
    A('06:15', SIAP, 'makan', '🍳', 'Sarapan', 'Sarapan dulu supaya kuat belajar.', quiz('makan')),
    A('06:30', SIAP, 'keluarga', '🎒', 'Siapkan Tas & Pamit', 'Ayo siapkan tas, lalu pamit.', quiz('siap')),
    A('06:45', JALAN, 'jalan', '🚸', 'Berangkat Sekolah', 'Waktunya berangkat. Hati-hati di jalan!', quiz('berangkat')),
    A('07:00', SEKOLAH, 'gerbang', '👋', 'Salam Pagi', 'Assalamualaikum! Ayo mulai dengan salam dan adab.', quiz('salam')),
    A('07:10', SEKOLAH, 'gerbang', '🤸', 'Senam Ceria', 'Ayo senam supaya badan sehat.', urut(senam)),
    A('07:30', SEKOLAH, 'iqra', '📖', 'Kelas Hijaiyah', 'Ayo mengenal huruf hijaiyah!', quiz('hijaiyah', 4)),
    A('07:50', SEKOLAH, 'iqra', '📗', "Al-Qur'an & Hadis", 'Ayo mengenal Al-Quran.', quiz('quran')),
    A('08:05', SEKOLAH, 'angka', '🔤', 'Bahasa Indonesia', 'Sekarang kita belajar Bahasa Indonesia.', quiz('bahasa', 4)),
    A('08:20', SEKOLAH, 'angka', '🔢', 'Matematika', 'Ayo berhitung!', quiz('angka', 5)),
    A('08:35', SEKOLAH, 'mushola', '💖', 'Akidah Akhlak', 'Mari mengenal Allah dan akhlak yang baik.', quiz('akidah')),
    A('08:45', SEKOLAH, 'wudhu', '💧', 'Wudhu Dhuha', 'Sebelum shalat Dhuha, kita berwudhu.', urut(wudhu)),
    A('09:00', SEKOLAH, 'mushola', '🕌', 'Shalat Dhuha', 'Shalat Dhuha dua rakaat. Ayo latihan.', sholat),
    A('09:20', SEKOLAH, 'kantin', '🥪', 'Istirahat & Bekal', 'Waktunya istirahat. Bagaimana adab makan?', quiz('makan')),
    A('09:40', SEKOLAH, 'iqra', '🗣️', 'Bahasa Arab', 'Ayo mengenal kosakata Bahasa Arab.', quiz('arab', 4)),
    A('10:00', SEKOLAH, 'taman', '🌷', 'Sains', 'Mari mengamati alam ciptaan Allah.', quiz('alam', 4)),
    A('10:20', SEKOLAH, 'taman', '🎨', 'Seni & Kreativitas', 'Ayo berkreasi dengan warna dan bunyi.', quiz('seni')),
    A('10:35', SEKOLAH, 'sampah', '♻️', 'Bersih Lingkungan', 'Halaman kita kotor. Pungut sampahnya, lalu pilah ya!', { type: 'sampah' }),
    A('11:00', PULANG, 'gerbang', '🏫', 'Pulang Sekolah', 'Sekolah sudah selesai. Waktunya pulang.', quiz('pulang')),
    A('11:10', PULANG, 'jalan', '🚶', 'Jalan Pulang', 'Sekarang pulang sendiri. Hati-hati di jalan!', { type: 'pilih', bank: 'jalanpulang', rounds: 3, with: 'sendiri' }),
    A('11:30', RUMAH, 'kamar', '🏠', 'Sampai di Rumah', 'Alhamdulillah sampai rumah. Apa yang dilakukan dulu?', urut(sampaiRumah)),
    A('12:00', RUMAH, 'salat', '🕌', 'Shalat Dzuhur', 'Shalat Dzuhur empat rakaat di masjid bersama Ayah.', masjid),
    A('12:15', RUMAH, 'makan', '🍛', 'Makan Siang', 'Waktunya makan siang.', quiz('makan')),
    A('13:00', RUMAH, 'kamar', '😴', 'Tidur Siang', 'Istirahat dulu, tidur siang ya.', urut([['🧼', 'Cuci kaki', 'kaki', '', 'air', 'mandi'], ['🤲', 'Baca doa tidur', 'dudukdoa', 'Bismikallaahumma ahyaa wa bismika amuut', '', 'kasur'], ['😴', 'Tidur miring ke kanan', 'tidur']])),
    A('15:15', RUMAH, 'salat', '🕌', 'Shalat Ashar', 'Shalat Ashar empat rakaat di masjid bersama Ayah.', masjid),
    A('15:45', RUMAH, 'keluarga', '🧩', 'Bermain & Membantu', 'Waktunya bermain dan membantu di rumah.', quiz('rumah')),
    A('17:00', RUMAH, 'mandi', '🛁', 'Mandi Sore', 'Sudah sore, ayo mandi.', urut(mandi)),
    A('18:00', MALAM, 'salat', '🕌', 'Shalat Maghrib', 'Shalat Maghrib tiga rakaat di masjid bersama Ayah.', { type: 'urut', steps: shalat, side: true, with: 'ayah' }),
    A('18:20', MALAM, 'salat', '📖', 'Mengaji', 'Waktunya mengaji di masjid bersama Ayah.', { type: 'pilih', bank: 'hijaiyah', rounds: 5, with: 'ayah' }),
    A('18:45', MALAM, 'makan', '🍲', 'Makan Malam', 'Makan malam bersama keluarga.', quiz('makan')),
    A('19:15', MALAM, 'salat', '🕌', 'Shalat Isya', 'Shalat Isya empat rakaat di masjid bersama Ayah.', { type: 'urut', steps: shalat, side: true, with: 'ayah' }),
    A('19:30', MALAM, 'keluarga', '📚', 'Belajar Malam', 'Setelah shalat Isya, kita belajar sebentar bersama Bunda.', quiz('angka', 5)),
    A('20:00', MALAM, 'kamar', '🌙', 'Persiapan Tidur', 'Waktunya tidur. Ayo bersiap.', urut(tidur))
  ];

  var byName = {};
  routine.forEach(function (a) { byName[a.name] = a; });

  // A copy of a base activity, optionally with other values (such as a new time).
  function use(name, changes) {
    var a = {};
    for (var k in byName[name]) a[k] = byName[name][k];
    for (var c in changes) a[c] = changes[c];
    return a;
  }
  var morning = routine.filter(function (a) { return a.phase === SIAP || a.phase === JALAN; });
  var afterSchool = routine.filter(function (a) { return a.phase === RUMAH || a.phase === MALAM; });

  var upacara = A('07:10', SEKOLAH, 'gerbang', '🇮🇩', 'Upacara Bendera', 'Hari Senin kita upacara bendera.', quiz('bendera'));
  var infaq = A('11:35', 'Jumat di Masjid', 'salat', '🪙', 'Infaq Jumat', 'Hari Jumat kita berinfaq di masjid.', quiz('infaq'));

  // School lessons per day: [activity name or new activity, time]
  var lessons = {
    senin: ['Salam Pagi', upacara, ['Kelas Hijaiyah', '07:30'], ["Al-Qur'an & Hadis", '07:50'], 'Bahasa Indonesia', 'Matematika',
      'Wudhu Dhuha', 'Shalat Dhuha', 'Istirahat & Bekal', ['Sains', '09:45']],
    selasa: ['Salam Pagi', 'Senam Ceria', 'Kelas Hijaiyah', ['Bahasa Arab', '07:50'], 'Matematika',
      'Wudhu Dhuha', 'Shalat Dhuha', 'Istirahat & Bekal', ['Seni & Kreativitas', '09:45']],
    rabu: ['Salam Pagi', 'Senam Ceria', ["Al-Qur'an & Hadis", '07:30'], 'Bahasa Indonesia', 'Akidah Akhlak',
      'Wudhu Dhuha', 'Shalat Dhuha', 'Istirahat & Bekal', ['Sains', '09:45'], 'Bersih Lingkungan'],
    kamis: ['Salam Pagi', 'Senam Ceria', 'Kelas Hijaiyah', ['Bahasa Arab', '07:50'], 'Matematika',
      'Wudhu Dhuha', 'Shalat Dhuha', 'Istirahat & Bekal', ['Akidah Akhlak', '09:45'], 'Seni & Kreativitas'],
    sabtu: ['Salam Pagi', 'Senam Ceria', ['Seni & Kreativitas', '07:30'], ["Al-Qur'an & Hadis", '08:05'],
      'Wudhu Dhuha', 'Shalat Dhuha', 'Istirahat & Bekal', ['Bersih Lingkungan', '09:45']],
    minggu: ['Salam Pagi', 'Senam Ceria', ["Al-Qur'an & Hadis", '07:30'],
      'Wudhu Dhuha', 'Shalat Dhuha', 'Istirahat & Bekal', ['Bersih Lingkungan', '09:45']]
  };
  // Saturday and Sunday finish earlier.
  var homeTime = { minggu: ['10:30', '10:40'], sabtu: ['10:30', '10:40'] };

  var days = [['senin', 'Senin'], ['selasa', 'Selasa'], ['rabu', 'Rabu'], ['kamis', 'Kamis'], ['jumat', 'Jumat'], ['sabtu', 'Sabtu'], ['minggu', 'Minggu']]
    .map(function (d) { return { id: d[0], name: d[1] }; });

  // Friday is the weekly holiday, with the Friday prayer at the mosque.
  function holiday() {
    var JUMAT = 'Jumat di Masjid';
    function pagi(name) { return use(name, { phase: 'Pagi di Rumah' }); }
    return ['Bangun Tidur', 'Wudhu Subuh', 'Shalat Subuh'].map(pagi).concat([
      A('05:15', 'Pagi di Rumah', 'salat', '📖', 'Mengaji Jumat Pagi', 'Setelah Subuh kita mengaji di masjid. Membaca Surat Al-Kahfi di hari Jumat itu sunnah.', { type: 'pilih', bank: 'hijaiyah', rounds: 6, with: 'ayah' }),
      A('06:00', 'Libur di Rumah', 'keluarga', '🤸', 'Olahraga Pagi', 'Hari libur. Ayo olahraga bersama Bunda!', urut(senam)),
      use('Mandi Pagi', { time: '06:30', phase: 'Libur di Rumah' }),
      use('Sarapan', { time: '07:00', phase: 'Libur di Rumah' }),
      A('08:00', 'Libur di Rumah', 'keluarga', '🧹', 'Membantu Bersih Rumah', 'Ayo bantu Bunda membersihkan rumah.', quiz('rumah')),
      use('Shalat Dhuha', { time: '09:00', phase: 'Libur di Rumah', place: 'salat', with: 'ayah' }),
      A('10:00', 'Libur di Rumah', 'keluarga', '👵', 'Silaturahmi Keluarga', 'Hari ini kita bersilaturahmi.', quiz('silaturahmi')),
      A('11:15', JUMAT, 'mandi', '💧', 'Wudhu Jumat', 'Sebelum ke masjid, kita berwudhu.', urut(wudhu)),
      infaq,
      A('11:45', JUMAT, 'salat', '👂', 'Mendengarkan Khutbah', 'Khatib sedang berkhutbah. Bagaimana sikap kita?', { type: 'pilih', bank: 'khutbah', rounds: 3, with: 'ayah' }),
      A('12:00', JUMAT, 'salat', '🕌', 'Shalat Jumat', 'Shalat Jumat dua rakaat berjamaah di masjid.', masjid)
    ]).concat(afterSchool.filter(function (a) { return a.name !== 'Sampai di Rumah' && a.name !== 'Shalat Dzuhur'; }));
  }

  // A school day from the morning at home, through school, to bedtime.
  function schoolDay(school, leave, home) {
    return morning.concat(school,
      [use('Pulang Sekolah', { time: leave[0] }), use('Jalan Pulang', { time: leave[1] })], home || afterSchool);
  }

  function tkB(day) {
    var school = lessons[day].map(function (l) {
      if (typeof l === 'string') return use(l);
      return Array.isArray(l) ? use(l[0], { time: l[1] }) : l;
    });
    return schoolDay(school, homeTime[day] || ['11:00', '11:10']);
  }

  // ---- TK A: a shorter school day with one or two simple themes ------------
  var tkaNames = { 'Matematika': 'Mengenal Angka', 'Bahasa Indonesia': 'Mengenal Kata', 'Sains': 'Warna & Bentuk' };
  var tkaLessons = {
    minggu: ['Senam Ceria', ['Bahasa Arab', '07:50']],
    senin: [upacara, ['Kelas Hijaiyah', '07:30'], ['Sains', '09:45']],
    selasa: ['Senam Ceria', ['Bahasa Indonesia', '07:30'], ['Seni & Kreativitas', '09:45']],
    rabu: ['Senam Ceria', ["Al-Qur'an & Hadis", '07:30'], ['Bersih Lingkungan', '09:45']],
    kamis: ['Senam Ceria', ['Matematika', '07:30'], ['Akidah Akhlak', '09:45']],
    sabtu: ['Senam Ceria', ['Seni & Kreativitas', '07:30'], ['Bersih Lingkungan', '09:45']]
  };
  function tkA(day) {
    var school = ['Salam Pagi'].concat(tkaLessons[day], ['Wudhu Dhuha', 'Shalat Dhuha', 'Istirahat & Bekal']).map(function (l) {
      if (typeof l === 'string') return use(l);
      return Array.isArray(l) ? use(l[0], { time: l[1] }) : l;
    });
    return schoolDay(school, day === 'sabtu' || day === 'minggu' ? ['10:00', '10:10'] : ['10:15', '10:25']);
  }

  // ---- MI class 3-6 ---------------------------------------------------------
  // [name, icon, place] of each subject, following the MI subjects of KMA 1503/2025.
  var subjects = {
    quran: ["Al-Qur'an Hadis", '📗', 'mushola'], akidah: ['Akidah Akhlak', '💖', 'mushola'], fikih: ['Fikih', '🕌', 'mushola'],
    ski: ['Sejarah Kebudayaan Islam', '🐪', 'iqra'], arab: ['Bahasa Arab', '🗣️', 'iqra'], pancasila: ['Pendidikan Pancasila', '🦅', 'gerbang'],
    indonesia: ['Bahasa Indonesia', '🔤', 'angka'], mtk: ['Matematika', '🔢', 'angka'], ipas: ['IPAS', '🔬', 'taman'],
    inggris: ['Bahasa Inggris', '🔠', 'iqra'], pjok: ['PJOK', '🏃', 'gerbang'], seni: ['Seni Budaya', '🎨', 'taman'],
    koding: ['Koding & KA', '💻', 'angka'], muh: ['Kemuhammadiyahan', '🌞', 'iqra']
  };
  // Four lessons a day, three on Saturday. Saturday and Sunday are short days. 'x' is Koding in class 5-6.
  var miDays = {
    senin: ['mtk', 'indonesia', 'ipas', 'ski'],
    selasa: ['pjok', 'mtk', 'indonesia', 'arab'],
    rabu: ['ipas', 'pancasila', 'mtk', 'fikih'],
    kamis: ['indonesia', 'ipas', 'inggris', 'seni'],
    sabtu: ['mtk', 'indonesia', 'x'],
    minggu: ['quran', 'pancasila', 'akidah', 'muh']
  };
  function lesson(level, key, time) {
    var s = subjects[key];
    return A(time, SEKOLAH, s[2], s[1], s[0], 'Sekarang pelajaran ' + s[0] + '.', quiz(level + '.' + key, 4));
  }
  function mi(level, day) {
    var senior = level === 'mi5' || level === 'mi6';
    var keys = (miDays[day] || ['mtk']).map(function (k) { return k === 'x' ? (senior ? 'koding' : 'quran') : k; });
    if (day === 'jumat') return miHome(level, holiday(), keys[0]);
    var full = day !== 'sabtu' && day !== 'minggu';
    var first = day === 'senin' ? upacara : null;
    var times = first ? ['07:45', '08:15', '09:40', '10:50'] : ['07:10', '07:55', '09:40', full ? '10:50' : '10:20'];
    var tahfidz = A('07:05', SEKOLAH, 'mushola', '📿', 'Tahfidz Pagi',
      'Tahfidz pagi. Hafalan kelas ini: surat ' + LEVELS.tahfidz[level] + '. Setorkan juga kepada guru.', quiz(level + '.tahfidz', 4));
    var school = [use('Salam Pagi', { bank: 'mi.adab' }), tahfidz].concat(first ? [first] : [],
      keys.map(function (k, i) { return lesson(level, k, times[i]); }),
      [use('Wudhu Dhuha'), use('Shalat Dhuha'), use('Istirahat & Bekal')]);
    var home = null;
    if (full) {
      // Long days: Dzuhur is prayed at school and the afternoon at home starts later.
      school.push(use('Shalat Dzuhur', { time: '12:00', phase: SEKOLAH, place: 'mushola', with: 'guru', hello: 'Shalat Dzuhur berjamaah di masjid madrasah.' }));
      home = [
        use('Sampai di Rumah', { time: '12:45' }), use('Makan Siang', { time: '13:00' }), use('Tidur Siang', { time: '13:30' })
      ].concat(afterSchool.filter(function (a) { return a.time >= '15:00'; }));
    }
    return miHome(level, schoolDay(school, full ? ['12:20', '12:30'] : ['11:00', '11:10'], home), keys[0]);
  }
  // Reading at home follows the class, and the evening study repeats one subject of the day.
  function miHome(level, list, review) {
    return list.map(function (a) {
      var b = {};
      for (var k in a) b[k] = a[k];
      if (b.name === 'Ngaji Pagi' || b.name === 'Mengaji' || b.name === 'Mengaji Jumat Pagi') b.bank = level + '.quran';
      if (b.name === 'Belajar Malam') {
        b.bank = level + '.' + review;
        b.rounds = 4;
        b.hello = 'Setelah shalat Isya, kita mengulang pelajaran ' + subjects[review][0] + ' bersama Bunda.';
      }
      return b;
    });
  }

  // TK A repeats the TK B day with its own simpler question banks and shorter rounds.
  function easier(a) {
    var b = {};
    for (var k in a) b[k] = a[k];
    if (tkaNames[b.name]) b.name = tkaNames[b.name];
    if (b.type === 'pilih') {
      if (b.bank === 'angka') b.bank = 'tka.angka';
      else if (LEVELS.banks['tka.' + b.bank]) b.bank = 'tka.' + b.bank;
      b.rounds = Math.min(b.rounds, 3);
      b.easy = true;
    }
    if (b.type === 'urut') b.guide = true;
    return b;
  }

  // The circle time of the week's theme, with the project of the day from the RPPM.
  function themeTime(list, day, weekId) {
    var theme = LEVELS.themes.filter(function (t) { return t.id === weekId; })[0] || LEVELS.themes[0];
    var project = ['senin', 'selasa', 'rabu', 'kamis', 'sabtu'].indexOf(day);
    var hello = 'Tema minggu ini: ' + theme.title + '. ' +
      (project < 0 ? 'Ayo ulang lagi temanya.' : 'Proyek hari ini: ' + theme.projects[project] + '.');
    return list.concat(A('07:20', SEKOLAH, 'taman', '🌈', 'Tema: ' + theme.title, hello, quiz('tema.' + theme.id, 4)));
  }

  var RAKAAT = { 'Shalat Subuh': 2, 'Shalat Dhuha': 2, 'Shalat Jumat': 2, 'Shalat Dzuhur': 4, 'Shalat Ashar': 4, 'Shalat Maghrib': 3, 'Shalat Isya': 4 };

  // Who does the activity with the child. An empty list means the child manages alone.
  function together(a) {
    if (/Wudhu|Mandi|Tidur|Bangun|Istirahat|Sampai di Rumah|Jalan|Berangkat/.test(a.name)) return [];
    if (/Sarapan|Makan|Silaturahmi|Siapkan Tas/.test(a.name)) return ['bunda', 'ayah'];
    if (a.with === 'guru') return ['guru'];
    if (a.place === 'salat') return ['ayah'];
    return a.with === 'sendiri' ? [] : [a.with];
  }

  function routineFor(day, level, week) {
    level = level || 'tkb';
    var list;
    if (level.indexOf('mi') === 0) list = mi(level, day);
    else {
      list = day === 'jumat' ? holiday() : level === 'tka' ? tkA(day) : tkB(day);
      if (day !== 'jumat') list = themeTime(list, day, week);
      if (level === 'tka') list = list.map(easier);
    }
    // Progress is stored per level and day, so ids carry both.
    return withWudhu(list.slice().sort(function (a, b) { return a.time < b.time ? -1 : 1; })).map(function (a) {
      var copy = {};
      for (var k in a) copy[k] = a[k];
      if (AUTO[copy.name]) { copy.type = 'urut'; copy.steps = AUTO[copy.name]; delete copy.guide; }
      copy.id = level + '-' + day + '-' + a.time;
      if (RAKAAT[copy.name]) copy.rakaat = RAKAAT[copy.name];
      copy.bareng = together(copy);
      return copy;
    });
  }

  // Puts a wudhu just before every prayer that does not already have one since the last prayer.
  function withWudhu(list) {
    var out = [], suci = false;
    list.forEach(function (a) {
      if (/Wudhu/.test(a.name)) suci = true;
      if (RAKAAT[a.name]) {
        if (!suci) {
          var t = Number(a.time.slice(0, 2)) * 60 + Number(a.time.slice(3)) - 1;
          var time = ('0' + Math.floor(t / 60)).slice(-2) + ':' + ('0' + t % 60).slice(-2);
          var school = a.place === 'mushola';
          out.push({ time: time, phase: a.phase, place: school ? 'wudhu' : 'mandi', icon: '💧', name: a.name.replace('Shalat', 'Wudhu'),
            hello: 'Berwudhu sebelum shalat.', with: a.with, type: 'urut', steps: wudhu });
        }
        suci = false;
      }
      out.push(a);
    });
    return out;
  }

  for (var key in LEVELS.banks) banks[key] = (banks[key] || []).concat(LEVELS.banks[key]);

  return {
    levels: LEVELS.list, themes: LEVELS.themes, make: LEVELS.make, days: days, routineFor: routineFor,
    kids: kids, teachers: teachers, parents: parents, places: places,
    banks: banks, hijaiyah: hijaiyah, words: words, rubbish: rubbish
  };
})();
