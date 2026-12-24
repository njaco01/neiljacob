/* Good Service: movement. Pure functions on a flat player object, so the same code runs in the page
   and in the Node bot that checks every level can be finished. Fixed step: 1/120 s. y grows downward. */
(function (root) {
  'use strict';
  var C = {
    DT: 1 / 120, W: 13, H: 60, HS: 28,
    BASE: 345, FLOW: 25, MAXFLOW: 5,
    G_UP: 2100, G_DN: 2600, VMAX: 1250,
    VJ: 770, WALLX: 385, WALLJ: 715, HEAVY: 1010,
    BUF: 0.14, COYOTE: 0.1, REACH: 58
  };

  function make(L) {
    return {
      x: L.start.x, y: L.start.y, vx: 0, vy: 0, h: C.H, dir: 1, state: 'run', st: 0, t: 0,
      flow: 0, buf: 0, coy: 0, pj: false, pd: false, own: false, downT: 9,
      wall: 0, lastWall: 0, board: false, zip: -1, stum: 0, under: false,
      x0: 0, y0: 0, x1: 0, y1: 0, dur: 0, arc: 0, clean: false, keep: 0, keepV: 0,
      cp: 0, falls: 0, stamps: 0, lastTop: L.start.y, maxX: L.start.x
    };
  }

  // solids near x, in order (L.solids is sorted by x; L.idx maps 200px buckets to a first index)
  function each(L, a, b, f) {
    var s = L.solids, i = L.idx[Math.max(0, Math.min(L.idx.length - 1, Math.floor((a - L.x0) / 200)))] || 0;
    for (; i < s.length; i++) {
      if (s[i].x > b) break;
      if (s[i].x + s[i].w >= a) { if (f(s[i])) return s[i]; }
    }
    return null;
  }
  function hit(L, x, y, h) {
    return each(L, x - C.W, x + C.W, function (s) {
      return x + C.W > s.x && x - C.W < s.x + s.w && y > s.y && y - h < s.y + s.h;
    });
  }

  function addFlow(p, ev, kind) {
    p.flow = Math.min(C.MAXFLOW, p.flow + 1);
    if (ev) ev('clean', kind);
  }
  function stumble(p, ev, kind) {
    p.flow = 0; p.stum = 0.42; p.vx *= 0.42;
    if (ev) ev('stumble', kind);
  }
  function set(p, s) { p.state = s; p.st = 0; }

  function startMantle(p, s, dir, ev) {
    var rel = Math.max(0, p.y - s.y), k = Math.min(1, rel / C.H);
    set(p, 'mantle');
    p.x0 = p.x; p.y0 = p.y; p.y1 = s.y;
    p.x1 = dir > 0 ? s.x + 10 : s.x + s.w - 10;
    p.dur = 0.07 + k * 0.17; p.keep = Math.max(230, Math.abs(p.keepV || Math.abs(p.vx)) * (0.95 - 0.25 * k));
    p.vx = 0; p.vy = 0; p.h = C.H;
    if (ev) ev('mantle', k);
  }

  function step(p, inp, L, ev) {
    var dt = C.DT, jp = inp.jump && !p.pj, jr = !inp.jump && p.pj, dp = inp.down && !p.pd;
    p.pj = !!inp.jump; p.pd = !!inp.down;
    if (p.state === 'done') { return; }
    p.t += dt; p.st += dt;
    p.buf = jp ? C.BUF : p.buf - dt;
    p.downT = inp.down ? 0 : p.downT + dt;
    if (p.stum > 0) p.stum -= dt;
    var target = C.BASE + C.FLOW * p.flow, s, u;

    if (p.state === 'dead') {
      p.vy = Math.min(C.VMAX, p.vy + C.G_DN * dt); p.y += p.vy * dt; p.x += p.vx * dt * 0.6;
      if (p.st > 0.7) {
        var c = L.roofs[p.cp];
        p.x = c.x + 46; p.y = c.y; p.vx = 200; p.vy = 0; p.h = C.H; p.dir = 1; p.flow = 0; p.stum = 0;
        p.buf = 0; p.wall = p.lastWall = 0; p.zip = -1; p.board = false; p.lastTop = c.y;
        set(p, 'run'); if (ev) ev('respawn');
      }
      return;
    }
    if (p.state === 'mantle') {
      u = Math.min(1, p.st / p.dur);
      p.y = p.y0 + (p.y1 - p.y0) * Math.min(1, u * 1.35);
      p.x = p.x0 + (p.x1 - p.x0) * Math.max(0, (u - 0.35) / 0.65);
      if (u >= 1) { p.x = p.x1; p.y = p.y1; p.vx = p.keep; p.dir = 1; ground(p, L, p.y1); set(p, 'run'); }
      finish(p, L, ev); return;
    }
    if (p.state === 'vault') {
      u = Math.min(1, p.st / p.dur);
      p.x = p.x0 + (p.x1 - p.x0) * u; p.y = p.y0 - Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)) * p.arc * Math.min(1, u * 4);
      if (u >= 1) {
        p.x = p.x1; p.y = p.y0; p.vy = 0;
        p.vx = p.clean ? Math.max(p.keep, Math.min(target + 35, p.keep + 30)) : p.keep;
        set(p, 'run');
      }
      finish(p, L, ev); return;
    }
    if (p.state === 'zip') {
      var z = L.zips[p.zip], m = (z.y2 - z.y1) / (z.x2 - z.x1);
      p.vx = Math.min(640, p.vx + 300 * dt); p.x += p.vx * dt;
      p.y = z.y1 + (p.x - z.x1) * m + 70;
      if (jp) { set(p, 'air'); p.vy = -620; p.own = true; p.buf = 0; if (ev) ev('jump'); }
      else if (p.x >= z.x2 - 14) { set(p, 'air'); p.vy = -230; p.own = false; }
      finish(p, L, ev); return;
    }
    if (p.state === 'board') {
      p.vx += Math.max(-600 * dt, Math.min(600 * dt, target + 50 - p.vx));
      p.x += p.vx * dt; p.vy = -90 + 170 * p.st; p.y += p.vy * dt;
      var bd = L.boards[p.zip];
      if (!inp.jump) { set(p, 'air'); p.own = false; p.vy = 0; }
      else if (p.x > bd.x + bd.w) { set(p, 'air'); p.vy = -520; p.own = true; if (ev) ev('jump'); }
      else if (p.st > 1.15) { set(p, 'air'); p.own = false; }
      if (p.state !== 'board') p.zip = -1;
      finish(p, L, ev); return;
    }

    var onG = p.state === 'run' || p.state === 'slide' || p.state === 'roll';

    if (onG) {
      p.dir = 1;
      if (p.vx < 0) p.vx = Math.min(0, p.vx + 3000 * dt);
      if (p.state === 'slide') p.vx += p.vx > 250 ? -130 * dt : 500 * dt;
      else if (p.vx < target) p.vx = Math.min(target, p.vx + (p.stum > 0 ? 350 : 760) * dt);
      else p.vx = Math.max(target, p.vx - 220 * dt);

      if (p.state === 'run' && inp.down) {
        set(p, 'slide'); p.h = C.HS; p.vx = Math.max(p.vx, Math.min(target + 25, p.vx + 40)); p.under = false; if (ev) ev('slide');
      }
      if (p.state === 'slide' || p.state === 'roll') {
        p.h = C.HS;
        var over = hit(L, p.x, p.y - 2, C.H - 2);
        if (over) p.under = true;
        var min = p.state === 'roll' ? 0.36 : 0.26, max = p.state === 'roll' ? 0.36 : 0.85;
        if (!over && ((p.st > min && !inp.down) || p.st > max)) {
          p.h = C.H; if (p.under && p.clean) addFlow(p, ev, 'under'); p.under = false;
          if (inp.down && p.state === 'roll') { set(p, 'slide'); p.h = C.HS; } else { p.state = 'run'; p.st = 0; if (inp.down) p.st = 0; }
          p.clean = true;
        } else if (!over && p.under) { p.under = false; if (p.clean) addFlow(p, ev, 'under'); p.clean = true; }
      } else p.clean = true;

      if (p.buf > 0 && !(p.h < C.H && hit(L, p.x, p.y - 2, C.H - 2))) {
        // a low obstacle close ahead turns the jump into a vault
        var reach = Math.max(64, p.vx * 0.19), top = p.y;
        s = each(L, p.x, p.x + C.W + reach, function (o) {
          return o.low && o.x >= p.x + C.W - 3 && o.x - (p.x + C.W) < reach && top - o.y > 6 && top - o.y < 56;
        });
        p.buf = 0; p.h = C.H;
        if (s) {
          set(p, 'vault'); p.clean = true; p.x0 = p.x; p.y0 = p.y; p.x1 = s.x + s.w + C.W + 4; p.arc = (p.y - s.y) + 12;
          p.keep = Math.max(300, p.vx); p.dur = (p.x1 - p.x0) / (p.keep + 40); addFlow(p, ev, 'vault');
          finish(p, L, ev); return;
        }
        p.vy = -C.VJ; set(p, 'air'); p.own = true; p.coy = 0; if (ev) ev('jump');
        onG = false;
      }
    } else if (p.state === 'air') {
      p.coy -= dt;
      if (p.buf > 0 && p.coy > 0) { p.buf = 0; p.coy = 0; p.vy = -C.VJ; p.own = true; if (ev) ev('jump'); }
      if (jr && p.own && p.vy < -260) { p.vy *= 0.5; p.own = false; }
      if (p.vx * p.dir < target) p.vx += p.dir * 520 * dt;
      p.vy += (p.vy < 0 ? C.G_UP : C.G_DN) * (inp.down ? 1.55 : 1) * dt;
      if (p.vy > C.VMAX) p.vy = C.VMAX;
    } else if (p.state === 'wall') {
      p.vy += (p.vy < 0 ? C.G_UP * 0.86 : 900) * dt;
      if (p.vy > 170 && !inp.down) p.vy = Math.max(170, p.vy - 3000 * dt);
      if (p.buf > 0) {
        p.buf = 0; p.dir = -p.wall; p.vx = p.dir * C.WALLX; p.vy = -C.WALLJ; p.own = false; p.lastWall = p.wall; p.wall = 0;
        set(p, 'air'); addFlow(p, ev, 'wall');
      }
    }

    // move x
    var px = p.x, py = p.y;
    if (p.state === 'wall') {
      var side = p.wall, face = p.x + side * (C.W + 2);
      s = each(L, face - 1, face + 1, function (o) { return face > o.x && face < o.x + o.w && p.y > o.y && p.y - p.h < o.y + o.h; });
      if (!s) { set(p, 'air'); p.vx = side * 60; p.dir = side; p.wall = 0; }
      else if (p.y - s.y < C.REACH && !hit(L, s.x + (side > 0 ? 12 : s.w - 12), s.y - 1, C.H - 4)) { p.keepV = 330; startMantle(p, s, side, ev); p.keepV = 0; finish(p, L, ev); return; }
    } else {
      p.x += p.vx * dt;
      s = hit(L, p.x, p.y - 0.01, p.h);
      if (s && !s.oneway) {
        var d = p.vx >= 0 ? 1 : -1, rel = p.y - s.y, bottom = s.y + s.h;
        var roomTop = !hit(L, s.x + (d > 0 ? 12 : s.w - 12), s.y - 1, C.H - 4);
        if (bottom < p.y - C.HS - 1 && p.h > C.HS && onG) {
          // bumped something you can slide under
          p.h = C.HS; set(p, 'slide'); p.clean = false; stumble(p, ev, 'bump');
        } else if (rel <= 20 && roomTop) {
          p.y = s.y; if (p.vy > 0) p.vy = 0;
        } else if (s.low && onG && rel < 60) {
          set(p, 'vault'); p.clean = false; p.x = px; p.x0 = px; p.y0 = p.y; p.x1 = s.x + s.w + C.W + 4; p.arc = rel + 8; p.h = C.H;
          stumble(p, ev, 'trip'); p.keep = Math.max(130, p.vx); p.dur = 0.5; finish(p, L, ev); return;
        } else {
          var speed = Math.abs(p.vx);
          p.x = d > 0 ? s.x - C.W - 0.01 : s.x + s.w + C.W + 0.01;
          if (rel < C.REACH && roomTop) { startMantle(p, s, d, ev); if (rel > 34 && onG) p.flow = 0; finish(p, L, ev); return; }
          p.h = C.H; p.vx = 0;
          if (hit(L, p.x, p.y - 0.01, p.h)) p.h = C.HS;
          if (p.lastWall !== d) p.vy = Math.min(p.vy, -(340 + speed * 0.42));
          p.lastWall = d; p.wall = d; p.dir = d; set(p, 'wall'); if (ev) ev('wallhit', d);
        }
      }
    }

    // move y
    if (p.state === 'run' || p.state === 'slide' || p.state === 'roll') {
      s = each(L, p.x - C.W, p.x + C.W, function (o) { return p.x + C.W - 4 > o.x && p.x - C.W + 4 < o.x + o.w && Math.abs(o.y - p.y) < 3; });
      if (!s) {
        p.coy = C.COYOTE; p.own = false; p.vy = 0;
        if (p.h < C.H && !hit(L, p.x, p.y - 2, C.H - 2)) p.h = C.H;
        set(p, 'air');
      } else { p.y = s.y; ground(p, L, s.y); }
    } else if (p.state === 'air' || p.state === 'wall') {
      p.y += p.vy * dt;
      if (p.vy < 0) {
        s = hit(L, p.x, p.y, p.h);
        if (s && !s.oneway && p.y - s.y > p.h * 0.5) { p.y = s.y + s.h + p.h + 0.01; p.vy = 0; }
      } else {
        s = each(L, p.x - C.W, p.x + C.W, function (o) { return p.x + C.W - 1 > o.x && p.x - C.W + 1 < o.x + o.w && py <= o.y + 3 && p.y >= o.y; });
        if (s) {
          p.y = s.y; var imp = p.vy, fell = p.y - p.lastTop; p.vy = 0; p.dir = 1;
          ground(p, L, s.y); p.coy = 0;
          if (p.h < C.H && !hit(L, p.x, p.y - 1, C.H - 2)) p.h = C.H;
          if (imp > C.HEAVY && !(p.downT < 0.22)) { set(p, 'run'); stumble(p, ev, 'land'); if (ev) ev('land', imp); }
          else if (p.downT < 0.22) {
            if (imp > 900) { set(p, 'roll'); p.h = C.HS; p.clean = false; addFlow(p, ev, 'roll'); p.vx = Math.max(p.vx, target * 0.98); if (ev) ev('land', imp); }
            else { set(p, inp.down ? 'slide' : 'run'); if (inp.down) { p.h = C.HS; p.clean = true; if (ev) ev('slide'); } }
          } else { set(p, 'run'); if (ev) ev('land', imp); }
          p.under = false;
        } else if (p.state === 'air') {
          var b, i;
          for (i = 0; i < L.pads.length; i++) {
            b = L.pads[i];
            if (p.x + 8 > b.x && p.x - 8 < b.x + b.w && py <= b.y + 4 && p.y >= b.y) {
              p.y = b.y; p.vy = inp.jump ? -1090 : -960; p.own = false; p.board = false; p.zip = -1; p.lastWall = 0; b.hitT = p.t;
              addFlow(p, ev, 'bounce'); break;
            }
          }
        }
      }
    }

    if (p.state === 'air') {
      for (i = 0; i < L.zips.length; i++) {
        z = L.zips[i];
        if (i === p.zip || p.x < z.x1 - 6 || p.x > z.x2 - 60 || p.vy < -330 || p.dir < 0) continue;
        var ly = z.y1 + (p.x - z.x1) * (z.y2 - z.y1) / (z.x2 - z.x1), hand = p.y - 70;
        if (hand > ly - 20 && hand < ly + 26) {
          set(p, 'zip'); p.zip = i; p.vx = Math.max(400, p.vx); p.y = ly + 70; p.vy = 0; p.h = C.H; p.buf = 0;
          addFlow(p, ev, 'zip'); break;
        }
      }
      if (p.state === 'air' && inp.jump && !p.board && p.vy > -300 && p.dir > 0) {
        for (i = 0; i < L.boards.length; i++) {
          b = L.boards[i];
          if (p.x > b.x && p.x < b.x + b.w - 60 && p.y - 30 > b.y && p.y - 30 < b.y + b.h) {
            set(p, 'board'); p.zip = i; p.board = true; p.vy = -90; addFlow(p, ev, 'board'); break;
          }
        }
      }
    }
    finish(p, L, ev);
  }

  function ground(p, L, y) {
    p.wall = 0; p.lastWall = 0; p.board = false; p.zip = -1; p.lastTop = y;
    var r = L.roofs, i = p.cp;
    while (i + 1 < r.length && p.x > r[i + 1].x + 6) i++;
    if (i > p.cp && p.x < r[i].x + r[i].w && Math.abs(p.y - r[i].y) < 200) p.cp = i;
  }

  function finish(p, L, ev) {
    var i, s;
    if (p.x > p.maxX) p.maxX = p.x;
    for (i = 0; i < L.stamps.length; i++) {
      if (p.stamps & (1 << i)) continue;
      s = L.stamps[i];
      if (Math.abs(p.x - s.x) < 30 && p.y - p.h - 12 < s.y && p.y + 12 > s.y) { p.stamps |= 1 << i; if (ev) ev('stamp', i); }
    }
    if (p.vy > 500 && p.y > L.killY(p.x)) { p.falls++; set(p, 'dead'); if (ev) ev('fall'); return; }
    if (p.x >= L.goalX && (p.state === 'run' || p.state === 'slide' || p.state === 'roll')) { p.state = 'done'; p.st = 0; p.h = C.H; if (ev) ev('done'); }
  }

  var api = { C: C, make: make, step: step, hit: hit };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GSPhysics = api;
})(typeof window !== 'undefined' ? window : globalThis);
