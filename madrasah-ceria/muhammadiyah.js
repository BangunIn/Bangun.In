/*
 * Kemuhammadiyahan and Tahfidz Juz 30 for MI class 3 to 6.
 * The material and its split per class were written for this game; it is not the official
 * ISMUBA syllabus, so the ISMUBA teacher should review it.
 * Each line: question | picture or text | right answer | wrong | wrong
 */
(function () {
  'use strict';
  var add = LEVELS.add;

  add('mi3.muh', [
    'Pendiri Muhammadiyah…|🕌|KH. Ahmad Dahlan|KH. Hasyim Asy\'ari|Buya Hamka', 'Muhammadiyah berdiri di kota…|🏙️|Yogyakarta|Jakarta|Surabaya',
    'Muhammadiyah berdiri pada tahun…|📅|1912|1945|1928', 'Lambang Muhammadiyah bergambar…|🌞|Matahari|Bulan bintang|Pohon',
    'Nama kecil KH. Ahmad Dahlan…|🧒|Muhammad Darwis|Abdul Malik|Muhammad Yamin', 'Muhammadiyah artinya pengikut Nabi…|🤲|Muhammad|Ibrahim|Musa',
    'Sinar pada lambang matahari Muhammadiyah berjumlah…|🌞|12|5|8', 'Kampung tempat KH. Ahmad Dahlan tinggal…|🏘️|Kauman|Menteng|Ampel',
    'Sekolah Muhammadiyah mengajarkan ilmu agama dan…|📚|ilmu umum|sulap|tidak ada lagi', 'Sikap yang diteladani dari KH. Ahmad Dahlan…|⭐|Gemar menolong dan belajar|Suka marah|Malas'
  ]);
  add('mi4.muh', [
    'Organisasi perempuan Muhammadiyah…|🧕|Aisyiyah|Fatayat|Dharma Wanita', 'Istri KH. Ahmad Dahlan yang memimpin Aisyiyah…|🧕|Nyai Siti Walidah|R.A. Kartini|Cut Nyak Dien',
    'Aisyiyah berdiri pada tahun…|📅|1917|1945|1998', 'Surat yang mendorong KH. Ahmad Dahlan menyantuni anak yatim…|📖|Al-Ma\'un|Al-Fil|Al-Lahab',
    'Kepanduan milik Muhammadiyah…|🏕️|Hizbul Wathan|Palang Merah|Paskibra', 'Pencak silat milik Muhammadiyah…|🥋|Tapak Suci|Merpati Putih|Karate',
    'Contoh amal usaha Muhammadiyah…|🏥|Sekolah dan rumah sakit|Arena balap|Tempat judi', 'Organisasi pelajar Muhammadiyah disingkat…|🎒|IPM|OSIS|PMR',
    'Muhammadiyah mengajak beribadah sesuai…|📗|Al-Qur\'an dan Sunnah|kabar burung|kebiasaan tanpa dasar', 'KH. Ahmad Dahlan wafat pada tahun…|🕯️|1923|1965|1900'
  ]);
  add('mi5.muh', [
    'Pertemuan tertinggi Muhammadiyah disebut…|🏛️|Muktamar|Upacara|Rapor', 'Majelis Muhammadiyah yang membahas hukum agama…|⚖️|Majelis Tarjih|Majelis Olahraga|Majelis Dagang',
    'KH. Ahmad Dahlan ditetapkan sebagai…|🎖️|Pahlawan Nasional|Presiden|Panglima perang', 'Majalah resmi milik Muhammadiyah…|📰|Suara Muhammadiyah|Bobo|Si Kuncung',
    'Organisasi mahasiswa Muhammadiyah disingkat…|🎓|IMM|BEM saja|PMI', 'Organisasi putri muda Muhammadiyah…|🌸|Nasyiatul Aisyiyah|Muslimat|Kowani',
    'Jenderal yang pernah aktif di Hizbul Wathan…|🎖️|Jenderal Soedirman|Jenderal Ahmad Yani|Jenderal Nasution', 'Tokoh Muhammadiyah di BPUPKI…|📜|Ki Bagus Hadikusumo|Ki Hajar Dewantara saja|Sutan Sjahrir',
    'Gerakan amar ma\'ruf nahi mungkar berarti…|🧭|mengajak kebaikan dan mencegah keburukan|mengajak bertengkar|diam saja', 'Muhammadiyah lahir pada 18 November, bulannya…|📅|November|Agustus|Mei'
  ]);
  add('mi6.muh', [
    'Muhammadiyah disebut gerakan Islam, dakwah, dan…|🔄|tajdid (pembaruan)|dagang|perang', 'Tajdid artinya…|💡|pembaruan|penundaan|perpecahan',
    'Lagu mars Muhammadiyah berjudul…|🎵|Sang Surya|Halo-Halo Bandung|Maju Tak Gentar', 'Semboyan "Fastabiqul khairat" artinya…|🏁|berlomba-lomba dalam kebaikan|hidup hemat|rajin tidur',
    'PKU pada RS PKU Muhammadiyah berkaitan dengan…|🏥|menolong kesengsaraan umum|perdagangan|olahraga', 'Muktamar Muhammadiyah biasanya diadakan tiap…|📅|5 tahun|1 bulan|50 tahun',
    'Pimpinan tingkat pusat disebut…|🏢|Pimpinan Pusat|Pimpinan Ranting|Ketua RT', 'Pimpinan tingkat desa atau kelurahan disebut…|🏘️|Pimpinan Ranting|Pimpinan Wilayah|Pimpinan Pusat',
    'Rumah untuk mengasuh anak yatim disebut…|🏠|panti asuhan|pasar|terminal', 'Kader Muhammadiyah sebaiknya bersikap…|🤝|jujur, cerdas, dan suka menolong|sombong|acuh'
  ]);

  // ---- Tahfidz Juz 30 ------------------------------------------------------
  // [surah number, name, number of verses]
  var surahs = ('78,An-Naba\',40;79,An-Nazi\'at,46;80,\'Abasa,42;81,At-Takwir,29;82,Al-Infithar,19;83,Al-Muthaffifin,36;' +
    '84,Al-Insyiqaq,25;85,Al-Buruj,22;86,Ath-Thariq,17;87,Al-A\'la,19;88,Al-Ghasyiyah,26;89,Al-Fajr,30;90,Al-Balad,20;' +
    '91,Asy-Syams,15;92,Al-Lail,21;93,Adh-Dhuha,11;94,Al-Insyirah,8;95,At-Tin,8;96,Al-\'Alaq,19;97,Al-Qadr,5;' +
    '98,Al-Bayyinah,8;99,Az-Zalzalah,8;100,Al-\'Adiyat,11;101,Al-Qari\'ah,11;102,At-Takatsur,8;103,Al-\'Ashr,3;' +
    '104,Al-Humazah,9;105,Al-Fil,5;106,Quraisy,4;107,Al-Ma\'un,7;108,Al-Kautsar,3;109,Al-Kafirun,6;110,An-Nashr,3;' +
    '111,Al-Lahab,5;112,Al-Ikhlas,4;113,Al-Falaq,5;114,An-Nas,6').split(';').map(function (s) {
    var p = s.split(',');
    return { n: Number(p[0]), name: p[1], verses: Number(p[2]) };
  });
  // Memorisation starts from the short surahs at the end of the Juz.
  var range = { mi3: [105, 114], mi4: [99, 114], mi5: [89, 104], mi6: [78, 98] };

  function mix(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function question(s, kind) {
    var at = surahs.indexOf(s), others = surahs.filter(function (x) { return x !== s; });
    if (kind === 0) {
      return { q: 'Surat ' + s.name + ' terdiri dari berapa ayat?', show: '📖', a: String(s.verses), o: mix([[1, 2], [-1, 1], [-2, -1]])[0].map(function (d) { return String(s.verses + d); }) };
    }
    var step = kind === 1 ? 1 : -1, near = surahs[at + step];
    if (!near) { step = -step; near = surahs[at + step]; }
    var wrong = mix(others.filter(function (x) { return x !== near; })).slice(0, 2);
    return { q: (step > 0 ? 'Sesudah' : 'Sebelum') + ' surat ' + s.name + ' adalah surat…', show: '📖', a: near.name, o: wrong.map(function (x) { return x.name; }) };
  }
  Object.keys(range).forEach(function (level) {
    var own = surahs.filter(function (s) { return s.n >= range[level][0] && s.n <= range[level][1]; });
    LEVELS.make[level + '.tahfidz'] = function (rounds) {
      return mix(own).slice(0, rounds).map(function (s, i) { return question(s, i % 3); });
    };
  });
  LEVELS.tahfidz = {};
  Object.keys(range).forEach(function (level) {
    var name = function (n) { return surahs.filter(function (s) { return s.n === n; })[0].name; };
    LEVELS.tahfidz[level] = name(range[level][0]) + ' sampai ' + name(range[level][1]);
  });
})();
