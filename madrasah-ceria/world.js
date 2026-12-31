/* Voxel world: characters, buildings, poses, movement and camera (Three.js). */
var World = (function () {
  'use strict';

  var T = window.THREE;
  var MAX_PIXEL_RATIO = 1.5; // sharp edges without overworking older tablets
  var SPEED = 5.5;           // world units per second

  var renderer, scene, camera;
  var clock = new T.Clock();
  var materials = {};
  var obstacles = [];
  var stations = {};
  var walkers = [];
  var player = null, teacher = null, arrow = null;
  var goalId = null;         // place of the next routine activity
  var hemi, sun;
  var target = null;         // tap-to-walk destination
  var keys = {};
  var frozen = true;
  var focus = null;          // station framed by the camera during an activity
  var litter = [];
  var hooks = { near: function () {}, litter: function () {} };
  var nearId = null;
  var signs = [];            // station name boards, hidden when they would block the view

  function mat(color) {
    if (!materials[color]) materials[color] = new T.MeshLambertMaterial({ color: color });
    return materials[color];
  }

  function mesh(geometry, color, x, y, z, parent) {
    var m = new T.Mesh(geometry, typeof color === 'object' ? color : mat(color));
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = m.receiveShadow = true;
    (parent || scene).add(m);
    return m;
  }

  // Everything is built from blocks, so round things become cubes.
  function box(w, h, d, color, x, y, z, parent) { return mesh(new T.BoxGeometry(w, h, d), color, x, y, z, parent); }
  function cyl(rt, rb, h, seg, color, x, y, z, parent) { var s = Math.max(rt, rb) * 1.7; return box(s, h, s, color, x, y, z, parent); }
  function ball(r, color, x, y, z, parent) { return box(r * 1.6, r * 1.6, r * 1.6, color, x, y, z, parent); }

  // A stepped pyramid of slabs: used for roofs, tree tops and the dome.
  function stepped(w, d, levels, h, color, x, y, z, parent) {
    for (var i = 0; i < levels; i++) {
      var k = 1 - i / levels;
      box(w * k, h, d * k, color, x, y + i * h, z, parent);
    }
  }

  function canvasTexture(w, h, draw) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  }

  function sign(text, x, y, z, parent) {
    var texture = canvasTexture(512, 128, function (g) {
      var w = 256, h = 64;
      g.scale(2, 2);
      g.fillStyle = '#134e4a'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fef9c3'; g.fillRect(5, 5, w - 10, h - 10);
      g.fillStyle = '#134e4a'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var size = 34;
      do { g.font = 'bold ' + size + 'px Trebuchet MS, sans-serif'; size -= 2; } while (g.measureText(text).width > w - 20);
      g.fillText(text, w / 2, h / 2 + 2);
    });
    var s = new T.Sprite(new T.SpriteMaterial({ map: texture }));
    s.scale.set(3.4, 0.85, 1);
    s.position.set(x, y, z);
    (parent || scene).add(s);
    return s;
  }

  // ---- characters ---------------------------------------------------------

  // Joints are nested groups so prayer and wudhu poses can bend hips, knees and elbows.
  function makeCharacter(c) {
    var root = new T.Group();
    var body = new T.Group(); root.add(body);
    var hips = new T.Group(); hips.position.y = 0.62; body.add(hips);
    var torso = new T.Group(); hips.add(torso);

    box(0.5, 0.62, 0.32, c.shirt, 0, 0.31, 0, torso);
    if (c.dress) box(0.64, 0.24, 0.44, c.shirt, 0, 0.1, 0, torso);
    if (c.stripes) [0.13, 0.31, 0.49].forEach(function (y) { box(0.52, 0.08, 0.34, c.stripes, 0, y, 0, torso); });
    var head = new T.Group(); head.position.y = 0.94; torso.add(head);
    box(0.66, 0.6, 0.54, c.skin, 0, 0, 0, head);
    [-1, 1].forEach(function (side) {
      box(0.14, 0.14, 0.03, 0xffffff, side * 0.15, 0.01, 0.275, head);
      box(0.08, 0.1, 0.03, 0x1c1917, side * 0.14, 0, 0.29, head);
      box(0.03, 0.03, 0.02, 0xffffff, side * 0.14 + 0.02, 0.03, 0.31, head);
      box(0.15, 0.04, 0.03, 0x3f2a1d, side * 0.15, 0.13, 0.28, head);
      box(0.1, 0.05, 0.02, 0xf4978e, side * 0.23, -0.12, 0.272, head);
      if (!c.hijab) box(0.08, 0.14, 0.12, c.skin, side * 0.37, -0.02, 0, head);
    });
    box(0.08, 0.08, 0.06, c.skin, 0, -0.07, 0.29, head);
    box(0.18, 0.05, 0.03, 0x9f1239, 0, -0.17, 0.28, head);
    if (c.glasses) {
      [-1, 1].forEach(function (side) {
        var x = side * 0.15;
        box(0.22, 0.03, 0.03, 0x111827, x, 0.1, 0.33, head);
        box(0.22, 0.03, 0.03, 0x111827, x, -0.08, 0.33, head);
        box(0.03, 0.18, 0.03, 0x111827, x - 0.1, 0.01, 0.33, head);
        box(0.03, 0.18, 0.03, 0x111827, x + 0.1, 0.01, 0.33, head);
      });
      box(0.1, 0.03, 0.03, 0x111827, 0, 0.04, 0.33, head);
    }

    if (c.hijab) {
      box(0.78, 0.14, 0.66, c.hijab, 0, 0.36, -0.02, head);
      box(0.56, 0.08, 0.48, c.hijab, 0, 0.46, -0.03, head);
      box(0.7, 0.07, 0.06, c.hijab, 0, 0.26, 0.28, head);
      box(0.76, 0.76, 0.14, c.hijab, 0, -0.04, -0.33, head);
      box(0.1, 0.68, 0.5, c.hijab, -0.37, -0.04, -0.03, head);
      box(0.1, 0.68, 0.5, c.hijab, 0.37, -0.04, -0.03, head);
      box(0.66, 0.24, 0.46, c.hijab, 0, 0.54, 0, torso);
    } else {
      box(0.7, 0.14, 0.58, c.hair, 0, 0.34, -0.01, head);
      box(0.7, 0.42, 0.1, c.hair, 0, 0.1, -0.3, head);
      [-1, 1].forEach(function (side) { box(0.08, 0.22, 0.4, c.hair, side * 0.36, 0.18, -0.08, head); });
      // Little tufts give each head a blocky fringe.
      [[-0.24, 0.27], [-0.08, 0.3], [0.1, 0.28], [0.25, 0.3]].forEach(function (t) { box(0.15, 0.1, 0.08, c.hair, t[0], t[1], 0.28, head); });
      if (c.peci) {
        box(0.6, 0.2, 0.5, c.peci, 0, 0.5, -0.03, head);
        box(0.5, 0.06, 0.4, c.peci, 0, 0.63, -0.03, head);
      }
    }

    function arm(side) {
      var shoulder = new T.Group(); shoulder.position.set(side * 0.34, 0.54, 0); torso.add(shoulder);
      box(0.14, 0.3, 0.14, c.shirt, 0, -0.14, 0, shoulder);
      var elbow = new T.Group(); elbow.position.y = -0.28; shoulder.add(elbow);
      box(0.12, 0.24, 0.12, c.shirt, 0, -0.12, 0, elbow);
      ball(0.08, c.skin, 0, -0.29, 0, elbow);
      return { shoulder: shoulder, elbow: elbow };
    }

    function leg(side) {
      var thigh = new T.Group(); thigh.position.x = side * 0.14; hips.add(thigh);
      box(0.18, 0.32, 0.18, c.pants, 0, -0.16, 0, thigh);
      var knee = new T.Group(); knee.position.y = -0.31; thigh.add(knee);
      box(0.16, 0.28, 0.16, c.pants, 0, -0.13, 0, knee);
      box(0.19, 0.09, 0.3, c.shoes || 0x1c1917, 0, -0.27, 0.07, knee);
      return { thigh: thigh, knee: knee };
    }

    root.scale.setScalar(c.scale || 1);
    return {
      root: root, body: body, hips: hips, torso: torso, head: head,
      arms: [arm(-1), arm(1)], legs: [leg(-1), leg(1)], phase: 0, pose: null
    };
  }

  // hipsY, torso bend, shoulder, elbow, arm inward, thigh, knee, head turn
  var POSES = {
    berdiri: [0.62, 0, 0, 0, 0, 0, 0, 0],
    takbir: [0.62, 0, -0.5, -2.5, 0, 0, 0, 0],
    sedekap: [0.62, 0.05, -0.35, -1.5, 0.45, 0, 0, 0],
    ruku: [0.62, 1.5, -1.3, 0, 0, 0, 0, 0],
    sujud: [0.36, 2.0, -2.5, -0.5, 0, 0, 1.57, 0],
    duduk: [0.2, 0, -0.55, -0.5, 0, -1.55, 3.05, 0],
    salam: [0.2, 0, -0.55, -0.5, 0, -1.55, 3.05, 1.2],
    cuci: [0.62, 0.25, -1.0, -0.8, 0.4, 0, 0, 0],
    muka: [0.62, 0.15, -0.9, -2.2, 0.25, 0, 0, 0],
    kepala: [0.62, 0, -2.6, -0.9, 0.2, 0, 0, 0],
    kaki: [0.62, 1.2, -1.4, -0.2, 0.2, 0, 0, 0],
    doa: [0.62, 0, -0.7, -1.4, 0.2, 0, 0, 0],
    senang: [0.62, 0, -2.7, -0.2, -0.5, 0, 0, 0],
    tidur: [0.62, 0, 0, 0, 0, 0, 0, 0, -1.57, 0.95]
  };

  function ease(obj, prop, value, k) { obj[prop] += (value - obj[prop]) * k; }

  function animate(ch, dt, moving) {
    var k = Math.min(1, dt * 9);
    var p = POSES[ch.pose] || POSES.berdiri;
    var swing = 0;
    if (!ch.pose && moving) {
      ch.phase += dt * 10;
      swing = Math.sin(ch.phase) * 0.7;
    }
    ease(ch.hips.position, 'y', p[0], k);
    ease(ch.body.rotation, 'x', p[8] || 0, k);
    ease(ch.body.position, 'y', p[9] || 0, k);
    ease(ch.torso.rotation, 'x', p[1], k);
    ease(ch.head.rotation, 'y', p[7], k);
    [0, 1].forEach(function (i) {
      var side = i ? 1 : -1;
      ease(ch.arms[i].shoulder.rotation, 'x', p[2] + side * swing * 0.8, k);
      ease(ch.arms[i].shoulder.rotation, 'z', -side * p[4], k);
      ease(ch.arms[i].elbow.rotation, 'x', p[3], k);
      ease(ch.legs[i].thigh.rotation, 'x', p[5] - side * swing, k);
      ease(ch.legs[i].knee.rotation, 'x', p[6], k);
    });
  }

  // ---- scenery ------------------------------------------------------------

  function tree(x, z) {
    box(0.4, 1.1, 0.4, 0x92400e, x, 0.55, z);
    box(1.8, 0.6, 1.8, 0x22a35a, x, 1.4, z);
    box(1.3, 0.6, 1.3, 0x2fbf6b, x, 2.0, z);
    box(0.75, 0.5, 0.75, 0x4ade80, x, 2.55, z);
    obstacles.push([x, z, 0.5]);
  }

  // Open pavilion: back wall, two posts and a roof, so the camera can see inside.
  function pavilion(g, wall, roof) {
    box(5, 0.15, 3.6, 0xd6d3d1, 0, 0.07, -0.6, g);
    box(5, 2.4, 0.2, wall, 0, 1.2, -2.3, g);
    [-2.35, 2.35].forEach(function (x) { box(0.22, 2.4, 0.22, 0x92400e, x, 1.2, -0.2, g); });
    stepped(5.6, 3.4, 5, 0.26, roof, 0, 2.53, -1.2, g);
  }

  function table(g, x, z) {
    box(2.2, 0.1, 1.2, 0xa16207, x, 0.75, z, g);
    [-0.9, 0.9].forEach(function (dx) { box(0.12, 0.7, 0.9, 0x78350f, x + dx, 0.38, z, g); });
  }

  var BUILDERS = {
    jalan: function (g) {
      cyl(0.08, 0.08, 2.2, 6, 0x475569, -1.6, 1.1, -0.6, g);
      box(0.5, 1.1, 0.3, 0x1f2937, -1.6, 2.4, -0.6, g);
      [0xef4444, 0xfacc15, 0x22c55e].forEach(function (c, i) { ball(0.13, c, -1.6, 2.75 - i * 0.34, -0.4, g); });
    },
    kamar: function (g) {
      pavilion(g, 0xbfdbfe, 0x7c3aed);
      box(2.3, 0.45, 1.3, 0x92400e, 0, 0.3, -0.9, g);
      box(2.2, 0.14, 1.2, 0x60a5fa, 0, 0.58, -0.9, g);
      box(0.45, 0.14, 0.8, 0xffffff, -0.85, 0.7, -0.9, g);
      box(0.8, 1.6, 0.5, 0xa16207, 1.8, 0.9, -1.9, g);
    },
    mandi: function (g) {
      pavilion(g, 0x99f6e4, 0x0891b2);
      box(1.3, 0.9, 1.0, 0xe2e8f0, -1.4, 0.6, -1.6, g);
      box(1.1, 0.05, 0.8, 0x38bdf8, -1.4, 1.07, -1.6, g);
      cyl(0.18, 0.14, 0.25, 8, 0xf472b6, -0.9, 1.2, -1.2, g);
      cyl(0.04, 0.04, 1.0, 5, 0x475569, 1.4, 1.6, -2.1, g);
      cyl(0.22, 0.1, 0.12, 8, 0x475569, 1.4, 2.1, -1.95, g);
    },
    salat: function (g) {
      pavilion(g, 0xfef9c3, 0x059669);
      stepped(1.8, 1.8, 5, 0.22, 0xfbbf24, 0, 3.86, -1.2, g); // dome
      cyl(0.04, 0.04, 0.5, 4, 0xfbbf24, 0, 5.1, -1.2, g);
      box(0.6, 4.4, 0.6, 0xfafaf9, 3.0, 2.2, -1.8, g); // minaret
      stepped(1.0, 1.0, 4, 0.2, 0x059669, 3.0, 4.5, -1.8, g);
      [-1.4, 0, 1.4].forEach(function (x) { box(1.1, 0.03, 1.9, 0x047857, x, 0.17, -0.4, g); });
      box(0.6, 0.9, 0.35, 0x92400e, 1.7, 0.6, -2.0, g); // mimbar
    },
    makan: function (g) {
      pavilion(g, 0xfecdd3, 0xd97706);
      table(g, 0, -1.2);
      [-0.7, 0, 0.7].forEach(function (x, i) {
        cyl(0.24, 0.18, 0.07, 8, 0xffffff, x, 0.84, -1.2, g);
        ball(0.13, [0xfefce8, 0x84cc16, 0xf97316][i], x, 0.92, -1.2, g);
      });
    },
    keluarga: function (g) {
      pavilion(g, 0xe9d5ff, 0xdb2777);
      box(2.6, 0.5, 0.9, 0x0d9488, -0.4, 0.45, -1.7, g);
      box(2.6, 0.9, 0.25, 0x0f766e, -0.4, 0.9, -2.1, g);
      box(0.5, 0.5, 0.5, 0xef4444, 1.7, 0.4, -0.9, g);
      ball(0.3, 0xfacc15, -1.8, 0.45, -0.5, g);
    },
    gerbang: function (g) {
      [-1.7, 1.7].forEach(function (x) { box(0.5, 3, 0.5, 0x0d9488, x, 1.5, -1.2, g); ball(0.34, 0xfbbf24, x, 3.3, -1.2, g); });
      box(4, 0.5, 0.4, 0x0d9488, 0, 2.9, -1.2, g);
    },
    wudhu: function (g) {
      pavilion(g, 0x7dd3fc, 0x0369a1);
      box(3.6, 0.3, 0.5, 0x94a3b8, 0, 1.0, -2.0, g);
      [-1.2, 0, 1.2].forEach(function (x) {
        cyl(0.07, 0.07, 0.3, 5, 0x475569, x, 1.3, -1.95, g);
        box(0.05, 0.6, 0.05, 0x38bdf8, x, 0.65, -1.75, g);
      });
    },
    mushola: function (g) {
      pavilion(g, 0xfef3c7, 0x15803d);
      stepped(1.5, 1.5, 4, 0.22, 0xfbbf24, 0, 3.86, -1.2, g);
      cyl(0.04, 0.04, 0.5, 4, 0xfbbf24, 0, 4.9, -1.2, g);
      [-1.4, 0, 1.4].forEach(function (x) { box(1.1, 0.03, 1.9, 0x047857, x, 0.17, -0.4, g); });
    },
    iqra: function (g) {
      pavilion(g, 0xfde68a, 0xb45309);
      box(2.8, 1.3, 0.1, 0x14532d, 0, 1.5, -2.15, g);
      sign('ا ب ت ث', 0, 1.5, -2.0, g);
      [-1.2, 1.2].forEach(function (x) { box(0.9, 0.08, 0.6, 0xa16207, x, 0.6, -1.2, g); });
    },
    angka: function (g) {
      pavilion(g, 0xfecaca, 0xbe123c);
      box(2.8, 1.3, 0.1, 0x14532d, 0, 1.5, -2.15, g);
      sign('A B C  1 2 3', 0, 1.5, -2.0, g);
      [[-1.5, 0xef4444], [-0.9, 0x3b82f6], [1.5, 0xfacc15]].forEach(function (b) { box(0.5, 0.5, 0.5, b[1], b[0], 0.4, -1.1, g); });
    },
    taman: function (g) {
      box(5, 0.1, 3.6, 0x86efac, 0, 0.05, -0.6, g);
      for (var i = 0; i < 9; i++) {
        var x = -2 + i * 0.5, z = -1.9 + (i % 3) * 0.3;
        cyl(0.03, 0.03, 0.5, 4, 0x166534, x, 0.3, z, g);
        ball(0.17, [0xef4444, 0xfacc15, 0xa855f7][i % 3], x, 0.62, z, g);
      }
      ball(0.5, 0x3b82f6, -1.7, 0.6, -0.8, g);
      box(0.8, 0.8, 0.8, 0xef4444, 0, 0.5, -0.9, g);
      stepped(1, 1, 4, 0.24, 0xfacc15, 1.7, 0.22, -0.8, g);
    },
    kantin: function (g) {
      pavilion(g, 0xfed7aa, 0xea580c);
      box(3.4, 0.9, 0.8, 0xa16207, 0, 0.6, -1.6, g);
      [[-1.1, 0xfefce8], [0, 0x84cc16], [1.1, 0xf97316]].forEach(function (f) {
        cyl(0.32, 0.22, 0.16, 7, 0xffffff, f[0], 1.13, -1.6, g);
        ball(0.2, f[1], f[0], 1.3, -1.6, g);
      });
    },
    sampah: function (g) {
      pavilion(g, 0xbbf7d0, 0x4d7c0f);
      [[-1, 0x16a34a, 'Organik'], [1, 0xeab308, 'Anorganik']].forEach(function (b) {
        cyl(0.5, 0.42, 1.1, 8, b[1], b[0], 0.7, -1.3, g);
        var s = sign(b[2], b[0], 1.6, -1.2, g);
        s.scale.set(1.5, 0.4, 1);
      });
    }
  };

  function addStation(s) {
    var g = new T.Group();
    g.position.set(s.x, 0, s.z);
    scene.add(g);
    BUILDERS[s.id](g);
    g.userData.z = s.z;
    signs.push({ sprite: sign(s.name, 0, 4.9, -1.2, g), z: s.z - 1.2 });
    var marker = box(0.34, 0.34, 0.34, 0xfbbf24, 0, 2.9, 1.2, g);
    if (s.id !== 'jalan') obstacles.push([s.x, s.z - 1.8, 1.6]); // the crossing has no building to block
    stations[s.id] = { id: s.id, x: s.x, z: s.z + 1.2, marker: marker, group: g };
  }

  function buildGround() {
    var grass = canvasTexture(64, 64, function (g) {
      for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
        g.fillStyle = (x + y) % 2 ? '#8fd14f' : '#9bdb5c';
        g.fillRect(x * 8, y * 8, 8, 8);
      }
    });
    grass.magFilter = T.NearestFilter;
    grass.wrapS = grass.wrapT = T.RepeatWrapping;
    grass.repeat.set(12, 14);
    var ground = mesh(new T.PlaneGeometry(96, 112), new T.MeshLambertMaterial({ map: grass }), 0, 0, 14);
    ground.rotation.x = -Math.PI / 2;
    ground.name = 'ground';
    box(13, 0.04, 9, 0xf3e3bd, 0, 0.02, 0);
    box(9, 0.04, 13, 0xf3e3bd, 0, 0.018, 0);
    cyl(0.08, 0.08, 4.5, 6, 0xd6d3d1, 0, 2.25, 0);
    box(1.4, 0.45, 0.04, 0xdc2626, 0.74, 4.25, 0);
    box(1.4, 0.45, 0.04, 0xffffff, 0.74, 3.8, 0);
    obstacles.push([0, 0, 0.3]);
    for (var i = 0; i < 26; i++) {
      var a = i / 26 * Math.PI * 2;
      var tx = Math.cos(a) * 24 + Math.sin(i * 7) * 1.5, tz = Math.sin(a) * 22;
      if (tz < 14 || Math.abs(tx) > 19) tree(tx, tz);
    }
    box(60, 0.04, 4, 0x475569, 0, 0.04, 22);
    for (var x = -28; x <= 28; x += 4) box(1.6, 0.02, 0.18, 0xfef08a, x, 0.07, 22);
    for (var z = 20.5; z <= 23.6; z += 0.75) box(2.6, 0.02, 0.4, 0xffffff, 0, 0.08, z);
    var path = mesh(new T.PlaneGeometry(3, 18), 0xe7d8b1, 0, 0.03, 29);
    path.rotation.x = -Math.PI / 2;
    var floor = mesh(new T.PlaneGeometry(30, 20), 0xfde8c8, 0, 0.02, 40);
    floor.rotation.x = -Math.PI / 2;
    for (var f = -16; f <= 16; f += 2) if (Math.abs(f) > 2) box(0.2, 0.8, 0.2, 0xfafaf9, f, 0.4, 28.5);
    [-19, 19].forEach(function (side) { [30, 37, 44, 50].forEach(function (z2) { tree(side, z2); }); });
  }

  // ---- setup and loop -----------------------------------------------------

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function init(canvas, stationList) {
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene();
    scene.background = new T.Color(0x7dd3fc);
    scene.fog = new T.Fog(0x7dd3fc, 26, 55);
    hemi = new T.HemisphereLight(0xffffff, 0x4d7c0f, 0.68);
    scene.add(hemi);
    sun = new T.DirectionalLight(0xfff2cc, 0.55);
    sun.position.set(6, 12, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    var view = sun.shadow.camera;
    view.left = view.bottom = -18;
    view.right = view.top = 18;
    view.far = 50;
    sun.shadow.bias = -0.001;
    scene.add(sun, sun.target);
    camera = new T.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 9, 14);
    buildGround();
    stationList.forEach(addStation);
    arrow = new T.Group();
    [[0.66, -0.3], [0.46, -0.06], [0.26, 0.18], [0.1, 0.4]].forEach(function (s) { box(s[0], 0.14, 0.24, 0xf43f5e, 0, 0, s[1], arrow); });
    scene.add(arrow);
    resize();
    window.addEventListener('resize', resize);

    var ray = new T.Raycaster();
    var plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
    canvas.addEventListener('pointerdown', function (e) {
      if (frozen) return;
      ray.setFromCamera({ x: e.clientX / window.innerWidth * 2 - 1, y: 1 - e.clientY / window.innerHeight * 2 }, camera);
      var hit = ray.ray.intersectPlane(plane, new T.Vector3());
      if (hit) target = hit;
    });
    window.addEventListener('keydown', function (e) {
      if (e.key.indexOf('Arrow') === 0 && !frozen) e.preventDefault();
      keys[e.key.toLowerCase()] = true;
    });
    window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
    window.addEventListener('blur', function () { keys = {}; });
    renderer.setAnimationLoop(frame);
  }

  function blocked(x, z) {
    return Math.abs(x) > 21 || z < -19 || z > 50 || obstacles.some(function (o) {
      return (x - o[0]) * (x - o[0]) + (z - o[1]) * (z - o[1]) < (o[2] + 0.3) * (o[2] + 0.3);
    });
  }

  // Returns true while the character actually moved; slides along obstacles.
  function step(ch, dx, dz, distance) {
    var len = Math.hypot(dx, dz);
    if (len < 0.001) return false;
    var p = ch.root.position;
    var nx = p.x + dx / len * distance, nz = p.z + dz / len * distance;
    var moved = false;
    if (!blocked(nx, p.z)) { p.x = nx; moved = true; }
    if (!blocked(p.x, nz)) { p.z = nz; moved = true; }
    ch.root.rotation.y = Math.atan2(dx, dz);
    return moved;
  }

  function frame() {
    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;
    var moving = false;

    if (player && !frozen) {
      var dx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0);
      var dz = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
      if (dx || dz) target = null;
      else if (target) {
        dx = target.x - player.root.position.x;
        dz = target.z - player.root.position.z;
        if (Math.hypot(dx, dz) < 0.3) { target = null; dx = dz = 0; }
      }
      moving = step(player, dx, dz, SPEED * dt);
    }

    if (player) {
      var p = player.root.position;
      animate(player, dt, moving);

      // The teacher follows a few steps behind.
      var q = teacher.root.position;
      var follow = !frozen && Math.hypot(p.x - q.x, p.z - q.z) > 2.2;
      if (follow) step(teacher, p.x - q.x, p.z - q.z, SPEED * 0.85 * dt);
      animate(teacher, dt, follow);

      var near = null, next = stations[goalId] || null;
      Object.keys(stations).forEach(function (id) {
        var s = stations[id];
        s.marker.rotation.y += dt * 2;
        s.marker.position.y = (id === goalId ? 3.4 : 2.9) + Math.sin(t * 3 + s.x) * 0.15;
        s.marker.visible = !focus;
        if (Math.hypot(p.x - s.x, p.z - s.z) < 2.4) near = id;
        s.marker.material = mat(id === goalId ? 0xf43f5e : 0xfbbf24);
        s.marker.scale.setScalar(id === goalId ? 1.5 : 1);
      });
      if (near !== nearId && !frozen) { nearId = near; hooks.near(near); }

      Object.keys(stations).forEach(function (id) {
        var g = stations[id].group;
        g.visible = !(g.position.z - p.z > 3 && Math.abs(g.position.x - p.x) < 8);
      });

      arrow.visible = !!next && !frozen && near !== goalId;
      if (arrow.visible) {
        var angle = Math.atan2(next.x - p.x, next.z - p.z);
        arrow.position.set(p.x + Math.sin(angle) * 1.1, 0.25, p.z + Math.cos(angle) * 1.1);
        arrow.rotation.y = angle;
      }

      for (var i = litter.length - 1; i >= 0 && !frozen; i--) {
        var l = litter[i];
        l.mesh.rotation.y += dt * 1.5;
        if (Math.hypot(p.x - l.mesh.position.x, p.z - l.mesh.position.z) < 0.8) {
          scene.remove(l.mesh);
          litter.splice(i, 1);
          target = null;
          hooks.litter(l.item, litter.length);
          break;
        }
      }
    }

    walkers.forEach(function (w) {
      var pos = w.ch.root.position;
      w.wait -= dt;
      var dx = w.tx - pos.x, dz = w.tz - pos.z;
      var go = w.wait <= 0 && Math.hypot(dx, dz) > 0.3;
      if (go && !step(w.ch, dx, dz, 1.6 * dt)) go = false;
      if (!go && w.wait <= 0) {
        w.tx = Math.random() * 12 - 6;
        w.tz = Math.random() * 10 - 5;
        w.wait = 1 + Math.random() * 3;
      }
      animate(w.ch, dt, go);
    });

    // Camera: third person while walking; in an activity, raise the view so the sheet covers empty ground.
    var want = new T.Vector3(0, 9, 14), look = new T.Vector3(0, 0, 0);
    if (player) {
      var at = player.root.position;
      if (focus) {
        want.set(at.x + 0.6, 2.6, at.z + 5.6);
        look.set(at.x, -0.05, at.z);
      } else {
        want.set(at.x, 6.2, at.z + 9);
        look.set(at.x, 0.8, at.z - 1.5);
      }
    }
    if (player) {
      sun.target.position.copy(player.root.position);
      sun.position.copy(player.root.position).add(new T.Vector3(6, 12, 8));
    }

    signs.forEach(function (b) { b.sprite.visible = !focus && b.z < camera.position.z - 9; });
    camera.position.lerp(want, Math.min(1, dt * 4));
    camera.userData.look = camera.userData.look || look.clone();
    camera.userData.look.lerp(look, Math.min(1, dt * 4));
    camera.lookAt(camera.userData.look);
    renderer.render(scene, camera);
  }

  // ---- public API ---------------------------------------------------------

  // Renders one character to an image for the selection cards.
  function portrait(config) {
    var r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setSize(192, 256);
    var s = new T.Scene();
    s.add(new T.HemisphereLight(0xffffff, 0x64748b, 1));
    var ch = makeCharacter(config);
    ch.root.rotation.y = 0.35;
    s.add(ch.root);
    var cam = new T.PerspectiveCamera(32, 0.75, 0.1, 20);
    var k = config.scale || 1;
    cam.position.set(0, 1.3 * k, 4.2 * k);
    cam.lookAt(0, 0.95 * k, 0);
    r.render(s, cam);
    var url = r.domElement.toDataURL();
    r.dispose();
    r.forceContextLoss();
    return url;
  }

  function spawn(kidConfig, teacherConfig, friends) {
    [player, teacher].concat(walkers.map(function (w) { return w.ch; })).forEach(function (c) { if (c) scene.remove(c.root); });
    player = makeCharacter(kidConfig);
    teacher = makeCharacter(teacherConfig);
    player.root.position.set(0, 0, 5);
    teacher.root.position.set(1.6, 0, 5.5);
    scene.add(player.root, teacher.root);
    walkers = friends.map(function (f, i) {
      var ch = makeCharacter(f);
      ch.root.position.set(-5 + i * 2.5, 0, -2 + (i % 2) * 3);
      scene.add(ch.root);
      return { ch: ch, tx: 0, tz: 0, wait: i };
    });
  }

  return {
    init: init,
    portrait: portrait,
    spawn: spawn,
    on: function (name, fn) { hooks[name] = fn; },
    freeze: function (on) { frozen = on; target = null; keys = {}; },

    // Walk up to a station and face the camera for an activity.
    enter: function (id) {
      var s = stations[id];
      this.freeze(true);
      focus = id;
      player.root.position.set(s.x, 0, s.z);
      teacher.root.position.set(s.x - 1.9, 0, s.z - 0.4);
      teacher.root.rotation.y = 0.5;
      player.root.rotation.y = 0;
      camera.position.set(s.x + 0.6, 2.6, s.z + 5.6);
      camera.userData.look = new T.Vector3(s.x, -0.05, s.z);
    },
    leave: function () {
      focus = null;
      nearId = null;
      if (player) player.pose = null;
      this.freeze(false);
    },
    // side = true turns the child sideways so prayer movements read clearly.
    pose: function (name, side) {
      player.pose = name;
      if (name === 'tidur' && focus) player.root.position.set(stations[focus].x + 0.8, 0, stations[focus].z - 2.1);
      player.root.rotation.y = name === 'tidur' ? Math.PI / 2 : side ? Math.PI / 2 * 0.8 : 0;
    },
    goal: function (id) { goalId = id; },
    // Swap the adult who follows the child (teacher at school, parents at home).
    companion: function (config) {
      // No adult at all on the walk to and from school.
      if (!config) { teacher.root.visible = false; return; }
      var next = makeCharacter(config);
      next.root.position.copy(teacher.root.position);
      next.root.rotation.copy(teacher.root.rotation);
      scene.remove(teacher.root);
      teacher = next;
      scene.add(next.root);
    },
    // Sky and light follow the in-game hour.
    sky: function (hour) {
      var color = hour < 5.5 ? 0x312e81 : hour < 7 ? 0xfbcfe8 : hour < 15 ? 0x7dd3fc : hour < 17.5 ? 0xfdba74 : hour < 18.5 ? 0xa78bfa : 0x1e1b4b;
      var night = hour < 5.5 || hour >= 18.5;
      scene.background.set(color);
      scene.fog.color.set(color);
      hemi.intensity = night ? 0.55 : 0.68;
      sun.intensity = night ? 0.2 : 0.5;
    },
    // Put the child just in front of a place, for starting the day or walking on.
    goTo: function (id) {
      var s = stations[id];
      player.root.position.set(s.x, 0, s.z + 2.6);
      teacher.root.position.set(s.x + 1.7, 0, s.z + 2.9);
      camera.position.set(s.x, 6.2, s.z + 11.6);
      camera.userData.look = new T.Vector3(s.x, 0.8, s.z + 1.1);
    },
    scatter: function (items) {
      litter.forEach(function (l) { scene.remove(l.mesh); });
      litter = items.map(function (item, i) {
        var a = i / items.length * Math.PI * 2 + 0.4;
        var m = item.organic
          ? box(0.45, 0.45, 0.45, 0x84cc16, Math.cos(a) * 5, 0.3, Math.sin(a) * 4)
          : box(0.3, 0.55, 0.3, 0x38bdf8, Math.cos(a) * 5, 0.3, Math.sin(a) * 4);
        return { item: item, mesh: m };
      });
    },
    // Put the child back in the yard, facing the camera.
    toYard: function () {
      player.root.position.set(0, 0, 2.5);
      teacher.root.position.set(1.8, 0, 2.8);
    }
  };
})();
