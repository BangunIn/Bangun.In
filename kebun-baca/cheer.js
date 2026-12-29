/* Motivation: cheerful phrases, a little jingle and confetti. */
var Cheer = (function () {
  'use strict';

  var PRAISE = [
    'Keren!', 'Betul sekali!', 'Hebat!', 'Pintar sekali!', 'Luar biasa!', 'Mantap!', 'Wah, jago!',
    'Asyik, benar!', 'Kamu bisa!', 'Bagus sekali!', 'Hore, tepat!', 'Top banget!', 'Cerdas!', 'Yes, berhasil!'
  ];
  // Said after several first-try answers in a row.
  var STREAK = { 3: 'Wow, tiga kali berturut-turut!', 5: 'Lima kali benar! Kamu bintangnya!', 8: 'Sempurna semua! Kamu juara!' };
  // A wrong answer is never a failure, only an invitation to try again.
  var RETRY = [
    'Ayo, coba lagi!', 'Hampir benar!', 'Sedikit lagi, kamu pasti bisa!', 'Tidak apa-apa, coba sekali lagi!',
    'Semangat!', 'Pelan-pelan saja, ya!'
  ];
  var FINISH = {
    1: 'Hebat, kamu sudah berusaha! Ayo main lagi!',
    2: 'Keren! Kebunmu makin indah!',
    3: 'Luar biasa! Kamu juara membaca!'
  };
  var FACES = ['🤩', '🥳', '🌟', '👏', '🎉', '💪', '🦄', '🚀'];

  var ctx = null;
  var last = '';
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Random, but never the same phrase twice in a row.
  function pick(list) {
    var choices = list.filter(function (x) { return x !== last; });
    last = choices[Math.floor(Math.random() * choices.length)];
    return last;
  }

  function notes(freqs, gap) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    freqs.forEach(function (f, i) {
      var at = ctx.currentTime + i * gap;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.12, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.22);
    });
  }

  function spawn(className, text, left, delay) {
    var el = document.createElement('div');
    el.className = className;
    el.textContent = text;
    if (left !== undefined) el.style.left = left + '%';
    if (delay) el.style.animationDelay = delay + 's';
    document.body.appendChild(el);
    el.addEventListener('animationend', function () { el.remove(); });
  }

  function confetti(count) {
    if (calm) return;
    for (var i = 0; i < count; i++) {
      spawn('confetti', ['🎈', '⭐', '✨', '🌸', '🎉'][i % 5], Math.random() * 95, Math.random() * 0.6);
    }
  }

  return {
    // Returns the phrase so the game can show and speak it.
    right: function (streak) {
      var phrase = STREAK[streak] || pick(PRAISE);
      notes([523, 659, 784, 1047], 0.08);
      confetti(STREAK[streak] ? 40 : 14);
      if (!calm) spawn('popup', pick(FACES));
      return phrase;
    },
    retry: function () {
      notes([392, 440], 0.1);
      return pick(RETRY);
    },
    finish: function (stars) {
      notes([523, 659, 784, 1047, 784, 1047, 1319], 0.12);
      confetti(60);
      return FINISH[stars];
    }
  };
})();
