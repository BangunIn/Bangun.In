/* Sound and visual effects. Every sound is synthesized with Web Audio, so there are no audio files. */
var FX = (function () {
  'use strict';

  var STORE_KEY = 'warungKetik.audio';
  var settings = { sound: true, music: true };
  try {
    var stored = JSON.parse(localStorage.getItem(STORE_KEY));
    for (var k in stored) settings[k] = stored[k];
  } catch (e) { /* storage blocked: keep defaults */ }

  var ctx = null;
  var musicTimer = null;
  var musicWanted = false;
  var step = 0;
  var nextNoteAt = 0;

  var PRAISE = ['Keren!', 'Betul sekali!', 'Hebat!', 'Enak banget!', 'Luar biasa!', 'Mantap!', 'Wah, jago!',
    'Koki hebat!', 'Lezat!', 'Cepat sekali!', 'Pelanggan senang!', 'Top banget!', 'Jempol!', 'Maknyus!'];
  // Said after several orders in a row without a typo.
  var STREAK = { 3: 'Wow, tiga pesanan sempurna!', 5: 'Lima sempurna! Kamu bintang warung!', 8: 'Semua sempurna! Juara masak!' };
  var RETRY = ['Ayo, coba lagi!', 'Sedikit lagi!', 'Tidak apa-apa, lanjut!', 'Semangat, koki!', 'Pelan-pelan saja!', 'Kamu pasti bisa!'];
  var WIN = ['🎉 Warung laris!', '🏆 Juara masak!', '🌟 Luar biasa, koki!', '🥳 Pelanggan puas!'];
  var TRY = ['💪 Besok coba lagi!', '🔥 Semangat, kamu makin pintar!', '🌱 Sedikit lagi bisa!'];
  var lastPhrase = '';

  // Random, but never the same phrase twice in a row.
  function pick(list) {
    var choices = list.filter(function (x) { return x !== lastPhrase; });
    lastPhrase = choices[Math.floor(Math.random() * choices.length)];
    return lastPhrase;
  }

  // Cheerful spoken praise; follows the sound switch and replaces any older phrase.
  function speak(text) {
    var synth = window.speechSynthesis;
    if (!synth || !settings.sound) return;
    synth.cancel();
    var u = new SpeechSynthesisUtterance(text.replace(/^\S*[^\w\s]\s(?=[A-Z])/, ''));
    u.lang = 'id-ID';
    u.pitch = 1.4;
    u.rate = 1.1;
    synth.speak(u);
  }

  // Original 16-step loop on a pentatonic scale; 0 is a rest.
  var MELODY = [523, 0, 659, 784, 880, 0, 784, 659, 587, 0, 659, 784, 587, 523, 440, 0];
  var BASS = [131, 165, 147, 98];

  var $ = function (id) { return document.getElementById(id); };
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Browsers only allow audio after a user gesture, so the context is created on demand.
  function audio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, at, length, type, volume, slideTo) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  function notes(list, gap, length, type, volume) {
    if (!settings.sound || !audio()) return;
    list.forEach(function (f, i) { tone(f, ctx.currentTime + i * gap, length, type, volume); });
  }

  // Schedules a little ahead of the clock so timer jitter is not audible.
  function scheduleMusic() {
    while (nextNoteAt < ctx.currentTime + 0.3) {
      var note = MELODY[step % MELODY.length];
      if (note) tone(note, nextNoteAt, 0.22, 'triangle', 0.035);
      if (step % 4 === 0) tone(BASS[(step / 4) % BASS.length], nextNoteAt, 0.5, 'sine', 0.06);
      nextNoteAt += 0.24;
      step++;
    }
  }

  function refreshMusic() {
    var play = musicWanted && settings.music && !document.hidden;
    if (play && !musicTimer && audio()) {
      nextNoteAt = ctx.currentTime + 0.05;
      musicTimer = setInterval(scheduleMusic, 100);
    } else if (!play && musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  // A short-lived decorative element that removes itself after its animation.
  function spawn(className, text, x, y, style) {
    var el = document.createElement('span');
    el.className = 'fx ' + className;
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    for (var p in style) el.style.setProperty(p, style[p]);
    document.body.appendChild(el);
    el.addEventListener('animationend', function () { el.remove(); });
  }

  function center(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function replay(el, className) {
    el.classList.remove(className);
    void el.offsetWidth; // restart the CSS animation
    el.classList.add(className);
  }

  // The served (or leaving) customer walks off while the next one is already arriving.
  function walkAway(emoji) {
    if (calm) return;
    var p = center($('face'));
    spawn('leaving', $('face').textContent + emoji, p.x, p.y);
  }

  function confetti() {
    if (calm) return;
    for (var i = 0; i < 60; i++) {
      spawn('confetti', ['🎉', '✨', '🪙', '🍜', '⭐'][i % 5], Math.random() * window.innerWidth, -30, {
        '--delay': (Math.random() * 1.2) + 's',
        '--drift': (Math.random() * 160 - 80) + 'px'
      });
    }
  }

  function bindToggle(id, name, on, off) {
    var button = $(id);
    function paint() {
      button.textContent = settings[name] ? on : off;
      button.setAttribute('aria-pressed', String(settings[name]));
    }
    button.addEventListener('click', function () {
      settings[name] = !settings[name];
      try { localStorage.setItem(STORE_KEY, JSON.stringify(settings)); } catch (e) { /* ignore */ }
      paint();
      refreshMusic();
      button.blur(); // otherwise the space bar would press it again
    });
    paint();
  }

  bindToggle('soundToggle', 'sound', '🔊 Suara', '🔇 Suara');
  bindToggle('musicToggle', 'music', '🎵 Musik', '🚫 Musik');
  document.addEventListener('visibilitychange', refreshMusic);

  return {
    praise: function (clean) {
      var phrase = STREAK[clean] || pick(PRAISE);
      speak(phrase);
      if (!calm) {
        spawn('cheer', phrase, window.innerWidth / 2, window.innerHeight * 0.38);
        if (STREAK[clean]) confetti();
      }
      return phrase;
    },

    retry: function () { return pick(RETRY); },

    verdict: function (passed) {
      var title = pick(passed ? WIN : TRY);
      speak(title);
      return title;
    },

    music: function (wanted) { musicWanted = wanted; refreshMusic(); },

    // The pitch climbs as the dish gets closer to done.
    correct: function (pos, ch) {
      notes([420 + Math.min(pos, 20) * 28], 0, 0.08, 'square', 0.05);
      replay($('pan'), 'toss');
      var p = center($('pan'));
      if (!calm) spawn('spark', ['✨', '💨', '🔥'][pos % 3], p.x + Math.random() * 60 - 30, p.y - 10);
      var key = document.querySelector('.key.target');
      if (key && key.textContent.toLowerCase() === (ch === ' ' ? 'spasi' : ch.toLowerCase())) replay(key, 'pressed');
    },

    wrong: function () {
      if (settings.sound && audio()) tone(180, ctx.currentTime, 0.22, 'sawtooth', 0.08, 90);
      replay($('bubble'), 'shake');
    },

    served: function (earned) {
      notes([784, 988, 1319], 0.07, 0.18, 'triangle', 0.12);
      walkAway('😋');
      var from = center($('pan'));
      var to = center($('coins'));
      if (!calm) {
        spawn('coin', '🪙 +' + earned, from.x, from.y, {
          '--dx': (to.x - from.x) + 'px',
          '--dy': (to.y - from.y) + 'px'
        });
      }
    },

    left: function () {
      notes([392, 330, 262], 0.14, 0.2, 'sine', 0.12);
      walkAway('💢');
    },

    arrive: function () {
      notes([660, 880], 0.09, 0.1, 'sine', 0.07);
      replay($('face'), 'enter');
      replay($('bubble'), 'pop');
    },

    mood: function (face) { replay($('face'), 'worried'); $('face').textContent = face; },

    fire: function () { notes([523, 659, 784, 1047, 1319], 0.05, 0.14, 'square', 0.06); },

    finish: function (passed) {
      if (passed) {
        notes([523, 659, 784, 1047, 784, 1047], 0.13, 0.25, 'triangle', 0.14);
        confetti();
      } else {
        notes([440, 392, 330], 0.2, 0.3, 'sine', 0.12);
      }
    }
  };
})();
