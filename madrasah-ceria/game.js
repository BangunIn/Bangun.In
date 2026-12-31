/* Game flow: character selection, activities, progress and voice. */
(function () {
  'use strict';

  var STORE = 'madrasahCeria.v1';
  var PRAISE = ['Masya Allah, hebat!', 'Alhamdulillah, benar!', 'Keren!', 'Betul sekali!', 'Pintar sekali!', 'Mantap!',
    'Wah, jago!', 'Luar biasa!', 'Anak sholeh dan sholehah!', 'Hore, tepat!', 'Barakallah!', 'Bagus sekali!'];
  var RETRY = ['Ayo, coba lagi!', 'Sedikit lagi!', 'Tidak apa-apa, coba sekali lagi!', 'Kamu pasti bisa!', 'Pelan-pelan saja ya!'];

  var $ = function (id) { return document.getElementById(id); };
  var save = load();
  var current = null;   // running activity
  var near = null;
  var sound = true;
  var lastPhrase = '';
  var voice = null;
  var audio = null;

  function load() {
    var d = { level: 'tkb', week: '1-01', seen: {}, day: 'senin', kid: 0, teacher: 0, kidName: '', teacherName: '', done: {} };
    try {
      var s = JSON.parse(localStorage.getItem(STORE));
      for (var k in s) d[k] = s[k];
    } catch (e) { /* first visit or storage blocked */ }
    return d;
  }
  function persist() { try { localStorage.setItem(STORE, JSON.stringify(save)); } catch (e) { /* ignore */ } }

  // ---- helpers -------------------------------------------------------------

  function el(tag, text, parent, className) {
    var e = document.createElement(tag);
    if (tag === 'button') e.type = 'button';
    if (text !== undefined) e.textContent = text;
    if (className) e.className = className;
    if (parent) parent.appendChild(e);
    return e;
  }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pick(list) {
    var c = list.filter(function (x) { return x !== lastPhrase; });
    lastPhrase = c[Math.floor(Math.random() * c.length)];
    return lastPhrase;
  }
  function kidName() { return save.kidName || DATA.kids[save.kid].name; }
  function teacherName() { return save.teacherName || DATA.teachers[save.teacher].name; }

  // ---- sound ---------------------------------------------------------------

  var synth = window.speechSynthesis;
  function findVoice() {
    voice = (synth ? synth.getVoices() : []).filter(function (v) { return /^(id|in)([-_]|$)/i.test(v.lang); })[0] || null;
  }
  var speech = 0;       // counts sentences; a read-aloud stops when another one starts
  var lastTold = '';    // the instruction the "Ulangi" button repeats

  // done() runs when the sentence finishes; a timer covers browsers that never say so.
  function say(text, done) {
    speech++;
    // Without this the voice reads out the names of the emoji.
    text = text.replace(/[\u{1F000}-\u{1FAFF}\u2190-\u2BFF\uFE0F\u200D]/gu, '').trim();
    var finished = false, fallback;
    function end() {
      if (finished) return;
      finished = true;
      clearTimeout(fallback);
      if (done) done();
    }
    if (!synth || !sound) { if (done) setTimeout(end, 1800); return; }
    synth.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'id-ID';
    if (voice) u.voice = voice;
    u.rate = 0.9;
    u.pitch = 1.25;
    u.onend = u.onerror = end;
    say.keep = u; // stops some browsers from garbage-collecting it before 'end'
    synth.speak(u);
    if (done) {
      var limit = Date.now() + 15000;
      var check = function () {
        if (synth.speaking && Date.now() < limit) fallback = setTimeout(check, 300);
        else end();
      };
      fallback = setTimeout(check, 2500 + text.length * 110);
    }
  }
  // ---- children who cannot read yet ----------------------------------------

  function little() { return save.level.indexOf('tk') === 0; }

  // An instruction worth repeating.
  function tell(text) {
    lastTold = text;
    say(text);
  }

  // Says the sentence, then reads every choice while lighting up its button.
  function readAloud(intro, buttons) {
    lastTold = intro;
    function mark(on) { buttons.forEach(function (b, i) { b.classList.toggle('speaking', i === on); }); }
    function step(n) {
      mark(n);
      if (n >= buttons.length) return;
      var mine;
      say((n ? 'atau, ' : '') + buttons[n].textContent, function () {
        // Stop when something else was said or the card was closed.
        if (speech !== mine || !buttons[n].isConnected || $('panel').hidden) { mark(-1); return; }
        step(n + 1);
      });
      mine = speech;
    }
    mark(-1);
    var first;
    say(intro, function () { if (speech === first && !$('panel').hidden) step(0); });
    first = speech;
  }

  // A speaker button on a card, for hearing it once more.
  function againButton(p, fn) {
    el('button', '🔊 Dengar lagi', p, 'again').addEventListener('click', fn);
  }

  function jingle(freqs) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !sound) return;
    audio = audio || new AC();
    if (audio.state === 'suspended') audio.resume();
    freqs.forEach(function (f, i) {
      var at = audio.currentTime + i * 0.09, o = audio.createOscillator(), g = audio.createGain();
      o.type = 'square';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.06, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.18);
      o.connect(g); g.connect(audio.destination);
      o.start(at); o.stop(at + 0.2);
    });
  }
  function popup(text) {
    var p = $('popup');
    p.textContent = text;
    p.classList.remove('show');
    void p.offsetWidth; // restart the animation
    p.classList.add('show');
  }
  function talk(text) { $('talk').textContent = !text ? '' : companion ? speakerName() + ': ' + text : text; }

  // ---- daily routine -------------------------------------------------------

  var routine = DATA.routineFor(save.day, save.level, save.week);

  function levelName() { return DATA.levels.filter(function (l) { return l.id === save.level; })[0].name; }
  // MI pupils are taller than kindergarten children.
  function sized(look) {
    var scale = { tka: 0.9, tkb: 1, mi3: 1.06, mi4: 1.1, mi5: 1.14, mi6: 1.18 }[save.level];
    var copy = {};
    for (var k in look) copy[k] = look[k];
    copy.scale = scale;
    return copy;
  }
  function dayName() { return DATA.days.filter(function (d) { return d.id === save.day; })[0].name; }
  function setDay(id) {
    save.day = id;
    routine = DATA.routineFor(id, save.level, save.week);
    persist();
    showResume();
  }
  // "Lanjutkan" is offered when the chosen day is partly done.
  function showResume() {
    var next = goal(), started = routine.some(function (a) { return save.done[a.id]; });
    $('resume').hidden = !(next && started);
    if (next) $('resume').textContent = '⏩ Lanjutkan dari ' + next.name;
  }
  // Weekly themes are only for kindergarten.
  function showWeek() { $('weekRow').hidden = save.level.indexOf('tk') !== 0; }
  function weekPicker(select) {
    DATA.themes.forEach(function (t) {
      var o = el('option', 'Sem. ' + t.semester + ' · Minggu ' + t.week + ': ' + t.title, select);
      o.value = t.id;
    });
    select.value = save.week;
    select.addEventListener('change', function () {
      save.week = select.value;
      setDay(save.day);
    });
    showWeek();
  }
  function levelButtons(parent) {
    DATA.levels.forEach(function (l) {
      var b = el('button', l.name, parent);
      b.setAttribute('aria-pressed', String(l.id === save.level));
      b.addEventListener('click', function () {
        save.level = l.id;
        setDay(save.day);
        showWeek();
        Array.prototype.forEach.call(parent.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
  }
  // A row of day buttons; 'chosen' runs after the day changes.
  function dayButtons(parent, chosen) {
    var row = el('div', undefined, parent, 'days');
    DATA.days.forEach(function (d) {
      var b = el('button', d.name, row);
      b.setAttribute('aria-pressed', String(d.id === save.day));
      b.addEventListener('click', function () {
        setDay(d.id);
        Array.prototype.forEach.call(row.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        if (chosen) chosen();
      });
    });
    return row;
  }
  // Move to another day and start it from the first unfinished activity.
  function startDay(id) {
    setDay(id);
    hud();
    closePanel();
    World.goTo((goal() || routine[0]).place);
    announce();
  }
  // Who speaks: the first adult sharing the activity, or nobody when the child is alone.
  var companion = null;
  var cardNo = 0; // changes whenever a card opens or closes, so old timers stop

  function goal() { return routine.filter(function (a) { return !save.done[a.id]; })[0] || null; }
  function speakerName() { return companion === 'guru' ? teacherName() : DATA.parents[companion].name; }
  function adultLook(who) { return who === 'guru' ? DATA.teachers[save.teacher].look : DATA.parents[who].look; }
  function minutes(time) { var t = time.split(':'); return Number(t[0]) * 60 + Number(t[1]); }

  // Moves the game clock, sky and companion to the given activity.
  function setTime(a) {
    $('clock').textContent = '📅 ' + dayName() + ' · ' + a.phase;
    World.sky(minutes(a.time) / 60);
    companion = a.bareng[0] || null;
  }

  // Seats the child and places the adults who share the activity, the way it is really done.
  function stage(a) {
    var at = World.spot(a.place), child = null, list = [], together = false;
    function who(i, o) { if (a.bareng[i]) { o.look = adultLook(a.bareng[i]); list.push(o); } }
    var praying = !!a.rakaat, side = Math.PI / 2 * 0.8;
    if (a.place === 'makan') {
      // Everyone eats sitting at the table, with the right hand.
      child = { x: 5.35, z: 41.3, sit: 0.74 };
      who(0, { x: 7.3, z: 42.3, turn: -1.2, sit: 0.74, stool: true, pose: 'suap', thing: 'sendok' });
      who(1, { x: 6.65, z: 41.3, sit: 0.74, pose: 'suap', thing: 'sendok' });
    } else if (praying) {
      var girl = !!DATA.kids[save.kid].look.hijab;
      var woman = a.bareng[0] && !!adultLook(a.bareng[0]).hijab;
      // Step in from the doorway so the whole row is inside the mosque.
      at = { x: at.x, z: at.z - 0.6 };
      World.place({ x: at.x, z: at.z, turn: side });
      if (woman && !girl) {
        // A woman does not lead a boy in prayer: the teacher only sits by and watches.
        who(0, { x: at.x - 1.3, z: at.z - 0.3, turn: side, sit: 'lantai', pose: 'duduk' });
      } else {
        // A girl stands behind a man who leads; otherwise the child stands at the leader's right.
        who(0, girl && !woman ? { x: at.x + 1.1, z: at.z + 0.35, turn: side, pose: 'berdiri' }
          : { x: at.x + 0.25, z: at.z - 0.95, turn: side, pose: 'berdiri' });
        together = true;
      }
    } else if (a.name === 'Belajar Malam' || a.name === 'Silaturahmi Keluarga') {
      child = { x: -7.0, z: 41.85, sit: 0.8 };
      who(0, { x: -6.1, z: 41.85, sit: 0.8, pose: 'doa' });
      who(1, { x: -7.85, z: 41.85, sit: 0.8, pose: 'doa' });
    } else if ((a.place === 'salat' || a.place === 'mushola') && a.name !== 'Infaq Jumat') {
      // Reciting and listening at the mosque is done sitting on the floor.
      var reads = lookFor(a)[1];
      child = { x: at.x, z: at.z, sit: 'lantai' };
      who(0, { x: at.x - 1.2, z: at.z - 0.2, turn: 0.4, sit: 'lantai', pose: 'duduk', thing: reads });
    } else if (/Salam Pagi|Siapkan Tas|Pulang Sekolah/.test(a.name)) {
      // Greeting and saying goodbye face to face, close enough to kiss the hand.
      child = { x: at.x, z: at.z, turn: -1.05 };
      who(0, { x: at.x - 1.0, z: at.z, turn: 1.05, pose: 'sodor' });
      who(1, { x: at.x - 1.9, z: at.z - 0.5, turn: 1.05 });
      current.face = child.turn;
    } else if (a.place === 'iqra' || a.place === 'angka' || a.place === 'kantin') {
      child = { x: at.x, z: at.z, turn: 0.65, sit: 0.74, stool: true };
      who(0, { x: at.x - 1.9, z: at.z - 0.4, turn: 0.5 });
    } else {
      var room = a.place === 'keluarga';
      who(0, { x: at.x - (room ? 1.4 : 1.9), z: at.z - 0.3, turn: 0.4 });
      who(1, { x: at.x + 1.4, z: at.z - 0.3, turn: -0.4 });
      // Exercise is done along with the child.
      together = /Senam|Olahraga/.test(a.name);
    }
    if (child) World.place(child);
    World.company(list, together);
  }

  // Some movements belong somewhere else than where the activity started.
  function goSpot(spot) {
    var room = World.spot('kamar'), bath = World.spot('mandi'), bunda = adultLook('bunda');
    var here = { kamar: { x: room.x, z: room.z }, mandi: { x: bath.x, z: bath.z }, kasur: { x: room.x, z: room.z - 1.6, turn: 0.9, sit: 0.74 },
      teras: { x: -0.5, z: 47, turn: 1.05 }, salim: { x: -7.3, z: 38.7, turn: 1.05 } }[spot];
    World.place(here);
    // Mother answers the greeting at the door and takes the child's hand in the morning.
    World.company(spot === 'salim' ? [{ look: bunda, x: -6.3, z: 38.7, turn: -1.05, pose: 'sodor' }] :
      spot === 'teras' ? [{ look: bunda, x: 0.7, z: 47, turn: -1.05, pose: 'sapa' }] : []);
    return here;
  }

  // Only the arrow shows where to go next; the child walks there at their own pace.
  function announce() {
    var a = goal();
    if (!a) { World.goal(null); return; }
    setTime(a);
    World.goal(a.place);
    talk('');
    lastTold = '';
    if (a.asleep) lieDown(a);
  }

  // The day starts in bed: the child cannot walk until woken.
  function lieDown(a) {
    World.bed(a.place, 'tidur');
    offer(a);
  }

  // [pose, thing, sit] for the picture of an activity.
  function pictureOf(a) {
    if (a.rakaat) return ['takbir'];
    if (/Wudhu/.test(a.name)) return ['cuci', 'air'];
    if (/Mandi/.test(a.name)) return ['siram', 'gayung'];
    if (/Bangun/.test(a.name)) return ['senang'];
    if (/Tidur/.test(a.name)) return ['tidur'];
    if (/Sarapan|Makan|Istirahat/.test(a.name)) return ['suap', 'sendok', 0.74];
    if (/Ngaji|Mengaji|Qur|Tahfidz|Hijaiyah/.test(a.name)) return ['duduk', 'quran'];
    if (/Senam|Olahraga/.test(a.name)) return ['senang'];
    if (a.type === 'sampah') return ['kaki'];
    if (/Sampai di Rumah|Upacara/.test(a.name)) return ['sapa'];
    var look = lookFor(a);
    return [look[0] || 'berdiri', look[1] || 'buku'];
  }
  var pictures = {};
  // The picture button that appears on arrival; one tap starts the activity.
  function offer(a) {
    near = a;
    var look = pictureOf(a), child = sized(DATA.kids[save.kid].look);
    var key = [save.kid, save.level].concat(look).join('|');
    pictures[key] = pictures[key] || World.portrait(child, { pose: look[0], thing: look[1], sit: look[2] });
    var b = $('enter');
    b.textContent = '';
    b.hidden = false;
    var img = el('img', undefined, b);
    img.alt = '';
    img.src = pictures[key];
    el('span', a.name, b);
    tell(a.name);
  }

  // ---- selection screen ----------------------------------------------------

  function cards(boxId, list, key, nameKey, inputId) {
    var box = $(boxId), input = $(inputId);
    list.forEach(function (c, i) {
      var b = el('button', undefined, box, 'card');
      var img = el('img', undefined, b);
      img.alt = '';
      img.src = World.portrait(c.look);
      el('span', c.name, b);
      b.setAttribute('aria-pressed', String(save[key] === i));
      b.addEventListener('click', function () {
        save[key] = i;
        Array.prototype.forEach.call(box.children, function (x, j) { x.setAttribute('aria-pressed', String(i === j)); });
        input.placeholder = c.name;
      });
    });
    input.placeholder = list[save[key]].name;
    input.value = save[nameKey];
    input.addEventListener('input', function () { save[nameKey] = input.value.trim(); });
  }

  // ---- HUD and panels ------------------------------------------------------

  function hud() {
    var n = routine.filter(function (a) { return save.done[a.id]; }).length;
    $('who').textContent = '🧒 ' + kidName() + ' · ' + levelName();
    $('stars').textContent = '⭐ ' + n + '/' + routine.length;
  }
  function openPanel(tall) {
    var p = $('panel');
    cardNo++;
    p.textContent = '';
    p.className = 'sheet' + (tall ? ' tall' : '');
    p.hidden = false;
    $('talk').textContent = '';
    $('enter').hidden = true;
    var x = el('button', '✕', p, 'close');
    x.addEventListener('click', closePanel);
    return p;
  }
  function closePanel() {
    cardNo++;
    $('panel').hidden = true;
    speech++;
    if (synth) synth.cancel();
    World.scatter([]);
    current = null;
    near = null;
    if (!$('hud').hidden) {
      World.leave();
      var next = goal();
      if (next && next.asleep) { setTime(next); lieDown(next); }
    }
  }

  function schedule() {
    var p = openPanel(true);
    World.freeze(true);
    el('h3', '🗓️ Jadwal ' + levelName() + ' · Hari ' + dayName(), p);
    dayButtons(p, function () { startDay(save.day); schedule(); });
    var list = el('div', undefined, p, 'list');
    var phase = '', next = goal();
    routine.forEach(function (a) {
      if (a.phase !== phase) { phase = a.phase; el('h4', phase, list); }
      var b = el('button', a.icon + ' ' + a.name + (save.done[a.id] ? '  ⭐' : ''), list, a === next ? 'now' : '');
      b.addEventListener('click', function () { begin(a); });
    });
    el('button', '🔄 Mulai hari baru', p).addEventListener('click', function () {
      routine.forEach(function (a) { delete save.done[a.id]; });
      startDay(save.day);
    });
  }

  var CP = [
    ['Wudhu, shalat, mengaji, Al-Qur’an, akidah akhlak, doa harian', 'Nilai Agama dan Budi Pekerti', 'Cinta Allah dan Rasul-Nya'],
    ['Bangun, mandi, merapikan, adab', 'Jati Diri', 'Cinta diri dan sesama'],
    ['Bahasa Indonesia, matematika, Bahasa Arab, hijaiyah', 'Dasar Literasi dan Matematika', 'Cinta ilmu'],
    ['Taman sains, memilah sampah', 'Dasar Sains dan Teknologi', 'Cinta lingkungan'],
    ['Senam dan seni', 'Jati Diri; Dasar Seni', 'Cinta diri dan sesama'],
    ['Salam pagi, bendera, membantu keluarga', 'Jati Diri; Nilai Agama dan Budi Pekerti', 'Cinta tanah air dan sesama']
  ];

  function aboutPanel() {
    var p = openPanel(true);
    el('h3', 'Untuk Guru & Orang Tua', p);
    el('p', 'Acuan TK A dan TK B: Capaian Pembelajaran Fase Fondasi, serta untuk RA: KMA 1503 Tahun 2025 dengan pembelajaran mendalam dan Kurikulum Berbasis Cinta. Pemetaan di bawah disusun oleh pembuat game, bukan dokumen resmi. Mohon ditinjau guru sebelum dipakai di kelas.', p);
    var table = el('table', undefined, p);
    var head = el('tr', undefined, table);
    ['Kegiatan', 'Elemen CP', 'Panca Cinta'].forEach(function (h) { el('th', h, head); });
    CP.forEach(function (s) {
      var tr = el('tr', undefined, table);
      s.forEach(function (c) { el('td', c, tr); });
    });
    el('p', 'MI kelas 3 sampai 6: mata pelajaran mengikuti struktur MI di KMA 1503 Tahun 2025 (SKI, IPAS, dan Bahasa Inggris mulai kelas 3; Koding dan Kecerdasan Artifisial pilihan di kelas 5 dan 6). Pembagian materi per kelas, soal, dan jadwalnya disusun oleh pembuat game, bukan jadwal atau buku resmi. Guru dapat mengubah soal di berkas levels.js. Kemuhammadiyahan dan Tahfidz Juz 30 (hafalan dibagi per kelas, mulai dari surat pendek) juga disusun untuk game ini, bukan silabus ISMUBA resmi; game tidak bisa menilai bacaan, jadi setoran hafalan tetap kepada guru.', p);
    el('p', 'Tema mingguan TK, judul dan proyek hariannya, mengikuti RPPM TK B 2025 semester 1 dan 2 dari PAUD Jateng (www.paud.id); soalnya dibuat untuk game ini. Urutan kegiatan hanya contoh; ubah di berkas data.js. Dampingi anak saat bermain, lalu praktikkan langsung: wudhu, shalat, memilah sampah, dan adab makan. Lafaz dan huruf hijaiyah tetap perlu dicontohkan guru, karena suara perangkat tidak setepat bacaan guru.', p);
  }

  // ---- activities ----------------------------------------------------------

  // Takes questions not asked before; starts over once the bank is used up.
  function fresh(bank, n) {
    var all = DATA.banks[bank];
    var key = function (q) { return q.q + '|' + q.show + '|' + q.a; };
    var seen = save.seen[bank] || [];
    var chosen = shuffle(all.filter(function (q) { return seen.indexOf(key(q)) < 0; })).slice(0, n);
    if (chosen.length < n) {
      seen = [];
      chosen = chosen.concat(shuffle(all.filter(function (q) { return chosen.indexOf(q) < 0; })).slice(0, n - chosen.length));
    }
    save.seen[bank] = seen.concat(chosen.map(key));
    persist();
    return chosen;
  }

  // [pose, thing] that fits an activity without its own movements.
  function lookFor(a) {
    var n = a.name;
    if (/Sarapan|Makan|Istirahat/.test(n)) return ['suap', 'sendok'];
    if (/Ngaji|Mengaji|Qur|Tahfidz|Hijaiyah/.test(n)) return ['duduk', 'quran'];
    if (/Khutbah/.test(n)) return ['duduk'];
    if (/Infaq/.test(n)) return ['sodor', 'koin'];
    if (/Berangkat|Pulang|Siapkan Tas/.test(n)) return [null, 'ransel'];
    if (/Salam|Silaturahmi/.test(n)) return ['sapa'];
    if (a.phase === 'Di Sekolah' || /Belajar/.test(n)) return ['pegang', 'buku'];
    return [null];
  }
  function showLook() {
    var look = lookFor(current.s);
    World.pose(look[0], false, look[1]);
  }

  function questions(a) {
    if (DATA.make[a.bank]) return DATA.make[a.bank](a.rounds);
    if (DATA.banks[a.bank]) return fresh(a.bank, a.rounds);
    var list = [];
    if (a.bank === 'hijaiyah') {
      shuffle(a.easy ? DATA.hijaiyah.slice(0, 8) : DATA.hijaiyah).slice(0, a.rounds).forEach(function (h) {
        var others = shuffle(DATA.hijaiyah.filter(function (x) { return x !== h; })).slice(0, 2);
        list.push({ q: 'Ini huruf apa?', show: h[0], a: h[1], o: others.map(function (x) { return x[1]; }), after: 'Huruf ' + h[1] });
      });
    } else {
      shuffle(DATA.words).slice(0, 2).forEach(function (w) {
        var others = shuffle(DATA.words.filter(function (x) { return x !== w; })).slice(0, 2);
        list.push({ q: w[1] + ' diawali huruf apa?', show: w[2], a: w[0], o: others.map(function (x) { return x[0]; }) });
      });
      var things = ['🍎', '⭐', '🐟', '🎈', '🌷'];
      shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, a.rounds - 2).forEach(function (n, i) {
        list.push({ q: 'Ada berapa? Ayo hitung!', show: things[i].repeat(n), a: String(n), o: [String(n + 1), String(n - 1)] });
      });
    }
    return list;
  }

  function begin(a) {
    $('panel').hidden = true;
    $('enter').hidden = true;
    World.scatter([]);
    World.leave();
    current = { id: a.id, s: a, i: 0, mistakes: 0, locked: false };
    setTime(a);
    World.goal(a.place);
    if (a.type === 'sampah') { litterHunt(a); return; }
    if (a.asleep) World.bed(a.place, 'tidur'); else World.enter(a.place);
    if (a.type === 'urut') {
      current.total = a.steps.length;
      if (!a.asleep) stage(a);
      // Coming home starts at the front door, not in the bedroom.
      if (a.steps[0][5] === 'teras') goSpot('teras');
      autoplay();
    } else {
      stage(a);
      showLook();
      current.list = questions(a);
      current.total = current.list.length;
      quiz(true);
    }
  }

  // Runs fn only if the same activity is still open.
  function later(fn) {
    var a = current;
    return function () { setTimeout(function () { if (current === a) fn(); }, 900); };
  }

  function wrong(button) {
    current.mistakes++;
    button.classList.remove('wrong');
    void button.offsetWidth;
    button.classList.add('wrong');
    var r = pick(RETRY);
    current.note.textContent = '💪 ' + r;
    jingle([330, 262]);
    say(r);
  }

  function quiz(first) {
    var q = current.list[current.i];
    var p = openPanel();
    el('h3', current.s.icon + ' ' + current.s.name + ' · ' + (current.i + 1) + '/' + current.total, p);
    el('div', q.q, p);
    el('div', q.show, p, 'show');
    var row = el('div', undefined, p, 'row');
    var choices = [];
    // The youngest get two choices.
    shuffle([q.a].concat(current.s.easy ? shuffle(q.o).slice(0, 1) : q.o)).forEach(function (option) {
      var b = el('button', option, row);
      choices.push(b);
      b.addEventListener('click', function () {
        if (current.locked) return;
        if (option !== q.a) { wrong(b); return; }
        current.locked = true;
        b.classList.add('right');
        var praise = pick(PRAISE);
        popup('🎉 ' + praise);
        jingle([523, 659, 784, 1047]);
        World.pose('senang');
        say((q.after ? q.after + '. ' : '') + praise, later(function () {
          current.locked = false;
          showLook();
          if (++current.i < current.total) quiz(); else finish();
        }));
      });
    });
    current.note = el('p', '', p, 'done');
    var intro = first ? current.s.hello + ' ' + q.q : q.q;
    againButton(p, function () { if (little()) readAloud(q.q, choices); else say(q.q); });
    if (little()) readAloud(intro, choices); else say(intro);
  }

  // Every movement of an activity in order; a prayer gets all of its rakaat.
  function movements(a) {
    if (!a.rakaat) return a.steps;
    var closing = a.steps.slice(-2), list = a.steps.slice(0, -2);
    for (var r = 2; r <= a.rakaat; r++) {
      var head = 'Rakaat ' + r + '. ';
      list.push(['📖', head + 'Al-Fatihah' + (r === 2 ? ' dan surat' : ''), 'sedekap'], ['🙇', head + 'Rukuk', 'ruku'], ['🧍', head + "I'tidal", 'berdiri'],
        ['⬇️', head + 'Sujud pertama', 'sujud'], ['🧎', head + 'Duduk antara dua sujud', 'duduk'], ['⏬', head + 'Sujud kedua', 'sujud']);
      if (r === 2 && a.rakaat > 2) list.push(['☝️', 'Tasyahud awal', 'tasyahud', '', 'telunjuk']);
    }
    return list.concat(closing);
  }

  // Plays a routine by itself, one movement after another, naming each one.
  function autoplay() {
    var s = current.s, steps = movements(s);
    var p = openPanel(), card = cardNo;
    // A low bar, so the movement above stays visible.
    p.classList.add('moves');
    var icon = el('div', '', p, 'show'), label = el('div', '', p, 'now'), note = el('p', '', p, 'done');
    var i = 0;
    function next() {
      // Closed, or another card took its place.
      if (card !== cardNo) return;
      if (i >= steps.length) {
        var praise = pick(PRAISE);
        popup('🎉 ' + praise);
        jingle([523, 659, 784, 1047]);
        setTimeout(function () { if (card === cardNo) finish(); }, 1200);
        return;
      }
      var step = steps[i++];
      var here = step[5] ? goSpot(step[5]) : null;
      World.pose(step[2], s.side, step[4]);
      // Stay turned towards the person or the thing there.
      if (here ? here.turn : current.face) World.turn(here ? here.turn : current.face);
      // Waking up: pray sitting on the bed, then tidy it.
      if (s.asleep && i <= 2) World.bed(s.place, i === 1 ? 'duduk' : 'rapikan');
      icon.textContent = step[0];
      label.textContent = step[1];
      note.textContent = step[3] ? '🤲 ' + step[3] : '';
      jingle([523]);
      var started = Date.now(), moved = false;
      lastTold = step[1] + (step[3] ? '. ' + step[3] : '');
      say(lastTold, function () {
        if (moved) return;
        moved = true;
        // Long enough to watch the movement, also with the sound off.
        setTimeout(next, Math.max(400, 2200 - (Date.now() - started)));
      });
    }
    next();
  }

  function litterHunt(s) {
    World.toYard();
    var items = shuffle(DATA.rubbish).slice(0, 6);
    current.total = items.length;
    World.scatter(items);
    talk(s.hello + ' (' + items.length + ' sampah)');
    tell(s.hello + (little() ? ' Ketuk sampahnya, supaya kamu berjalan ke sana.' : ''));
  }

  function sortItem(item, left) {
    World.freeze(true);
    var p = openPanel();
    el('h3', '♻️ ' + item.n, p);
    el('div', item.e, p, 'show');
    el('div', 'Masuk tempat sampah yang mana?', p);
    var row = el('div', undefined, p, 'row');
    var locked = false;
    var bins = [];
    [['🟢 Organik', true], ['🟡 Anorganik', false]].forEach(function (bin) {
      var b = el('button', bin[0], row);
      bins.push(b);
      b.addEventListener('click', function () {
        if (locked) return;
        if (bin[1] !== item.organic) { wrong(b); return; }
        locked = true;
        b.classList.add('right');
        var praise = pick(PRAISE);
        popup('🎉 ' + praise);
        jingle([523, 659, 784]);
        say(praise, later(function () {
          if (!left) { finish(); return; }
          $('panel').hidden = true;
          World.freeze(false);
          talk('Masih ' + left + ' sampah lagi!');
        }));
      });
    });
    current.note = el('p', '', p, 'done');
    // Closing the card ends the whole hunt, so no litter is left half sorted.
    var ask = item.n + '. Masuk tempat sampah yang mana?';
    function hear() { if (little()) readAloud(ask, bins); else say(ask); }
    againButton(p, hear);
    hear();
  }

  function finish() {
    var a = current.s;
    var stars = current.mistakes === 0 ? 3 : current.mistakes <= 2 ? 2 : 1;
    save.done[a.id] = stars;
    persist();
    hud();
    var next = goal();
    var p = openPanel(), card = cardNo;
    el('div', '⭐'.repeat(stars), p, 'show');
    el('h3', next ? 'Hebat, ' + kidName() + '! ' + a.name + ' selesai.' : '🏆 Alhamdulillah, semua kegiatan hari ' + dayName() + ' selesai, ' + kidName() + '!', p);
    current = null;
    World.pose(a.steps && a.steps[a.steps.length - 1][2] === 'tidur' ? 'tidur' : 'senang');
    jingle([523, 659, 784, 1047, 784, 1047]);
    if (next) {
      p.querySelector('.close').addEventListener('click', announce);
      tell('Hebat!');
      setTimeout(function () { if (card === cardNo) { closePanel(); announce(); } }, 2200);
      return;
    }
    var row = el('div', undefined, p, 'row');
    var index = DATA.days.map(function (d) { return d.id; }).indexOf(save.day);
    var tomorrow = DATA.days[(index + 1) % DATA.days.length];
    el('button', '🌅 Lanjut ke hari ' + tomorrow.name, row, little() ? 'hint' : '').addEventListener('click', function () {
      // A new week starts clean.
      DATA.routineFor(tomorrow.id, save.level, save.week).forEach(function (x) { delete save.done[x.id]; });
      startDay(tomorrow.id);
    });
    tell('Alhamdulillah, semua kegiatan hari ini selesai. Selamat tidur!');
  }

  // ---- start ---------------------------------------------------------------

  // A new start always begins in bed; resuming keeps the stars earned so far.
  function play(resume) {
    if (!resume) routine.forEach(function (a) { delete save.done[a.id]; });
    persist();
    // Bigger buttons, pointing fingers and the repeat button for kindergarten.
    document.body.classList.toggle('little', little());
    var friends = DATA.kids.filter(function (k, i) { return i !== save.kid; }).slice(0, 4).map(function (k) { return sized(k.look); });
    World.spawn(sized(DATA.kids[save.kid].look), DATA.teachers[save.teacher].look, friends);
    $('start').hidden = true;
    $('hud').hidden = false;
    hud();
    World.leave();
    World.goTo((goal() || routine[0]).place);
    announce();
  }

  if (!window.THREE) { document.body.textContent = 'Pustaka 3D gagal dimuat.'; return; }
  try {
    World.init($('view'), DATA.places);
    levelButtons($('levels'));
    weekPicker($('week'));
    dayButtons($('days'));
    cards('kids', DATA.kids, 'kid', 'kidName', 'kidName');
    cards('teachers', DATA.teachers, 'teacher', 'teacherName', 'teacherName');
  } catch (e) {
    $('start').textContent = 'Maaf, perangkat ini tidak bisa menampilkan grafis 3D (WebGL).';
    throw e;
  }

  // Arriving at the place the arrow leads to shows the picture of what to do there.
  World.on('near', function (id) {
    if (current) return;
    var next = goal();
    if (next && next.place === id) offer(next);
    else { near = null; $('enter').hidden = true; }
  });
  World.on('litter', function (item, left) { sortItem(item, left); });
  function hopSound(started) { if (started) jingle([392, 659]); }
  World.on('walk', function (on) { $('jump').hidden = !on; });
  World.on('jumped', hopSound);

  $('play').addEventListener('click', function () { play(false); });
  $('resume').addEventListener('click', function () { play(true); });
  showResume();
  $('about').addEventListener('click', aboutPanel);
  $('enter').addEventListener('click', function () { if (near) begin(near); });
  $('mapBtn').addEventListener('click', function () {
    World.scatter([]);
    current = null;
    schedule();
  });
  $('zoomIn').addEventListener('click', function () { World.zoom(1 / 1.25); this.blur(); });
  $('zoomOut').addEventListener('click', function () { World.zoom(1.25); this.blur(); });
  // pointerdown, not click, so the hop starts the moment a finger touches the button.
  $('jump').addEventListener('pointerdown', function (e) { e.preventDefault(); hopSound(World.jump()); });
  // Lift the 3D picture above whatever card is open, so the child stays in view.
  if (window.ResizeObserver) new ResizeObserver(function () {
    var height = $('panel').offsetHeight;
    World.cover(height);
    // The cards have their own speaker button; the round one would be half hidden.
    $('repeat').style.visibility = height ? 'hidden' : '';
  }).observe($('panel'));
  $('repeat').addEventListener('click', function () { say(lastTold); this.blur(); });
  $('soundBtn').addEventListener('click', function () {
    sound = !sound;
    this.textContent = sound ? '🔊' : '🔇';
    if (!sound && synth) synth.cancel();
    this.blur();
  });
  $('homeBtn').addEventListener('click', function () {
    closePanel();
    World.freeze(true);
    $('hud').hidden = true;
    $('start').hidden = false;
    showResume();
  });
  if (synth) { synth.onvoiceschanged = findVoice; findVoice(); }

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
