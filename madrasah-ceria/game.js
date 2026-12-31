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
  function talk(text) { $('talk').textContent = !text ? '' : companion === 'sendiri' ? text : speakerName() + ': ' + text; }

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
    if (next) $('resume').textContent = '⏩ Lanjutkan dari ' + next.time + ' ' + next.name;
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
  var companion = 'guru';

  function goal() { return routine.filter(function (a) { return !save.done[a.id]; })[0] || null; }
  function speakerName() { return companion === 'guru' ? teacherName() : DATA.parents[companion].name; }
  function minutes(time) { var t = time.split(':'); return Number(t[0]) * 60 + Number(t[1]); }

  // Moves the game clock, sky and companion to the given activity.
  function setTime(a) {
    $('clock').textContent = '🕐 ' + dayName() + ' ' + a.time + ' · ' + a.phase;
    World.sky(minutes(a.time) / 60);
    companion = a.with;
    World.companion(companion === 'sendiri' ? null :
      companion === 'guru' ? DATA.teachers[save.teacher].look : DATA.parents[companion].look);
  }

  // Points the arrow at the next activity and announces it.
  function announce() {
    var a = goal();
    if (!a) {
      World.goal(null);
      talk('Alhamdulillah, hari ini selesai. Selamat tidur, ' + kidName() + '!');
      return;
    }
    setTime(a);
    World.goal(a.place);
    var text = 'Sekarang pukul ' + a.time + ', waktunya ' + a.name + '.';
    if (a.asleep) { lieDown(a); talk(text + ' Kamu masih tidur, tekan tombol untuk bangun.'); }
    else talk(text + ' Ikuti panah merah.');
    if (!little()) say(text);
    else tell(text + (a.asleep ? ' Kamu masih tidur. Tekan tombol kuning yang ada jarinya, untuk bangun.' : ' Ikuti panah merah.'));
  }

  // The day starts in bed: the child cannot walk until woken.
  function lieDown(a) {
    World.bed(a.place, 'tidur');
    near = a;
    $('enter').hidden = false;
    $('enter').textContent = a.icon + ' ' + a.name + ' (' + a.time + ')';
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
      var b = el('button', a.time + '  ' + a.icon + ' ' + a.name + (save.done[a.id] ? '  ⭐' : ''), list, a === next ? 'now' : '');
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
    el('p', 'Tema mingguan TK, judul dan proyek hariannya, mengikuti RPPM TK B 2025 semester 1 dan 2 dari PAUD Jateng (www.paud.id); soalnya dibuat untuk game ini. Jam kegiatan hanya contoh dan waktu shalat berbeda tiap daerah; ubah di berkas data.js. Dampingi anak saat bermain, lalu praktikkan langsung: wudhu, shalat, memilah sampah, dan adab makan. Lafaz dan huruf hijaiyah tetap perlu dicontohkan guru, karena suara perangkat tidak setepat bacaan guru.', p);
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
      sequence();
    } else {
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

  // Shows rakaat 2 onwards movement by movement, with the first sitting after rakaat 2 of a longer prayer.
  function otherRakaat(s, done) {
    var activity = current, list = [], i = 0;
    for (var r = 2; r <= s.rakaat; r++) {
      var head = 'Rakaat ' + r + '. ';
      list.push([head + 'Al-Fatihah' + (r === 2 ? ' dan surat' : ''), 'sedekap'], [head + 'Rukuk', 'ruku'], [head + "I'tidal", 'berdiri'],
        [head + 'Sujud pertama', 'sujud'], [head + 'Duduk antara dua sujud', 'duduk'], [head + 'Sujud kedua', 'sujud']);
      if (r === 2 && s.rakaat > 2) list.push(['Tasyahud awal', 'tasyahud', 'telunjuk']);
    }
    function play() {
      if (current !== activity || $('panel').hidden) return;
      if (i >= list.length) { done(); return; }
      var m = list[i++];
      World.pose(m[1], s.side, m[2]);
      current.note.textContent = m[0] + ' (dari ' + s.rakaat + ' rakaat)';
      say(m[0]);
      setTimeout(play, 1700);
    }
    setTimeout(play, 1700);
  }

  function sequence() {
    var s = current.s;
    var p = openPanel();
    // A low bar with only the choices, so the movement above stays visible.
    p.classList.add('moves');
    current.note = el('p', '', p, 'done');
    var row = el('div', undefined, p, 'row');
    var buttons = [];
    var activity = current;
    var timer = null;
    // A finger on the movement that comes next.
    function point() {
      buttons.forEach(function (x) {
        var next = x.step === s.steps[current.i];
        x.b.classList.toggle('hint', next);
        // On a low screen the card scrolls; bring the finger into view.
        if (next && little() && x.b.scrollIntoView) x.b.scrollIntoView({ block: 'nearest' });
      });
    }
    // TK A sees it at once; TK B after a mistake or a few seconds without a tap.
    function hint() {
      clearTimeout(timer);
      buttons.forEach(function (x) { x.b.classList.remove('hint'); });
      if (s.guide) { point(); return; }
      if (!little()) return;
      var at = current.i;
      timer = setTimeout(function () {
        if (current !== activity || current.i !== at || current.locked || $('panel').hidden) return;
        point();
        tell('Tekan ' + s.steps[at][1] + '.');
      }, 7000);
    }
    shuffle(s.steps).forEach(function (step) {
      var b = el('button', undefined, row, 'step');
      // The picture and the name are separate so that kindergarten can show a big picture.
      el('span', step[0], b, 'ico');
      el('span', ' ' + step[1], b);
      buttons.push({ b: b, step: step });
      b.addEventListener('click', function () {
        if (current.locked) return;
        // Compare labels, because two steps may share the same pose (two prostrations).
        if (step !== s.steps[current.i]) {
          wrong(b);
          if (little()) point();
          return;
        }
        b.disabled = true;
        b.classList.add('right');
        current.i++;
        hint();
        World.pose(step[2], s.side, step[4]);
        // Waking up: pray sitting on the bed, tidy it, then stand.
        if (s.asleep) World.bed(s.place, current.i === 1 ? 'duduk' : current.i === 2 ? 'rapikan' : 'berdiri');
        jingle([523 + current.i * 40]);
        current.note.textContent = '';
        // A short prayer, when the step has one, is read out after its name.
        var spoken = step[1] + (step[3] ? '. ' + step[3] : '');
        if (step[3]) current.note.textContent = '🤲 ' + step[3];
        // The rakaats between the first one and the closing are played by the game.
        if (s.rakaat > 1 && step[1] === 'Sujud kedua') {
          current.locked = true;
          buttons.forEach(function (x) { x.b.classList.remove('hint'); });
          say(spoken);
          otherRakaat(s, function () {
            current.locked = false;
            hint();
            current.note.textContent = '';
            if (little()) tell('Sekarang tekan ' + s.steps[current.i][1] + '.');
          });
          return;
        }
        if (current.i < current.total) {
          if (s.guide) spoken += '. Sekarang tekan ' + s.steps[current.i][1];
          tell(spoken);
          return;
        }
        current.locked = true;
        var praise = pick(PRAISE);
        popup('🎉 ' + praise);
        jingle([523, 659, 784, 1047]);
        say(spoken + '. ' + praise, later(finish));
      });
    });
    var intro = s.hello;
    if (little()) intro += ' Tekan gambarnya satu per satu, sesuai urutan.' + (s.guide ? ' Mulai dengan ' + s.steps[0][1] + '.' : '');
    hint();
    el('button', '🔊', p, 'again').addEventListener('click', function () { say(current.i ? 'Tekan ' + s.steps[current.i][1] + '.' : intro); });
    tell(intro);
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
    var p = openPanel();
    el('div', '⭐'.repeat(stars), p, 'show');
    el('h3', next ? 'Hebat, ' + kidName() + '! ' + a.name + ' selesai.' : '🏆 Alhamdulillah, semua kegiatan hari ' + dayName() + ' selesai, ' + kidName() + '!', p);
    if (next) el('p', 'Berikutnya pukul ' + next.time + ': ' + next.icon + ' ' + next.name + ' (' + next.phase + ')', p);
    var row = el('div', undefined, p, 'row');
    el('button', '🚶 Jalan sendiri', row).addEventListener('click', function () { closePanel(); announce(); });
    if (next) el('button', '▶ Lanjut', row, little() ? 'hint' : '').addEventListener('click', function () { begin(next); });
    else {
      var index = DATA.days.map(function (d) { return d.id; }).indexOf(save.day);
      var tomorrow = DATA.days[(index + 1) % DATA.days.length];
      el('button', '🌅 Lanjut ke hari ' + tomorrow.name, row, little() ? 'hint' : '').addEventListener('click', function () {
        // A new week starts clean.
        DATA.routineFor(tomorrow.id, save.level, save.week).forEach(function (x) { delete save.done[x.id]; });
        startDay(tomorrow.id);
      });
    }
    current = null;
    World.pose(a.steps && a.steps[a.steps.length - 1][2] === 'tidur' ? 'tidur' : 'senang');
    jingle([523, 659, 784, 1047, 784, 1047]);
    var tap = little() ? ' Tekan tombol yang ada jarinya.' : '';
    tell(next ? 'Hebat! Berikutnya, ' + next.name + '.' + tap : 'Alhamdulillah, semua kegiatan hari ini selesai. Selamat tidur!');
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

  // At a place, offer the scheduled activity, or another one that happens there.
  World.on('near', function (id) {
    if (current) return;
    var here = routine.filter(function (a) { return a.place === id; });
    var next = goal();
    near = next && next.place === id ? next : here.filter(function (a) { return !save.done[a.id]; })[0] || here[0] || null;
    $('enter').hidden = !near;
    if (near) {
      $('enter').textContent = near.icon + ' ' + near.name + ' (' + near.time + ')';
      talk(near.hello);
      // Do not talk over the announcement that was just started.
      if (little() && !(synth && synth.speaking)) tell(near.name + '. Tekan tombol kuning.');
    } else talk(next ? 'Waktunya ' + next.name + '. Ikuti panah merah.' : '');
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
