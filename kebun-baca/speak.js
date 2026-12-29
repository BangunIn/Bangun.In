/*
 * "Say it" exercises. Two ways of checking:
 *  - default: record, play back, and compare by ear. The recording never leaves the device.
 *  - opt-in: the browser's speech recognition. Browsers such as Chrome send the audio to
 *    their vendor's servers, so a grown-up has to switch it on.
 * The microphone only opens after the child presses the button.
 */
var Speak = (function () {
  'use strict';

  var STORE_KEY = 'kebunBaca.autoCheck';
  var TRIES_BEFORE_SKIP = 3;
  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  var auto = false;
  try { auto = !!Recognition && localStorage.getItem(STORE_KEY) === '1'; } catch (e) { /* stay off */ }

  var box = document.getElementById('speakBox');
  var recognizer = null;
  var recorder = null;
  var timer = null;
  var audioUrl = null;
  var session = 0; // bumps on every stop(), so late async callbacks are ignored

  function stop() {
    session++;
    clearTimeout(timer);
    if (recognizer) { recognizer.abort(); recognizer = null; }
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    recorder = null;
    if (audioUrl) { URL.revokeObjectURL(audioUrl); audioUrl = null; }
    box.textContent = '';
  }

  function add(tag, text, className, parent) {
    var el = document.createElement(tag);
    if (tag === 'button') el.type = 'button';
    el.textContent = text;
    if (className) el.className = className;
    (parent || box).appendChild(el);
    return el;
  }

  function clean(text) {
    return text.toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // Lenient on purpose: child speech is hard to recognise.
  function matches(heard, target) {
    var words = clean(target).split(' ');
    var said = clean(heard);
    if (words.length === 1) {
      return said.split(' ').indexOf(words[0]) !== -1 || said.replace(/ /g, '') === words[0];
    }
    var tokens = said.split(' ');
    var found = words.filter(function (w) { return tokens.indexOf(w) !== -1; }).length;
    return found / words.length >= 0.7;
  }

  function show(q, handlers) {
    stop();
    var mine = session;
    var tries = 0;
    var mic = add('button', '🎤 Ucapkan', 'mic');
    var status = add('p', '', 'status');
    var after = add('div', '', 'after');

    function alive() { return mine === session; }

    function busy(text) {
      mic.disabled = true;
      status.textContent = text;
      if (window.speechSynthesis) window.speechSynthesis.cancel(); // do not record our own voice
    }

    function ready(text) {
      mic.disabled = false;
      status.textContent = text;
    }

    function listen() {
      var got = false;
      var problem = '';
      busy('👂 Aku mendengarkan…');
      after.textContent = '';
      recognizer = new Recognition();
      recognizer.lang = 'id-ID';
      recognizer.maxAlternatives = 5;
      recognizer.onresult = function (e) {
        if (!alive()) return;
        got = true;
        var heard = Array.prototype.map.call(e.results[0], function (a) { return a.transcript; });
        if (heard.some(function (h) { return matches(h, q.speech); })) {
          status.textContent = '';
          mic.disabled = true;
          handlers.correct();
          return;
        }
        tries++;
        handlers.missed();
        ready('Aku mendengar "' + heard[0] + '". Coba sekali lagi ya 🙂');
        if (tries >= TRIES_BEFORE_SKIP) {
          add('button', '➡️ Lanjut', '', after).addEventListener('click', function () {
            mic.disabled = true;
            handlers.correct();
          });
        }
      };
      recognizer.onerror = function (e) {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') problem = 'Mikrofon tidak diizinkan.';
        else if (e.error === 'network') problem = 'Penilaian otomatis butuh internet. Matikan untuk merekam saja.';
      };
      recognizer.onend = function () {
        if (alive() && !got) ready(problem || 'Belum terdengar. Tekan lagi lalu bicara.');
      };
      recognizer.start();
    }

    function record() {
      if (!navigator.mediaDevices || !window.MediaRecorder) {
        status.textContent = 'Perangkat ini tidak bisa merekam. Ucapkan saja, lalu tekan Sudah.';
        confirmButtons();
        return;
      }
      busy('Menyiapkan mikrofon…');
      after.textContent = '';
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        function release() { stream.getTracks().forEach(function (t) { t.stop(); }); }
        if (!alive()) { release(); return; }
        var chunks = [];
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = function (e) { chunks.push(e.data); };
        recorder.onstop = function () {
          release(); // turns the microphone indicator off
          if (!alive()) return;
          if (audioUrl) URL.revokeObjectURL(audioUrl);
          audioUrl = URL.createObjectURL(new Blob(chunks, { type: chunks[0] && chunks[0].type }));
          ready('Dengarkan suaramu. Sudah mirip contohnya?');
          add('button', '▶️ Suaraku', '', after).addEventListener('click', function () { new Audio(audioUrl).play(); });
          confirmButtons();
          new Audio(audioUrl).play().catch(function () {});
        };
        recorder.start();
        status.textContent = '🔴 Merekam… bicara sekarang!';
        var length = q.speech.indexOf(' ') === -1 ? 3000 : 6000;
        var current = recorder;
        timer = setTimeout(function () { if (current.state !== 'inactive') current.stop(); }, length);
      }).catch(function () {
        if (!alive()) return;
        ready('Mikrofon tidak bisa dipakai. Ucapkan saja, lalu tekan Sudah.');
        confirmButtons();
      });
    }

    function confirmButtons() {
      add('button', '✅ Sudah', '', after).addEventListener('click', function () {
        mic.disabled = true;
        handlers.correct();
      });
    }

    mic.addEventListener('click', function () { if (auto) listen(); else record(); });

    if (Recognition) {
      var label = add('label', '', 'auto');
      var check = add('input', '', '', label);
      check.type = 'checkbox';
      check.checked = auto;
      label.appendChild(document.createTextNode(' Penilaian otomatis (untuk orang tua: suara anak dikirim ke server pembuat browser)'));
      check.addEventListener('change', function () {
        auto = check.checked;
        try { localStorage.setItem(STORE_KEY, auto ? '1' : '0'); } catch (e) { /* ignore */ }
        after.textContent = '';
        status.textContent = '';
      });
    }
  }

  return { show: show, stop: stop };
})();
