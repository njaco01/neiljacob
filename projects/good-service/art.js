/* Good Service: drawing. Everything is drawn in code on one canvas; no image files. */
(function (root) {
  'use strict';
  var TAU = Math.PI * 2;
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function mix(a, b, t) {
    var p = function (h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }, x = p(a), y = p(b);
    return '#' + [0, 1, 2].map(function (i) { return ('0' + Math.round(x[i] + (y[i] - x[i]) * t).toString(16)).slice(-2); }).join('');
  }
  function rgba(h, a) { return 'rgba(' + parseInt(h.slice(1, 3), 16) + ',' + parseInt(h.slice(3, 5), 16) + ',' + parseInt(h.slice(5, 7), 16) + ',' + a + ')'; }

  var THEMES = {
    dawn: {
      sky: [[0, '#2f4f7a'], [0.34, '#8186a8'], [0.52, '#e3a291'], [0.66, '#ffd59b'], [1, '#ffe6bd']],
      sun: { x: 0.74, y: 0.55, r: 34, c: '#fff3d0', glow: '#ffc27a' }, layers: ['#d59d95', '#a87c8d', '#6d5a7c'], lit: 0.05, glow: '#ffd08a',
      brick: '#8c463e', cast: '#b99c8b', ware: '#7d5a52', glass: '#5e6d8c', stone: '#94897f', win: '#3a2c40', winLit: '#ffd388', trim: '#e7b79a',
      roof: '#5d4a58', deck: '#cfa08c', rim: '#ffe2b0', haze: '#5b4260', prop: '#d9c3ad', propD: '#8d6f70', wood: '#a7633f', metal: '#b9aeb4', back: '#8d6d80', line: '#3b2b3f', out: '#fff0d6', clouds: '#ffd9c0', dust: '#f3d3b8'
    },
    gold: {
      sky: [[0, '#3f7098'], [0.3, '#93a9a8'], [0.5, '#f2bd76'], [0.68, '#ff9f55'], [1, '#ffcf8a']],
      sun: { x: 0.8, y: 0.5, r: 46, c: '#fff0b8', glow: '#ff9f4a' }, layers: ['#e6a26c', '#b87558', '#7d4d4f'], lit: 0.12, glow: '#ffc870',
      brick: '#a04a35', cast: '#d3a57c', ware: '#8a5442', glass: '#6b7484', stone: '#a58b70', win: '#43262c', winLit: '#ffdb8a', trim: '#f3bd85',
      roof: '#6a4242', deck: '#e8a46f', rim: '#fff0b6', haze: '#6a3440', prop: '#efcf9e', propD: '#a5684e', wood: '#b8693a', metal: '#cdb39f', back: '#a8654f', line: '#42222a', out: '#fff3cf', clouds: '#ffd49a', dust: '#ffd9a8'
    },
    rain: {
      sky: [[0, '#0a1230'], [0.36, '#1b2658'], [0.58, '#4b3a7a'], [0.74, '#a24c80'], [1, '#d86a86']],
      layers: ['#3b3a78', '#262a5e', '#171d45'], lit: 0.5, glow: '#ff8fb5',
      brick: '#4a2a4d', cast: '#4d4a78', ware: '#33335c', glass: '#1f2d5a', stone: '#3b3d66', win: '#10163a', winLit: '#ffd27a', trim: '#6e6aa6',
      roof: '#1b2148', deck: '#565aa0', rim: '#8fe6ff', haze: '#120f33', prop: '#7f84c4', propD: '#3b3d78', wood: '#6b4468', metal: '#8a90cc', back: '#30336a', line: '#0c1030', out: '#c9f2ff', clouds: '#5a4a8c', dust: '#9fd8ff', weather: 'rain', night: true
    },
    fog: {
      sky: [[0, '#7f9ea3'], [0.4, '#a9bfbd'], [0.7, '#cfd9cf'], [1, '#e2e6d8']],
      sun: { x: 0.68, y: 0.36, r: 26, c: '#f6f5e6', glow: '#e9ecd9' }, layers: ['#b4c5c1', '#94aaa9', '#728c90'], lit: 0.06, glow: '#ffe9b0',
      brick: '#6d5a57', cast: '#8b9a96', ware: '#5c6f70', glass: '#6a858c', stone: '#7c8a87', win: '#38494f', winLit: '#ffe4a0', trim: '#b2c2bc',
      roof: '#3f5258', deck: '#a5b8b2', rim: '#f4f8ec', haze: '#8fa7a8', prop: '#d5ddd2', propD: '#7d9293', wood: '#8a6f5b', metal: '#c3cfcb', back: '#7d9597', line: '#2c3c42', out: '#fbfff4', clouds: '#dfe6dc', dust: '#eef3ea', weather: 'fog'
    },
    snow: {
      sky: [[0, '#060b1f'], [0.4, '#0f1f45'], [0.7, '#27456f'], [1, '#5a7ba0']],
      moon: { x: 0.76, y: 0.2, r: 30, c: '#f3f1dc', glow: '#a9c6ea' }, stars: true, layers: ['#2d4870', '#1c3157', '#11203f'], lit: 0.32, glow: '#ffd58a',
      brick: '#4b3448', cast: '#56678a', ware: '#33456a', glass: '#1f3560', stone: '#48597c', win: '#0f1a36', winLit: '#ffd081', trim: '#8ea6c9',
      roof: '#22325a', deck: '#e9f2ff', rim: '#ffffff', haze: '#0b1430', prop: '#8fa4c8', propD: '#41527c', wood: '#6b5063', metal: '#97abcf', back: '#2b4068', line: '#0a1228', out: '#dff0ff', clouds: '#3b5685', dust: '#ffffff', weather: 'snow', night: true, snowcap: true
    }
  };

  // ---------- backdrop ----------
  function skylineTile(T, i, seed) {
    var W = 1500, H = 460, c = mk(W, H), g = c.getContext('2d'), R = rng(seed + i * 991), col = T.layers[i], x = 0;
    var minH = [120, 90, 60][i], maxH = [330, 270, 200][i], bw = [44, 64, 92][i];
    var g2 = g.createLinearGradient(0, H - maxH, 0, H); g2.addColorStop(0, col); g2.addColorStop(1, mix(col, T.layers[Math.max(0, i - 1)], i ? 0.3 : 0)); g.fillStyle = g2;
    while (x < W) {
      var w = bw * (0.6 + R() * 0.9), h = minH + (maxH - minH) * Math.pow(R(), 1.7), top = H - h; w = Math.min(w, W - x);
      g.fillStyle = g2; g.fillRect(x, top, w + 1, h);
      var k = R();
      if (k < 0.16 && i < 2) { g.fillRect(x + w * 0.2, top - 26, w * 0.6, 27); g.fillRect(x + w * 0.35, top - 50, w * 0.3, 27); g.fillRect(x + w * 0.5 - 1.5, top - 96, 3, 50); }
      else if (k < 0.3) { g.beginPath(); g.moveTo(x + w * 0.12, top + 1); g.lineTo(x + w * 0.5, top - 44); g.lineTo(x + w * 0.88, top + 1); g.fill(); }
      else if (k < 0.62) { var tx = x + w * (0.2 + R() * 0.4), s = i === 2 ? 1.5 : 1; g.fillRect(tx, top - 24 * s, 16 * s, 15 * s); g.beginPath(); g.moveTo(tx - 2 * s, top - 24 * s); g.lineTo(tx + 8 * s, top - 33 * s); g.lineTo(tx + 18 * s, top - 24 * s); g.fill(); g.fillRect(tx + 1, top - 10 * s, 2 * s, 11 * s); g.fillRect(tx + 13 * s, top - 10 * s, 2 * s, 11 * s); }
      else if (k < 0.75) g.fillRect(x + w * 0.4, top - 20, 2, 21);
      var st = [7, 9, 12][i], ww = [2, 3, 4][i], wh = [3, 4, 6][i];
      for (var yy = top + 8; yy < H - 12; yy += st + 2) for (var xx = x + 5; xx < x + w - 5; xx += st) {
        var r = R(); if (r < T.lit) { g.fillStyle = rgba(T.winLit, 0.35 + R() * 0.55); g.fillRect(xx, yy, ww, wh); } else if (r < T.lit + 0.25) { g.fillStyle = rgba(T.line, 0.13); g.fillRect(xx, yy, ww, wh); }
      }
      x += w + (R() < 0.2 ? 6 : 0);
    }
    return c;
  }
  function cloudTile(T) {
    var c = mk(700, 200), g = c.getContext('2d'), R = rng(5);
    for (var i = 0; i < 26; i++) { var x = 90 + R() * 520, y = 80 + R() * 60, r = 24 + R() * 58; var q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(T.clouds, 0.22)); q.addColorStop(1, rgba(T.clouds, 0)); g.fillStyle = q; g.save(); g.translate(0, y * 0.55); g.scale(1, 0.45); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
    return c;
  }

  // ---------- facades: one repeating tile per building style ----------
  function facadeTile(T, style, S, seed) {
    var W = 672, H = 360, c = mk(W * S, H * S), g = c.getContext('2d'), R = rng(seed), base = T[style], x, y;
    g.scale(c.width / W, c.height / H); g.fillStyle = base; g.fillRect(0, 0, W, H);
    function win(x, y, w, h, bars) {
      var lit = R() < T.lit * 1.5 + 0.05; g.fillStyle = lit ? mix(T.winLit, base, R() * 0.35) : mix(T.win, base, R() * 0.22); g.fillRect(x, y, w, h);
      if (lit && R() < 0.4) { g.fillStyle = rgba(T.win, 0.55); g.fillRect(x, y, w, h * (0.2 + R() * 0.4)); }
      if (!lit && !T.night) { g.fillStyle = rgba(T.rim, 0.16); g.beginPath(); g.moveTo(x, y + h * 0.7); g.lineTo(x + w * 0.7, y); g.lineTo(x + w, y); g.lineTo(x, y + h); g.fill(); }
      g.fillStyle = mix(base, T.line, 0.45); if (bars) bars(x, y, w, h);
    }
    if (style === 'brick') {
      g.fillStyle = rgba(T.line, 0.1); for (y = 0; y < H; y += 6) g.fillRect(0, y, W, 1);
      g.fillStyle = rgba(T.rim, 0.05); for (var i = 0; i < 260; i++) g.fillRect(((R() * 56) | 0) * 12, ((R() * 60) | 0) * 6 + 1, 11, 5);
      for (y = 26; y < H; y += 90) for (x = 14; x < W - 20; x += 56) {
        win(x, y, 28, 48, function (a, b, w, h) { g.fillRect(a, b + h / 2 - 1, w, 2); });
        g.fillStyle = mix(base, T.trim, 0.55); g.fillRect(x - 4, y - 7, 36, 6); g.fillRect(x - 3, y + 48, 34, 4);
        if (R() < 0.12) { g.fillStyle = mix(T.metal, T.line, 0.2); g.fillRect(x + 4, y + 32, 20, 15); g.fillStyle = rgba(T.line, 0.4); for (i = 0; i < 4; i++) g.fillRect(x + 6, y + 35 + i * 3, 16, 1); }
      }
    } else if (style === 'cast') {
      for (y = 18; y < H; y += 90) {
        g.fillStyle = mix(base, T.trim, 0.5); g.fillRect(0, y - 12, W, 5); g.fillStyle = rgba(T.line, 0.16); g.fillRect(0, y - 7, W, 3);
        for (x = 8; x < W; x += 48) { win(x, y + 10, 30, 56, function (a, b, w, h) { g.fillRect(a, b + h * 0.45, w, 2); g.fillRect(a + w / 2 - 1, b, 2, h); }); g.fillStyle = base; g.beginPath(); g.moveTo(x, y + 9); g.lineTo(x + 30, y + 9); g.lineTo(x + 30, y + 22); g.quadraticCurveTo(x + 15, y - 2, x, y + 22); g.fill(); g.fillStyle = mix(base, T.rim, 0.3); g.fillRect(x + 34, y, 5, 74); g.fillStyle = rgba(T.line, 0.2); g.fillRect(x + 39, y, 3, 74); }
      }
    } else if (style === 'glass') {
      for (y = 6; y < H; y += 45) for (x = 0; x < W; x += 28) win(x + 1.5, y, 25, 36, null);
      g.fillStyle = mix(base, T.trim, 0.35); for (x = 0; x < W; x += 28) g.fillRect(x - 1, 0, 2, H); g.fillStyle = mix(base, T.line, 0.4); for (y = 42; y < H; y += 45) g.fillRect(0, y, W, 7);
    } else if (style === 'ware') {
      g.fillStyle = rgba(T.line, 0.09); for (y = 0; y < H; y += 6) g.fillRect(0, y, W, 1);
      for (y = 22; y < H; y += 120) for (x = 16; x < W - 60; x += 112) {
        for (var a = 0; a < 5; a++) for (var b = 0; b < 4; b++) win(x + a * 16, y + b * 18, 14.5, 16.5, null);
        g.fillStyle = mix(base, T.trim, 0.45); g.fillRect(x - 5, y - 7, 90, 5); g.fillRect(x - 5, y + 74, 90, 5);
      }
    } else {
      g.fillStyle = rgba(T.line, 0.16); for (y = 0; y < H; y += 24) g.fillRect(0, y, W, 2);
      for (y = 0; y < H; y += 24) for (x = (y / 24 % 2) * 24; x < W; x += 48) g.fillRect(x, y, 1.5, 24);
      for (y = 16; y < H; y += 120) for (x = 18; x < W; x += 56) { win(x, y, 24, 78, function (p, q, w, h) { g.fillRect(p + w / 2 - 1, q, 2, h); g.fillRect(p, q + h * 0.33, w, 2); g.fillRect(p, q + h * 0.66, w, 2); }); g.fillStyle = mix(base, T.trim, 0.4); g.fillRect(x - 4, y - 5, 32, 5); g.fillRect(x - 4, y + 78, 32, 5); }
    }
    return c;
  }

  function Scene(themeId, S, seed) {
    var T = this.T = THEMES[themeId]; this.id = themeId; this.S = S; this.seed = seed || 1;
    this.layers = [0, 1, 2].map(function (i) { return skylineTile(T, i, 40 + (seed || 1) * 7); });
    this.cloud = cloudTile(T); this.fac = {}; this.pig = [];
    var R = rng(99), i; this.stars = []; for (i = 0; i < 130; i++) this.stars.push([R(), R() * 0.6, 0.5 + R() * 1.2, R() * TAU]);
    this.drops = []; for (i = 0; i < 170; i++) this.drops.push([R(), R(), 0.5 + R() * 0.8, R() * TAU]);
  }
  Scene.prototype.pattern = function (g, style) {
    if (!this.fac[style]) { var S = Math.min(2, Math.max(1, this.S)), c = facadeTile(this.T, style, S, 17 + style.length * 31); this.fac[style] = { c: c, k: c.width / 672 }; }
    var f = this.fac[style]; if (!f.p) { f.p = g.createPattern(f.c, 'repeat'); if (f.p.setTransform && root.DOMMatrix) f.p.setTransform(new DOMMatrix([1 / f.k, 0, 0, 1 / f.k, 0, 0])); }
    return f.p;
  };
  // sky + skyline, in view units (vw x vh)
  Scene.prototype.back = function (g, cx, cy, vw, vh, t) {
    var T = this.T, i, k, q, hz = vh * 0.66, key = Math.round(vw) + 'x' + Math.round(vh);
    if (this.skyKey !== key) {
      this.skyKey = key; var c0 = this.sky = mk(vw / 2, vh / 2), h = c0.getContext('2d'); h.scale(0.5, 0.5); q = h.createLinearGradient(0, 0, 0, vh * 0.8); T.sky.forEach(function (s) { q.addColorStop(s[0], s[1]); }); h.fillStyle = q; h.fillRect(0, 0, vw, vh);
      var o0 = T.sun || T.moon; if (o0) { var ax = o0.x * vw, ay = o0.y * vh; q = h.createRadialGradient(ax, ay, 0, ax, ay, o0.r * 8); q.addColorStop(0, rgba(o0.glow, 0.85)); q.addColorStop(0.25, rgba(o0.glow, 0.32)); q.addColorStop(1, rgba(o0.glow, 0)); h.fillStyle = q; h.fillRect(ax - o0.r * 8, ay - o0.r * 8, o0.r * 16, o0.r * 16); }
    }
    g.drawImage(this.sky, 0, 0, vw, vh);
    if (T.stars) { g.fillStyle = '#fff'; for (i = 0; i < this.stars.length; i++) { k = this.stars[i]; g.globalAlpha = 0.35 + 0.4 * Math.sin(t * 1.3 + k[3]); if (g.globalAlpha > 0) g.fillRect(k[0] * vw, k[1] * vh * 0.8, k[2], k[2]); } g.globalAlpha = 1; }
    var o = T.sun || T.moon;
    if (o) {
      var sx = o.x * vw, sy = o.y * vh;
      g.fillStyle = o.c; g.beginPath(); g.arc(sx, sy, o.r, 0, TAU); g.fill();
      if (T.moon) { g.fillStyle = rgba('#c9c9b2', 0.5); g.beginPath(); g.arc(sx - 9, sy - 5, 6, 0, TAU); g.arc(sx + 8, sy + 9, 8, 0, TAU); g.arc(sx + 10, sy - 11, 4, 0, TAU); g.fill(); }
    }
    for (i = 0; i < 5; i++) { var w = 420 + i * 90, xx = ((i * 397 + t * (3 + i) - cx * (0.015 + i * 0.006)) % (vw + w * 2) + vw + w * 2) % (vw + w * 2) - w; g.drawImage(this.cloud, xx, vh * (0.05 + i * 0.075), w, w * 0.28); }
    for (i = 0; i < 3; i++) {
      var c = this.layers[i], sp = [0.06, 0.14, 0.26][i], sc = [1, 1.1, 1.3][i], tw = c.width * sc, th = c.height * sc, y = hz - th + [34, 70, 120][i] - cy * [0.03, 0.07, 0.13][i], x0 = -(((cx * sp) % tw) + tw) % tw;
      if (y > vh) y = vh; for (var x = x0; x < vw; x += tw) g.drawImage(c, x, y, tw + 1, th);
      g.fillStyle = mix(T.layers[i], T.layers[Math.max(0, i - 1)], i ? 0.3 : 0); if (y + th < vh) g.fillRect(0, y + th - 1, vw, vh - y - th + 2);
      if (i < 2) { q = g.createLinearGradient(0, y + th * 0.4, 0, y + th + 60); q.addColorStop(0, rgba(T.glow, 0)); q.addColorStop(1, rgba(T.glow, T.night ? 0.16 : 0.3)); g.fillStyle = q; g.fillRect(0, y + th * 0.4, vw, vh); }
    }
  };

  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  Scene.prototype.tower = function (g, x, y, s, a) { // background water tower
    var T = this.T; g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a; g.fillStyle = T.back;
    g.fillRect(-20, -96, 40, 44); g.beginPath(); g.moveTo(-24, -95); g.lineTo(0, -116); g.lineTo(24, -95); g.fill();
    g.lineWidth = 3; g.strokeStyle = T.back; g.beginPath(); g.moveTo(-17, -52); g.lineTo(-20, 0); g.moveTo(17, -52); g.lineTo(20, 0); g.moveTo(-18, -34); g.lineTo(19, -8); g.moveTo(18, -34); g.lineTo(-19, -8); g.stroke();
    g.fillStyle = rgba(T.rim, 0.25); g.fillRect(-20, -96, 7, 44); g.restore();
  };

  Scene.prototype.building = function (g, r, y1) {
    var T = this.T, x = r.x, y = r.y, w = r.w, h = Math.max(60, y1 - y), R = rng((x | 0) + 7), i, q;
    // things standing behind the roofline
    var n = Math.floor(w / 190); for (i = 0; i < n; i++) {
      var bx = x + 60 + (w - 120) * ((i + 0.2 + R() * 0.6) / n), k = R();
      if (k < 0.3) this.tower(g, bx, y + 2, 0.8 + R() * 0.5, 0.75);
      else if (k < 0.5) { g.fillStyle = T.back; g.fillRect(bx - 22, y - 44, 44, 46); g.fillRect(bx - 26, y - 48, 52, 5); g.fillStyle = rgba(T.line, 0.35); g.fillRect(bx - 8, y - 32, 16, 33); }
      else if (k < 0.72) { g.strokeStyle = T.back; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, y); g.lineTo(bx, y - 74); g.moveTo(bx - 14, y - 66); g.lineTo(bx + 14, y - 66); g.moveTo(bx - 10, y - 58); g.lineTo(bx + 10, y - 58); g.moveTo(bx - 6, y - 50); g.lineTo(bx + 6, y - 50); g.stroke(); }
      else if (k < 0.88) { g.fillStyle = T.back; g.fillRect(bx - 9, y - 38, 18, 40); g.fillRect(bx - 12, y - 42, 24, 6); g.fillRect(bx - 6, y - 52, 4, 11); g.fillRect(bx + 2, y - 50, 4, 9); }
      else { g.strokeStyle = rgba(T.line, 0.55); g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx - 46, y); g.lineTo(bx - 46, y - 84); g.moveTo(bx + 46, y); g.lineTo(bx + 46, y - 84); g.moveTo(bx - 46, y - 80); g.quadraticCurveTo(bx, y - 68, bx + 46, y - 80); g.stroke(); var cl = [T.trim, '#d8705a', '#5f9c95', T.winLit]; for (var j = 0; j < 4; j++) { g.fillStyle = mix(cl[j], T.back, 0.3); g.fillRect(bx - 34 + j * 18, y - 75 + (j === 1 || j === 2 ? 4 : 1), 12, 17 + (j % 2) * 6); } }
    }
    // body
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y + 26); g.fillStyle = this.pattern(g, r.style); g.fillRect(0, -26, w, h + 26);
    if (r.style === 'brick' && w > 300) this.fireEscape(g, 70 + Math.floor(R() * (w - 260) / 56) * 56, 20, h);
    g.restore();
    if (r.last) this.lastWall(g, r, h);
    // light from the sky side, shade on the other, street haze below
    q = g.createLinearGradient(0, y, 0, y + 420); q.addColorStop(0, rgba(T.haze, 0)); q.addColorStop(1, rgba(T.haze, 0.94)); g.fillStyle = q; g.fillRect(x, y, w, h);
    g.fillStyle = rgba(T.rim, 0.22); g.fillRect(x + w - 5, y + 12, 5, h); g.fillStyle = rgba(T.line, 0.28); g.fillRect(x, y + 12, 9, h);
    // cornice and deck
    var c = T[r.style]; g.fillStyle = mix(c, T.line, 0.35); g.fillRect(x - 3, y + 17, w + 6, 7); g.fillStyle = mix(c, T.trim, 0.55); g.fillRect(x - 5, y + 6, w + 10, 12);
    if (r.style === 'brick' || r.style === 'cast') { g.fillStyle = mix(c, T.line, 0.4); for (i = 8; i < w - 6; i += 18) g.fillRect(x + i, y + 18, 7, 8); }
    g.fillStyle = T.roof; g.fillRect(x - 5, y + 2, w + 10, 5); g.fillStyle = T.deck; g.fillRect(x - 5, y, w + 10, 3.2);
    if (T.snowcap) { g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(x - 6, y + 7); for (i = 0; i <= w + 12; i += 24) g.quadraticCurveTo(x - 6 + i + 12, y + 7 + (i % 48 ? 5 : 1), x - 6 + Math.min(i + 24, w + 12), y + 6); g.lineTo(x + w + 6, y - 1); g.lineTo(x - 6, y - 1); g.fill(); }
  };
  Scene.prototype.fireEscape = function (g, x, y, h) {
    var T = this.T, i; g.strokeStyle = mix(T.line, T.brick, 0.12); g.lineWidth = 2;
    for (i = 0; i < Math.min(4, h / 90); i++) { var yy = y + 34 + i * 90; g.beginPath(); g.moveTo(x - 8, yy); g.lineTo(x + 96, yy); g.moveTo(x - 8, yy - 17); g.lineTo(x + 96, yy - 17); for (var k = 0; k <= 104; k += 8) { g.moveTo(x - 8 + k, yy); g.lineTo(x - 8 + k, yy - 17); } g.stroke(); g.lineWidth = 3; g.beginPath(); if (i % 2) { g.moveTo(x + 6, yy); g.lineTo(x + 80, yy + 90); } else { g.moveTo(x + 80, yy); g.lineTo(x + 6, yy + 90); } g.stroke(); g.lineWidth = 2; }
  };
  Scene.prototype.lastWall = function () {};

  // the stair house with the door the defendant is running for
  Scene.prototype.stair = function (g, x, y, open, papers) {
    var T = this.T; g.fillStyle = mix(T.brick, T.line, 0.12); g.fillRect(x - 62, y - 118, 150, 118);
    g.fillStyle = rgba(T.line, 0.12); for (var i = 0; i < 118; i += 6) g.fillRect(x - 62, y - 118 + i, 150, 1);
    g.fillStyle = T.roof; g.beginPath(); g.moveTo(x - 72, y - 116); g.lineTo(x + 98, y - 116); g.lineTo(x + 98, y - 125); g.lineTo(x - 72, y - 125); g.fill(); g.fillStyle = T.snowcap ? '#f4f8ff' : T.deck; g.fillRect(x - 72, y - 127, 170, 4);
    g.fillStyle = mix(T.winLit, '#ffffff', 0.1); g.fillRect(x - 25, y - 84, 50, 84);
    if (open < 1) { var w = 46 * (1 - open * 0.8); g.fillStyle = '#2f6f66'; g.fillRect(x - 23, y - 82, w, 82); g.fillStyle = rgba('#0b2a2a', 0.3); g.fillRect(x - 23 + w * 0.16, y - 74, w * 0.68, 30); g.fillRect(x - 23 + w * 0.16, y - 38, w * 0.68, 28); g.fillStyle = '#f2b84b'; g.beginPath(); g.arc(x - 23 + w * 0.88, y - 40, 2.6, 0, TAU); g.fill(); }
    g.fillStyle = T.winLit; g.beginPath(); g.arc(x, y - 97, 5, 0, TAU); g.fill(); var q = g.createRadialGradient(x, y - 95, 0, x, y - 95, 80); q.addColorStop(0, rgba(T.winLit, 0.5)); q.addColorStop(1, rgba(T.winLit, 0)); g.fillStyle = q; g.fillRect(x - 80, y - 125, 160, 125);
    if (papers) { g.save(); g.translate(x - 1, y - 56); g.rotate(-0.06); g.fillStyle = '#fffdf4'; g.fillRect(-10, -13, 20, 26); g.fillStyle = '#5b6b78'; for (i = 0; i < 5; i++) g.fillRect(-7, -8 + i * 4, i === 4 ? 8 : 14, 1.2); g.fillStyle = '#d8705a'; g.fillRect(-4, -15, 8, 4); g.restore(); }
  };

  // ---------- obstacles ----------
  Scene.prototype.item = function (g, s, t) {
    var T = this.T, x = s.x, y = s.y, w = s.w, h = s.h, i, by = y + h;
    function box(a, b, c, d, col) { g.fillStyle = col || T.prop; g.fillRect(a, b, c, d); g.fillStyle = rgba(T.line, 0.24); g.fillRect(a, b, Math.min(6, c * 0.2), d); g.fillStyle = T.rim; g.fillRect(a - 1, b - 1, c + 2, 3); }
    if (s.kind === 'ac') { box(x, y, w, h - 4); g.fillStyle = T.propD; g.fillRect(x + 3, by - 4, 6, 4); g.fillRect(x + w - 9, by - 4, 6, 4); g.beginPath(); g.arc(x + w * 0.62, y + h * 0.48, 9.5, 0, TAU); g.fill(); g.strokeStyle = T.prop; g.lineWidth = 2; g.save(); g.translate(x + w * 0.62, y + h * 0.48); g.rotate(t * 5); g.beginPath(); for (i = 0; i < 4; i++) { g.moveTo(0, 0); g.lineTo(Math.cos(i * TAU / 4) * 8, Math.sin(i * TAU / 4) * 8); } g.stroke(); g.restore(); for (i = 0; i < 4; i++) { g.fillStyle = T.propD; g.fillRect(x + 7, y + 7 + i * 4, 9, 1.6); } }
    else if (s.kind === 'vent') { g.fillStyle = T.metal; g.fillRect(x + 8, y + 12, w - 16, h - 12); g.beginPath(); g.moveTo(x, y + 14); g.quadraticCurveTo(x + w / 2, y - 14, x + w, y + 14); g.fill(); g.fillStyle = rgba(T.line, 0.3); for (i = 0; i < 4; i++) g.fillRect(x + 4 + i * 6, y + 6, 2, 9); g.fillStyle = T.rim; g.fillRect(x + 4, y - 0.5, w - 8, 2.5); for (i = 0; i < 3; i++) { var a = (t * 0.5 + i / 3) % 1; g.fillStyle = rgba(T.dust, 0.2 * (1 - a)); g.beginPath(); g.arc(x + w / 2 + Math.sin(a * 5 + i) * 6 - a * 14, y - 4 - a * 46, 5 + a * 12, 0, TAU); g.fill(); } }
    else if (s.kind === 'sky') { g.fillStyle = T.propD; g.fillRect(x, y + 14, w, h - 14); g.fillStyle = mix(T.winLit, T.sky[0][1], T.night ? 0.05 : 0.35); g.beginPath(); g.moveTo(x + 3, y + 15); g.lineTo(x + 12, y + 1); g.lineTo(x + w - 12, y + 1); g.lineTo(x + w - 3, y + 15); g.fill(); g.strokeStyle = T.propD; g.lineWidth = 2; g.beginPath(); for (i = 1; i < 4; i++) { g.moveTo(x + i * w / 4, y); g.lineTo(x + i * w / 4, y + 15); } g.stroke(); g.fillStyle = T.rim; g.fillRect(x + 11, y - 1, w - 22, 3); }
    else if (s.kind === 'crate') { box(x, y, w, h, T.wood); g.strokeStyle = rgba(T.line, 0.45); g.lineWidth = 2.5; g.strokeRect(x + 3, y + 4, w - 6, h - 7); g.beginPath(); g.moveTo(x + 4, y + h - 4); g.lineTo(x + w - 4, y + 5); g.stroke(); }
    else if (s.kind === 'coop') { box(x, y, w, h, T.wood); g.fillStyle = rgba(T.line, 0.6); g.fillRect(x + 6, y + 9, w - 12, h - 15); g.strokeStyle = rgba(T.metal, 0.6); g.lineWidth = 1; g.beginPath(); for (i = 10; i < w - 6; i += 6) { g.moveTo(x + i, y + 9); g.lineTo(x + i, y + h - 6); } g.stroke(); for (i = 0; i < 3; i++) this.pigeon(g, x + 15 + i * 17, by - 7, 0, 1, T.metal); }
    else if (s.kind === 'tank') {
      g.strokeStyle = T.propD; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 12, by); g.lineTo(x + 8, by + 36); g.moveTo(x + w - 12, by); g.lineTo(x + w - 8, by + 36); g.stroke();
      g.fillStyle = T.wood; g.fillRect(x, y + 22, w, h - 22); g.fillStyle = rgba(T.line, 0.2); for (i = 8; i < w; i += 9) g.fillRect(x + i, y + 22, 1.5, h - 22); g.fillStyle = rgba(T.line, 0.24); g.fillRect(x, y + 22, 16, h - 22); g.fillStyle = rgba(T.rim, 0.28); g.fillRect(x + w - 12, y + 22, 9, h - 22);
      g.fillStyle = rgba(T.line, 0.6); [34, 58, 84].forEach(function (k) { g.fillRect(x - 1, y + k, w + 2, 2.5); }); g.fillStyle = T.propD; g.fillRect(x - 5, by - 5, w + 10, 6);
      g.fillStyle = T.roof; g.beginPath(); g.moveTo(x - 6, y + 23); g.lineTo(x + w * 0.24, y); g.lineTo(x + w * 0.76, y); g.lineTo(x + w + 6, y + 23); g.fill(); g.strokeStyle = T.rim; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 6, y + 22); g.lineTo(x + w * 0.24, y); g.lineTo(x + w * 0.76, y); g.lineTo(x + w + 6, y + 22); g.stroke();
      if (T.snowcap) { g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(x + 6, y + 12); g.lineTo(x + w * 0.24, y - 4); g.lineTo(x + w * 0.76, y - 4); g.lineTo(x + w - 6, y + 12); g.quadraticCurveTo(x + w / 2, y + 4, x + 6, y + 12); g.fill(); }
    } else if (s.kind === 'duct') { g.fillStyle = T.metal; g.fillRect(x, y, w, h); g.fillStyle = rgba(T.line, 0.25); g.fillRect(x, by - 7, w, 7); for (i = 18; i < w; i += 24) g.fillRect(x + i, y, 2, h); g.fillStyle = T.rim; g.fillRect(x - 1, y - 1, w + 2, 3); g.fillStyle = T.propD; g.fillRect(x + 5, by, 4, 36); g.fillRect(x + w - 9, by, 4, 36); this.stripes(g, x, by - 4, w); }
    else if (s.kind === 'pipes') { for (i = 0; i < 3; i++) { g.fillStyle = i === 1 ? '#c4664c' : T.metal; g.fillRect(x, y + i * 10, w, 8); g.fillStyle = rgba(T.rim, 0.5); g.fillRect(x, y + i * 10 + 1, w, 1.6); g.fillStyle = rgba(T.line, 0.3); g.fillRect(x, y + i * 10 + 6, w, 2); } g.fillStyle = T.propD; [0, w - 7].forEach(function (k) { g.fillRect(x + k, y - 3, 7, h + 39); }); this.stripes(g, x, by - 1, w); }
    else if (s.kind === 'blade') {
      g.fillStyle = T.propD; g.fillRect(x + 4, by, 4, 120); g.fillRect(x + w - 8, by, 4, 120); g.fillStyle = mix('#17304a', T.line, 0.3); g.fillRect(x, y, w, h); g.strokeStyle = '#f2b84b'; g.lineWidth = 2; g.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
      var L = s.name, st = Math.min(46, (h - 20) / L.length), o = y + (h - st * L.length) / 2 + st * 0.5; g.font = '700 20px "Public Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (i = 0; i < L.length; i++) { var on = Math.sin(t * 7 + i * 1.7 + x) > -0.97; g.fillStyle = on ? '#ff9d7a' : '#6b4a50'; if (on && T.night) { g.shadowColor = '#ff6a4a'; g.shadowBlur = 12; } g.fillText(L[i], x + w / 2, o + i * st); g.shadowBlur = 0; }
      g.fillStyle = T.rim; g.fillRect(x - 1, y - 1, w + 2, 3);
    }
    if (T.snowcap && s.low) { g.fillStyle = '#f4f8ff'; rr(g, x + (s.kind === 'sky' ? 9 : 0) - 1, y - 4, w + 2 - (s.kind === 'sky' ? 18 : 0), 6, 3); g.fill(); }
  };
  // hazard stripe on the underside: "duck"
  Scene.prototype.stripes = function (g, x, y, w) { g.save(); g.beginPath(); g.rect(x, y, w, 5); g.clip(); g.fillStyle = '#f2b84b'; g.fillRect(x, y, w, 5); g.fillStyle = '#1c2230'; for (var i = -6; i < w + 6; i += 12) { g.beginPath(); g.moveTo(x + i, y + 5); g.lineTo(x + i + 5, y); g.lineTo(x + i + 11, y); g.lineTo(x + i + 6, y + 5); g.fill(); } g.restore(); };

  Scene.prototype.pad = function (g, p, y1, t) {
    var T = this.T, x = p.x, y = p.y, w = p.w, d = Math.max(0, 1 - (t - p.vis) * 4), sag = d > 0 && t >= p.vis ? Math.sin(d * 9) * d * 12 : 0, i;
    var r = { x: x + 6, y: y + 34, w: w - 12, style: 'brick' }; g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, y1 - r.y); g.clip(); g.translate(r.x, r.y + 20); g.fillStyle = this.pattern(g, 'brick'); g.fillRect(0, -20, r.w, y1 - r.y + 20); g.restore();
    var q = g.createLinearGradient(0, r.y, 0, r.y + 300); q.addColorStop(0, rgba(T.haze, 0.1)); q.addColorStop(1, rgba(T.haze, 0.95)); g.fillStyle = q; g.fillRect(r.x, r.y, r.w, y1 - r.y); g.fillStyle = T.deck; g.fillRect(r.x - 4, r.y, r.w + 8, 4);
    g.fillStyle = T.propD; g.fillRect(x + 10, y + 6, 4, 30); g.fillRect(x + w - 14, y + 6, 4, 30);
    var n = 7, sw = w / n; for (i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#fff6e4' : '#d5573f'; g.beginPath(); g.moveTo(x + i * sw, y + sag * Math.sin(i / n * Math.PI)); g.lineTo(x + (i + 1) * sw, y + sag * Math.sin((i + 1) / n * Math.PI)); g.lineTo(x + (i + 1) * sw, y + 15); g.quadraticCurveTo(x + (i + 0.5) * sw, y + 24, x + i * sw, y + 15); g.fill(); }
    g.fillStyle = rgba('#000000', 0.1); g.fillRect(x, y + 11, w, 5); g.fillStyle = T.rim; g.fillRect(x, y - 1.5 + sag, w, 2.5);
  };
  Scene.prototype.board = function (g, b, y1) {
    var T = this.T, x = b.x, y = b.y, w = b.w, h = b.h, i; g.strokeStyle = mix(T.back, T.line, 0.4); g.lineWidth = 5; g.beginPath(); for (i = 30; i < w; i += 90) { g.moveTo(x + i, y + h); g.lineTo(x + i, y1); if (i + 90 < w) { g.moveTo(x + i, y + h + 40); g.lineTo(x + i + 90, y + h + 150); } } g.stroke();
    g.fillStyle = mix('#12324a', T.line, 0.2); g.fillRect(x - 6, y - 6, w + 12, h + 12); var cols = { UNPAID: ['#e2583e', '#fff3da'], OVERTIME: ['#f2b84b', '#12324a'], BRUNCH: ['#3f9c8c', '#fff3da'], ENCORE: ['#7b4fb0', '#ffe3b0'], STORAGE: ['#f0e6cf', '#b8442f'], 'SHELL CO': ['#1f4b7a', '#f2cf7a'], HOLDINGS: ['#8b2f45', '#f7e2c0'], OFFSHORE: ['#2a8597', '#fff3da'] }[b.name] || ['#e2583e', '#fff3da'];
    g.fillStyle = cols[0]; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = rgba(cols[1], 0.12); for (i = -2; i < 9; i++) { g.beginPath(); g.moveTo(x + i * 90, y + h); g.lineTo(x + i * 90 + 120, y); g.lineTo(x + i * 90 + 160, y); g.lineTo(x + i * 90 + 40, y + h); g.fill(); }
    g.fillStyle = cols[1]; g.textAlign = 'center'; g.textBaseline = 'middle'; var fs = Math.min(128, w * 1.45 / b.name.length); g.font = '400 ' + fs + 'px "Caslon Display", Georgia, serif'; g.fillText(b.name, x + w / 2, y + h * 0.47);
    g.font = '600 13px "Public Sans", sans-serif'; g.fillText(({ UNPAID: 'Internships that change your life', OVERTIME: 'The musical. You’ll stay late.', BRUNCH: 'Tips appreciated by management', ENCORE: 'Held over by popular demand', STORAGE: 'We carry it. You sign it.', 'SHELL CO': 'Nobody here by that name', HOLDINGS: 'A subsidiary of a subsidiary', OFFSHORE: 'Your money is on vacation' })[b.name] || '', x + w / 2, y + h - 22);
    g.restore(); if (T.night) { g.fillStyle = rgba('#fff2c8', 0.12); for (i = 60; i < w; i += 130) { g.beginPath(); g.moveTo(x + i - 8, y - 4); g.lineTo(x + i + 8, y - 4); g.lineTo(x + i + 60, y + h); g.lineTo(x + i - 60, y + h); g.fill(); } }
    g.fillStyle = T.rim; g.fillRect(x - 6, y + h + 3, w + 12, 3);
  };
  Scene.prototype.zip = function (g, z, px, on) {
    var T = this.T; g.strokeStyle = T.propD; g.lineWidth = 6; g.beginPath(); g.moveTo(z.x1, z.y1 - 8); g.lineTo(z.x1 - 4, z.r1); g.moveTo(z.x2, z.y2 - 8); g.lineTo(z.x2 + 4, z.r2); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(z.x1, z.y1); g.lineTo(z.x1 - 42, z.r1); g.moveTo(z.x2, z.y2); g.lineTo(z.x2 + 42, z.r2); g.stroke();
    g.strokeStyle = T.night ? '#dff2ff' : T.line; g.lineWidth = 2.4; g.beginPath(); g.moveTo(z.x1, z.y1); if (on) { var y = z.y1 + (px - z.x1) * (z.y2 - z.y1) / (z.x2 - z.x1); g.lineTo(px, y + 5); } else g.quadraticCurveTo((z.x1 + z.x2) / 2, (z.y1 + z.y2) / 2 + 10, z.x2, z.y2); if (on) g.lineTo(z.x2, z.y2); g.stroke();
    g.fillStyle = '#f2b84b'; g.beginPath(); g.arc(z.x1, z.y1, 5.5, 0, TAU); g.arc(z.x2, z.y2, 5.5, 0, TAU); g.fill();
  };
  Scene.prototype.seal = function (g, x, y, t, got) {
    if (got) return; var b = Math.sin(t * 3 + x) * 4, i, r = 17; g.save(); g.translate(x, y + b); var q = g.createRadialGradient(0, 0, 4, 0, 0, 44); q.addColorStop(0, 'rgba(255,214,120,.6)'); q.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = q; g.fillRect(-44, -44, 88, 88);
    g.fillStyle = '#c93f34'; g.beginPath(); g.moveTo(-9, 8); g.lineTo(-13, 29); g.lineTo(-5, 24); g.lineTo(-1, 30); g.lineTo(1, 10); g.moveTo(9, 8); g.lineTo(13, 29); g.lineTo(5, 24); g.lineTo(1, 30); g.lineTo(-1, 10); g.fill();
    g.scale(0.55 + 0.45 * Math.abs(Math.cos(t * 1.4 + x)), 1); g.fillStyle = '#f2b84b'; g.beginPath(); for (i = 0; i <= 48; i++) { var a = i / 48 * TAU, rr2 = r + (i % 4 < 2 ? 2 : 0); g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } g.fill(); g.strokeStyle = '#a86b14'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 12.5, 0, TAU); g.stroke();
    g.fillStyle = '#fff3cf'; g.beginPath(); for (i = 0; i < 10; i++) { a = i / 10 * TAU - Math.PI / 2; var q2 = i % 2 ? 3.6 : 8.5; g.lineTo(Math.cos(a) * q2, Math.sin(a) * q2); } g.fill(); g.restore();
  };
  Scene.prototype.pigeon = function (g, x, y, f, dir, col) {
    g.save(); g.translate(x, y); g.scale(dir, 1); g.fillStyle = col || mix(this.T.metal, this.T.line, 0.35); g.beginPath(); g.ellipse(0, 0, 7, 4.2, -0.25, 0, TAU); g.fill(); g.beginPath(); g.arc(6, -5, 2.8, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-5, 0); g.lineTo(-13, 3); g.lineTo(-6, 3); g.fill();
    if (f) { var w = Math.sin(f * 38); g.beginPath(); g.moveTo(-3, -1); g.lineTo(-7, -13 * w); g.lineTo(5, -1); g.fill(); } else { g.fillRect(-1, 3, 1, 4); g.fillRect(2, 3, 1, 4); } g.restore();
  };
  Scene.prototype.weather = function (g, cx, cy, vw, vh, t, calm) {
    var T = this.T, i, d, x, y; if (!T.weather) return;
    if (T.weather === 'rain') { g.strokeStyle = 'rgba(190,225,255,.34)'; g.lineWidth = 1.3; g.beginPath(); for (i = 0; i < 150; i++) { d = this.drops[i]; x = ((d[0] * vw - cx * 0.9 * d[2] - t * 190) % vw + vw) % vw; y = ((d[1] + t * 1.7 * d[2]) % 1) * vh; g.moveTo(x, y); g.lineTo(x - 7 * d[2], y + 26 * d[2]); } g.stroke(); }
    else if (T.weather === 'snow') { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); for (i = 0; i < 130; i++) { d = this.drops[i]; x = ((d[0] * vw - cx * 0.6 * d[2] + Math.sin(t + d[3]) * 18) % vw + vw) % vw; y = ((d[1] + t * 0.11 * d[2]) % 1) * vh; g.moveTo(x + 3, y); g.arc(x, y, 1 + d[2] * 1.3, 0, TAU); } g.fill(); }
    else { for (i = 0; i < 4; i++) { y = vh * (0.42 + i * 0.16); var w = vw * 1.6, xo = ((i * 500 - cx * (0.3 + i * 0.2) - t * 14) % w + w) % w - w * 0.5; var q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(226,234,224,.42)'); q.addColorStop(1, 'rgba(226,234,224,0)'); for (var k = -1; k < 2; k++) { g.save(); g.translate(xo + k * w, y); g.scale(vw * 0.55, vh * 0.13); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); } } }
  };

  // ---------- people ----------
  // pose: lean, uaF, laF, uaB, laB, thF, shF, thB, shB, hip height, rotation
  var S = Math.sin, Cc = Math.cos;
  function runPose(ph, k) {
    function leg(a) { var th = 0.22 + (0.55 + 0.4 * k) * S(a), kn = 0.28 + (0.7 + 0.85 * k) * Math.pow(Math.max(0, Cc(a - 0.35)), 1.3); return [th, th - kn]; }
    var f = leg(ph), b = leg(ph + Math.PI), sw = 0.5 + 0.45 * k; return [0.12 + 0.2 * k, -sw * S(ph) - 0.05, -sw * S(ph) + 1.35, sw * S(ph) - 0.05, sw * S(ph) + 1.35, f[0], f[1], b[0], b[1], 31 + 2.6 * Math.abs(Cc(ph)), 0];
  }
  function pose(o, t) {
    var k = Math.max(0, Math.min(1, (Math.abs(o.vx) - 120) / 330)), st = o.st, u;
    switch (o.state) {
      case 'slide': return [-1.02, 0.5, 1.1, -1.35, -0.9, 1.5, 1.42, 1.15, 0.1, 11, 0];
      case 'roll': return [1.45, 0.7, -0.7, 0.5, -0.9, 2.25, -0.5, 2.0, -0.8, 11, st / 0.36 * TAU];
      case 'air': case 'dead': if (o.state === 'dead') return [0.2 + 0.2 * S(t * 9), 2.2 + S(t * 17), 2.8 + S(t * 19), -2.1 + S(t * 15), -2.6, 0.8 * S(t * 13) + 0.3, 0, -0.8 * S(t * 13), -0.8, 32, st * 1.8];
        u = Math.max(-1, Math.min(1, o.vy / 520)); return u < 0 ? [0.3, 1.9 - u * 0.4, 2.5, -1.0, -0.35, 1.25, 0.15 - 0.2 * u, -0.45, -1.15, 33, 0] : [0.3 - u * 0.22, 1.9 + u * 0.3, 2.3 + u * 0.3, -1.0 - u * 0.9, -0.35 - u * 1.9, 1.25 - u * 0.55, 0.15 - u * 0.1, -0.45 + u * 0.3, -1.15 + u * 0.35, 33, 0];
      case 'wall': if (o.vy < 0) { var a = st * 24; return [0.12, 2.5 + 0.35 * S(a), 2.9, 2.5 - 0.35 * S(a), 2.9, 0.9 + 0.55 * S(a), 0.2 + 0.5 * S(a), 0.9 - 0.55 * S(a), 0.2 - 0.5 * S(a), 31, 0]; } return [-0.12, 2.3, 2.7, 0.6, 1.5, 1.15, -0.2, 0.75, -0.5, 30, 0];
      case 'mantle': return [0.62, 0.9, 0.1, 0.5, -0.1, 1.7, -0.1, 0.5, -0.9, 25, 0];
      case 'vault': u = Math.min(1, st / 0.26); return o.clean === false ? [0.95, 1.7 + S(t * 20) * 0.5, 2.1, -1.4, -1.2, 0.8, -0.3, -0.5, -1.2, 32, 0] : [0.78, 0.35 - u * 0.9, 0.2 - u * 0.8, 1.6, 2.1, 1.65 - u * 0.3, 1.25 - u * 0.6, 1.3 - u * 0.5, 0.75 - u * 0.9, 31, 0];
      case 'zip': return [-0.2 + 0.1 * S(t * 4), 3.05, 3.12, 3.2, 3.14, 0.55 + 0.12 * S(t * 4), 0.05, 0.25, -0.5, 37, 0];
      case 'board': var q = runPose(o.ph || 0, 1); q[10] = -0.16; q[1] = -1.5; q[2] = -1.2; return q;
      case 'idle': return [0.02, 0.18, 0.35, -0.12, 0.1, 0.12, 0.05, -0.12, -0.16, 33 + S(t * 3) * 0.5, 0];
      case 'taunt': return [-0.08, 2.6 + 0.35 * S(t * 12), 2.95 + 0.4 * S(t * 12), -0.6, 1.0, 0.16, 0.06, -0.16, -0.2, 33, 0];
      case 'door': return [0.18, 1.35 + 0.12 * S(t * 26), 1.5, 1.2 + 0.12 * S(t * 26 + 1), 1.5, 0.2, 0, -0.15, -0.2, 32, 0];
      case 'served': return [-0.18, 1.0, 1.9, 0.9, 1.8, 0.16, 0.02, -0.16, -0.22, 32, 0];
      case 'offer': return [0.16, 1.5, 1.55, -0.4, -0.1, 0.3, 0.05, -0.3, -0.4, 32, 0];
      default: q = runPose(o.ph || 0, k); if (o.stum > 0) { q[0] = 0.75; q[1] = 1.9 + S(t * 22) * 0.6; q[2] = 2.3; q[3] = -1.7; q[4] = -1.3; } else if (Math.abs(o.vx) < 40) return pose({ state: 'idle' }, t); return q;
    }
  }

  function Actor(look) { this.look = LOOKS[look] || LOOKS.hero; this.cur = null; this.ph = 0; this.sc = []; this.lx = 0; this.ly = 0; }
  var LOOKS = {
    hero: { skin: '#c98d62', hair: '#2a1c1c', top: '#f2b84b', topD: '#c98a24', pants: '#17395a', pantsB: '#102a44', shoe: '#ffffff', scarf: '#d5573f', bag: '#3f7d70', papers: true },
    robe: { skin: '#eebd98', hair: '#8d8d94', bald: true, top: '#9d3a50', topD: '#7a2a3e', pants: '#dfe6ee', pantsB: '#b9c4d0', shoe: '#f49ab0', skirt: 21, belt: '#f3e0c0' },
    chef: { skin: '#dba27a', hair: '#4a2f22', top: '#fbfaf4', topD: '#cfd2d2', pants: '#4a4f5c', pantsB: '#353a46', shoe: '#1f232c', hat: 'toque', skirt: 9, belt: '#fbfaf4', scarf: '#d5573f' },
    suit: { skin: '#f0c7a4', hair: '#c79a4a', top: '#35528f', topD: '#263d6e', pants: '#35528f', pantsB: '#263d6e', shoe: '#6b3d22', tie: '#ff7a5c', phone: true },
    coat: { skin: '#a8714d', hair: '#1d1518', top: '#b13f7d', topD: '#86295c', pants: '#2b2b38', pantsB: '#1d1d28', shoe: '#1d1d28', skirt: 24, hat: 'bun', collar: '#f6eadb', shades: true },
    cape: { skin: '#e9c0a6', hair: '#e8e8ee', top: '#2c2440', topD: '#1c162c', pants: '#1c162c', pantsB: '#110d1c', shoe: '#0c0a14', hat: 'top', cape: '#7d3fae', stache: true },
    mate: { skin: '#8a5a3c', hair: '#191214', top: '#5f9c95', topD: '#3f7d70', pants: '#6a5a78', pantsB: '#4e4260', shoe: '#f3e0c0', hat: 'bun' }
  };
  Actor.prototype.reset = function () { this.cur = null; this.sc = []; };
  // o: {x,y,state,st,vx,vy,dir,stum}
  Actor.prototype.draw = function (g, o, t, dt, T) {
    var L = this.look, dx = o.x - this.lx; this.lx = o.x; this.ly = o.y; if (Math.abs(dx) > 200) { dx = 0; this.sc = []; }
    this.ph += (o.state === 'run' || o.state === 'board') ? Math.min(0.6, Math.abs(dx) * 0.0345) : 0; o.ph = this.ph;
    var P = pose(o, t), c = this.cur, i, f = Math.min(1, dt * (o.state === 'run' ? 26 : 20));
    if (!c || o.state === 'roll' || this.was === 'roll') c = this.cur = P.slice(); else for (i = 0; i < 11; i++) c[i] += (P[i] - c[i]) * (i === 10 && o.state === 'dead' ? 1 : f); this.was = o.state;
    var d = o.dir || 1, lean = c[0], hx = 0, hy = -c[9], sx = hx + S(lean) * 21, sy = hy - Cc(lean) * 21, nx = sx + S(lean) * 5, ny = sy - Cc(lean) * 5, hdx = nx + S(lean * 0.55) * 9, hdy = ny - Cc(lean * 0.55) * 9;
    function pt(x, y, a, l) { return [x + S(a) * l, y + Cc(a) * l]; }
    var eF = pt(sx, sy + 2, c[1], 11), wF = pt(eF[0], eF[1], c[2], 11), eB = pt(sx, sy + 2, c[3], 11), wB = pt(eB[0], eB[1], c[4], 11), kF = pt(hx, hy, c[5], 16), aF = pt(kF[0], kF[1], c[6], 16), kB = pt(hx, hy, c[7], 16), aB = pt(kB[0], kB[1], c[8], 16);
    // cloth trailing from the neck, in world space
    var root0 = [o.x + d * nx, o.y + ny], sc = this.sc, n = 7; if (!sc.length) for (i = 0; i < n; i++) sc.push([root0[0] - d * i * 5, root0[1] + i * 2]);
    sc[0] = root0; for (i = 1; i < n; i++) { var a = sc[i], b = sc[i - 1]; a[1] += (26 + S(t * 13 + i) * 26) * dt; a[0] -= d * 18 * dt; var vx = a[0] - b[0], vy = a[1] - b[1], m = Math.hypot(vx, vy) || 1, l = L.cape ? 7 : 5.5; a[0] = b[0] + vx / m * l; a[1] = b[1] + vy / m * l; }
    function cloth(col, w0, w1) { g.fillStyle = col; g.beginPath(); g.moveTo(sc[0][0], sc[0][1] - 2); for (i = 1; i < n; i++) g.lineTo(sc[i][0], sc[i][1] - (w0 + (w1 - w0) * i / n) / 2); for (i = n - 1; i > 0; i--) g.lineTo(sc[i][0], sc[i][1] + (w0 + (w1 - w0) * i / n) / 2); g.lineTo(sc[0][0], sc[0][1] + 3); g.fill(); }
    if (L.cape) cloth(L.cape, 8, 34); else if (L.scarf) cloth(L.scarf, 5, 6);

    g.save(); g.translate(o.x, o.y); g.scale(d, 1); if (c[10]) { var ro = o.state === 'roll', ry = ro ? -17 : -30, rx = ro ? 9 : 0; g.translate(ro ? 0 : rx, ry); g.rotate(c[10]); g.translate(-rx, ro ? 15 : -ry); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    function limb(p, col, w) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (var j = 1; j < p.length; j++) g.lineTo(p[j][0], p[j][1]); g.stroke(); }
    function shoe(a, k, col) { var an = Math.atan2(a[1] - k[1], a[0] - k[0]) - Math.PI / 2; g.save(); g.translate(a[0], a[1]); g.rotate(an * 0.75); g.fillStyle = col; g.beginPath(); g.moveTo(-4, -3); g.lineTo(4, -3); g.quadraticCurveTo(10.5, 0, 10, 3.6); g.lineTo(-4.5, 3.6); g.closePath(); g.fill(); g.restore(); }
    // outline pass keeps people readable against any sky
    var sh = [sx, sy + 2]; g.globalAlpha = 0.9; var O = T.out; limb([sh, eB, wB], O, 9.5); limb([[hx, hy], kB, aB], O, 11); limb([[hx, hy], kF, aF], O, 11.5); limb([[hx, hy], [sx, sy]], O, 18); limb([sh, eF, wF], O, 9.5); g.fillStyle = O; g.beginPath(); g.arc(hdx, hdy, 10.2, 0, TAU); g.fill(); g.globalAlpha = 1;
    limb([sh, eB, wB], L.topD, 6); g.fillStyle = L.skin; g.beginPath(); g.arc(wB[0], wB[1], 3, 0, TAU); g.fill();
    limb([[hx - 1, hy], kB, aB], L.pantsB, 7.4); shoe(aB, kB, mix(L.shoe, '#000000', 0.18)); limb([[hx + 1, hy], kF, aF], L.pants, 8); shoe(aF, kF, L.shoe);
    if (L.skirt) { var q = 7 + L.skirt * 0.28, kx = Math.max(kF[0], kB[0]), kn = Math.min(kF[0], kB[0]); g.fillStyle = L.top; g.beginPath(); g.moveTo(hx - 7, hy - 5); g.lineTo(hx + 7, hy - 5); g.lineTo(Math.max(hx + q, kx * 0.75 + 5), hy + L.skirt * 0.92); g.lineTo(Math.min(hx - q - 3, kn * 0.75 - 7), hy + L.skirt); g.fill(); }
    limb([[hx, hy - 1], [sx, sy]], L.top, 14); if (L.belt) limb([[hx - 6, hy - 4], [hx + 6, hy - 3]], L.belt, 3);
    if (L.collar) { limb([[sx - 7, sy + 1], [nx + 6, ny + 3]], L.collar, 7); }
    if (L.tie) limb([[nx + 3, ny + 5], [nx + 1 - Math.min(16, Math.abs(o.vx) / 26), ny + 14 - Math.min(9, Math.abs(o.vx) / 60)]], L.tie, 4);
    if (L.bag) { g.strokeStyle = '#2b5a50'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(sx + 3, sy - 2); g.lineTo(hx - 8, hy - 1); g.stroke(); g.save(); g.translate(hx - 9, hy + 1); g.rotate(-0.15 + lean * 0.4 + S(this.ph * 2) * 0.1); g.fillStyle = L.bag; rr(g, -9, -5, 18, 14, 3); g.fill(); g.fillStyle = '#2b5a50'; g.fillRect(-9, -5, 18, 5); g.fillStyle = '#f2b84b'; g.fillRect(-2, -1, 4, 3); g.restore(); }
    // head
    limb([[sx, sy], [nx + 1, ny - 1]], L.skin, 6); g.fillStyle = L.skin; g.beginPath(); g.arc(hdx, hdy, 8, 0, TAU); g.fill(); g.beginPath(); g.arc(hdx + 7.6, hdy + 1.6, 1.9, 0, TAU); g.fill();
    g.fillStyle = L.hair; if (L.bald) { g.beginPath(); g.arc(hdx - 3, hdy + 1, 6.4, 1.8, 4.1); g.fill(); } else { g.beginPath(); g.arc(hdx - 0.8, hdy - 1.2, 8.6, Math.PI * 0.72, Math.PI * 1.93); g.quadraticCurveTo(hdx + 2, hdy - 5, hdx - 2, hdy - 1); g.closePath(); g.fill(); }
    if (L.hat === 'toque') { g.fillStyle = '#ffffff'; g.save(); g.translate(hdx - 1, hdy - 5); g.rotate(-0.12); g.fillRect(-7, -9, 14, 9); g.beginPath(); g.arc(-6, -12, 5.6, 0, TAU); g.arc(0, -15, 6.4, 0, TAU); g.arc(6, -12, 5.6, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-7, -3, 14, 2); g.restore(); }
    if (L.hat === 'top') { g.fillStyle = '#17121f'; g.save(); g.translate(hdx - 1, hdy - 5); g.rotate(-0.14); g.fillRect(-12, -2, 24, 3.4); g.fillRect(-7.5, -19, 15, 18); g.fillStyle = L.cape; g.fillRect(-7.5, -6, 15, 4); g.restore(); }
    if (L.hat === 'bun') { g.beginPath(); g.arc(hdx - 6.5, hdy - 8, 4.6, 0, TAU); g.fill(); }
    if (L.shades) { g.fillStyle = '#15131a'; g.fillRect(hdx + 0.5, hdy - 2.6, 7.6, 3.8); } else { g.fillStyle = '#1c1720'; g.beginPath(); g.arc(hdx + 4.4, hdy - 0.8, 1.25, 0, TAU); g.fill(); }
    if (L.stache) { g.strokeStyle = L.hair; g.lineWidth = 2; g.beginPath(); g.moveTo(hdx + 2, hdy + 3.4); g.quadraticCurveTo(hdx + 8, hdy + 2, hdx + 10.5, hdy + 5); g.stroke(); }
    // near arm
    limb([sh, eF, wF], L.top, 6.6); limb([sh, eF], mix(L.top, L.topD, 0.35), 2); g.fillStyle = L.skin; g.beginPath(); g.arc(wF[0], wF[1], 3.3, 0, TAU); g.fill();
    if ((L.papers && !o.empty) || o.holding) { g.save(); g.translate(wF[0], wF[1]); g.rotate(-c[2] + 0.5); g.fillStyle = '#fffdf4'; g.fillRect(-3, -2, 13, 16); g.fillStyle = '#5b6b78'; g.fillRect(-1, 1, 9, 1.2); g.fillRect(-1, 4, 9, 1.2); g.fillRect(-1, 7, 6, 1.2); g.restore(); }
    if (L.phone) { g.fillStyle = '#0f1420'; g.fillRect(wB[0] - 2, wB[1] - 6, 5, 9); g.fillStyle = '#a5e8ff'; g.fillRect(wB[0] - 1, wB[1] - 5, 3, 7); }
    g.restore();
  };

  function bubble(g, x, y, text, a) {
    g.save(); g.globalAlpha = a; g.font = 'italic 17px "Caslon", Georgia, serif'; var w = g.measureText(text).width + 24; g.fillStyle = '#fffdf6'; rr(g, x - w * 0.4, y - 34, w, 30, 9); g.fill(); g.beginPath(); g.moveTo(x - 7, y - 5); g.lineTo(x + 1, y + 7); g.lineTo(x + 7, y - 5); g.fill(); g.fillStyle = '#12324a'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, x - w * 0.4 + 12, y - 18.5); g.restore();
  }
  root.GSArt = { THEMES: THEMES, Scene: Scene, Actor: Actor, bubble: bubble, mix: mix, rgba: rgba, rng: rng };
})(window);
