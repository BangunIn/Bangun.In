(function () {
  'use strict';

  var CUSTOMERS_PER_DAY = 8;
  var FIRE_STREAK = 15;           // correct keys in a row before coins are doubled
  var UNLOCK = { accuracy: 90, served: 6 };
  var STORE_KEY = 'warungKetik.v1';

  // Each level only uses the keys taught so far.
  var LEVELS = [
    { name: 'Gerobak', keys: 'Baris tengah', words: ['lada', 'salak', 'salad', 'halal', 'dahaga', 'ada lada', 'salak saja', 'lada saja', 'ada salak', 'gagah', 'kakak', 'jaga', 'gajah', 'dada', 'kalah', 'jasa', 'alas', 'asah', 'ajak', 'laga', 'gagak', 'dahak', 'kakak jaga', 'ada gajah', 'jaga alas'] },
    { name: 'Warung Tenda', keys: '+ E R U I', words: ['dadar', 'kaldu', 'sirsak', 'gulai', 'sagu', 'kue', 'keju', 'selada', 'gula', 'gudeg', 'jeruk', 'duku', 'sari kedelai', 'jahe', 'serai', 'kari', 'lele', 'ragi', 'jus jeruk', 'rujak', 'kikil', 'seledri', 'kedelai', 'kue dadar', 'sari jahe', 'gulai lele', 'kuah kari', 'air jeruk', 'keju leleh'] },
    { name: 'Kedai', keys: '+ baris atas', words: ['roti', 'sate', 'soto', 'kopi', 'teh', 'tahu', 'ketupat', 'opor', 'pepaya', 'kolak', 'telur puyuh', 'kue lapis', 'es teh', 'tape', 'pepes', 'ketoprak', 'sirup', 'sayur', 'tauge', 'sop kaki', 'kerupuk', 'wajik', 'lotek', 'rawit', 'kupat tahu', 'gado gado', 'teh tarik', 'alpukat', 'kelapa', 'peyek', 'terasi', 'kue putu'] },
    { name: 'Restoran', keys: '+ baris bawah', words: ['bakso', 'nasi campur', 'mie goreng', 'ayam bakar', 'martabak', 'es cendol', 'rawon', 'bubur ayam', 'pempek', 'sambal matah', 'bakwan', 'soto ayam', 'nasi kuning', 'pisang goreng', 'klepon', 'cilok', 'siomay', 'es campur', 'mie ayam', 'tahu isi', 'bubur kacang', 'nasi liwet', 'kue cubit', 'ikan bakar', 'sayur asem', 'rendang', 'pecel', 'lontong', 'serabi', 'bakpao', 'onde onde', 'kerak telor', 'es doger', 'wedang jahe'] },
    { name: 'Festival', keys: 'Kapital & angka', words: ['2 Es Teh, tanpa gula!', 'Nasi Uduk 3 porsi.', 'Sate Ayam, 10 tusuk!', 'Kopi Tubruk? Ya!', 'Bakso 1, tanpa mie.', '4 Es Campur, Pak!', 'Es Jeruk 2 gelas, ya!', 'Mie Ayam Pak Budi enak.', 'Soto Betawi 1 porsi.', 'Nasi Goreng, pedas!', 'Jus Alpukat, 7 gelas!', 'Bu Sari beli 8 tahu.', 'Teh Hangat? Boleh!', 'Rendang 9 bungkus, Bu.', 'Tolong, 6 Klepon!', 'Pak Joko mau Rawon.', 'Berapa harga Siomay?', 'Pesan 5 Pempek, ya.'] }
  ];

  var FINGERS = ['kelingking kiri', 'manis kiri', 'tengah kiri', 'telunjuk kiri', 'ibu jari',
    'telunjuk kanan', 'tengah kanan', 'manis kanan', 'kelingking kanan'];
  var FINGER_KEYS = ['1qaz', '2wsx', '3edc', '45rtfgvb', ' ', '67yuhjnm', '8ik,', '9ol.', "0p;/-'?!"];
  var ROWS = ['1234567890-', 'qwertyuiop', "asdfghjkl;'", 'zxcvbnm,./?!'];
  var FACES = ['🙂', '👵', '👨', '👩', '🧒', '👷', '🧕', '👴'];

  var $ = function (id) { return document.getElementById(id); };
  var keyEls = {};
  var save = loadSave();
  var game = null;
  var shiftOn = false;
  var recent = [];

  function loadSave() {
    var data = { unlocked: 0, coins: 0, errors: {}, best: {} };
    try {
      var stored = JSON.parse(localStorage.getItem(STORE_KEY));
      for (var k in stored) data[k] = stored[k];
    } catch (e) { /* first visit, or storage blocked: play without saving */ }
    return data;
  }

  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
  }

  function fingerOf(ch) {
    var c = ch.toLowerCase();
    for (var i = 0; i < FINGER_KEYS.length; i++) {
      if (FINGER_KEYS[i].indexOf(c) !== -1) return i;
    }
    return 4;
  }

  // Shift is pressed with the little finger of the opposite hand.
  function needsShift(ch) {
    return ch !== ch.toLowerCase() || ch === '?' || ch === '!';
  }

  function makeKey(value, label, extra) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'key ' + (extra || '');
    b.textContent = label;
    b.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (value === 'shift') { setShift(!shiftOn); return; }
      var ch = shiftOn ? value.toUpperCase() : value;
      setShift(false);
      press(ch, true);
    });
    return b;
  }

  function buildKeyboard() {
    ROWS.forEach(function (row, r) {
      var div = document.createElement('div');
      div.className = 'row';
      if (r === 3) div.appendChild(keyEls.shift = makeKey('shift', '⇧', 'shift f0'));
      row.split('').forEach(function (c) {
        var home = c === 'f' || c === 'j' ? ' home' : '';
        div.appendChild(keyEls[c] = makeKey(c, c, 'f' + fingerOf(c) + home));
      });
      $('keyboard').appendChild(div);
    });
    var space = document.createElement('div');
    space.className = 'row';
    space.appendChild(keyEls[' '] = makeKey(' ', 'spasi', 'wide f4'));
    $('keyboard').appendChild(space);
  }

  function setShift(on) {
    shiftOn = on;
    keyEls.shift.classList.toggle('active', on);
  }

  function show(screen) {
    ['menu', 'game', 'report'].forEach(function (id) { $(id).hidden = id !== screen; });
    $('stats').hidden = screen !== 'game';
    $('keyboardArea').hidden = screen !== 'game';
  }

  function showMenu() {
    game = null;
    document.body.classList.remove('on-fire');
    FX.music(false);
    var box = $('levels');
    box.textContent = '';
    LEVELS.forEach(function (level, i) {
      var b = document.createElement('button');
      var locked = i > save.unlocked;
      b.type = 'button';
      b.className = 'level';
      b.disabled = locked;
      b.innerHTML = '<b>' + (locked ? '🔒 ' : '') + (i + 1) + '. ' + level.name + '</b><small>' + level.keys + '</small>';
      b.addEventListener('click', function () { start(i); });
      box.appendChild(b);
    });
    show('menu');
  }

  // Adaptive practice: words containing letters the player often misses are picked more often.
  function pickWord() {
    var all = LEVELS[game.level].words;
    var pool = all.filter(function (w) { return recent.indexOf(w) === -1; });
    var weights = pool.map(function (w) {
      var miss = w.toLowerCase().split('').reduce(function (sum, c) { return sum + (save.errors[c] || 0); }, 0);
      return 1 + Math.min(miss / w.length, 4);
    });
    var roll = Math.random() * weights.reduce(function (a, b) { return a + b; }, 0);
    for (var i = 0; i < pool.length; i++) {
      roll -= weights[i];
      if (roll <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  function start(level) {
    game = {
      level: level, served: 0, visited: 0, coins: 0, hits: 0, misses: 0, streak: 0,
      typingMs: 0, missed: {}, touch: false, word: '', paused: false, last: performance.now()
    };
    show('game');
    nextCustomer();
    updateStats();
    FX.music(true);
    if (document.activeElement) document.activeElement.blur();
    requestAnimationFrame(tick);
  }

  function nextCustomer() {
    if (game.visited >= CUSTOMERS_PER_DAY) { finish(); return; }
    game.visited++;
    game.word = pickWord();
    recent.push(game.word);
    if (recent.length > Math.floor(LEVELS[game.level].words.length * 0.6)) recent.shift();
    game.pos = 0;
    game.wordMisses = 0;
    // Patient on early levels: accuracy comes before speed.
    game.patienceMax = 6000 + game.word.length * (2000 - game.level * 250);
    game.patience = game.patienceMax;
    $('face').textContent = FACES[Math.floor(Math.random() * FACES.length)];
    game.worried = false;
    renderOrder();
    FX.arrive();
  }

  function renderOrder(wrong) {
    var order = $('order');
    order.textContent = '';
    game.word.split('').forEach(function (c, i) {
      var span = document.createElement('span');
      span.textContent = c;
      if (i < game.pos) span.className = 'done';
      else if (i === game.pos) span.className = wrong ? 'next wrong' : 'next';
      order.appendChild(span);
    });
    $('cook').style.width = (game.pos / game.word.length * 100) + '%';
    highlight(game.word.charAt(game.pos));
  }

  function highlight(ch) {
    for (var k in keyEls) keyEls[k].classList.remove('target');
    var key = keyEls[ch.toLowerCase()];
    if (!key) return;
    key.classList.add('target');
    var text = 'Jari: ' + FINGERS[fingerOf(ch)];
    if (needsShift(ch)) {
      keyEls.shift.classList.add('target');
      text += ' + Shift dengan kelingking ' + (fingerOf(ch) < 4 ? 'kanan' : 'kiri');
    }
    $('finger').textContent = $('guide').checked ? text : '';
  }

  function press(ch, fromTouch) {
    if (!game || game.paused) return;
    if (fromTouch) game.touch = true;
    var expected = game.word.charAt(game.pos);
    if (ch === expected) {
      game.hits++;
      game.streak++;
      game.pos++;
      FX.correct(game.pos, ch);
      if (game.streak === FIRE_STREAK) FX.fire();
      if (game.pos === game.word.length) serve();
      else renderOrder();
    } else {
      var c = expected.toLowerCase();
      game.misses++;
      game.wordMisses++;
      game.streak = 0;
      save.errors[c] = (save.errors[c] || 0) + 1;
      game.missed[c] = (game.missed[c] || 0) + 1;
      $('message').textContent = FX.retry();
      renderOrder(true);
      FX.wrong();
    }
    updateStats();
  }

  function serve() {
    var earned = Math.max(1, game.word.length - game.wordMisses * 2);
    if (game.streak >= FIRE_STREAK) earned *= 2;
    game.coins += earned;
    game.clean = game.wordMisses ? 0 : (game.clean || 0) + 1;
    game.served++;
    // A clean order slowly forgives old mistakes.
    if (game.wordMisses === 0) {
      game.word.toLowerCase().split('').forEach(function (c) {
        if (save.errors[c]) save.errors[c] = Math.max(0, save.errors[c] - 0.5);
      });
    }
    $('message').textContent = FX.praise(game.clean) + ' +' + earned + ' 🪙';
    FX.served(earned); // before the next customer replaces the face
    nextCustomer();
  }

  function accuracy() {
    var total = game.hits + game.misses;
    return total ? Math.round(game.hits / total * 100) : 100;
  }

  function updateStats() {
    if (!game) return;
    $('coins').textContent = game.coins;
    $('accuracy').textContent = accuracy();
    $('served').textContent = game.served + '/' + CUSTOMERS_PER_DAY;
    $('fire').hidden = game.streak < FIRE_STREAK;
    document.body.classList.toggle('on-fire', game.streak >= FIRE_STREAK);
  }

  function tick(now) {
    var current = game;
    if (!current) return;
    var delta = Math.min(now - current.last, 200); // ignore long gaps from a hidden tab
    current.last = now;
    if (!current.paused && delta > 0) {
      current.typingMs += delta;
      current.patience -= delta;
      var ratio = Math.max(0, current.patience / current.patienceMax);
      $('patience').style.width = (ratio * 100) + '%';
      $('patience').style.background = ratio < 0.3 ? '#dc2626' : '#16a34a';
      if (ratio < 0.3 && !current.worried) {
        current.worried = true;
        FX.mood('😟');
      }
      if (current.patience <= 0) {
        FX.left();
        current.streak = 0;
        $('message').textContent = 'Pelanggan pergi dulu. ' + FX.retry();
        current.clean = 0;
        nextCustomer();
        updateStats();
      }
    }
    if (game === current) requestAnimationFrame(tick);
  }

  function setPaused(paused) {
    if (!game) return;
    game.paused = paused;
    FX.music(!paused);
    $('pause').textContent = paused ? '▶ Lanjut' : '⏸ Jeda';
    $('message').textContent = paused ? 'Dijeda. Tekan Esc atau tombol Lanjut.' : '';
  }

  function finish() {
    var g = game;
    // Standard WPM: five correct keystrokes count as one word.
    var wpm = g.typingMs ? Math.round(g.hits / 5 / (g.typingMs / 60000)) : 0;
    var acc = accuracy();
    var passed = acc >= UNLOCK.accuracy && g.served >= UNLOCK.served;
    var mode = g.touch ? 'sentuh' : 'keyboard';
    var bestKey = mode + '-' + g.level;
    var record = wpm > (save.best[bestKey] || 0);
    if (record) save.best[bestKey] = wpm;
    // Both modes unlock levels; only the best speed is recorded per mode.
    if (passed && g.level === save.unlocked && g.level < LEVELS.length - 1) save.unlocked++;
    save.coins += g.coins;
    persist();

    var weak = Object.keys(g.missed).sort(function (a, b) { return g.missed[b] - g.missed[a]; }).slice(0, 3)
      .map(function (c) { return '<b>' + (c === ' ' ? 'spasi' : c.toUpperCase()) + '</b> (' + FINGERS[fingerOf(c)] + ')'; });

    $('report').innerHTML =
      '<h2>' + FX.verdict(passed) + '</h2>' +
      '<table>' +
      '<tr><td>Mode</td><td>' + mode + '</td></tr>' +
      '<tr><td>Pelanggan dilayani</td><td>' + g.served + ' dari ' + CUSTOMERS_PER_DAY + '</td></tr>' +
      '<tr><td>Kecepatan</td><td>' + wpm + ' kata/menit' + (record ? ' ⭐ rekor baru' : '') + '</td></tr>' +
      '<tr><td>Akurasi</td><td>' + acc + '%</td></tr>' +
      '<tr><td>Koin hari ini / total</td><td>' + g.coins + ' / ' + save.coins + '</td></tr>' +
      '<tr><td>Perlu dilatih</td><td>' + (weak.length ? weak.join(', ') : 'Tidak ada, mantap!') + '</td></tr>' +
      '</table>' +
      (passed ? '' : '<p class="hint">Untuk membuka level berikutnya: akurasi ' + UNLOCK.accuracy + '% dan layani ' + UNLOCK.served + ' pelanggan.</p>');

    var again = document.createElement('button');
    again.type = 'button';
    again.className = 'primary';
    again.textContent = 'Jualan lagi';
    again.addEventListener('click', function () { start(g.level); });
    var back = document.createElement('button');
    back.type = 'button';
    back.className = 'primary';
    back.textContent = 'Pilih level';
    back.addEventListener('click', showMenu);
    $('report').appendChild(again);
    $('report').appendChild(back);

    game = null;
    document.body.classList.remove('on-fire');
    FX.music(false);
    show('report');
    FX.finish(passed);
  }

  document.addEventListener('keydown', function (e) {
    if (!game || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { setPaused(!game.paused); return; }
    if (e.key.length !== 1) return; // Shift, Tab, Enter, ...
    e.preventDefault();             // stop space from scrolling or clicking a focused button
    if (e.repeat) return;
    press(e.key, false);
  });

  $('pause').addEventListener('click', function () {
    setPaused(!game.paused);
    $('pause').blur();
  });
  $('guide').addEventListener('change', function () {
    $('keyboard').classList.toggle('guided', this.checked);
    this.blur();
    if (game) renderOrder();
    if (!this.checked) $('finger').textContent = '';
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && game) setPaused(true);
  });

  buildKeyboard();
  $('keyboard').classList.add('guided');
  showMenu();

  // Offline support and "install app" need http(s); opening the file directly still works.
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
