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
  var player = null, arrow = null;
  // Adults are only in the scene while they do something together with the child.
  var adults = [], mirror = false;
  var goalId = null;         // place of the next routine activity
  var hemi, sun;
  var target = null;         // tap-to-walk destination
  var keys = {};
  var frozen = true;
  var focus = null;          // station framed by the camera during an activity
  var litter = [];
  var hooks = { near: function () {}, litter: function () {}, walk: function () {}, jumped: function () {} };
  var walking = false;        // tells the page when to offer the jump button
  var covered = 0, lift = 0;  // height of the card at the bottom, and how far the picture has moved up
  var nearId = null;
  var signs = [];            // station name boards, hidden when they would block the view

  var walls = [];             // solid walls and fences: [x1, z1, x2, z2], along x or along z
  var BODY = 0.28;            // how close the middle of a character may get to a wall

  function addWall(x1, z1, x2, z2) { walls.push([x1, z1, x2, z2]); }

  function hitsWall(x, z) {
    return walls.some(function (w) {
      var dx = x - Math.max(w[0], Math.min(w[2], x)), dz = z - Math.max(w[1], Math.min(w[3], z));
      return dx * dx + dz * dz < BODY * BODY;
    });
  }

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
      var hand = new T.Group(); hand.position.y = -0.29; elbow.add(hand);
      return { shoulder: shoulder, elbow: elbow, hand: hand };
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
      arms: [arm(-1), arm(1)], legs: [leg(-1), leg(1)], phase: 0, pose: null, held: null, sit: null, stool: null, look: c
    };
  }

  // hipsY, torso bend, shoulder, elbow, arm inward, thigh, knee, head turn, body tilt, body height,
  // forearm inward, hand (0 both, -1 right only, 1 left only)
  var POSES = {
    berdiri: [0.62, 0, 0, 0, 0, 0, 0, 0],
    takbir: [0.62, 0, -1.2, -1.95, -0.35, 0, 0, 0],
    sedekap: [0.62, 0.03, -0.4, -1.75, 0.35, 0, 0, 0, 0, 0, 0.62],
    ruku: [0.62, 1.5, -0.5, 0, 0.05, 0, 0, 0],
    sujud: [0.4, 1.7, -2.7, -0.4, -0.25, 0, 1.57, 0],
    duduk: [0.2, 0, -0.55, -0.5, 0, -1.55, 3.05, 0],
    tasyahud: [0.2, 0, -0.55, -0.5, 0, -1.55, 3.05, 0],
    salam: [0.2, 0, -0.55, -0.5, 0, -1.55, 3.05, 0],
    dudukdoa: [0.2, 0, -0.7, -1.4, 0.1, -1.55, 3.05, 0, 0, 0, 0.3],
    cuci: [0.62, 0.25, -1.0, -0.8, 0.25, 0, 0, 0, 0, 0, 0.4],
    muka: [0.62, 0.12, -1.6, -1.4, 0.15, 0, 0, 0, 0, 0, 0.35],
    kumur: [0.62, 0.12, -1.55, -1.35, 0.2, 0, 0, 0, 0, 0, 0.55, -1],
    hidung: [0.62, 0.12, -1.7, -1.35, 0.2, 0, 0, 0, 0, 0, 0.55, 1],
    minum: [0.62, -0.08, -1.4, -1.45, 0.2, 0, 0, 0, 0, 0, 0.5, -1],
    kepala: [0.62, 0, -2.2, -0.7, -0.2, 0, 0, 0],
    telinga: [0.62, 0, 0, 0, -1.8, 0, 0, 0, 0, 0, 4.35],
    siram: [0.62, 0.05, -2.5, -0.35, -1.0, 0, 0, 0, 0, 0, -0.3, -1],
    pegang: [0.62, 0, -0.8, -1.0, 0.1, 0, 0, 0, 0, 0, 0.25],
    salim: [0.62, 0.55, -1.5, -0.2, 0.3, 0, 0, 0, 0, 0, 0.2, -1],
    sodor: [0.62, 0.15, -1.3, -0.4, 0, 0, 0, 0, 0, 0, 0, -1],
    suap: [0.62, 0.08, -0.9, -1.7, 0.1, 0, 0, 0, 0, 0, 0.35, -1],
    sapa: [0.62, 0, -1.5, -1.6, -0.75, 0, 0, 0, 0, 0, 0, -1],
    kaki: [0.5, 1.4, -1.55, -0.1, 0.1, -0.7, 1.3, 0],
    rapi: [0.62, 0.9, -1.6, -0.15, 0.1, 0, 0, 0],
    doa: [0.62, 0, -0.7, -1.4, 0.1, 0, 0, 0, 0, 0, 0.3],
    senang: [0.62, 0, -2.7, -0.2, -0.5, 0, 0, 0],
    tidur: [0.62, 0, 0, 0, 0, 0, 0, 0, -1.57, 0.95]
  };

  function ease(obj, prop, value, k) { obj[prop] += (value - obj[prop]) * k; }

  // ---- things held in the hand --------------------------------------------

  var glassMat = null;
  // Each maker returns where the thing belongs ('hand', 'torso' or 'floor') and builds it there.
  var THINGS = {
    gelas: { at: 'hand', upright: true, build: function (g) {
      glassMat = glassMat || new T.MeshLambertMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.45, depthWrite: false });
      box(0.11, 0.13, 0.11, 0x38bdf8, 0, 0.04, 0.07, g);
      box(0.15, 0.22, 0.15, glassMat, 0, 0.08, 0.07, g);
    } },
    air: { at: 'hand', upright: true, drops: 6, build: function () {} },
    gayung: { at: 'hand', upright: true, drops: 8, build: function (g) {
      box(0.22, 0.16, 0.22, 0xef4444, 0.06, 0.06, 0.02, g);
      box(0.18, 0.02, 0.18, 0x38bdf8, 0.06, 0.15, 0.02, g);
    } },
    sabun: { at: 'hand', upright: true, build: function (g) {
      box(0.18, 0.09, 0.12, 0xf472b6, 0, 0.03, 0.05, g);
      [[0.1, 0.1], [-0.08, 0.13], [0.02, 0.17], [0.14, -0.02], [-0.13, 0.02]].forEach(function (b) { box(0.07, 0.07, 0.07, 0xffffff, b[0], b[1], 0.06, g); });
    } },
    sikat: { at: 'hand', upright: true, build: function (g) {
      box(0.3, 0.04, 0.04, 0x2563eb, 0.1, 0.02, 0.06, g);
      box(0.08, 0.07, 0.05, 0xffffff, 0.24, 0.05, 0.06, g);
    } },
    sendok: { at: 'hand', upright: true, build: function (g) {
      box(0.035, 0.2, 0.035, 0x94a3b8, 0, 0.08, 0.06, g);
      box(0.09, 0.09, 0.04, 0xcbd5e1, 0, 0.2, 0.06, g);
    } },
    koin: { at: 'hand', upright: true, build: function (g) { box(0.13, 0.13, 0.04, 0xfacc15, 0, 0.07, 0.04, g); } },
    telunjuk: { at: 'hand', build: function (g, look) { box(0.045, 0.16, 0.045, look.skin, 0, -0.12, 0.02, g); } },
    handuk: { at: 'torso', build: function (g) {
      box(0.62, 0.3, 0.05, 0xfacc15, 0, 0.76, 0.38, g);
      box(0.62, 0.05, 0.06, 0xf97316, 0, 0.66, 0.38, g);
    } },
    baju: { at: 'torso', build: function (g) { shirt(g, 0xf8fafc, 0x0ea5e9); } },
    piyama: { at: 'torso', build: function (g) { shirt(g, 0xa78bfa, 0xfef08a); } },
    tas: { at: 'torso', build: function (g) { bag(g, 0.16, 0.42); } },
    ransel: { at: 'torso', build: function (g) { bag(g, 0.32, -0.27); } },
    quran: { at: 'torso', build: function (g) { book(g, 0x15803d); } },
    buku: { at: 'torso', build: function (g) { book(g, 0xea580c); } },
    sepatu: { at: 'floor', build: function (g) {
      [-0.16, 0.16].forEach(function (x) { box(0.19, 0.11, 0.32, 0x1c1917, x, 0.06, 0.6, g); box(0.12, 0.02, 0.14, 0xffffff, x, 0.12, 0.62, g); });
    } },
    selimut: { at: 'floor', build: function (g) {
      box(0.95, 0.1, 0.5, 0x2563eb, 0, 0.62, 0.85, g);
      box(0.95, 0.03, 0.12, 0xffffff, 0, 0.68, 0.68, g);
    } }
  };

  function shirt(g, cloth, trim) {
    box(0.4, 0.42, 0.06, cloth, 0, 0.28, 0.44, g);
    [-0.27, 0.27].forEach(function (x) { box(0.16, 0.16, 0.06, cloth, x, 0.41, 0.44, g); });
    box(0.18, 0.05, 0.07, trim, 0, 0.48, 0.45, g);
  }
  function bag(g, y, z) {
    box(0.42, 0.44, 0.2, 0xdc2626, 0, y, z, g);
    box(0.3, 0.16, 0.05, 0xfacc15, 0, y - 0.08, z + (z < 0 ? -0.12 : 0.12), g);
  }
  function book(g, cover) {
    var b = new T.Group();
    b.position.set(0, 0.24, 0.42);
    b.rotation.x = 0.75; // open towards the face
    g.add(b);
    box(0.44, 0.04, 0.3, cover, 0, 0, 0, b);
    [-0.105, 0.105].forEach(function (x) { box(0.19, 0.03, 0.26, 0xfefce8, x, 0.03, 0, b); });
    [-0.06, 0, 0.06].forEach(function (z) { [-0.105, 0.105].forEach(function (x) { box(0.13, 0.008, 0.018, 0x44403c, x, 0.05, z, b); }); });
  }

  // Puts a thing in the character's hand (or on the body, or on the floor); no name takes it away.
  function hold(ch, name, hand) {
    if (ch.held) { ch.held.parent.remove(ch.held); ch.held = null; }
    var thing = name && THINGS[name];
    if (!thing) return;
    var g = new T.Group();
    var arm = ch.arms[hand === 1 ? 1 : 0];
    if (thing.at === 'hand') { arm.hand.add(g); }
    else (thing.at === 'torso' ? ch.torso : ch.root).add(g);
    thing.build(g, ch.look);
    g.userData.upright = !!thing.upright;
    g.userData.drops = [];
    for (var i = 0; i < (thing.drops || 0); i++) {
      g.userData.drops.push(box(0.035, 0.08, 0.035, 0x38bdf8, (i % 3 - 1) * 0.07, -i * 0.07, 0.07 + (i % 2) * 0.05, g));
    }
    ch.held = g;
  }

  var turnA = null, turnB = null;
  function animate(ch, dt, moving) {
    var k = Math.min(1, dt * 9);
    var p = POSES[ch.pose] || POSES.berdiri;
    var swing = 0, head = p[7];
    if (!ch.pose && moving) {
      ch.phase += dt * 10;
      swing = Math.sin(ch.phase) * 0.7;
    }
    // Salam: the face turns to the right first, then to the left.
    if (ch.pose === 'salam') {
      ch.salam = (ch.salam || 0) + dt;
      head = ch.salam < 1.3 ? -1.25 : ch.salam < 2.6 ? 1.25 : 0;
    } else ch.salam = 0;
    // On a chair the hips rest at seat height whatever the size of the person.
    ease(ch.hips.position, 'y', ch.sit === null ? p[0] : ch.sit === 'lantai' ? 0.2 : ch.sit / ch.root.scale.y, k);
    ease(ch.body.rotation, 'x', p[8] || 0, k);
    // Asleep on the right side, as is the manner.
    ease(ch.body.rotation, 'y', ch.pose === 'tidur' ? -Math.PI / 2 : 0, k);
    ease(ch.body.position, 'y', p[9] || 0, k);
    ease(ch.torso.rotation, 'x', p[1], k);
    ease(ch.head.rotation, 'y', head, k);
    [0, 1].forEach(function (i) {
      var side = i ? 1 : -1;
      var rest = p[11] && p[11] !== side; // the other hand stays down
      ease(ch.arms[i].shoulder.rotation, 'x', rest ? 0 : p[2] + side * swing * 0.8, k);
      ease(ch.arms[i].shoulder.rotation, 'z', rest ? 0 : -side * p[4], k);
      ease(ch.arms[i].elbow.rotation, 'x', rest ? 0 : p[3], k);
      ease(ch.arms[i].elbow.rotation, 'z', rest ? 0 : -side * (p[10] || 0), k);
      // Sitting replaces only the legs, so the arms can still eat, drink or hold a book.
      var seated = ch.sit !== null;
      ease(ch.legs[i].thigh.rotation, 'x', seated ? -1.55 : p[5] - side * swing, k);
      ease(ch.legs[i].knee.rotation, 'x', seated ? (ch.sit === 'lantai' ? 3.05 : 1.55) : p[6], k);
    });
    if (!ch.held) return;
    // A glass or a dipper stays level however the arm is turned.
    if (ch.held.userData.upright) {
      turnA = turnA || new T.Quaternion(); turnB = turnB || new T.Quaternion();
      ch.held.parent.updateWorldMatrix(true, false);
      ch.held.parent.getWorldQuaternion(turnA).invert();
      ch.root.getWorldQuaternion(turnB);
      ch.held.quaternion.copy(turnA.multiply(turnB));
    }
    ch.held.userData.drops.forEach(function (d) {
      d.position.y -= dt * 0.9;
      if (d.position.y < -0.5) d.position.y += 0.5;
    });
  }

  // A hop: up and down in an arc, knees tucked and arms raised at the top.
  var JUMP_TIME = 0.6, JUMP_HEIGHT = 1.4;

  function startJump() {
    if (!player || frozen || player.jump !== undefined) return false;
    player.jump = 0;
    return true;
  }

  function endJump() {
    if (!player || player.jump === undefined) return;
    delete player.jump;
    player.root.position.y = 0;
  }

  // Runs after animate(), so the tucked limbs win over the walking swing.
  function hop(ch, dt) {
    if (ch.jump === undefined) return;
    ch.jump += dt;
    if (ch.jump >= JUMP_TIME) { endJump(); return; }
    var h = Math.sin(Math.PI * ch.jump / JUMP_TIME);
    ch.root.position.y = h * JUMP_HEIGHT;
    [0, 1].forEach(function (i) {
      ch.arms[i].shoulder.rotation.x = -2.6 * h;
      ch.legs[i].thigh.rotation.x = -0.9 * h;
      ch.legs[i].knee.rotation.x = 1.4 * h;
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

  // A window in a wall: white frame, blue glass and a cross bar. "side" turns it for side walls.
  function win(g, x, y, z, w, h, side) {
    function part(pw, ph, depth, color, dx, dy) {
      box(side ? depth : pw, ph, side ? pw : depth, color, x + (side ? 0 : dx), y + dy, z + (side ? dx : 0), g);
    }
    part(w + 0.16, h + 0.16, 0.24, 0xfafaf9, 0, 0);
    part(w, h, 0.28, 0x7dd3fc, 0, 0);
    part(0.06, h, 0.32, 0xfafaf9, 0, 0);
    part(w, 0.06, 0.32, 0xfafaf9, 0, 0);
    part(w + 0.3, 0.09, 0.36, 0x92400e, 0, -h / 2 - 0.12);
  }

  // A house with walls, door, windows and a roof. The front and the roof form the
  // "shell", which opens while the child is inside so the camera can see the room.
  function pavilion(g, wall, roof) {
    box(6.4, 0.15, 4.6, 0xd6d3d1, 0, 0.07, -0.55, g);
    for (var tx = -2.4; tx <= 2.4; tx += 1.2) box(0.03, 0.01, 4.3, 0xa8a29e, tx, 0.151, -0.45, g);
    box(6.4, 2.5, 0.2, wall, 0, 1.25, -2.4, g);
    box(6.2, 0.3, 0.06, 0x94a3b8, 0, 0.3, -2.28, g);
    [-2.3, 2.3].forEach(function (x) { win(g, x, 1.5, -2.4, 0.9, 0.8); });
    [-3.1, 3.1].forEach(function (x) {
      box(0.2, 2.5, 4.05, wall, x, 1.25, -0.475, g);
      [-1.2, 0.5].forEach(function (z) { win(g, x, 1.45, z, 0.8, 0.85, true); });
      [-2.4, 1.65].forEach(function (z) { box(0.32, 2.55, 0.32, 0x92400e, x, 1.27, z, g); });
    });
    box(1.8, 0.1, 0.55, 0x94a3b8, 0, 0.05, 2.0, g); // doorstep

    var shell = new T.Group();
    g.add(shell);
    g.userData.shell = shell;
    [-1.925, 1.925].forEach(function (x) {
      box(2.35, 2.5, 0.2, wall, x, 1.25, 1.65, shell);
      box(2.35, 0.3, 0.26, 0x94a3b8, x, 0.3, 1.65, shell);
    });
    box(1.5, 0.45, 0.2, wall, 0, 2.28, 1.65, shell);
    [-0.78, 0.78].forEach(function (x) { box(0.14, 2.1, 0.3, 0x78350f, x, 1.05, 1.66, shell); });
    box(1.7, 0.14, 0.3, 0x78350f, 0, 2.1, 1.66, shell);
    box(0.1, 1.95, 0.72, 0xb45309, -0.74, 1.05, 2.1, shell); // the door stands open
    box(0.06, 0.1, 0.1, 0xfbbf24, -0.67, 1.0, 2.34, shell);
    [-1.95, 1.95].forEach(function (x) {
      win(shell, x, 1.4, 1.65, 1.0, 0.85);
      box(1.2, 0.16, 0.22, 0x92400e, x, 0.74, 1.86, shell);
      [-0.4, 0, 0.4].forEach(function (dx, i) { box(0.16, 0.16, 0.16, [0xef4444, 0xfacc15, 0xf472b6][i], x + dx, 0.9, 1.86, shell); });
    });
    box(6.9, 0.1, 5.25, 0xfafaf9, 0, 2.54, -0.4, shell);
    for (var i = 0; i < 6; i++) box(6.9 - (i % 2) * 0.12, 0.24, 5.2 - i * 0.9, roof, 0, 2.7 + i * 0.24, -0.4, shell);
    box(7.0, 0.12, 0.35, 0x78350f, 0, 4.06, -0.4, shell);
    return shell;
  }

  // Prayer houses get a golden dome on the roof ridge.
  function dome(shell) {
    stepped(1.7, 1.7, 5, 0.22, 0xfbbf24, 0, 4.22, -0.4, shell);
    cyl(0.04, 0.04, 0.5, 4, 0xfbbf24, 0, 5.45, -0.4, shell);
  }

  function minaret(g, x) {
    box(0.6, 4.6, 0.6, 0xfafaf9, x, 2.3, -1.8, g);
    [1.4, 3.2].forEach(function (y) { box(0.72, 0.12, 0.72, 0x059669, x, y, -1.8, g); });
    stepped(1.0, 1.0, 4, 0.2, 0x059669, x, 4.7, -1.8, g);
    cyl(0.03, 0.03, 0.4, 4, 0xfbbf24, x, 5.6, -1.8, g);
  }

  // Merges the blocks of a finished building into one mesh per colour, so that
  // all these details do not slow a tablet down.
  function bake(group) {
    var sets = {};
    group.children.slice().forEach(function (m) {
      if (!m.isMesh || m.material.map) return;
      m.updateMatrix();
      var geo = m.geometry.toNonIndexed().applyMatrix4(m.matrix);
      var set = sets[m.material.uuid] || (sets[m.material.uuid] = { material: m.material, position: [], normal: [] });
      ['position', 'normal'].forEach(function (name) {
        var from = geo.attributes[name].array;
        for (var i = 0; i < from.length; i++) set[name].push(from[i]);
      });
      m.geometry.dispose();
      geo.dispose();
      group.remove(m);
    });
    Object.keys(sets).forEach(function (key) {
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(sets[key].position, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(sets[key].normal, 3));
      mesh(geo, sets[key].material, 0, 0, 0, group);
    });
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
      box(2.3, 0.45, 1.3, 0x92400e, 0, 0.3, -0.9, g);
      box(2.2, 0.14, 1.2, 0x60a5fa, 0, 0.58, -0.9, g);
      box(0.45, 0.14, 0.8, 0xffffff, -0.85, 0.7, -0.9, g);
      box(0.8, 1.6, 0.5, 0xa16207, 1.8, 0.9, -1.9, g);
    },
    mandi: function (g) {
      box(1.3, 0.9, 1.0, 0xe2e8f0, -1.4, 0.6, -1.6, g);
      box(1.1, 0.05, 0.8, 0x38bdf8, -1.4, 1.07, -1.6, g);
      cyl(0.18, 0.14, 0.25, 8, 0xf472b6, -0.9, 1.2, -1.2, g);
      cyl(0.04, 0.04, 1.0, 5, 0x475569, 1.4, 1.6, -2.1, g);
      cyl(0.22, 0.1, 0.12, 8, 0x475569, 1.4, 2.1, -1.95, g);
    },
    salat: function (g) {
      dome(pavilion(g, 0xfef9c3, 0x059669));
      minaret(g, 3.9);
      [-1.4, 0, 1.4].forEach(function (x) { box(1.1, 0.03, 1.9, 0x047857, x, 0.17, -0.4, g); });
      box(0.6, 0.9, 0.35, 0x92400e, 1.7, 0.6, -2.0, g); // mimbar
    },
    makan: function (g) {
      table(g, 0, -1.2);
      [-0.7, 0, 0.7].forEach(function (x, i) {
        cyl(0.24, 0.18, 0.07, 8, 0xffffff, x, 0.84, -1.2, g);
        ball(0.13, [0xfefce8, 0x84cc16, 0xf97316][i], x, 0.92, -1.2, g);
      });
    },
    keluarga: function (g) {
      box(2.6, 0.5, 0.9, 0x0d9488, -0.4, 0.45, -1.7, g);
      box(2.6, 0.9, 0.25, 0x0f766e, -0.4, 0.9, -2.1, g);
      box(0.5, 0.5, 0.5, 0xef4444, 1.7, 0.4, -0.9, g);
      ball(0.3, 0xfacc15, -1.8, 0.45, -0.5, g);
    },
    gerbang: function (g) {
      var z = 0.9; // same line as the school wall
      [-2.6, 2.6].forEach(function (x) {
        box(0.8, 3.3, 0.8, 0x0d9488, x, 1.65, z, g);
        box(0.96, 0.3, 0.96, 0xfef3c7, x, 0.15, z, g);
        box(1.0, 0.16, 1.0, 0xfef3c7, x, 3.38, z, g);
        ball(0.24, 0xfbbf24, x, 4.3, z, g);
      });
      box(6.0, 0.65, 0.5, 0x0d9488, 0, 3.75, z, g);
      stepped(6.4, 1.0, 3, 0.14, 0x15803d, 0, 4.15, z, g);
      var board = sign('MADRASAH CERIA', 0, 3.7, z + 0.75, g);
      board.scale.set(3.6, 0.9, 1);
      // Both gate leaves stand open towards the yard.
      [-2.15, 2.15].forEach(function (x) {
        [0.35, 1.45].forEach(function (y) { box(0.08, 0.1, 1.9, 0x334155, x, y, z - 1.35, g); });
        for (var i = 0; i < 6; i++) box(0.07, 1.5, 0.07, 0x334155, x, 0.85, z - 0.5 - i * 0.34, g);
      });
      // Guard post.
      box(1.5, 1.8, 1.3, 0xfef3c7, 4.3, 0.9, z - 2.8, g);
      win(g, 4.3, 1.2, z - 2.15, 0.8, 0.6);
      stepped(1.9, 1.7, 3, 0.18, 0xdc2626, 4.3, 1.9, z - 2.8, g);
      obstacles.push([g.position.x + 4.3, g.position.z + z - 2.8, 0.7]);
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
      dome(pavilion(g, 0xfef3c7, 0x15803d));
      minaret(g, -3.9);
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

  // Home is laid out like an ordinary house: a back row (child's room, parents' room,
  // kitchen, bathroom) and a front row (family room, living room, dining room) behind a porch.
  var HOUSE = { half: 9, back: 35.4, mid: 40.6, front: 46 };
  var home = null;

  function isRoom(id) { return id === 'kamar' || id === 'mandi' || id === 'keluarga' || id === 'makan'; }
  function indoors(x, z) { return Math.abs(x) < HOUSE.half && z > HOUSE.back && z < HOUSE.front; }
  // A wall along x (or along z) with a gap for each door in it.
  function wallRun(parent, alongX, at, from, to, h, color, gaps) {
    var start = from;
    function piece(a, b) {
      if (b - a < 0.05) return;
      addWall(alongX ? a : at, alongX ? at : a, alongX ? b : at, alongX ? at : b);
      box(alongX ? b - a : 0.18, h, alongX ? 0.18 : b - a, color, alongX ? (a + b) / 2 : at, h / 2, alongX ? at : (a + b) / 2, parent);
      box(alongX ? b - a : 0.24, 0.08, alongX ? 0.24 : b - a, 0x78350f, alongX ? (a + b) / 2 : at, h + 0.04, alongX ? at : (a + b) / 2, parent);
    }
    gaps.slice().sort(function (p, q) { return p - q; }).forEach(function (g) {
      piece(start, g - 0.7);
      [-0.7, 0.7].forEach(function (dz) {
        box(alongX ? 0.12 : 0.28, h + 0.25, alongX ? 0.28 : 0.12, 0x92400e, alongX ? g + dz : at, (h + 0.25) / 2, alongX ? at : g + dz, parent);
      });
      start = g + 0.7;
    });
    piece(start, to);
  }

  function label(text, x, z, parent) {
    var s = sign(text, x, 2.7, z, parent);
    s.scale.set(2.6, 0.65, 1);
    return s;
  }

  // The things in each room that are not part of an activity.
  function furnish(g) {
    function legs(w, d, h, x, z) {
      [-w, w].forEach(function (dx) { [-d, d].forEach(function (dz) { box(0.1, h, 0.1, 0x78350f, x + dx, 0.15 + h / 2, z + dz, g); }); });
    }
    function rug(x, z, w, d, color) {
      box(w, 0.02, d, color, x, 0.17, z, g);
      box(w - 0.4, 0.02, d - 0.4, 0xfef9c3, x, 0.18, z, g);
      box(w - 0.8, 0.02, d - 0.8, color, x, 0.19, z, g);
    }
    function chair(x, z, back) {
      box(0.55, 0.1, 0.55, 0xb45309, x, 0.6, z, g);
      box(0.55, 0.6, 0.08, 0xb45309, x, 0.95, z + back * 0.25, g);
      legs(0.2, 0.2, 0.42, x, z);
    }
    function plant(x, z) {
      box(0.4, 0.4, 0.4, 0xc2410c, x, 0.35, z, g);
      box(0.55, 0.5, 0.55, 0x22a35a, x, 0.8, z, g);
      box(0.32, 0.35, 0.32, 0x4ade80, x, 1.2, z, g);
    }

    // Child's room: study desk, rug and toys.
    box(1.0, 0.08, 0.6, 0xa16207, -8.35, 0.85, 39.0, g); legs(0.4, 0.22, 0.66, -8.35, 39.0);
    box(0.4, 0.05, 0.3, 0x2563eb, -8.45, 0.92, 39.0, g);
    box(0.08, 0.4, 0.08, 0x334155, -8.0, 1.09, 38.85, g); box(0.25, 0.14, 0.25, 0xfacc15, -8.0, 1.34, 38.85, g);
    chair(-8.35, 39.7, 1);
    rug(-6.6, 39.1, 1.9, 1.2, 0x60a5fa);
    [[-4.75, 0xef4444], [-4.4, 0x22c55e], [-4.6, 0xfacc15]].forEach(function (t, i) { box(0.3, 0.3, 0.3, t[1], t[0], 0.32 + (i === 2 ? 0.3 : 0), 39.4, g); });

    // Parents' room: double bed, bedside table and wardrobe.
    box(2.2, 0.45, 2.3, 0x78350f, -2.2, 0.35, 36.8, g);
    box(2.1, 0.16, 2.2, 0xfbcfe8, -2.2, 0.66, 36.8, g);
    box(2.1, 0.06, 0.9, 0xdb2777, -2.2, 0.76, 37.45, g);
    [-0.5, 0.5].forEach(function (dx) { box(0.75, 0.16, 0.45, 0xffffff, -2.2 + dx, 0.8, 36.05, g); });
    box(2.3, 1.1, 0.14, 0x92400e, -2.2, 0.75, 35.62, g);
    box(0.45, 0.55, 0.5, 0xa16207, -3.6, 0.43, 36.0, g); box(0.22, 0.28, 0.22, 0xfef08a, -3.6, 0.88, 36.0, g);
    box(0.6, 1.8, 1.4, 0xa16207, 0.08, 1.05, 37.0, g);
    [36.65, 37.35].forEach(function (z) { box(0.04, 0.3, 0.06, 0xfbbf24, -0.24, 1.1, z, g); });

    // Kitchen: counter with stove and sink, fridge.
    box(2.3, 0.9, 0.8, 0xe2e8f0, 3.7, 0.6, 36.0, g);
    box(2.4, 0.1, 0.9, 0x475569, 3.7, 1.1, 36.0, g);
    [2.85, 3.4].forEach(function (x) { box(0.4, 0.06, 0.4, 0x0f172a, x, 1.18, 36.0, g); });
    box(0.45, 0.3, 0.45, 0xdc2626, 2.85, 1.36, 36.0, g); box(0.55, 0.06, 0.55, 0x94a3b8, 2.85, 1.54, 36.0, g);
    box(0.7, 0.05, 0.6, 0x7dd3fc, 4.4, 1.17, 36.0, g);
    box(0.07, 0.35, 0.07, 0x94a3b8, 4.4, 1.33, 35.7, g); box(0.07, 0.07, 0.3, 0x94a3b8, 4.4, 1.5, 35.82, g);
    box(0.7, 1.9, 0.75, 0xf1f5f9, 0.98, 1.1, 37.8, g);
    box(0.06, 0.5, 0.06, 0x64748b, 1.36, 1.5, 38.05, g); box(0.04, 0.03, 0.75, 0x94a3b8, 1.34, 1.15, 37.8, g);

    // Bathroom: tiled floor and toilet.
    for (var bx = 5.6; bx < 9; bx += 1.0) for (var bz = 36.0; bz < 40.4; bz += 1.0) box(0.5, 0.01, 0.5, 0x7dd3fc, bx, 0.157, bz, g);
    box(0.5, 0.4, 0.65, 0xffffff, 8.45, 0.35, 38.3, g); box(0.2, 0.65, 0.65, 0xffffff, 8.76, 0.75, 38.3, g);
    box(0.32, 0.04, 0.42, 0x7dd3fc, 8.4, 0.57, 38.3, g);

    // Family room: television, bookshelf, rug.
    box(0.5, 0.5, 1.8, 0x78350f, -8.6, 0.4, 43.6, g);
    box(0.12, 0.9, 1.5, 0x0f172a, -8.6, 1.15, 43.6, g); box(0.02, 0.76, 1.34, 0x38bdf8, -8.52, 1.15, 43.6, g);
    rug(-6.2, 43.4, 2.6, 2.0, 0x0d9488);
    box(0.85, 1.4, 0.45, 0x92400e, -3.55, 0.85, 41.1, g);
    [0.55, 1.0, 1.45].forEach(function (y, row) {
      [-0.28, -0.08, 0.12, 0.3].forEach(function (dx, i) { box(0.13, 0.3, 0.1, [0xef4444, 0x3b82f6, 0x22c55e, 0xfacc15][(i + row) % 4], -3.55 + dx, y, 41.33, g); });
    });

    // Living room: sofa, two armchairs and a low table.
    function seat(x, z, w) {
      box(w, 0.35, 0.8, 0x0369a1, x, 0.45, z, g);
      box(w, 0.6, 0.2, 0x075985, x, 0.85, z - 0.32, g);
      [-w / 2, w / 2].forEach(function (dx) { box(0.18, 0.45, 0.8, 0x075985, x + dx, 0.6, z, g); });
    }
    seat(1.1, 41.2, 2.0); seat(-2.1, 42.6, 0.75); seat(2.1, 42.9, 0.75);
    rug(0.1, 42.8, 2.3, 1.5, 0xb45309);
    box(1.2, 0.08, 0.65, 0xa16207, 0.1, 0.62, 42.6, g); legs(0.5, 0.23, 0.42, 0.1, 42.6);
    box(0.25, 0.22, 0.25, 0xffffff, 0.1, 0.77, 42.6, g); box(0.18, 0.18, 0.18, 0xf472b6, 0.1, 0.95, 42.6, g);
    plant(2.55, 41.1);

    // Dining room: chairs round the table and a cupboard with a rice cooker.
    [5.35, 6.65].forEach(function (x) { chair(x, 41.3, -1); chair(x, 43.15, 1); });
    box(0.6, 0.9, 1.3, 0xa16207, 8.55, 0.6, 43.0, g);
    box(0.42, 0.35, 0.42, 0xf8fafc, 8.55, 1.23, 42.7, g); box(0.2, 0.08, 0.2, 0xef4444, 8.55, 1.45, 42.7, g);
    box(0.22, 0.4, 0.22, 0x38bdf8, 8.55, 1.25, 43.35, g);
  }

  function buildHouse() {
    var g = new T.Group();
    scene.add(g);
    var half = HOUSE.half, back = HOUSE.back, mid = HOUSE.mid, front = HOUSE.front;
    var width = half * 2, depth = front - back, middle = (front + back) / 2;

    box(width + 0.2, 0.15, depth + 0.2, 0xd6d3d1, 0, 0.07, middle, g);
    // A different floor in each room.
    [[-9, -4, back, mid, 0xfde68a], [-4, 0.5, back, mid, 0xfecaca], [0.5, 5, back, mid, 0xe2e8f0], [5, 9, back, mid, 0xbae6fd],
      [-9, -3, mid, front, 0xddd6fe], [-3, 3, mid, front, 0xfed7aa], [3, 9, mid, front, 0xbbf7d0]].forEach(function (r) {
      box(r[1] - r[0] - 0.1, 0.01, r[3] - r[2] - 0.1, r[4], (r[0] + r[1]) / 2, 0.15, (r[2] + r[3]) / 2, g);
    });

    // Back wall with windows and the back door; full height side walls with windows.
    wallRun(g, true, back, -half, half, 2.5, 0xfef3c7, [1.6]);
    [-7.8, -5.4, -2.2, 3.7, 7.0].forEach(function (x) { win(g, x, 1.65, back, 0.9, 0.75); });
    [-half, half].forEach(function (x) {
      box(0.2, 2.5, depth, 0xfef3c7, x, 1.25, middle, g);
      addWall(x, back, x, front);
      [37.0, 39.2, 42.0, 44.6].forEach(function (z) { win(g, x, 1.55, z, 0.8, 0.8, true); });
      [back, mid, front].forEach(function (z) { box(0.34, 2.55, 0.34, 0x92400e, x, 1.27, z, g); });
    });
    // Inner walls are cut low so that every room can be seen.
    wallRun(g, true, mid, -half, half, 0.95, 0xfef9c3, [-4.7, -1.6, 3.9, 8.1]);
    [-4, 0.5, 5].forEach(function (x) { wallRun(g, false, x, back, mid, 1.3, 0xfef9c3, []); });
    [-3, 3].forEach(function (x) { wallRun(g, false, x, mid, front, 1.3, 0xfef9c3, [44.2]); });
    furnish(g);

    // Porch in front of the living room.
    box(7, 0.14, 2, 0xfdba74, 0, 0.07, front + 1.05, g);
    [-3.2, -2.2, 2.2, 3.2].forEach(function (x) {
      box(0.34, 0.3, 0.34, 0xc2410c, x, 0.29, front + 1.6, g);
      box(0.42, 0.36, 0.42, 0x22a35a, x, 0.62, front + 1.6, g);
    });
    bake(g);

    var shell = new T.Group();
    g.add(shell);
    wallRun(shell, true, front, -half, half, 2.5, 0xfef3c7, [0]);
    box(1.4, 0.4, 0.2, 0xfef3c7, 0, 2.3, front, shell);
    box(0.1, 1.95, 0.72, 0xb45309, -0.66, 1.12, front + 0.45, shell); // the front door stands open
    box(0.06, 0.1, 0.1, 0xfbbf24, -0.59, 1.05, front + 0.7, shell);
    [-7.6, -5.4, -2.0, 2.0, 5.4, 7.6].forEach(function (x) {
      win(shell, x, 1.45, front, 1.0, 0.85);
      box(1.2, 0.16, 0.22, 0x92400e, x, 0.79, front + 0.21, shell);
      [-0.4, 0, 0.4].forEach(function (dx, i) { box(0.16, 0.16, 0.16, [0xef4444, 0xfacc15, 0xf472b6][i], x + dx, 0.95, front + 0.21, shell); });
    });
    // Porch posts, and a gable over the front door that makes the house read as a house.
    [-3.0, 3.0].forEach(function (x) { box(0.22, 2.45, 0.22, 0x92400e, x, 1.23, front + 1.9, shell); });
    box(width + 0.9, 0.12, depth + 0.9, 0xfafaf9, 0, 2.66, middle, shell);
    // Hip roof: every layer steps in on all four sides.
    for (var i = 0; i < 7; i++) box(width + 0.9 - i * 1.55, 0.3, depth + 0.9 - i * 1.55, i % 2 ? 0x991b1b : 0xb91c1c, 0, 2.86 + i * 0.3, middle, shell);
    box(width - 8.6, 0.14, 0.4, 0x78350f, 0, 4.86, middle, shell);
    box(6.9, 0.14, 3.3, 0xfafaf9, 0, 2.62, front + 0.65, shell);
    for (var j = 0; j < 6; j++) {
      var w = 7.0 - j * 1.2;
      box(w, 0.3, 3.3, 0x9a3412, 0, 2.82 + j * 0.3, front + 0.65, shell);
      if (j < 4) box(w - 1.1, 0.3, 0.06, 0xfef3c7, 0, 2.82 + j * 0.3, front + 2.32, shell);
    }
    box(0.55, 0.55, 0.1, 0x92400e, 0, 3.2, front + 2.36, shell);
    box(0.35, 0.35, 0.12, 0x7dd3fc, 0, 3.2, front + 2.38, shell);
    bake(shell);

    // Room names, shown while the roof is open.
    var labels = new T.Group();
    g.add(labels);
    [['Kamar Tidur', -6.6, 36.2], ['Ayah Bunda', -1.9, 36.2], ['Dapur', 2.9, 36.2], ['Kamar Mandi', 7.1, 36.2],
      ['Ruang Keluarga', -6.1, 41.2], ['Ruang Tamu', 0, 41.2], ['Ruang Makan', 6, 41.2]].forEach(function (r) { label(r[0], r[1], r[2], labels); });
    labels.children.forEach(function (l) { l.scale.multiplyScalar(0.6); });
    var name = sign('Rumahku', 0, 5.8, middle, g);
    home = { shell: shell, labels: labels, name: name };
  }

  function addStation(s) {
    var g = new T.Group();
    g.position.set(s.x, 0, s.z);
    scene.add(g);
    BUILDERS[s.id](g);
    var shell = g.userData.shell;
    if (shell) {
      bake(shell);
      addWall(s.x - 3.1, s.z - 2.4, s.x + 3.1, s.z - 2.4);
      [-3.1, 3.1].forEach(function (x) { addWall(s.x + x, s.z - 2.4, s.x + x, s.z + 1.65); });
      addWall(s.x - 3.1, s.z + 1.65, s.x - 0.75, s.z + 1.65);
      addWall(s.x + 0.75, s.z + 1.65, s.x + 3.1, s.z + 1.65);
    }
    bake(g);
    var gate = s.id === 'gerbang';
    var height = s.id === 'salat' || s.id === 'mushola' ? 6.1 : 4.9;
    // The gate already carries the school's name board.
    if (!gate && !isRoom(s.id)) signs.push({ sprite: sign(s.name, 0, height, -1.2, g), z: s.z - 1.2 });
    var marker = box(0.34, 0.34, 0.34, 0xfbbf24, 0, 2.9, isRoom(s.id) ? 1.2 : 2.6, g);
    if (s.id !== 'jalan' && !gate && !shell && !isRoom(s.id)) obstacles.push([s.x, s.z - 1.8, 1.6]); // no building to block on the crossing or in the gateway
    stations[s.id] = { id: s.id, x: s.x, z: s.z + 1.2, marker: marker, group: g };
  }

  // The school wall: a low wall with posts and railings, open at the gate.
  var WALL = { front: 12.9, side: 18.5, back: -19.3, gate: 2.2 };

  function fence(g, x1, z1, x2, z2) {
    addWall(x1, z1, x2, z2);
    var alongX = z1 === z2;
    var length = alongX ? x2 - x1 : z2 - z1;
    var count = Math.ceil(length / 2.2), piece = length / count;
    function part(t, along, h, thick, color, y) {
      box(alongX ? along : thick, h, alongX ? thick : along, color, alongX ? x1 + t : x1, y, alongX ? z1 : z1 + t, g);
    }
    for (var i = 0; i <= count; i++) {
      part(i * piece, 0.42, 1.55, 0.42, 0xfafaf9, 0.775);
      part(i * piece, 0.54, 0.14, 0.54, 0x15803d, 1.62);
      if (i === count) break;
      var mid = i * piece + piece / 2;
      part(mid, piece, 0.8, 0.24, 0xfde68a, 0.4);
      part(mid, piece, 0.1, 0.32, 0x15803d, 0.85);
      part(mid, piece, 0.07, 0.08, 0x334155, 1.35);
      for (var b = 1; b < 6; b++) part(i * piece + piece * b / 6, 0.07, 0.55, 0.07, 0x334155, 1.15);
    }
  }

  function bench(g, x, z) {
    box(1.8, 0.12, 0.55, 0xb45309, x, 0.5, z, g);
    box(1.8, 0.45, 0.1, 0xb45309, x, 0.9, z - 0.27, g);
    [-0.75, 0.75].forEach(function (dx) { box(0.12, 0.5, 0.5, 0x334155, x + dx, 0.25, z, g); });
    obstacles.push([x, z, 0.6]);
  }

  function planter(g, x, z) {
    box(1.6, 0.35, 0.6, 0xb45309, x, 0.18, z, g);
    [-0.5, 0, 0.5].forEach(function (dx, i) {
      box(0.34, 0.22, 0.34, 0x22a35a, x + dx, 0.46, z, g);
      box(0.18, 0.18, 0.18, [0xef4444, 0xfacc15, 0xa855f7][i], x + dx, 0.65, z, g);
    });
  }

  var frontWall = null; // drops low while the child is just behind it

  function buildSchool() {
    var g = new T.Group();
    scene.add(g);
    frontWall = new T.Group();
    scene.add(frontWall);
    fence(frontWall, -WALL.side, WALL.front, -3.0, WALL.front);
    fence(frontWall, 3.0, WALL.front, WALL.side, WALL.front);
    bake(frontWall);
    fence(g, -WALL.side, WALL.back, WALL.side, WALL.back);
    fence(g, -WALL.side, WALL.back, -WALL.side, WALL.front);
    fence(g, WALL.side, WALL.back, WALL.side, WALL.front);
    box(3.6, 0.03, 8, 0xf3e3bd, 0, 0.015, 10.5, g);
    [-7, 7].forEach(function (x) { bench(g, x, 2); });
    [-4.6, -6.6, 4.6, 6.6].forEach(function (x) { planter(g, x, 12.1); });
    [-3, 3].forEach(function (x) { planter(g, x, -8); });
    bake(g);
  }

  // ---- finding the way ----------------------------------------------------

  // The ground as small squares, each free or blocked; made once, after everything is built.
  var CELL = 0.35, LEFT = -21, TOP = -19, COLS = 121, ROWS = 198;
  var grid = null, routes = {};

  // Stamps each wall and obstacle onto the squares around it, a little wider than a body.
  function makeGrid() {
    grid = new Uint8Array(COLS * ROWS);
    var r, c;
    for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
      grid[r * COLS + c] = Math.abs(LEFT + c * CELL) <= 21 && TOP + r * CELL <= 50 ? 1 : 0;
    }
    function stamp(x1, z1, x2, z2, reach, inside) {
      for (var row = Math.max(0, Math.floor((z1 - reach - TOP) / CELL)); row < ROWS && TOP + row * CELL <= z2 + reach; row++) {
        for (var col = Math.max(0, Math.floor((x1 - reach - LEFT) / CELL)); col < COLS && LEFT + col * CELL <= x2 + reach; col++) {
          if (inside(LEFT + col * CELL, TOP + row * CELL)) grid[row * COLS + col] = 0;
        }
      }
    }
    var wide = BODY + 0.05;
    walls.forEach(function (w) {
      stamp(w[0], w[1], w[2], w[3], wide, function (x, z) {
        return Math.hypot(x - Math.max(w[0], Math.min(w[2], x)), z - Math.max(w[1], Math.min(w[3], z))) < wide;
      });
    });
    obstacles.forEach(function (o) {
      var round = o[2] + 0.35;
      stamp(o[0], o[1], o[0], o[1], round, function (x, z) { return Math.hypot(x - o[0], z - o[1]) < round; });
    });
  }

  function open(x, z) {
    var c = Math.round((x - LEFT) / CELL), r = Math.round((z - TOP) / CELL);
    return c >= 0 && r >= 0 && c < COLS && r < ROWS && grid[r * COLS + c] === 1;
  }

  // The free square closest to a point.
  function cellAt(x, z) {
    var c0 = Math.round((x - LEFT) / CELL), r0 = Math.round((z - TOP) / CELL);
    for (var ring = 0; ring < 12; ring++) {
      var best = -1, gap = Infinity;
      for (var r = r0 - ring; r <= r0 + ring; r++) for (var c = c0 - ring; c <= c0 + ring; c++) {
        if (r < 0 || c < 0 || r >= ROWS || c >= COLS || !grid[r * COLS + c]) continue;
        var d = Math.hypot(LEFT + c * CELL - x, TOP + r * CELL - z);
        if (d < gap) { gap = d; best = r * COLS + c; }
      }
      if (best >= 0) return best;
    }
    return -1;
  }

  // A* over the squares; returns the points from start to goal.
  function search(start, goal) {
    var cost = new Float32Array(COLS * ROWS), came = new Int32Array(COLS * ROWS), done = new Uint8Array(COLS * ROWS);
    var heap = [[0, start]];
    var gc = goal % COLS, gr = (goal / COLS) | 0;
    function push(item) {
      var i = heap.push(item) - 1;
      while (i > 0) {
        var up = (i - 1) >> 1;
        if (heap[up][0] <= item[0]) break;
        heap[i] = heap[up]; i = up;
      }
      heap[i] = item;
    }
    function pop() {
      var first = heap[0], last = heap.pop(), i = 0;
      if (heap.length) {
        for (;;) {
          var child = i * 2 + 1;
          if (child >= heap.length) break;
          if (child + 1 < heap.length && heap[child + 1][0] < heap[child][0]) child++;
          if (heap[child][0] >= last[0]) break;
          heap[i] = heap[child]; i = child;
        }
        heap[i] = last;
      }
      return first;
    }
    came[start] = -1;
    while (heap.length) {
      var at = pop()[1];
      if (at === goal) break;
      if (done[at]) continue;
      done[at] = 1;
      var c = at % COLS, r = (at / COLS) | 0;
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
        var nc = c + dc, nr = r + dr;
        if ((!dr && !dc) || nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
        var n = nr * COLS + nc;
        // No squeezing diagonally past a corner.
        if (!grid[n] || done[n] || (dr && dc && (!grid[r * COLS + nc] || !grid[nr * COLS + c]))) continue;
        var g = cost[at] + (dr && dc ? 1.414 : 1);
        if (cost[n] && cost[n] <= g) continue;
        cost[n] = g;
        came[n] = at;
        push([g + Math.hypot(nc - gc, nr - gr), n]);
      }
    }
    if (goal !== start && !cost[goal]) return [];
    var points = [];
    for (var k = goal; k !== -1 && k !== start; k = came[k]) points.push({ x: LEFT + (k % COLS) * CELL, z: TOP + ((k / COLS) | 0) * CELL });
    points.push({ x: LEFT + (start % COLS) * CELL, z: TOP + ((start / COLS) | 0) * CELL });
    return points.reverse();
  }

  // True when a straight walk from a to b stays on free squares.
  function clear(a, b) {
    var length = Math.hypot(b.x - a.x, b.z - a.z), steps = Math.ceil(length / 0.17), near = !open(a.x, a.z);
    for (var i = 1; i <= steps; i++) {
      // Standing right against something, the squares underfoot do not count.
      if (near && length * i / steps < 0.3 && i < steps) continue;
      var x = a.x + (b.x - a.x) * i / steps, z = a.z + (b.z - a.z) * i / steps;
      // The squares are coarse, so the first stretch is also checked exactly.
      if (!open(x, z) || (length * i / steps < 1.5 && blocked(x, z))) return false;
    }
    return true;
  }

  // Where to head for next: straight if nothing is in the way, otherwise along the path round it.
  // "who" keeps the path between frames for the child, the adult and the arrow.
  function route(from, tx, tz, who) {
    var aim = { x: tx, z: tz };
    if (!grid) makeGrid();
    if (clear(from, aim)) { delete routes[who]; return aim; }
    var way = routes[who];
    var moved = !way || Math.hypot(way.tx - tx, way.tz - tz) > 0.6;
    if (!moved) way.age++;
    // Searching is the costly part, so a path that no longer fits is renewed only now and then.
    if (moved || (way.age > 20 && (!way.points.length || !clear(from, way.points[0])))) {
      var start = cellAt(from.x, from.z), goal = cellAt(tx, tz);
      way = routes[who] = { tx: tx, tz: tz, age: 0, points: start < 0 || goal < 0 ? [] : search(start, goal) };
    }
    // Cut corners: skip every point that can be passed by.
    while (way.points.length > 1 && (Math.hypot(from.x - way.points[0].x, from.z - way.points[0].z) < 0.12 || clear(from, way.points[1]))) way.points.shift();
    return way.points[0] || aim;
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
    var path = mesh(new T.PlaneGeometry(3, 13), 0xe7d8b1, 0, 0.03, 28);
    path.rotation.x = -Math.PI / 2;
    var floor = mesh(new T.PlaneGeometry(24, 15.6), 0xfde8c8, 0, 0.02, 42.2);
    floor.rotation.x = -Math.PI / 2;
    var yard = new T.Group();
    scene.add(yard);
    fence(yard, -12, 34.4, -0.4, 34.4);
    fence(yard, 3.8, 34.4, 12, 34.4);
    fence(yard, -12, 34.4, -12, 50);
    fence(yard, 12, 34.4, 12, 50);
    fence(yard, -12, 50, -1.8, 50);
    fence(yard, 1.8, 50, 12, 50);
    [-7, 7].forEach(function (x) { planter(yard, x, 49.2); });
    bake(yard);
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
    scene.fog = new T.Fog(0x7dd3fc, 34, 75);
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
    buildSchool();
    buildHouse();
    stationList.forEach(addStation);
    arrow = new T.Group();
    [[0.66, -0.3], [0.46, -0.06], [0.26, 0.18], [0.1, 0.4]].forEach(function (s) { box(s[0], 0.14, 0.24, 0xf43f5e, 0, 0, s[1], arrow); });
    // The arrow is the only guidance, so it is large and never hidden behind walls or furniture.
    arrow.scale.setScalar(2);
    arrow.children.forEach(function (m) {
      m.material = m.material.clone();
      m.material.depthTest = false;
      m.castShadow = m.receiveShadow = false;
      m.renderOrder = 10;
    });
    scene.add(arrow);
    resize();
    window.addEventListener('resize', resize);

    var ray = new T.Raycaster();
    var plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
    // Zoom with the mouse wheel or by pinching with two fingers.
    var fingers = {}, spread = 0;
    function distance() {
      var p = Object.keys(fingers).map(function (k) { return fingers[k]; });
      return p.length === 2 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0;
    }
    canvas.addEventListener('wheel', function (e) { e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.12 : 1 / 1.12); }, { passive: false });
    canvas.addEventListener('pointermove', function (e) {
      if (!fingers[e.pointerId]) return;
      fingers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var now = distance();
      if (now && spread) zoomBy(spread / now);
      spread = now;
    });
    ['pointerup', 'pointercancel', 'pointerout'].forEach(function (type) {
      canvas.addEventListener(type, function (e) { delete fingers[e.pointerId]; spread = 0; });
    });
    canvas.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') {
        fingers[e.pointerId] = { x: e.clientX, y: e.clientY };
        spread = distance();
        // The second finger means zooming, not walking.
        if (spread) { target = null; return; }
      }
      if (frozen) return;
      ray.setFromCamera({ x: e.clientX / window.innerWidth * 2 - 1, y: 1 - e.clientY / window.innerHeight * 2 }, camera);
      var hit = ray.ray.intersectPlane(plane, new T.Vector3());
      if (hit) target = hit;
    });
    window.addEventListener('keydown', function (e) {
      if (e.key.indexOf('Arrow') === 0 && !frozen) e.preventDefault();
      keys[e.key.toLowerCase()] = true;
      if (e.key === ' ' && !frozen) { e.preventDefault(); if (!e.repeat) hooks.jumped(startJump()); }
    });
    window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
    window.addEventListener('blur', function () { keys = {}; });
    renderer.setAnimationLoop(frame);
  }

  var zoom = 1;
  // Below 1 is closer, above 1 is farther.
  function zoomBy(factor) { zoom = Math.max(0.55, Math.min(2.2, zoom * factor)); }

  function blocked(x, z) {
    return hitsWall(x, z) || Math.abs(x) > 21 || z < -19 || z > 50 || obstacles.some(function (o) {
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
    var stuck = blocked(p.x, p.z) && !hitsWall(p.x, p.z);
    if (stuck || !blocked(nx, p.z)) { p.x = nx; moved = true; }
    if (stuck || !blocked(p.x, nz)) { p.z = nz; moved = true; }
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
        var here = player.root.position;
        if (Math.hypot(target.x - here.x, target.z - here.z) < 0.3) target = null;
        else {
          var via = route(here, target.x, target.z, 'child');
          dx = via.x - here.x;
          dz = via.z - here.z;
        }
      }
      moving = step(player, dx, dz, SPEED * dt);
    }

    if (player) {
      var p = player.root.position;
      animate(player, dt, moving);
      hop(player, dt);
      if (walking === frozen) { walking = !frozen; hooks.walk(walking); }

      // Adults do not tag along; they only move when they share the activity.
      adults.forEach(function (ad) { if (ad.root.visible) animate(ad, dt, false); });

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
        g.visible = id === 'gerbang' || isRoom(id) || !(g.position.z - p.z > 3 && Math.abs(g.position.x - p.x) < 8);
        var shell = g.userData.shell;
        if (shell) {
          var inside = Math.abs(p.x - g.position.x) < 3.3 && p.z - g.position.z < 1.9 && p.z - g.position.z > -3.2;
          shell.visible = !(focus === id || inside);
        }
      });

      // Also open when the child is just behind the house, so its roof does not fill the screen.
      var open = isRoom(focus) || indoors(p.x, p.z) || (p.z <= HOUSE.back && p.z > 25 && Math.abs(p.x) < 13);
      home.shell.visible = !open;
      home.labels.visible = open && !focus;
      home.name.visible = !open && !focus;

      frontWall.scale.y = p.z < WALL.front && p.z > WALL.front - 4.5 ? 0.3 : 1;

      arrow.visible = !!next && !frozen && near !== goalId;
      if (arrow.visible) {
        var head = route(p, next.x, next.z, 'arrow');
        var angle = Math.atan2(head.x - p.x, head.z - p.z);
        // It slides forwards and back to show the way.
        var reach = 1.5 + Math.sin(t * 6) * 0.25;
        arrow.position.set(p.x + Math.sin(angle) * reach, 0.5, p.z + Math.cos(angle) * reach);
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
        // Aim at the middle of the child, so it sits in the middle of the free space.
        want.set(at.x + 0.6, 5.2, at.z + 5.8);
        look.set(at.x, 0.7, at.z);
      } else {
        want.set(at.x, 9.4, at.z + 9.6);
        look.set(at.x, 0.4, at.z - 1.2);
      }
    }
    // Zooming moves the camera along its line of sight, so the angle stays the same.
    want.sub(look).multiplyScalar(zoom).add(look);
    if (player) {
      sun.target.position.copy(player.root.position);
      sun.position.copy(player.root.position).add(new T.Vector3(6, 12, 8));
    }

    signs.forEach(function (b) { b.sprite.visible = !focus && (!player || b.z < player.root.position.z + 0.5); });
    camera.position.lerp(want, Math.min(1, dt * 4));
    camera.userData.look = camera.userData.look || look.clone();
    camera.userData.look.lerp(look, Math.min(1, dt * 4));
    camera.lookAt(camera.userData.look);
    // During an activity, centre the child in the space above the card.
    lift += ((focus ? covered : 0) - lift) * Math.min(1, dt * 6);
    if (lift > 0.5) camera.setViewOffset(window.innerWidth, window.innerHeight, 0, lift / 2, window.innerWidth, window.innerHeight);
    else camera.clearViewOffset();
    renderer.render(scene, camera);
  }

  var inBed = null, zzz = null;
  // "Zzz" above the bed while the child sleeps.
  function snore(s) {
    if (zzz) { scene.remove(zzz); zzz = null; }
    if (s) { zzz = sign('Zzz…', s.x + 0.9, 1.75, s.z - 1.5, scene); zzz.scale.multiplyScalar(0.4); }
  }

  // ---- public API ---------------------------------------------------------

  // Renders one character to an image for the selection cards.
  // A small picture of a character, optionally doing something: o = { pose, thing, sit, turn }.
  function portrait(config, o) {
    var r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setSize(192, 256);
    var s = new T.Scene();
    s.add(new T.HemisphereLight(0xffffff, 0x64748b, 1));
    var ch = makeCharacter(config);
    ch.root.rotation.y = 0.35;
    s.add(ch.root);
    if (o) {
      ch.root.rotation.y = o.turn === undefined ? 0.6 : o.turn;
      ch.sit = o.sit === undefined ? null : o.sit;
      ch.pose = o.pose || null;
      hold(ch, o.thing, o.pose && POSES[o.pose] ? POSES[o.pose][11] : 0);
      animate(ch, 1, false);
    }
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

  function stool() {
    var g = new T.Group();
    box(0.55, 0.1, 0.55, 0xb45309, 0, 0.6, 0, g);
    [-0.2, 0.2].forEach(function (x) { [-0.2, 0.2].forEach(function (z) { box(0.08, 0.55, 0.08, 0x78350f, x, 0.28, z, g); }); });
    scene.add(g);
    return g;
  }
  // sit: null stands, 'lantai' sits on the floor, a number is the height of the hips on a seat.
  function seat(ch, sit, withStool) {
    ch.sit = sit === undefined ? null : sit;
    if (withStool && !ch.stool) ch.stool = stool();
    if (ch.stool) {
      ch.stool.visible = !!withStool;
      var a = ch.root.rotation.y;
      ch.stool.rotation.y = a;
      ch.stool.position.set(ch.root.position.x - Math.sin(a) * 0.08, 0, ch.root.position.z - Math.cos(a) * 0.08);
    }
  }
  // o: x, z, turn, sit, stool, pose, thing. Jumps straight into the pose instead of easing from the last one.
  function put(ch, o) {
    ch.root.visible = true;
    ch.root.position.set(o.x, 0, o.z);
    ch.root.rotation.y = o.turn || 0;
    seat(ch, o.sit, o.stool);
    ch.pose = o.pose || null;
    ch.salam = 0;
    hold(ch, o.thing, o.pose && POSES[o.pose] ? POSES[o.pose][11] : 0);
    animate(ch, 1, false);
  }
  function hideAdults() {
    mirror = false;
    adults.forEach(function (a) { a.root.visible = false; a.sit = null; if (a.stool) a.stool.visible = false; });
  }

  function spawn(kidConfig, teacherConfig, friends) {
    [player].concat(adults, walkers.map(function (w) { return w.ch; })).forEach(function (c) { if (!c) return; scene.remove(c.root); if (c.stool) scene.remove(c.stool); });
    adults = [];
    player = makeCharacter(kidConfig);
    player.root.position.set(0, 0, 5);
    scene.add(player.root);
    walkers = friends.map(function (f, i) {
      var ch = makeCharacter(f);
      ch.root.position.set(-5 + i * 2.5, 0, -2 + (i % 2) * 3);
      scene.add(ch.root);
      return { ch: ch, tx: 0, tz: 0, wait: i };
    });
  }

  return {
    init: init,
    zoom: zoomBy,
    portrait: portrait,
    spawn: spawn,
    on: function (name, fn) { hooks[name] = fn; },
    freeze: function (on) { if (on) endJump(); frozen = on; target = null; keys = {}; },
    jump: startJump,
    cover: function (height) { covered = height; },

    // Walk up to a station and face the camera for an activity.
    enter: function (id) {
      var s = stations[id];
      this.freeze(true);
      focus = id;
      player.root.position.set(s.x, 0, s.z);
      hideAdults();
      seat(player, null);
      player.root.rotation.y = 0;
      camera.position.set(s.x + 0.6, 5.2, s.z + 5.8);
      camera.userData.look = new T.Vector3(s.x, 0.7, s.z);
    },
    // The child and the bed: 'tidur' lies asleep, 'duduk' sits up, 'rapikan' and 'berdiri' stand beside it.
    bed: function (id, stage) {
      var s = stations[id];
      this.freeze(true);
      focus = id;
      inBed = id;
      snore(stage === 'tidur' ? s : null);
      var wasStage = stage === 'tidur';
      var p = player.root.position;
      if (stage === 'tidur' || stage === 'duduk') hold(player, null);
      player.pose = stage === 'tidur' ? 'tidur' : stage === 'duduk' ? 'dudukdoa' : stage === 'rapikan' ? 'rapi' : player.pose;
      player.root.rotation.y = stage === 'tidur' ? Math.PI / 2 : stage === 'rapikan' ? Math.PI : 0;
      if (stage === 'tidur') p.set(s.x + 0.8, 0, s.z - 2.1);
      else if (stage === 'duduk') p.set(s.x, 0.6, s.z - 1.9);
      else p.set(s.x, 0, stage === 'rapikan' ? s.z - 0.9 : s.z);
      seat(player, null);
      // Already lying when first seen, not falling onto the bed.
      if (wasStage) animate(player, 1, false);
    },
    leave: function () {
      // Get up from the chair or bed and stand at the place's own spot, ready to walk on.
      var from = stations[focus || inBed];
      if (from && player) player.root.position.set(from.x, 0, from.z);
      inBed = null;
      snore(null);
      focus = null;
      nearId = null;
      hideAdults();
      if (player) { player.pose = null; hold(player, null); seat(player, null); }
      this.freeze(false);
    },
    // side = true turns the child sideways so prayer movements read clearly.
    // thing: what the child holds while doing it, for example 'gelas'.
    pose: function (name, side, thing) {
      // Nobody jumps up from a meal or a lesson to cheer.
      if (name === 'senang' && player.sit !== null) return;
      // Prayer is prayed standing from the floor, not from a chair.
      if (name === 'tidur' || name === 'rapi') seat(player, null);
      player.pose = name;
      player.salam = 0;
      hold(player, thing, name && POSES[name] ? POSES[name][11] : 0);
      if (name === 'tidur' && focus) inBed = focus;
      if (name === 'tidur' && focus) player.root.position.set(stations[focus].x + 0.8, 0, stations[focus].z - 2.1);
      // Someone sitting stays turned the way the seat faces.
      if (name === 'tidur' || side || player.sit === null) player.root.rotation.y = name === 'tidur' ? Math.PI / 2 : side ? Math.PI / 2 * 0.8 : 0;
      // In a congregation the adult moves together with the child.
      if (mirror) adults.forEach(function (a) {
        if (!a.root.visible) return;
        a.pose = name;
        a.salam = 0;
        hold(a, thing, name && POSES[name] ? POSES[name][11] : 0);
        a.root.rotation.y = player.root.rotation.y;
      });
    },
    // Put the child somewhere during an activity, for example on a chair or at the front door.
    place: function (o) { snore(null); put(player, o); player.root.position.y = 0; },
    // The adults who share this activity; an empty list leaves the child alone.
    company: function (list, together) {
      hideAdults();
      list.forEach(function (o, i) {
        if (!adults[i] || adults[i].look !== o.look) {
          if (adults[i]) { scene.remove(adults[i].root); if (adults[i].stool) scene.remove(adults[i].stool); }
          adults[i] = makeCharacter(o.look);
          scene.add(adults[i].root);
        }
        put(adults[i], o);
      });
      mirror = !!together;
    },
    turn: function (angle) { player.root.rotation.y = angle; },
    spot: function (id) { return { x: stations[id].x, z: stations[id].z }; },
    goal: function (id) { goalId = id; },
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
      // Rooms of the house: arrive inside; other places: just in front.
      var ahead = isRoom(id) ? 0.5 : 2.6;
      player.root.position.set(s.x, 0, s.z + ahead);
      hideAdults();
      camera.position.set(s.x, 9.4, s.z + ahead + 9.6);
      camera.userData.look = new T.Vector3(s.x, 0.4, s.z + ahead - 1.2);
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
      hideAdults();
    }
  };
})();
