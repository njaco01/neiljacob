/* Good Service: sound. All synthesized; off until the player turns it on. The music adds a layer as you build flow. */
(function (root) {
  'use strict';
  var ac = null, master, mus, noise, on = false, timer = 0, stepN = 0, nextT = 0, flow = 0, playing = false, key = 0;
  function init() {
    if (ac) return; var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    ac = new AC(); master = ac.createGain(); master.gain.value = 0.5; var cp = ac.createDynamicsCompressor(); master.connect(cp); cp.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = 0.42; mus.connect(master);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(f, t, len, type, v, f2, out) { var o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out || master); o.start(t); o.stop(t + len + 0.02); }
  function hiss(t, len, v, f, q, type, out, f2) { var s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + len); b.Q.value = q || 1; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(out || master); s.start(t, Math.random() * 0.8); s.stop(t + len + 0.02); }
  var hz = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };
  // four bars: minor vamp with a lift at the end
  var ROOTS = [40, 40, 43, 38], CH = [[0, 3, 7, 10], [0, 3, 7, 12], [0, 4, 7, 11], [0, 4, 7, 10]], BASS = [0, -1, 12, -1, 0, 0, -1, 10, -1, 0, -1, 12, 7, -1, 10, -1], ARP = [0, 2, 1, 3, 2, 1, 3, 2, 0, 2, 3, 1, 2, 3, 1, 2];
  function sched() {
    if (!ac || !playing || !on) return; var len = 60 / 122 / 4; if (nextT < ac.currentTime) nextT = ac.currentTime + 0.05;
    while (nextT < ac.currentTime + 0.18) {
      var s = stepN % 16, bar = (stepN >> 4) % 4, r = ROOTS[bar] + key, t = nextT + (s % 2 ? len * 0.12 : 0), b = BASS[s];
      if (b >= 0) tone(hz(r - 12 + b), t, 0.17, 'triangle', 0.5, null, mus);
      if (s % 2 === 0) hiss(t, 0.035, s % 4 === 2 ? 0.16 : 0.08, 8500, 1, 'highpass', mus);
      if (flow >= 1) { if (s === 0 || s === 7 || s === 10) tone(130, t, 0.16, 'sine', 0.8, 42, mus); if (s === 4 || s === 12) hiss(t, 0.13, 0.3, 1900, 0.8, 'bandpass', mus); }
      if (flow >= 2 && (s === 0 || s === 6 || s === 11)) CH[bar].forEach(function (c) { tone(hz(r + 12 + c), t, 0.16, 'square', 0.045, null, mus); });
      if (flow >= 3) tone(hz(r + 24 + CH[bar][ARP[s]]), t, 0.12, 'triangle', 0.13, null, mus);
      if (flow >= 5 && s % 4 === 0) tone(hz(r + 36 + CH[bar][(s / 4 + bar) % 4]), t, 0.4, 'sine', 0.13, null, mus);
      nextT += len; stepN++;
    }
  }
  var FX = {
    step: function (t) { hiss(t, 0.035, 0.09, 700 + Math.random() * 500, 1.2); },
    jump: function (t) { hiss(t, 0.14, 0.12, 700, 0.9, 'bandpass', null, 2200); },
    land: function (t, v) { tone(120, t, 0.1, 'sine', Math.min(0.5, 0.12 + v / 3000), 50); hiss(t, 0.07, 0.14, 500, 0.8); },
    slide: function (t) { hiss(t, 0.34, 0.16, 2600, 0.7, 'bandpass', null, 900); },
    wallhit: function (t) { hiss(t, 0.06, 0.2, 900, 1); },
    clean: function (t, k) { tone(hz(67 + key % 5 + flow * 2), t, 0.13, 'triangle', 0.13); if (k === 'bounce') tone(180, t, 0.25, 'sine', 0.35, 520); if (k === 'zip') hiss(t, 0.5, 0.1, 3000, 4, 'bandpass', null, 5200); },
    stumble: function (t) { tone(150, t, 0.18, 'sawtooth', 0.14, 60); hiss(t, 0.16, 0.25, 400, 0.7); },
    fall: function (t) { tone(620, t, 0.55, 'triangle', 0.2, 90); },
    stamp: function (t) { [76, 81, 88].forEach(function (n, i) { tone(hz(n), t + i * 0.055, 0.3, 'triangle', 0.18); }); },
    served: function (t) { tone(90, t, 0.22, 'sine', 0.9, 40); hiss(t, 0.09, 0.5, 1200, 0.6); [64, 68, 71, 76].forEach(function (n, i) { tone(hz(n), t + 0.12 + i * 0.07, 0.6, 'triangle', 0.17); }); },
    lose: function (t) { [60, 56, 53].forEach(function (n, i) { tone(hz(n), t + i * 0.16, 0.5, 'triangle', 0.2); }); }
  };
  root.GSAudio = {
    toggle: function (v) { on = v; if (on) { init(); if (ac) ac.resume(); } else if (ac) ac.suspend(); },
    music: function (v, k) { playing = v; key = k || 0; flow = 0; if (v) { stepN = 0; nextT = 0; clearInterval(timer); timer = setInterval(sched, 50); } else clearInterval(timer); },
    flow: function (f) { flow = f; },
    fx: function (n, a) { if (on && ac && ac.state === 'running' && FX[n]) FX[n](ac.currentTime, a); }
  };
})(window);
