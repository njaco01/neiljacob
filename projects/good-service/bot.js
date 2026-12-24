/* Node only, not loaded by the page. Run: node projects/good-service/bot.js
   A beam search plays every level three ways: fastest, with all three seals, and with no momentum bonus.
   If all pass, it rewrites ghosts.js with the fastest inputs. Takes about two minutes. */
'use strict';
const path = require('path'), fs = require('fs'), P = require('./physics.js'), LEVELS = require('./levels.js');
const ACT = [{ jump: false, down: false }, { jump: true, down: false }, { jump: false, down: true }], HOLD = 8;

function solve(L, K, seals) {
  let beam = [{ p: P.make(L), par: null, a: 0, ch: 0 }], best = 0, since = 0;
  for (let n = 0; n < 1500; n++) {
    const next = new Map();
    for (const nd of beam) for (let a = 0; a < 3; a++) {
      const p = Object.assign({}, nd.p); let bad = false;
      for (let k = 0; k < HOLD && p.state !== 'done'; k++) { P.step(p, ACT[a], L, null); if (p.falls) { bad = true; break; } }
      if (bad || (seals && L.stamps.some((s, i) => !(p.stamps & (1 << i)) && p.x > s.x + 200))) continue;
      const c = { p, par: nd, a, ch: nd.ch + (a !== nd.a ? 1 : 0) };
      if (p.state === 'done') return c;
      const got = (p.stamps & 1) + (p.stamps >> 1 & 1) + (p.stamps >> 2 & 1);
      c.sc = p.x - 0.75 * p.y + (seals ? got * 300 : 0) - c.ch * 1.2 + p.flow * 10 + (p.state === 'zip' ? 220 : 0);
      const key = [p.x / 7 | 0, p.y / 8 | 0, p.vx / 40 | 0, p.vy / 70 | 0, p.state, +p.pj, p.flow, p.stamps].join(), o = next.get(key);
      if (!o || o.sc < c.sc) next.set(key, c);
    }
    beam = [...next.values()].sort((x, y) => y.sc - x.sc).slice(0, K);
    const mx = beam.reduce((m, b) => Math.max(m, b.p.maxX), 0);
    if (!beam.length || n - since > 105) return { stuck: Math.round(best) };
    if (mx > best + 5) { best = mx; since = n; }
  }
  return { stuck: Math.round(best) };
}
const attempt = (L, seals) => { let r = solve(L, 500, seals); if (r.stuck !== undefined) r = solve(L, 2500, seals); return r; };
function inputs(c) { const a = []; for (let n = c; n.par; n = n.par) a.push('njd'[n.a]); return a.reverse().join('').replace(/(.)\1*/g, (m, ch) => ch + m.length); }

const ghosts = {}; let ok = true; const flow = P.C.FLOW, base = P.C.BASE;
for (const lv of LEVELS) {
  const L = lv.build(), fast = attempt(L, false), seals = attempt(L, true);
  P.C.FLOW = 0; P.C.BASE = base - 10; const slow = attempt(L, false); P.C.FLOW = flow; P.C.BASE = base;
  const say = r => r.stuck === undefined ? r.p.t.toFixed(1) + 's' : 'STUCK near x=' + r.stuck;
  console.log(lv.id.padEnd(9), 'fastest', say(fast), '| all seals', say(seals), '| slowest speed', say(slow));
  if ([fast, seals, slow].some(r => r.stuck !== undefined)) ok = false; else ghosts[lv.id] = inputs(fast);
}
if (!ok) { console.error('Not every run finished, so ghosts.js was left alone.'); process.exit(1); }
fs.writeFileSync(path.join(__dirname, 'ghosts.js'), '/* Bot inputs that finish each level: n = nothing, j = jump, d = down, then a count of 1/15 s steps.\n   The defendant follows these paths, and the title screen plays them. Written by bot.js. */\nwindow.GSGhosts = ' + JSON.stringify(ghosts, null, 1) + ';\n');
console.log('All clear. ghosts.js updated.');
