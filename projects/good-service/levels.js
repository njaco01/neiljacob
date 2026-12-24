/* Good Service: levels. Each one is built left to right with a small builder, in world units (1 unit = 1px at 540 tall).
   After changing a level, re-run the bot (see CLAUDE.md) and paste the new inputs into ghosts.js. */
(function (root) {
  'use strict';
  var LOW = { ac: [46, 32], vent: [28, 34], sky: [74, 24], crate: [40, 40], coop: [64, 44] };

  function B() { this.x = 0; this.y = 0; this.solids = []; this.roofs = []; this.zips = []; this.pads = []; this.boards = []; this.stamps = []; this.hints = []; this.items = []; }
  B.prototype = {
    roof: function (w, style) {
      var r = { x: this.x, y: this.y, w: w, style: style || this.style || 'brick' };
      this.roofs.push(r); this.r = r; this.solids.push({ x: r.x, y: r.y, w: w, h: 2400, roof: r }); this.x += w; return this;
    },
    low: function (off, kind) {
      var k = LOW[kind || 'ac'], s = { x: this.r.x + off, y: this.r.y - k[1], w: k[0], h: k[1], low: true, kind: kind || 'ac' };
      this.solids.push(s); this.items.push(s); return this;
    },
    // something overhead: 36 of clearance, so you have to slide
    hang: function (off, kind, w) {
      var h = kind === 'duct' ? 26 : kind === 'pipes' ? 30 : 104, s = { x: this.r.x + off, w: w || (kind === 'tank' ? 104 : 120), h: h, y: this.r.y - 36 - h, hang: true, kind: kind };
      this.solids.push(s); this.items.push(s); return this;
    },
    gap: function (w) { this.x += w; return this; },
    up: function (h) { this.y -= h; return this; },
    down: function (h) { this.y += h; return this; },
    // run under a hanging sign, then kick back and forth between it and the next building
    shaft: function (H, name) {
      var r = this.r, s = { x: this.x - 184, y: this.y - H - 64, w: 26, h: H - 40, blade: true, kind: 'blade', name: name || 'HOTEL' };
      this.solids.push(s); this.items.push(s); this.y -= H; r.shaft = true; return this;
    },
    zip: function (span, drop) {
      var z = { x1: this.x - 78, y1: this.y - 156, x2: this.x + span + 96, y2: this.y + drop - 92, r1: this.y, r2: this.y + drop };
      this.zips.push(z); this.x += span; this.y += drop; return this;
    },
    awning: function (span, dx, depth, w) {
      this.pads.push({ x: this.x + dx, y: this.y + depth, w: w || 110, hitT: -9 }); this.x += span; return this;
    },
    board: function (span, name) {
      this.boards.push({ x: this.x + 20, y: this.y - 210, w: span - 20, h: 190, name: name || '' }); this.x += span; return this;
    },
    stamp: function (off, dy) { this.stamps.push({ x: this.r.x + off, y: this.r.y + dy }); return this; },
    hint: function (off, w, key) { this.hints.push({ x: this.r.x + off, x2: this.r.x + off + w, key: key }); return this; },
    end: function () {
      this.roof(1150); this.r.last = true;
      var L = { solids: this.solids, roofs: this.roofs, zips: this.zips, pads: this.pads, boards: this.boards, stamps: this.stamps, hints: this.hints, items: this.items };
      L.solids.sort(function (a, b) { return a.x - b.x; });
      L.x0 = -200; L.start = { x: 60, y: 0 }; L.doorX = this.r.x + 860; L.goalX = L.doorX - 96; L.endY = this.r.y; L.len = this.x;
      // first solid that can reach each 200px bucket
      var n = Math.ceil((this.x + 600) / 200), i, j; L.idx = []; L.kill = [];
      for (i = 0; i < n; i++) {
        var bx = L.x0 + i * 200, my = -1e9;
        for (j = 0; j < L.solids.length; j++) if (L.solids[j].x + L.solids[j].w >= bx - 20) break;
        L.idx.push(j);
        L.roofs.forEach(function (r) { if (r.x < bx + 1000 && r.x + r.w > bx - 500 && r.y > my) my = r.y; });
        L.kill.push(my + 210);
      }
      L.killY = function (x) { return L.kill[Math.max(0, Math.min(n - 1, Math.floor((x - L.x0) / 200)))]; };
      return L;
    }
  };

  var LEVELS = [
    {
      id: 'orchard', name: 'Orchard Street', when: '6:12 a.m., clear', theme: 'dawn', plaintiff: 'Tenants of 14½ Orchard', defendant: 'Mr. Drafty',
      who: 'Landlord. Hasn’t turned the heat on since 2019.', look: 'robe',
      build: function () {
        var b = new B(); b.style = 'brick';
        b.roof(980).hint(120, 330, 'jump').low(560, 'ac').hint(450, 200, 'vault').low(820, 'vent');
        b.gap(110).roof(640).low(330, 'crate').stamp(560, -120);
        b.gap(140).down(24).roof(880).hint(110, 380, 'slide').hang(500, 'tank');
        b.gap(150).up(28).roof(760).low(250, 'sky').hang(500, 'duct');
        b.gap(150).roof(620).hint(200, 420, 'wall');
        b.up(118).roof(620, 'cast').low(320, 'ac').stamp(480, -128);
        b.gap(180).down(50).roof(760).hang(300, 'tank').low(590, 'vent').hint(560, 200, 'roll');
        b.gap(150).down(260).roof(860).low(560, 'coop').hint(660, 200, 'awning');
        b.awning(430, 160, 70, 130).up(30).roof(700, 'cast').hang(360, 'duct', 150);
        b.gap(190).roof(560).low(240, 'crate').stamp(430, -130);
        b.gap(170).up(44);
        return b.end();
      }
    },
    {
      id: 'ninth', name: 'Ninth Avenue', when: '5:48 p.m., golden', theme: 'gold', plaintiff: 'The Entire Kitchen Staff', defendant: 'Chef Skimming',
      who: 'Restaurateur. The tip jar has a “management” slot.', look: 'chef',
      build: function () {
        var b = new B(); b.style = 'brick';
        b.roof(760).low(420, 'crate').hang(600, 'duct', 90);
        b.gap(170).roof(560).hang(260, 'pipes', 150).stamp(480, -120);
        b.gap(150).up(20).roof(720, 'cast').hint(330, 380, 'shaft').shaft(300, 'DINER');
        b.roof(620, 'cast').low(300, 'ac').hint(380, 240, 'zip');
        b.zip(620, 210).roof(760).low(300, 'vent').hang(480, 'tank');
        b.gap(200).down(40).roof(420).low(210, 'sky');
        b.awning(460, 170, 80, 120).up(60).roof(620, 'cast').hang(280, 'duct', 170).stamp(365, -150);
        b.gap(180).down(240).roof(700).low(330, 'coop').low(520, 'ac');
        b.gap(210).roof(700, 'ware').shaft(360, 'PIZZA').stamp(531, -330);
        b.roof(520, 'ware').hang(230, 'pipes', 120);
        b.zip(760, 330).roof(720).low(330, 'crate').hang(520, 'duct');
        b.gap(190).up(30).roof(440).low(220, 'vent');
        b.gap(200).up(30);
        return b.end();
      }
    },
    {
      id: 'broadway', name: 'Forty-Fourth and Broadway', when: '9:20 p.m., pouring', theme: 'rain', plaintiff: 'Interns 1 through 40', defendant: 'Goodwin Exposure',
      who: 'Founder. Pays in exposure.', look: 'suit',
      build: function () {
        var b = new B(); b.style = 'glass';
        b.roof(820).low(420, 'ac').hint(500, 320, 'board');
        b.board(470, 'UNPAID').roof(620).hang(280, 'duct', 130).low(500, 'vent');
        b.gap(190).up(40).roof(640, 'cast').shaft(320, 'STAGE');
        b.roof(480).low(230, 'sky').stamp(400, -130);
        b.board(520, 'OVERTIME').down(50).roof(560).hang(250, 'tank');
        b.gap(200).down(250).roof(640, 'cast').low(280, 'crate').hang(440, 'pipes', 110);
        b.awning(480, 180, 60, 110).up(90).roof(460).low(220, 'ac');
        b.board(500, 'BRUNCH').up(30).roof(700).shaft(380, 'OPEN').stamp(531, -360);
        b.roof(540, 'cast').hang(240, 'tank');
        b.zip(820, 360).roof(560).low(260, 'vent').hang(400, 'duct', 80);
        b.gap(210).roof(400).low(190, 'ac');
        b.board(540, 'ENCORE').stamp(690, -170).roof(580).hang(260, 'pipes', 160);
        b.gap(210).down(60);
        return b.end();
      }
    },
    {
      id: 'lic', name: 'Long Island City', when: '4:55 a.m., fog', theme: 'fog', plaintiff: 'Six Movers and a Piano', defendant: 'Miss Class',
      who: 'Moving company owner. All her employees are “contractors.”', look: 'coat',
      build: function () {
        var b = new B(); b.style = 'ware';
        b.roof(700).low(340, 'crate').low(500, 'crate');
        b.gap(210).down(30).roof(520).hang(230, 'tank').low(420, 'vent');
        b.zip(700, 260).roof(480).low(250, 'coop');
        b.awning(420, 150, 60, 110).up(110).roof(500).hang(230, 'duct', 180).stamp(320, -140);
        b.gap(220).roof(640).shaft(420, 'PIANO');
        b.roof(420).low(210, 'sky');
        b.gap(190).down(280).roof(560).low(250, 'ac').hang(400, 'pipes', 80);
        b.awning(760, 190, 70, 110); b.pads.push({ x: b.x - 330, y: b.y + 30, w: 110, hitT: -9 });
        b.up(40).roof(420).hang(210, 'tank').stamp(262, -190);
        b.board(520, 'STORAGE').roof(420).low(210, 'crate');
        b.zip(560, 120).roof(360, 'cast');
        b.zip(640, 240).roof(620).low(280, 'vent').hang(430, 'duct', 90);
        b.up(120).roof(420).low(230, 'ac');
        b.gap(220).up(20).roof(640).shaft(340, 'LOFTS').stamp(471, -300);
        b.roof(480).hang(210, 'pipes', 170);
        b.gap(200).down(300);
        return b.end();
      }
    },
    {
      id: 'wall', name: 'Wall and Broad', when: '11:59 p.m., snow', theme: 'snow', plaintiff: 'Everyone', defendant: 'Baron von Shell',
      who: 'Owns 212 LLCs. Has never met one of them.', look: 'cape',
      build: function () {
        var b = new B(); b.style = 'stone';
        b.roof(720).low(320, 'vent').hang(500, 'duct', 90);
        b.board(500, 'SHELL CO').roof(600).shaft(360, 'BANK');
        b.roof(400).low(200, 'ac');
        b.gap(210).down(270).roof(560).hang(230, 'tank').low(430, 'crate');
        b.awning(450, 160, 70, 100).up(120).roof(440).low(210, 'sky').stamp(360, -130);
        b.zip(820, 340).roof(480).hang(220, 'pipes', 170);
        b.gap(220).up(30).roof(600).shaft(440, 'TRUST').stamp(431, -420);
        b.roof(380).low(190, 'coop');
        b.board(540, 'HOLDINGS').down(40).roof(460).hang(210, 'duct', 160);
        b.board(520, 'OFFSHORE').roof(400).low(200, 'vent');
        b.gap(200).down(300).roof(480).low(220, 'crate').low(350, 'ac');
        b.awning(800, 190, 60, 100); b.pads.push({ x: b.x - 340, y: b.y + 20, w: 100, hitT: -9 });
        b.up(80).roof(420).hang(200, 'tank').stamp(252, -190);
        b.gap(220).up(20).roof(620).shaft(360, 'VAULT');
        b.roof(420).low(210, 'sky');
        b.zip(680, 280).roof(360, 'glass');
        b.zip(620, 200).roof(460).hang(210, 'pipes', 120);
        b.up(118).roof(400).low(200, 'vent');
        b.gap(210).up(30);
        return b.end();
      }
    }
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS; else root.GSLevels = LEVELS;
})(typeof window !== 'undefined' ? window : globalThis);
