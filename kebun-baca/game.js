(function () {
  'use strict';

  var QUESTIONS = 8;
  var STORE_KEY = 'kebunBaca.v1';
  var PLANTS = ['🌱', '🌿', '🌷', '🌻', '🌹', '🌼', '🌳', '🍓'];

  // [word split into syllables, picture]
  var WORDS = [
    ['bo la', '⚽'], ['bu ku', '📘'], ['sa pi', '🐄'], ['to pi', '🧢'], ['ro ti', '🍞'], ['su su', '🥛'],
    ['ku da', '🐎'], ['ba ju', '👕'], ['bi ru', '🔵'], ['gi gi', '🦷'], ['ma ta', '👁️'], ['ka ki', '🦶'],
    ['ke ju', '🧀'], ['de sa', '🏡'], ['pa ku', '📌'], ['na si', '🍚'],
    ['a pi', '🔥'], ['ro da', '🛞'], ['ke ra', '🐒'], ['ra ja', '🤴'], ['pi ta', '🎀'], ['ga jah', '🐘'], ['ti kus', '🐀'], ['ba wang', '🧅'], ['to mat', '🍅'], ['ja gung', '🌽'], ['ka pal', '🚢'], ['ru mah', '🏠'], ['i kan', '🐟'], ['bu rung', '🐦'], ['ku pu', '🦋'], ['pe ta', '🗺️'], ['bo ne ka', '🧸'], ['se pe da', '🚲'], ['ke la pa', '🥥'], ['ma du', '🍯'], ['pa yung', '☂️'], ['kun ci', '🔑'], ['li lin', '🕯️'], ['ja ri', '☝️'], ['hi u', '🦈'], ['ku e', '🍰'], ['te lur', '🥚'], ['a pel', '🍎'], ['be bek', '🦆'], ['ku cing', '🐱']
  ];
  var SENTENCES = [
    ['ini bola budi', '⚽'], ['ibu beli roti', '🍞'], ['adi minum susu', '🥛'], ['sapi makan rumput', '🐄'],
    ['ayah pakai topi', '🧢'], ['nani baca buku', '📘'], ['kuda lari cepat', '🐎'], ['ikan ada di air', '🐟'],
    ['kucing tidur di kursi', '🐱'], ['bebek berenang', '🦆'],
    ['aku naik sepeda', '🚲'], ['rumah nenek besar', '🏠'], ['kapal ada di laut', '🚢'], ['kera makan pisang', '🐒'], ['gajah punya belalai', '🐘'], ['ani makan apel', '🍎'], ['lina pegang payung', '☂️'], ['lilin itu menyala', '🕯️'], ['rani peluk boneka', '🧸'], ['tono makan jagung', '🌽'], ['burung bisa terbang', '🐦'], ['kupu hinggap di bunga', '🦋'], ['dodi suka kue', '🍰'], ['ibu goreng telur', '🥚'], ['tikus lari ke lubang', '🐀'], ['api itu panas', '🔥']
  ];
  var VOWELS = ['a', 'i', 'u', 'e', 'o'];
  var CONSONANTS = ['b', 'c', 'd', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'w'];

  var LEVELS = [
    { name: 'Huruf Hidup', icon: '🔤', note: 'a i u e o', ask: 'Huruf mana yang kamu dengar?' },
    { name: 'Suku Kata', icon: '🧩', note: 'ba bi bu …', ask: 'Suku kata mana yang kamu dengar?' },
    { name: 'Susun Kata', icon: '🧱', note: 'bo + la', ask: 'Susun katanya!' },
    { name: 'Baca Kata', icon: '👀', note: 'pilih gambarnya', ask: 'Baca, lalu pilih gambarnya.' },
    { name: 'Baca Kalimat', icon: '📖', note: 'cerita pendek', ask: 'Baca kalimatnya, lalu pilih gambarnya.' },
    { name: 'Ucapkan Kata', icon: '🎤', note: 'baca nyaring', ask: 'Baca dengan suaramu!' },
    { name: 'Ucapkan Kalimat', icon: '🗣️', note: 'baca nyaring', ask: 'Baca kalimatnya dengan suaramu!' }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var stars = load();
  var game = null;
  var voice = null;
  var speaking = null;
  var PAUSE_AFTER_PRAISE = 1200; // ms of quiet before the next question
  var MIN_REWARD_TIME = 2500;    // ms the celebration stays even with no sound

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }

  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(stars)); } catch (e) { /* play without saving */ }
  }

  // ---- speech -------------------------------------------------------------

  var synth = window.speechSynthesis;

  // Voices load asynchronously, so this also runs on 'voiceschanged'.
  function pickVoice() {
    var voices = synth ? synth.getVoices() : [];
    voice = voices.filter(function (v) { return /^(id|in)([-_]|$)/i.test(v.lang); })[0] || null;
    var warning = $('voiceWarning');
    warning.hidden = !!voice;
    warning.textContent = synth
      ? '⚠️ Suara bahasa Indonesia belum ditemukan di perangkat ini, sehingga bacaannya bisa terdengar aneh. Pasang suara Indonesia di pengaturan teks-ke-ucapan perangkat.'
      : '⚠️ Browser ini tidak bisa mengeluarkan suara bacaan. Coba pakai Chrome, Edge, atau Safari.';
  }

  function say(text) {
    if (!synth) return;
    synth.cancel(); // never let old prompts queue up behind the new one
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'id-ID';
    if (voice) u.voice = voice;
    u.rate = 0.75;
    synth.speak(u);
  }

  // Queued after the current word, higher and livelier than the slow reading voice.
  // 'done' runs when the phrase has finished (or failed) playing.
  function cheer(text, done) {
    if (!synth) return;
    var u = new SpeechSynthesisUtterance(text);
    if (done) u.onend = u.onerror = done;
    speaking = u; // some browsers drop the end event if the utterance is garbage-collected
    u.lang = 'id-ID';
    if (voice) u.voice = voice;
    u.pitch = 1.4;
    u.rate = 1;
    synth.speak(u);
  }

  // ---- helpers ------------------------------------------------------------

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Items not seen lately come first, so rounds do not feel the same.
  function fresh(list, key) {
    var SEEN = 'kebunBaca.seen.' + key;
    var seen = [];
    try { seen = JSON.parse(localStorage.getItem(SEEN)) || []; } catch (e) { /* no history */ }
    var unseen = shuffle(list.filter(function (x) { return seen.indexOf(x[0]) === -1; }));
    var old = shuffle(list.filter(function (x) { return seen.indexOf(x[0]) !== -1; }));
    var chosen = unseen.concat(old).slice(0, QUESTIONS);
    seen = seen.concat(chosen.map(function (x) { return x[0]; })).slice(-Math.floor(list.length * 0.6));
    try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) { /* ignore */ }
    return shuffle(chosen);
  }

  // The answer plus two different distractors, in random order.
  function options(answer, pool) {
    var others = shuffle(pool.filter(function (x) { return x !== answer; })).slice(0, 2);
    return shuffle([answer].concat(others));
  }

  function show(screen) {
    ['menu', 'play', 'result'].forEach(function (id) { $(id).hidden = id !== screen; });
    $('home').hidden = screen === 'menu';
    $('score').textContent = '';
  }

  function showMenu() {
    game = null;
    Speak.stop();
    if (synth) synth.cancel();
    var box = $('levels');
    box.textContent = '';
    LEVELS.forEach(function (level, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<span>' + level.icon + '</span><b>' + level.name + '</b><small>' + level.note + '</small>' +
        '<small>' + '⭐'.repeat(stars[i] || 0) + '&nbsp;</small>';
      b.addEventListener('click', function () { start(i); });
      box.appendChild(b);
    });
    show('menu');
  }

  // ---- questions ----------------------------------------------------------

  function makeQuestions(level) {
    var list = [];
    var i;
    if (level === 0) {
      var vowels = shuffle(VOWELS).concat(shuffle(VOWELS));
      for (i = 0; i < QUESTIONS; i++) list.push({ speech: vowels[i], answer: vowels[i], choices: options(vowels[i], VOWELS) });
    } else if (level === 1) {
      shuffle(CONSONANTS).slice(0, QUESTIONS).forEach(function (c) {
        var same = VOWELS.map(function (v) { return c + v; });
        var answer = shuffle(same)[0];
        list.push({ speech: answer, answer: answer, choices: options(answer, same) });
      });
    } else if (level === 2) {
      fresh(WORDS, level).forEach(function (w) {
        var parts = w[0].split(' ');
        var extra = shuffle(shuffle(WORDS)[0][0].split(' ').filter(function (s) { return parts.indexOf(s) === -1; })).slice(0, 1);
        list.push({ speech: parts.join(''), prompt: w[1], parts: parts, choices: shuffle(parts.concat(extra)) });
      });
    } else if (level >= 5) {
      fresh(level === 5 ? WORDS : SENTENCES, level).forEach(function (w) {
        var text = level === 5 ? w[0].split(' ').join('') : w[0];
        list.push({ speech: text, prompt: w[1] + ' ' + text, choices: [] });
      });
    } else {
      var source = level === 3 ? WORDS : SENTENCES;
      var pictures = source.map(function (w) { return w[1]; });
      fresh(source, level).forEach(function (w) {
        var text = level === 3 ? w[0].split(' ').join('') : w[0];
        list.push({ speech: text, prompt: text, answer: w[1], choices: options(w[1], pictures) });
      });
    }
    return list;
  }

  function start(level) {
    game = { level: level, list: makeQuestions(level), index: 0, firstTry: 0, streak: 0 };
    $('garden').textContent = '';
    show('play');
    ask();
  }

  function ask() {
    var q = game.list[game.index];
    game.filled = 0;
    game.missed = false;
    game.locked = false;
    $('score').textContent = (game.index + 1) + '/' + game.list.length;
    $('ask').textContent = LEVELS[game.level].ask;
    $('prompt').textContent = q.prompt || '';
    $('prompt').className = game.level === 4 || game.level === 6 ? 'sentence' : '';
    $('feedback').textContent = '';

    var slots = $('slots');
    slots.textContent = '';
    (q.parts || []).forEach(function () { slots.appendChild(document.createElement('span')); });

    var box = $('choices');
    box.textContent = '';
    q.choices.forEach(function (choice) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = choice;
      b.addEventListener('click', function () { choose(b, choice); });
      box.appendChild(b);
    });

    Speak.stop();
    if (game.level >= 5) {
      var current = game;
      Speak.show(q, {
        correct: function () { if (game === current && !game.locked) correct(q); },
        missed: function () { current.missed = true; current.streak = 0; cheer(Cheer.retry()); }
      });
    }

    // Reading levels stay silent so the child reads first; the button is there as help.
    if (game.level < 3) say(q.speech);
  }

  function choose(button, choice) {
    if (!game || game.locked) return;
    var q = game.list[game.index];
    var expected = q.parts ? q.parts[game.filled] : q.answer;

    if (choice !== expected) {
      game.missed = true;
      button.classList.remove('wrong');
      void button.offsetWidth; // restart the shake
      button.classList.add('wrong');
      game.streak = 0;
      var retry = Cheer.retry();
      $('feedback').textContent = '💪 ' + retry;
      if (q.parts || game.level < 2) { say(q.speech); cheer(retry); }
      else { if (synth) synth.cancel(); cheer(retry); }
      return;
    }

    button.classList.add('right');
    button.disabled = true;
    if (q.parts) {
      $('slots').children[game.filled].textContent = choice;
      game.filled++;
      if (game.filled < q.parts.length) { say(choice); return; }
    }
    correct(q);
  }

  function correct(q) {
    game.locked = true;
    if (!game.missed) game.firstTry++;
    game.streak = game.missed ? 0 : game.streak + 1;
    var praise = Cheer.right(game.streak);
    $('feedback').textContent = '🎉 ' + praise;
    var plant = document.createElement('span');
    plant.textContent = PLANTS[game.index % PLANTS.length];
    $('garden').appendChild(plant);
    var current = game;
    var started = Date.now();
    var moving = false;
    var fallback;
    function next() {
      if (moving) return;
      moving = true;
      clearTimeout(fallback);
      setTimeout(function () {
        if (game !== current) return; // the player went back to the menu
        current.index++;
        if (current.index < current.list.length) ask();
        else finish();
      }, Math.max(PAUSE_AFTER_PRAISE, MIN_REWARD_TIME - (Date.now() - started)));
    }
    say(q.speech);
    cheer(praise, next);
    // In case the browser never reports the end of speech. While it is still talking,
    // keep waiting (capped, because some browsers leave 'speaking' stuck on true).
    function check() {
      if (synth && synth.speaking && Date.now() - started < 15000) fallback = setTimeout(check, 300);
      else next();
    }
    fallback = setTimeout(check, 3500 + (q.speech.length + praise.length) * 150);
  }

  function finish() {
    var level = game.level;
    var right = game.firstTry;
    var total = game.list.length;
    // Every finished round earns at least one star: effort counts.
    var earned = right === total ? 3 : right >= total * 0.6 ? 2 : 1;
    stars[level] = Math.max(stars[level] || 0, earned);
    persist();

    var message = Cheer.finish(earned);
    var result = $('result');
    result.innerHTML = '<div class="stars">' + '⭐'.repeat(earned) + '</div><h2>' + message + '</h2>' +
      '<p>' + right + ' dari ' + total + ' langsung benar.</p>';
    [['🔁 Main lagi', function () { start(level); }], ['🏠 Menu', showMenu]].forEach(function (item) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = item[0];
      b.addEventListener('click', item[1]);
      result.appendChild(b);
    });
    game = null;
    Speak.stop();
    show('result');
    if (synth) synth.cancel();
    cheer(message);
  }

  $('speaker').addEventListener('click', function () {
    if (game) say(game.list[game.index].speech);
  });
  $('home').addEventListener('click', showMenu);

  if (synth) synth.onvoiceschanged = pickVoice;
  // Give the browser a moment to load voices before warning that none exists.
  setTimeout(pickVoice, 1200);
  showMenu();

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
