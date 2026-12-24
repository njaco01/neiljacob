/* Good Service: the game loop, camera, defendant, menus and saved results. */
(function () {
  'use strict';
  var P = GSPhysics, LV = GSLevels, A = GSArt, SND = GSAudio, DT = P.C.DT, $ = function (id) { return document.getElementById(id); };
  var cv = $('game'), g = cv.getContext('2d', { alpha: false }), body = document.body;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
  var KEY = 'good-service-v1', save = { best: {}, sound: false };
  try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.best) save = o; } catch (e) {}
  function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }

  var METHODS = {
    personal: { rank: 3, name: 'Personal delivery', cite: 'CPLR 308(1)', how: 'By handing the papers directly to the defendant, who sighed.' },
    mail: { rank: 2, name: 'Deliver and mail', cite: 'CPLR 308(2)', how: 'By leaving the papers with a roommate, a person of suitable age and discretion, and mailing a second copy.' },
    nail: { rank: 1, name: 'Nail and mail', cite: 'CPLR 308(4)', how: 'By taping the papers to the door after diligent attempts, and mailing a second copy.' }
  };
  var TALK = {
    orchard: ['I’m not home!', 'Put on a sweater!', 'Is that… certified?'],
    ninth: ['Kitchen’s closed!', 'Tips are a state of mind!', 'My compliments to the… oh no.'],
    broadway: ['Have you tried networking?', 'Think of the exposure!', 'Can we circle back on this?'],
    lic: ['You don’t even work here!', 'Read your 1099!', 'Talk to my contractor!'],
    wall: ['Which LLC?', 'I own nothing! Nothing!', 'Curses. Proper service.']
  };
  var RECORD = [
    ['The 120 days are real. In New York you usually have 120 days after filing a case to serve the defendant, and a judge can extend that for good cause or in the interest of justice.', 'CPLR 306-b', 'https://www.nysenate.gov/legislation/laws/CVP/306-B'],
    ['Leaving papers with someone else only counts if that person is of “suitable age and discretion” at the defendant’s home or workplace, and you mail a copy too.', 'CPLR 308(2)', 'https://www.nysenate.gov/legislation/laws/CVP/308'],
    ['“Nail and mail” is a last resort. You can only tape papers to a door after diligent tries at handing them over.', 'CPLR 308(4)', 'https://www.nysenate.gov/legislation/laws/CVP/308'],
    ['With few exceptions, civil papers served on a Sunday in New York are void. Even the defendant’s rooftop gets a day off.', 'General Business Law § 11', 'https://www.nysenate.gov/legislation/laws/GBS/11'],
    ['Throwing papers away and swearing you delivered them is called “sewer service.” New York City makes process servers log a GPS record of every attempt to prevent it.', '6 RCNY § 2-233b', 'https://codelibrary.amlegal.com/codes/newyorkcity/latest/NYCrules/0-0-0-134642']
  ];
  var HINTS = {
    jump: ['Press Space to jump. Hold it to go farther.', 'Tap the right side to jump. Hold to go farther.'],
    vault: ['Jump just before something low to vault it.', 'Tap right just before something low to vault it.'],
    slide: ['Hold the down arrow to slide under.', 'Hold the left side to slide under.'],
    wall: ['Jump at the wall to climb it.', 'Jump at the wall to climb it.'],
    roll: ['Big drop. Hold down as you land to roll.', 'Big drop. Hold the left side as you land to roll.'],
    awning: ['Aim for the awning. Hold jump to bounce higher.', 'Aim for the awning. Hold right to bounce higher.'],
    shaft: ['Jump at the wall, then jump again each time you touch a side.', 'Jump at the wall, then tap again each time you touch a side.'],
    zip: ['Jump for the cable. You’ll grab it on your own.', 'Jump for the cable. You’ll grab it on your own.'],
    board: ['Jump and keep holding to run along the billboard.', 'Jump and keep holding to run along the billboard.']
  };

  // ---------- state ----------
  var mode = 'title', li = 0, L, lv, sc, p, path, hero = new A.Actor('hero'), def = new A.Actor('robe'), mate = new A.Actor('mate'), D, time = 0, acc = 0, last = 0, slow = 1;
  var cam = { x: 0, y: 0, shake: 0 }, vw = 960, vh = 540, S = 1, fx = [], birds = [], day = 1, rate = 1, fin = null, talk = null, demoI = 0, prev = { x: 0, y: 0 }, scenes = {}, hintKey = '', trail = [], pickup = null, titleLook = 0.28, quality = 1, slowN = 0, frames = 0;
  var inp = { jump: false, down: false }, held = { jump: {}, down: {} }, tap = { jump: false, down: false }; // tap: a press too quick to span a frame still counts once

  function size() {
    var w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1) * quality;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); S = cv.height / 540; if (cv.width / S < 640) S = cv.width / 640; if (cv.width / S > 1500) S = cv.width / 1500; vw = cv.width / S; vh = cv.height / S; titleLook = w > 760 ? (500 / w) + (1 - 500 / w) * 0.3 : 0.28;
  }
  function ghost(L, s) {
    var out = [], q = P.make(L), re = /([njd])(\d+)/g, m, k; while ((m = re.exec(s))) for (k = 0; k < m[2] * 8 && q.state !== 'done'; k++) { P.step(q, { jump: m[1] === 'j', down: m[1] === 'd' }, L, null); out.push({ x: q.x, y: q.y, state: q.state, st: q.st, vx: q.vx, vy: q.vy, dir: q.dir, stum: q.stum, clean: q.clean, zip: q.zip }); } return out;
  }
  function load(i) {
    li = i; lv = LV[i]; L = lv.build(); L.pads.forEach(function (a) { a.vis = -9; }); path = ghost(L, GSGhosts[lv.id]);
    sc = scenes[lv.theme] || (scenes[lv.theme] = new A.Scene(lv.theme, S, i + 1)); rate = 59 / (L.len / 375); def = new A.Actor(lv.look); mate = new A.Actor('mate'); hero.reset(); fresh();
  }
  function fresh() {
    p = P.make(L); fx = []; trail = []; fin = null; talk = null; pickup = null; slow = 1; day = 1; acc = 0; hintKey = ''; $('hint').hidden = true;
    D = { i: 0, mode: 'path', x: 0, y: 0, state: 'run', st: 0, vx: 300, vy: 0, dir: 1, door: 0, how: null, wait: 0, said: 0 }; while (D.i < path.length - 1 && path[D.i].x < p.x + 340) D.i++; copy(D, path[D.i]);
    birds = []; var R = A.rng(li * 77 + 5); L.roofs.forEach(function (r, k) { if (!k || R() < 0.45) return; var n = 2 + (R() * 4 | 0), bx = r.x + 90 + R() * Math.max(20, r.w - 220); for (var j = 0; j < n; j++) { var x = bx + j * (13 + R() * 9); if (!L.items.some(function (s) { return x > s.x - 12 && x < s.x + s.w + 12; })) birds.push({ x: x, y: r.y - 7, f: 0, vx: 0, vy: 0, d: R() < 0.5 ? 1 : -1 }); } });
    cam.x = p.x - vw * (mode === 'title' ? titleLook : vw < 760 ? 0.2 : 0.28); cam.y = p.y - vh * 0.62; cam.shake = 0;
  }
  function copy(a, b) { a.x = b.x; a.y = b.y; a.state = b.state; a.st = b.st; a.vx = b.vx; a.vy = b.vy; a.dir = b.dir; a.stum = b.stum; a.clean = b.clean; a.zip = b.zip; }

  // ---------- events from the movement code ----------
  function puff(x, y, n, sp, col) { if (calm) n = Math.ceil(n / 3); for (var i = 0; i < n; i++) fx.push({ k: 'dust', x: x + (Math.random() - 0.5) * 14, y: y - Math.random() * 5, vx: (Math.random() - 0.7) * sp, vy: -Math.random() * sp * 0.5, r: 2 + Math.random() * 4, t: 0, l: 0.35 + Math.random() * 0.3, c: col || sc.T.dust }); }
  function sheets(x, y, n, sp) { for (var i = 0; i < n; i++) fx.push({ k: 'paper', x: x, y: y, vx: (Math.random() - 0.4) * sp, vy: -80 - Math.random() * sp, a: Math.random() * 6, va: (Math.random() - 0.5) * 14, t: 0, l: 1.6 + Math.random(), r: 5 }); }
  function ev(n, a) {
    SND.fx(n, a);
    if (n === 'land') { puff(p.x, p.y, a > 800 ? 10 : 4, a > 800 ? 170 : 80); if (a > 900) cam.shake = Math.max(cam.shake, 5); }
    else if (n === 'jump') puff(p.x - 6, p.y, 4, 90);
    else if (n === 'stumble') { cam.shake = 7; puff(p.x + 8, p.y - 10, 7, 130); sheets(p.x, p.y - 40, 2, 120); }
    else if (n === 'clean') { if (a === 'bounce') L.pads.forEach(function (b) { if (Math.abs(b.x + b.w / 2 - p.x) < b.w) b.vis = time; }); if (a === 'wall') puff(p.x - p.dir * 14, p.y - 20, 6, 120); if (a === 'roll') puff(p.x, p.y, 8, 140); }
    else if (n === 'fall') { cam.shake = 6; sheets(p.x, p.y - 60, 5, 200); pickup = { text: '5 days lost', t: 0, bad: true, x: 0, y: 0, mid: true }; }
    else if (n === 'respawn') { hero.reset(); trail = []; prev.x = p.x; prev.y = p.y; }
    else if (n === 'stamp') { pickup = { text: 'Good cause: 4 days back', t: 0, x: p.x, y: p.y - 90 }; for (var i = 0; i < 14; i++) { var q = i / 14 * 6.283; fx.push({ k: 'spark', x: L.stamps[a].x, y: L.stamps[a].y, vx: Math.cos(q) * 170, vy: Math.sin(q) * 170, t: 0, l: 0.45, r: 2.5 }); } }
    else if (n === 'done') finish();
  }
  function bits(m) { return (m & 1) + (m >> 1 & 1) + (m >> 2 & 1); }

  // ---------- the defendant ----------
  function defend(dt) {
    var lead = (D.x - p.x) / Math.min(1, vw / 940), r; // narrow screens keep the defendant closer
    if (D.mode === 'path') {
      r = lead < 240 ? 1.7 : lead < 380 ? 1.2 : lead < 620 ? 1 : lead < 860 ? 0.78 : 0.55; var c = path[D.i | 0];
      if (D.wait) { D.state = 'taunt'; D.vx = 0; D.dir = -1; if (lead < 560) { D.wait = 0; D.dir = 1; } return; }
      if (lead > 900 && c.state === 'run' && c.x > 900) { D.wait = 1; if (D.said < 1) { D.said = 1; talk = { who: 'D', text: TALK[lv.id][1], t: 0, l: 2.6 }; } return; }
      D.i += r * dt / DT; if (D.i >= path.length - 1) { D.mode = 'run'; D.i = path.length - 1; } copy(D, path[D.i | 0]);
    } else if (D.mode === 'run') {
      D.state = 'run'; D.dir = 1; D.vx = 380; D.stum = 0; D.x += (lead < 240 ? 520 : 380) * dt; D.y = L.endY;
      if (D.x >= L.doorX - 24) { D.x = L.doorX - 24; D.vx = 0; D.how = day <= 60 ? 'personal' : day <= 90 ? 'mail' : 'nail'; D.mode = 'door'; D.st = 0; D.state = 'door'; }
    } else if (D.mode === 'door') {
      D.st += dt; if (D.how === 'personal') { D.state = fin && fin.hit ? 'served' : 'door'; D.dir = fin && fin.t > 0.15 ? -1 : 1; }
      else if (D.st > 0.25) { D.door = Math.min(1, D.door + dt * 4); if (D.st > 0.55) D.x = Math.min(L.doorX, D.x + 90 * dt); if (D.st > 0.9) { D.gone = true; if (D.how === 'nail') { D.door = 0; D.mode = 'shut'; } else D.mode = 'mate'; } }
    }
  }

  // ---------- finish ----------
  function finish() { if (!D.how) { D.how = day <= 60 ? 'personal' : day <= 90 ? 'mail' : 'nail'; D.mode = 'door'; D.x = L.doorX - 24; D.y = L.endY; if (D.how !== 'personal') D.st = 0.6; } fin = { t: 0, vx: Math.max(220, p.vx), hit: false, day: Math.min(Math.floor(day), D.how === 'personal' ? 60 : D.how === 'mail' ? 90 : 120) }; mode = 'finish'; slow = calm ? 1 : 0.5; $('hint').hidden = true; SND.music(false); }
  function finStep(dt) {
    fin.t += dt; var stop = L.doorX - (D.how === 'personal' ? 66 : D.how === 'mail' ? 60 : 44); fin.vx = Math.max(0, fin.vx - 420 * dt); var nx = Math.min(stop, p.x + Math.max(fin.vx, 160) * dt); p.vx = (nx - p.x) / dt; p.x = nx;
    if (fin.t > 0.55 && !fin.hit && p.x >= stop - 1) { fin.hit = true; fin.ht = 0; SND.fx('served'); cam.shake = calm ? 0 : 6; sheets(D.how === 'nail' ? L.doorX - 10 : L.doorX - 36, L.endY - 50, D.how === 'nail' ? 4 : 9, 230); if (D.how === 'personal') talk = { who: 'D', text: TALK[lv.id][2], t: 0, l: 3 }; else if (D.how === 'mail') talk = { who: 'M', text: 'Sure, I’ll give it to ' + (lv.id === 'lic' ? 'her.' : 'him.'), t: 0, l: 3 }; }
    if (fin.hit) { slow = 1; fin.ht += dt; if (fin.ht > 1.9 && mode === 'finish') paper(true); }
  }

  // ---------- drawing ----------
  function draw(dt, al) {
    var T = sc.T, ox = prev.x + (p.x - prev.x) * al, oy = prev.y + (p.y - prev.y) * al, i, b, look = vw < 760 ? 0.2 : 0.28;
    var tx = ox - vw * (mode === 'title' ? titleLook : look) + Math.max(0, p.vx - 345) * 0.12, sit = vh * (vh > 800 ? (mode === 'title' ? 0.235 : 0.5) : 0.64), ahead = topAt(ox + 230 + Math.max(0, p.vx) * 0.28), up = p.state === 'air' || p.state === 'zip' || p.state === 'board' || p.state === 'wall', base = up ? oy * 0.5 + ahead * 0.5 : p.lastTop * 0.6 + ahead * 0.4, ty = Math.max(oy - vh * 0.84, Math.min(oy - Math.min(190, vh * (vh > 800 ? 0.13 : 0.34)), base - sit)); if (p.state === 'dead') ty = cam.y;
    if (fin) tx = Math.min(tx + 60, L.doorX - vw * 0.52); var kx = p.dir < 0 || p.state === 'wall' ? 4 : 9; cam.x += (tx - cam.x) * Math.min(1, dt * kx); cam.y += (ty - cam.y) * Math.min(1, dt * (Math.abs(p.vy) > 620 ? 8 : 4.6)); cam.shake = Math.max(0, cam.shake - dt * 26);
    var shx = calm ? 0 : (Math.random() - 0.5) * cam.shake, shy = calm ? 0 : (Math.random() - 0.5) * cam.shake, cx = cam.x, cy = cam.y;
    g.setTransform(S, 0, 0, S, 0, 0); sc.back(g, cx, cy, vw, vh, calm ? 0 : time);
    g.save(); g.translate(-cx + shx, -cy + shy); var x0 = cx - 60, x1 = cx + vw + 60, y1 = cy + vh + 20, seen = function (a, w) { return a < x1 && a + w > x0; };
    for (i = 0; i < L.boards.length; i++) { b = L.boards[i]; if (seen(b.x, b.w)) sc.board(g, b, y1); }
    for (i = 0; i < L.pads.length; i++) { b = L.pads[i]; if (seen(b.x - 10, b.w + 20)) sc.pad(g, b, y1, time); }
    for (i = 0; i < L.roofs.length; i++) { b = L.roofs[i]; if (seen(b.x - 20, b.w + 40)) sc.building(g, b, y1); }
    if (L.doorX < x1 + 120) sc.stair(g, L.doorX, L.endY, D.door, fin && fin.hit && D.how === 'nail');
    for (i = 0; i < L.items.length; i++) { b = L.items[i]; if (seen(b.x - 40, b.w + 80)) sc.item(g, b, calm ? 0 : time); }
    for (i = 0; i < L.zips.length; i++) { b = L.zips[i]; if (seen(b.x1 - 50, b.x2 - b.x1 + 100)) { var on = p.state === 'zip' && p.zip === i ? ox : D.state === 'zip' && D.zip === i && !D.gone ? D.x : 0; sc.zip(g, b, on, !!on); } }
    for (i = 0; i < L.stamps.length; i++) { b = L.stamps[i]; if (seen(b.x - 40, 80)) sc.seal(g, b.x, b.y, time, p.stamps & (1 << i)); }
    for (i = birds.length - 1; i >= 0; i--) { b = birds[i]; if (!b.f && (Math.abs(b.x - ox) < 95 && Math.abs(b.y - oy) < 120 || Math.abs(b.x - D.x) < 70 && Math.abs(b.y - D.y) < 100)) { b.f = 0.01; b.vx = 90 + Math.random() * 190; b.vy = -170 - Math.random() * 150; b.d = 1; } if (b.f) { b.f += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 60 * dt; if (b.f > 3) { birds.splice(i, 1); continue; } } if (seen(b.x - 15, 30)) sc.pigeon(g, b.x, b.y, b.f, b.d); }
    // momentum trail
    if (p.flow >= 3 && !calm && (mode === 'play' || mode === 'title')) { trail.push([ox, oy - (p.h > 40 ? 34 : 14)]); } if (trail.length > 16 || (trail.length && (p.flow < 3 || fin))) trail.shift();
    if (trail.length > 3) { g.lineCap = 'round'; for (i = 1; i < trail.length; i++) { g.strokeStyle = A.rgba('#f2b84b', i / trail.length * (p.flow - 2) * 0.13); g.lineWidth = 4 + i * 1.5; g.beginPath(); g.moveTo(trail[i - 1][0], trail[i - 1][1]); g.lineTo(trail[i][0], trail[i][1]); g.stroke(); } }
    if (D.mode === 'mate') mate.draw(g, { x: L.doorX - 4, y: L.endY, state: fin && fin.hit ? 'offer' : 'idle', st: 0, vx: 0, vy: 0, dir: -1, holding: fin && fin.hit }, time, dt, T);
    if (!D.gone && mode !== 'title' && seen(D.x - 60, 120)) { D.holding = fin && fin.hit; def.draw(g, D, time, dt, T); }
    var ho = { x: ox, y: oy, state: fin && fin.t > 0.4 && p.vx < 30 ? (fin.ht > 0.5 ? 'idle' : 'offer') : p.state === 'done' ? 'run' : p.state, st: p.st, vx: p.vx, vy: p.vy, dir: p.dir, stum: p.stum, clean: p.clean, empty: fin && fin.hit }; hero.draw(g, ho, time, dt, T);
    // particles
    for (i = fx.length - 1; i >= 0; i--) { var f = fx[i]; f.t += dt; if (f.t > f.l) { fx.splice(i, 1); continue; } var u = f.t / f.l; f.x += f.vx * dt; f.y += f.vy * dt; if (f.k === 'dust') { f.vx *= 1 - 3 * dt; g.fillStyle = A.rgba(f.c, 0.5 * (1 - u)); g.beginPath(); g.arc(f.x, f.y, f.r * (1 + u * 1.6), 0, 6.3); g.fill(); } else if (f.k === 'spark') { g.fillStyle = A.rgba('#ffd777', 1 - u); g.beginPath(); g.arc(f.x, f.y, f.r * (1 - u * 0.5), 0, 6.3); g.fill(); } else { f.vy += 300 * dt; f.vx *= 1 - dt; f.vy = Math.min(f.vy, 90); f.a += f.va * dt; g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(f.a * 1.7))); g.globalAlpha = Math.min(1, (1 - u) * 3); g.fillStyle = '#fffdf4'; g.fillRect(-6, -8, 12, 16); g.fillStyle = '#8b98a3'; g.fillRect(-4, -5, 8, 1); g.fillRect(-4, -2, 8, 1); g.fillRect(-4, 1, 6, 1); g.restore(); } }
    if (talk) { talk.t += dt; var a = Math.min(1, talk.t * 6, (talk.l - talk.t) * 4), w = talk.who === 'D' ? D : { x: L.doorX, y: L.endY, gone: false }; if (talk.t > talk.l || w.gone) talk = null; else A.bubble(g, Math.max(cx + 130, Math.min(w.x, cx + vw - 150)), Math.max(cy + (vw < 760 ? 150 : 100), w.y - 82), talk.text, Math.max(0, a)); }
    if (pickup && !pickup.mid) { g.globalAlpha = Math.max(0, 1 - pickup.t / 1.3); g.font = '700 17px "Public Sans", sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,34,52,.85)'; g.strokeText(pickup.text, pickup.x, pickup.y - pickup.t * 34); g.fillStyle = '#ffd777'; g.fillText(pickup.text, pickup.x, pickup.y - pickup.t * 34); g.globalAlpha = 1; }
    g.restore();
    if (pickup) { pickup.t += dt; if (pickup.mid) { g.globalAlpha = Math.max(0, Math.min(1, (1.2 - pickup.t) * 3)); g.font = '400 34px "Caslon Display", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(10,34,52,.8)'; g.strokeText(pickup.text, vw / 2, vh * 0.36); g.fillStyle = '#ffe9df'; g.fillText(pickup.text, vw / 2, vh * 0.36); g.globalAlpha = 1; } if (pickup.t > 1.3) pickup = null; }
    sc.weather(g, cx, cy, vw, vh, calm ? 0 : time, calm);
    if (p.flow >= 5 && !calm && mode === 'play') { g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1.5; g.beginPath(); for (i = 0; i < 6; i++) { var yy = (i * 97 + 40) % vh, xx = ((i * 331 - time * 2100) % (vw + 260) + vw + 260) % (vw + 260) - 200; g.moveTo(xx, yy); g.lineTo(xx + 90 + i * 12, yy); } g.stroke(); }
  }

  function topAt(x) { for (var i = 0; i < L.roofs.length; i++) if (L.roofs[i].x + L.roofs[i].w > x) return L.roofs[i].y; return L.endY; }

  // ---------- loop ----------
  function hud() {
    var d = Math.min(120, Math.max(1, Math.floor(day))); $('day').textContent = d; $('bar').style.transform = 'scaleX(' + Math.min(1, day / 120) + ')'; $('hud').dataset.zone = d <= 60 ? 'a' : d <= 90 ? 'b' : 'c';
    var k = $('flow').children, i; for (i = 0; i < 5; i++) k[i].classList.toggle('on', i < p.flow); k = $('seals').children; for (i = 0; i < 3; i++) k[i].classList.toggle('on', !!(p.stamps & (1 << i)));
  }
  function frame(ts) {
    requestAnimationFrame(frame); var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; if (mode === 'pause' || !L) return;
    // three bad seconds in a row and the canvas drops to a lower resolution, at most twice
    if (mode === 'play') { if (dt > 0.023) slowN++; if (++frames >= 120) { if (slowN > 80 && quality > 0.5) { quality *= 0.72; size(); } slowN = frames = 0; } } pad(); time += dt * slow; acc += dt * slow; var n = 0;
    while (acc >= DT - 1e-7) {
      acc -= DT; if (n++ > 12) { acc = 0; break; } prev.x = p.x; prev.y = p.y;
      if (mode === 'play') {
        var ph0 = hero.ph; inp.jump = tap.jump || any(held.jump); inp.down = tap.down || any(held.down); tap.jump = tap.down = false; P.step(p, inp, L, ev); if (mode !== 'play') break; day = Math.max(1, 1 + p.t * rate + p.falls * 5 - bits(p.stamps) * 4); defend(DT); SND.flow(p.flow); if (day >= 121) { lose(); break; }
      } else if (mode === 'finish' || mode === 'paper') { if (fin) { finStep(DT); defend(DT); } }
      else if (mode === 'title') { demoI++; if (demoI >= path.length) { demoI = 0; fresh(); prev.x = p.x; prev.y = p.y; } var q = path[demoI]; copy(p, q); p.h = q.state === 'slide' || q.state === 'roll' ? 28 : 60; p.flow = 4; if (q.state === 'run' || q.state === 'slide') p.lastTop = q.y; }
    }
    if (mode === 'play') { hud(); hints(); if (p.state === 'run') { var s = Math.floor(hero.ph / Math.PI); if (s !== frame.s) { frame.s = s; SND.fx('step'); if (sc.T.weather === 'rain' || sc.T.snowcap) puff(p.x, p.y, 1, 60); } } if (!D.said0 && p.t > 0.5) { D.said0 = 1; talk = { who: 'D', text: TALK[lv.id][0], t: 0, l: 2.2 }; } }
    draw(dt * slow, acc / DT);
  }
  function hints() { var k = '', i, h; for (i = 0; i < L.hints.length; i++) { h = L.hints[i]; if (p.x > h.x && p.x < h.x2 + 40) k = h.key; } if (k !== hintKey) { hintKey = k; $('hint').hidden = !k; if (k) $('hint').textContent = HINTS[k][touch ? 1 : 0]; } }

  // ---------- input ----------
  function any(o) { for (var k in o) return true; return false; }
  function clear() { held.jump = {}; held.down = {}; tap.jump = tap.down = false; }
  var JK = { Space: 1, ArrowUp: 1, KeyW: 1, KeyK: 1 }, DK = { ArrowDown: 1, KeyS: 1, KeyJ: 1, ShiftLeft: 1, ShiftRight: 1 };
  addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; var c = e.code;
    if (mode === 'play') { if (JK[c]) { held.jump[c] = 1; if (!e.repeat) tap.jump = true; e.preventDefault(); } else if (DK[c]) { held.down[c] = 1; if (!e.repeat) tap.down = true; e.preventDefault(); } else if (c === 'KeyR' && !e.repeat) play(li); else if ((c === 'KeyP' || c === 'Escape') && !e.repeat) pause(true); }
    else if (mode === 'pause' && (c === 'KeyP' || c === 'Escape') && !e.repeat) pause(false);
    else if (mode === 'paper' && c === 'KeyR' && !e.repeat) play(li);
    if (c === 'KeyM' && !e.repeat) sound(!save.sound);
  });
  addEventListener('keyup', function (e) { delete held.jump[e.code]; delete held.down[e.code]; });
  cv.addEventListener('pointerdown', function (e) { if (mode !== 'play') return; e.preventDefault(); touch = e.pointerType !== 'mouse'; var left = touch ? e.clientX < cv.clientWidth * 0.42 : e.button === 2; held[left ? 'down' : 'jump']['p' + e.pointerId] = 1; tap[left ? 'down' : 'jump'] = true; flash(left); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { cv.addEventListener(n, function (e) { delete held.jump['p' + e.pointerId]; delete held.down['p' + e.pointerId]; }); });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  function flash(left) { var z = $(left ? 'zoneL' : 'zoneR'); z.classList.remove('hit'); void z.offsetWidth; z.classList.add('hit'); }
  function pad() { var ps = navigator.getGamepads ? navigator.getGamepads() : [], q = ps && ps[0]; if (!q) return; var j = q.buttons[0].pressed || q.buttons[12] && q.buttons[12].pressed, d = q.buttons[1].pressed || q.buttons[13] && q.buttons[13].pressed || q.axes[1] > 0.5; if (j) held.jump.pad = 1; else delete held.jump.pad; if (d) held.down.pad = 1; else delete held.down.pad; }

  // ---------- screens ----------
  function show(m) { mode = m; body.dataset.mode = m; ['title', 'pause', 'paper'].forEach(function (k) { $(k).hidden = k !== m; }); $('hud').hidden = !(m === 'play' || m === 'pause' || m === 'finish'); $('zones').hidden = !(m === 'play' && touch); }
  function play(i) { clear(); load(i); prev.x = p.x; prev.y = p.y; show('play'); hud(); last = performance.now(); SND.music(true, [0, 2, -2, 3, -4][i]); cv.focus({ preventScroll: true }); }
  function pause(v) { if (v && mode !== 'play') return; clear(); show(v ? 'pause' : 'play'); SND.music(!v, [0, 2, -2, 3, -4][li]); if (v) $('resume').focus(); else { last = performance.now(); cv.focus({ preventScroll: true }); } }
  function lose() { mode = 'paper'; $('hint').hidden = true; SND.music(false); SND.fx('lose'); paper(false); }
  function caption(l) { return l.plaintiff + ' v. ' + l.defendant; }
  function paper(ok) {
    var m = ok ? METHODS[D.how] : null, st = bits(p.stamps), old = save.best[lv.id], rec = false, r = RECORD[li];
    if (ok && (!old || m.rank > METHODS[old.how].rank || (m.rank === METHODS[old.how].rank && fin.day < old.day))) { rec = !!old; save.best[lv.id] = { how: D.how, day: fin.day, seals: Math.max(st, old ? old.seals : 0) }; store(); } else if (ok && st > old.seals) { old.seals = st; store(); }
    $('p-title').textContent = ok ? 'Affidavit of Service' : 'Decision and Order'; $('p-cap').textContent = caption(lv);
    $('p-body').innerHTML = ok
      ? '<dl><dt>Served</dt><dd>Day ' + fin.day + ' of 120' + (rec ? ' <em>(your best)</em>' : '') + '</dd><dt>Method</dt><dd>' + m.name + ', ' + m.cite + '</dd><dt>How</dt><dd>' + m.how + '</dd><dt>Seals</dt><dd>' + st + ' of 3</dd><dt>Falls</dt><dd>' + (p.falls || 'None') + '</dd></dl>'
      : '<p>It’s day 120 and the defendant still hasn’t been served. The case is dismissed <strong>without prejudice</strong>, which means you can file it again.</p><p>So file it again.</p>';
    $('p-stamp').textContent = ok ? 'Served' : 'Dismissed'; $('paper').dataset.how = ok ? D.how : 'none';
    $('p-fact').innerHTML = r[0] + ' <a href="' + r[2] + '" target="_blank" rel="noopener">' + r[1] + '</a>';
    var n = $('next'), more = li < LV.length - 1; n.hidden = !ok; n.textContent = more ? 'Next case' : 'Back to the docket'; n.onclick = function () { if (more) play(li + 1); else title(); };
    $('docketBtn').hidden = ok && !more; $('retry').textContent = ok ? 'Try for a better day' : 'File it again'; $('goal').textContent = !ok ? '' : D.how === 'personal' ? (st < 3 ? 'All three seals are reachable on one run.' : 'Every seal, by hand. Nothing left to prove here.') : D.how === 'mail' ? 'Get there by day 60 to serve the defendant in person.' : 'Get there by day 90 to catch someone at the door, or by day 60 to catch the defendant.';
    show('paper'); (ok ? n : $('retry')).focus({ preventScroll: true });
  }
  function title() { SND.music(false); clear(); docket(); var i = LV.findIndex(function (l) { return !save.best[l.id]; }); load(i < 0 ? 0 : i); demoI = 60; show('title'); }
  function docket() {
    $('docket').innerHTML = LV.map(function (l, i) { var b = save.best[l.id]; return '<li><button type="button" data-i="' + i + '"><span class="cap">' + l.plaintiff + ' <i>v.</i> ' + l.defendant + '</span><span class="who">' + l.who + '</span><span class="res' + (b ? ' done' : '') + '">' + (b ? METHODS[b.how].name + ', day ' + b.day + '. ' + b.seals + ' of 3 seals.' : l.name + ', ' + l.when) + '</span></button></li>'; }).join('');
    var n = LV.findIndex(function (l) { return !save.best[l.id]; }); $('start').textContent = n < 0 ? 'Run the first case again' : n === 0 ? 'Take the first case' : 'Take the next case'; $('start').onclick = function () { play(Math.max(0, n)); };
  }
  $('docket').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) play(+b.dataset.i); });
  function sound(v) { save.sound = v; store(); SND.toggle(v); document.querySelectorAll('.snd').forEach(function (b) { b.setAttribute('aria-pressed', v); b.textContent = v ? 'Sound on' : 'Sound off'; }); }
  document.querySelectorAll('.snd').forEach(function (b) { b.addEventListener('click', function () { sound(!save.sound); if (mode === 'play') cv.focus({ preventScroll: true }); }); });
  $('resume').onclick = function () { pause(false); }; $('again').onclick = function () { play(li); }; $('retry').onclick = function () { play(li); }; $('quit').onclick = title; $('docketBtn').onclick = title; $('pauseBtn').onclick = function () { pause(true); };
  addEventListener('blur', function () { if (mode === 'play') pause(true); }); document.addEventListener('visibilitychange', function () { if (document.hidden && mode === 'play') pause(true); });
  addEventListener('resize', size); if (window.ResizeObserver) new ResizeObserver(size).observe(cv);

  size(); if (save.sound) document.addEventListener('pointerdown', function f() { document.removeEventListener('pointerdown', f); if (save.sound) SND.toggle(true); }); sound(save.sound && false || save.sound);
  function boot() { title(); requestAnimationFrame(frame); } if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('40px "Caslon Display"'), document.fonts.load('italic 17px "Caslon"'), document.fonts.load('700 20px "Public Sans"')]).then(boot, boot); else boot();
  if (/[?&]debug/.test(location.search)) window.GSDebug = { play: play, get p() { return p; }, get D() { return D; }, get L() { return L; }, get mode() { return mode; }, get day() { return day; }, held: held, ghosts: GSGhosts, setDay: function (t) { p.t = t; } };
})();
