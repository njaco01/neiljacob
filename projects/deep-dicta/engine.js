// Shared rare-answer dive engine (Deep Dicta, Sufficient Depth).
// Each page sets window.DD_CONFIG and loads its own data.js before this file.
//
// Required elements: #intro #tierList #dailyBtn #practiceBtn #dailyNote #play #qnum #depth #timer #prompt
// #form #answer #submitBtn #passBtn #feedback #results #resultLabel #finalDepth #zone #shareBtn #againBtn #toast #answers.
// Optional elements, used when present: #diver (horizontal gauge), #qtotal, #topics (practice topic picker),
// #logLine, #profile (dive profile chart), #guide/#guideBtn/#guideBack/#guideList/#guideProgress/#studyMode (logbook),
// #drills (a page-owned screen). Pages can listen for the 'dd:depth' and 'dd:screen' events.
//
// Data: window.DD_PROMPTS entries are "Display::note|alias|alias; Next|alias", one string per tier.
// A prompt may carry `topic` (matching window.DD_TOPICS) and `nope`: answers that point the wrong way.
// They score nothing but show their note.
(() => {
  const CFG = window.DD_CONFIG || { key: 'deepdicta', name: 'Deep Dicta', epoch: '2026-12-04' };
  const TIERS = window.DD_TIERS, TOPICS = window.DD_TOPICS || [];
  const SECONDS = 25, ROUNDS = 7, EMOJI = ['⬛', '⬜', '🟦', '🟩', '🟪', '🟧', '🟨'];
  const $ = id => document.getElementById(id);
  const on = (id, ev, fn) => { const el = $(id); if (el) el.addEventListener(ev, fn); };
  const emit = (name, detail) => document.dispatchEvent(new CustomEvent('dd:' + name, { detail }));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- answer matching ----------
  function norm(s, strip = true) {
    s = s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/&/g, ' and ').replace(/['’`.]/g, '').replace(/[^a-z0-9]+/g, ' ')
      .replace(/\b(v|vs|versus)\b/g, ' ').replace(/\s+/g, ' ').trim();
    return strip ? s.replace(/^(the|a|an|chief justice|justice|judge)\s+/, '').trim() : s;
  }
  const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth',
    'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth',
    'nineteenth', 'twentieth', 'twenty first', 'twenty second', 'twenty third', 'twenty fourth', 'twenty fifth',
    'twenty sixth', 'twenty seventh'];
  const suffix = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

  // Each entry keeps two alias lists: `raw` keeps a leading "the" ("the only" is not "only"),
  // `st` drops it so "the Slaughterhouse Cases" and "Slaughterhouse Cases" both match.
  function parse(str, tier, nope) {
    const out = [];
    (str || '').split(';').forEach(e => {
      const parts = e.split('|').map(x => x.trim()).filter(Boolean);
      if (!parts.length) return;
      const [display, def] = parts[0].split('::').map(x => x.trim());
      parts[0] = display;
      out.push({ display, def: def || '', tier, nope: !!nope,
        raw: [...new Set(parts.map(x => norm(x, false)))], st: [...new Set(parts.map(x => norm(x)))] });
    });
    return out;
  }

  const PROMPTS = window.DD_PROMPTS.map(p => {
    let entries = [];
    if (p.amendments) {
      p.amendments.forEach((list, i) => list.forEach(n => {
        const al = [String(n), suffix(n), ORD[n]].map(x => norm(x));
        entries.push({ display: suffix(n) + ' Amendment', def: '', tier: i + 1, raw: al, st: al });
      }));
    } else {
      p.tiers.forEach((str, i) => { entries = entries.concat(parse(str, i + 1)); });
    }
    return { id: p.id, q: p.q, topic: p.topic || '', entries, nope: parse(p.nope, 0, true), amend: !!p.amendments };
  });

  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }

  function match(prompt, input) {
    let s0 = norm(input, false), s = norm(input);
    if (!s0) return null;
    if (prompt.amend) {
      const f = x => x.replace(/\b(amendment|amend|to|of|constitution|us)\b/g, ' ').replace(/\s+/g, ' ').trim();
      s0 = f(s0); s = f(s);
    }
    const E = prompt.entries, N = prompt.nope;
    const exact = (list, key, v) => list.find(e => e[key].includes(v));
    // 1) exact, with "the" kept, then with it dropped. Real answers beat wrong-way ones at each step.
    let hit = exact(E, 'raw', s0) || exact(N, 'raw', s0) || exact(E, 'st', s) || exact(N, 'st', s);
    if (hit) return hit;
    // 2) answer starts with a known alias ("miranda arizona 1966", "only if you study")
    const prefix = list => {
      let best = null, len = 0;
      for (const e of list) for (const a of e.st)
        if (a.length >= 3 && s.startsWith(a + ' ') && a.length > len) { best = e; len = a.length; }
      return best;
    };
    hit = prefix(E) || prefix(N);
    if (hit) return hit;
    // 3) last word matches a one-word alias ("justice ruth ginsburg")
    const last = s.split(' ').pop();
    if (last.length >= 4) { hit = E.find(e => e.st.includes(last)); if (hit) return hit; }
    // 4) small typos
    for (const e of E) for (const a of e.st) {
      const tol = a.length >= 9 ? 2 : a.length >= 5 ? 1 : 0;
      if (tol && lev(s, a) <= tol) return e;
    }
    return null;
  }

  // ---------- daily selection: same prompts for everyone, keyed to the New York date ----------
  const nyDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date()); // YYYY-MM-DD
  const dayNum = Math.floor((Date.parse(nyDate) - Date.parse(CFG.epoch)) / 864e5) + 1;
  function seeded(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  function shuffle(arr, rnd) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // Walk a stream of shuffled passes through the whole bank, ROUNDS per day, so every prompt
  // comes up before any repeats and no day gets the same prompt twice.
  function dailySet(day) {
    const ids = PROMPTS.map((_, i) => i), n = Math.min(ROUNDS, ids.length);
    let seq = [], pos = 0, cycle = 0, carry = [], bucket = [];
    const next = () => { if (pos >= seq.length) { seq = shuffle(ids, seeded(9001 + cycle++ * 7919)); pos = 0; } return seq[pos++]; };
    for (let d = 1; d <= Math.max(1, day); d++) {
      bucket = [];
      const held = carry; carry = [];
      for (const k of held) (bucket.length < n && !bucket.includes(k) ? bucket : carry).push(k);
      while (bucket.length < n) { const k = next(); (bucket.includes(k) ? carry : bucket).push(k); }
    }
    return bucket;
  }

  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const DAILY_KEY = CFG.key + '-' + nyDate, LOG_KEY = CFG.key + '-log';

  // ---------- personal log: daily depths, best answer per prompt, every answer found ----------
  const log = Object.assign({ days: {}, best: {}, found: {} }, store.get(LOG_KEY) || {});
  const todays = store.get(DAILY_KEY);
  if (todays && !(dayNum in log.days)) { log.days[dayNum] = todays.total * 10; store.set(LOG_KEY, log); }

  function record(p, hit) {
    if (!hit || hit.nope) return;
    const f = log.found[p.id] || (log.found[p.id] = []);
    if (!f.includes(hit.display)) f.push(hit.display);
    const b = log.best[p.id];
    if (!b || hit.tier > b.tier) log.best[p.id] = { tier: hit.tier, display: hit.display };
    store.set(LOG_KEY, log);
  }
  const foundIn = p => (log.found[p.id] || []).filter(d => p.entries.some(e => e.display === d));
  function streak() { let d = dayNum; if (!(d in log.days)) d--; let n = 0; while (d in log.days) { n++; d--; } return n; }

  function renderLog() {
    const el = $('logLine'); if (!el) return;
    const total = PROMPTS.reduce((n, p) => n + p.entries.length, 0);
    const found = PROMPTS.reduce((n, p) => n + foundIn(p).length, 0);
    const depths = Object.values(log.days);
    if (!depths.length && !found) { el.textContent = `Your logbook is empty. There are ${total.toLocaleString()} answers down there.`; return; }
    const st = streak(), parts = [];
    if (st > 1) parts.push(`${st} days in a row.`);
    else if (st === 1) parts.push((dayNum in log.days) ? 'You dove today.' : 'You dove yesterday. Keep it going.');
    if (depths.length) parts.push(`Deepest daily dive: ${Math.max(...depths).toLocaleString()} m.`);
    parts.push(`Logbook: ${found.toLocaleString()} of ${total.toLocaleString()} answers found.`);
    el.textContent = parts.join(' ');
  }

  // ---------- UI ----------
  $('tierList').innerHTML = TIERS.slice(1).map(t =>
    `<li style="--tier:${t.color}"><span class="dot" style="background:${t.color}"></span><span class="tn">${t.name}</span><span class="pts">+${t.pts * 10} m</span></li>`).join('');

  function renderDailyNote() {
    $('dailyNote').textContent = store.get(DAILY_KEY)
      ? `You've done today's dive (#${dayNum}). Open it to see your result, or practice.`
      : `Dive #${dayNum}. New prompts every day at midnight New York time.`;
  }
  renderDailyNote();

  let topic = store.get(CFG.key + '-topic') || 'all';
  if ($('topics') && TOPICS.length) {
    if (topic !== 'all' && !TOPICS.some(t => t.id === topic)) topic = 'all';
    const opts = [{ id: 'all', name: 'Any topic' }].concat(TOPICS);
    $('topics').innerHTML = opts.map(t => {
      const n = t.id === 'all' ? PROMPTS.length : PROMPTS.filter(p => p.topic === t.id).length;
      return `<label class="chip"><input type="radio" name="dd-topic" value="${t.id}"${t.id === topic ? ' checked' : ''}><span>${t.name} <small>${n}</small></span></label>`;
    }).join('');
    $('topics').addEventListener('change', e => { topic = e.target.value; store.set(CFG.key + '-topic', topic); });
  }

  let run = null, timerId = null, advanceId = null, deadline = 0, locked = false;
  const SCREENS = ['intro', 'play', 'results', 'guide', 'drills'];

  function show(id) {
    SCREENS.forEach(x => { const el = $(x); if (el) el.classList.toggle('hidden', x !== id); });
    window.scrollTo(0, 0);
    if (id === 'intro') { renderLog(); renderDailyNote(); }
    emit('screen', { id });
  }

  function start(mode) {
    if (mode === 'daily' && store.get(DAILY_KEY)) return showResults(store.get(DAILY_KEY));
    let list;
    if (mode === 'daily') list = dailySet(dayNum).map(i => PROMPTS[i]);
    else {
      const pool = topic === 'all' ? PROMPTS : PROMPTS.filter(p => p.topic === topic);
      list = shuffle(pool.length ? pool : PROMPTS, Math.random).slice(0, ROUNDS);
    }
    run = { mode, topic: mode === 'daily' ? 'all' : topic, prompts: list, n: list.length, i: 0, picks: [], total: 0 };
    if ($('qtotal')) $('qtotal').textContent = run.n;
    show('play');
    updateDepth();
    nextPrompt();
  }

  function nextPrompt() {
    clearTimeout(advanceId);
    const p = run.prompts[run.i];
    $('qnum').textContent = run.i + 1;
    $('prompt').textContent = p.q;
    $('answer').value = '';
    $('answer').readOnly = false; $('submitBtn').disabled = false; $('passBtn').disabled = false;
    $('feedback').innerHTML = '';
    locked = false;
    $('answer').focus();
    deadline = performance.now() + SECONDS * 1000;
    clearInterval(timerId);
    timerId = setInterval(tick, 100);
    tick();
  }

  function tick() {
    const left = Math.max(0, deadline - performance.now());
    const bar = $('timer');
    bar.firstElementChild.style.width = (left / (SECONDS * 1000) * 100) + '%';
    bar.classList.toggle('low', left < 6000);
    if (left <= 0) submit(true);
  }

  function advance() {
    clearTimeout(advanceId);
    if (!run || !locked) return;
    run.i++;
    if (run.i < run.n) nextPrompt(); else finish();
  }

  function submit(timeUp) {
    if (locked) return;
    locked = true;
    clearInterval(timerId);
    const p = run.prompts[run.i];
    const raw = $('answer').value.trim();
    const hit = raw ? match(p, raw) : null;
    const good = hit && !hit.nope;
    const tier = good ? hit.tier : 0;
    const pts = tier ? TIERS[tier].pts : 0;
    const prev = log.best[p.id];
    run.total += pts;
    run.picks.push({ id: p.id, raw, display: good ? hit.display : null, def: hit ? hit.def : '', nope: !!(hit && hit.nope), tier, pts });
    record(p, hit);
    // read-only, not disabled, so a phone keyboard stays up between prompts
    $('answer').readOnly = true; $('submitBtn').disabled = true; $('passBtn').disabled = true;

    let html;
    if (good) {
      const t = TIERS[tier];
      html = `<span class="verdict" style="--tier:${t.color};background:${t.color}22;border:1px solid ${t.color};color:${t.color}"><b>${t.name}</b><span>${esc(hit.display)}</span><span>+${pts * 10} m</span></span>` +
        (hit.def ? `<p class="note">${esc(hit.def)}</p>` : '');
      if (prev && prev.tier > tier) html += `<p class="prior">Your deepest answer here so far: ${esc(prev.display)} (${TIERS[prev.tier].name}).</p>`;
      else if (prev && tier > prev.tier) html += `<p class="prior">New personal best on this prompt.</p>`;
    } else if (hit) {
      html = `<span class="verdict wrongway"><b>Wrong way</b><span>+0 m</span></span><p class="note">${esc(hit.def)}</p>`;
    } else if (raw) {
      html = `<span class="verdict miss"><b>Not in the record</b><span>+0 m</span></span><p class="note">If you think "${esc(raw)}" should count, it may be one we haven't added yet.</p>`;
    } else {
      html = `<span class="verdict miss"><b>${timeUp ? "Time's up" : 'Passed'}</b><span>+0 m</span></span>`;
    }
    html += `<button type="button" class="next" id="nextBtn">${run.i + 1 < run.n ? 'Next prompt' : 'See your dive'}</button>`;
    $('feedback').innerHTML = html;
    $('nextBtn').addEventListener('click', advance);
    updateDepth();
    const wait = hit && hit.def ? (hit.nope ? 4200 : 3400) : good ? 1700 : 2200;
    advanceId = setTimeout(advance, wait);
  }

  function updateDepth() {
    const m = run.total * 10, max = run.n * 1000;
    $('depth').textContent = m.toLocaleString() + ' m';
    if ($('diver') && !CFG.customGauge) $('diver').style.left = Math.min(100, m / (max / 100)) + '%';
    emit('depth', { m, max, i: run.i, n: run.n });
  }

  const DEFAULT_ZONES = [[6000, 'Hadal Zone. Cert granted.'], [4000, 'Abyssal Zone. Law review material.'],
    [2000, 'Midnight Zone. Solid footnotes.'], [800, 'Twilight Zone. Getting somewhere.'],
    [200, 'Sunlight Zone. Still in the shallows.'], [0, 'Wading. Everyone said that one too.']];
  const zoneFor = m => (CFG.zones || DEFAULT_ZONES).find(([min]) => m >= min)[1];

  function finish() {
    const result = { mode: run.mode, topic: run.topic, day: dayNum, total: run.total, picks: run.picks };
    if (run.mode === 'daily') { store.set(DAILY_KEY, result); log.days[dayNum] = run.total * 10; store.set(LOG_KEY, log); }
    showResults(result);
  }

  // Every answer for one prompt, shallow to deep. Found ones are marked; `reveal` shows the rest.
  function answerList(p, reveal = true) {
    const found = foundIn(p);
    return TIERS.slice(1).map((t, i) => {
      const es = p.entries.filter(e => e.tier === i + 1);
      if (!es.length) return '';
      const shown = es.filter(e => reveal || found.includes(e.display));
      const hidden = es.length - shown.length;
      const items = shown.map(e => `<li class="${found.includes(e.display) ? 'found' : ''}"><b>${esc(e.display)}</b>${e.def ? ` <span>${esc(e.def)}</span>` : ''}</li>`).join('');
      return `<div class="tierset" style="--tier:${t.color}"><div class="tiername">${t.name}</div>` +
        (items ? `<ul>${items}</ul>` : '') + (hidden ? `<p class="hiddencount">${hidden} still out there</p>` : '') + `</div>`;
    }).join('');
  }

  // Dive profile: cumulative depth after each prompt, drawn against the ocean's real zones.
  function renderProfile(r) {
    const el = $('profile'); if (!el) return;
    const bands = CFG.bands || [[0, 'Sunlight'], [200, 'Twilight'], [1000, 'Midnight'], [4000, 'Abyssal'], [6000, 'Hadal']];
    const n = r.picks.length, MAX = Math.max(7000, n * 1000);
    const W = 640, H = 284, L = 16, R = 556, T = 30, B = 266;
    const y = m => T + Math.sqrt(Math.min(m, MAX) / MAX) * (B - T);
    const x = i => L + (R - L) * (i / n);
    let svg = '';
    bands.forEach(([min, name], i) => {
      const y1 = y(min), y2 = i + 1 < bands.length ? y(bands[i + 1][0]) : B;
      svg += `<rect class="band band${i}" x="0" y="${(i ? y1 : T).toFixed(1)}" width="${W}" height="${(y2 - y1).toFixed(1)}"/>` +
        `<text class="bandlabel" x="${W - 8}" y="${((y1 + y2) / 2 + 4).toFixed(1)}" text-anchor="end">${name}</text>`;
    });
    svg += `<line class="surface" x1="0" x2="${W}" y1="${T}" y2="${T}"/>`;
    let cum = 0;
    const pts = [[x(0), y(0)]];
    r.picks.forEach((pk, i) => { cum += pk.pts * 10; pts.push([x(i + 1), y(cum)]); });
    svg += `<polyline class="line" points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}"/>`;
    r.picks.forEach((pk, i) => {
      const t = TIERS[pk.tier];
      svg += `<circle class="pt${t ? '' : ' zero'}" cx="${pts[i + 1][0].toFixed(1)}" cy="${pts[i + 1][1].toFixed(1)}" r="6"${t ? ` style="fill:${t.color}"` : ''}><title>Prompt ${i + 1}: ${t ? t.name : 'no depth'}</title></circle>` +
        `<text class="num" x="${pts[i + 1][0].toFixed(1)}" y="${(T - 12).toFixed(1)}" text-anchor="middle">${i + 1}</text>`;
    });
    const last = pts[pts.length - 1];
    svg += `<text class="endlabel" x="${(last[0] - 10).toFixed(1)}" y="${Math.min(B - 4, last[1] + 22).toFixed(1)}" text-anchor="end">${(r.total * 10).toLocaleString()} m</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Dive profile: ${n} prompts, ending at ${(r.total * 10).toLocaleString()} meters">${svg}</svg>`;
  }

  function showResults(r) {
    show('results');
    const m = r.total * 10;
    const topicName = r.topic && r.topic !== 'all' ? (TOPICS.find(t => t.id === r.topic) || {}).name : '';
    $('resultLabel').textContent = r.mode === 'daily' ? `Daily dive #${r.day}` : topicName ? `Practice dive: ${topicName}` : 'Practice dive';
    $('finalDepth').textContent = m.toLocaleString() + ' m';
    $('zone').textContent = zoneFor(m);
    renderProfile(r);
    $('answers').innerHTML = r.picks.map((pk, i) => {
      const p = PROMPTS.find(x => x.id === pk.id);
      if (!p) return '';
      const deep = shuffle(p.entries.filter(e => e.tier >= 5), Math.random).slice(0, 2);
      const ex = deep.map(e => `<b>${esc(e.display)}</b>` + (e.def ? ` (${esc(e.def)})` : '')).join('; ');
      const t = TIERS[pk.tier];
      const badge = t ? `<span class="badge" style="color:${t.color}">${t.name} +${pk.pts * 10} m</span>` : `<span class="badge small">+0 m</span>`;
      const said = pk.display ? esc(pk.display) : pk.raw ? esc(pk.raw) + (pk.nope ? ' (wrong way)' : ' (not in the record)') : '(no answer)';
      const own = pk.def && (pk.display || pk.nope) ? `<div class="deeper">${esc(pk.def)}</div>` : '';
      const all = $('guide') ? `<details class="all"><summary>All ${p.entries.length} answers</summary>${answerList(p)}</details>` : '';
      return `<li style="--tier:${t ? t.color : 'transparent'}"><div class="q">${esc(p.q)}</div><div class="a"><span>${said}</span>${badge}</div>${own}` +
        (ex ? `<div class="deeper">Deeper cuts: ${ex}</div>` : '') + all + `</li>`;
    }).join('');
    $('shareBtn').onclick = () => {
      const text = `${CFG.name} ${r.mode === 'daily' ? '#' + r.day : '(practice)'}: ${m.toLocaleString()} m\n` +
        r.picks.map(pk => EMOJI[pk.tier]).join('') + '\n' + location.href.split('?')[0];
      const ok = () => { $('toast').textContent = 'Copied!'; setTimeout(() => $('toast').textContent = '', 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, () => prompt('Copy your result:', text));
      else prompt('Copy your result:', text);
    };
  }

  // ---------- logbook ----------
  function renderGuide() {
    if (!$('guideList')) return;
    const reveal = $('studyMode') && $('studyMode').checked;
    const total = PROMPTS.reduce((n, p) => n + p.entries.length, 0);
    const found = PROMPTS.reduce((n, p) => n + foundIn(p).length, 0);
    if ($('guideProgress')) $('guideProgress').textContent = `${found.toLocaleString()} of ${total.toLocaleString()} answers found.`;
    const groups = TOPICS.length ? TOPICS.map(t => [t.name, PROMPTS.filter(p => p.topic === t.id)]) : [['', PROMPTS]];
    const loose = PROMPTS.filter(p => TOPICS.length && !TOPICS.some(t => t.id === p.topic));
    if (loose.length) groups.push(['Other', loose]);
    const open = new Set([...document.querySelectorAll('#guideList details[open]')].map(d => d.dataset.id));
    $('guideList').innerHTML = groups.map(([name, ps]) => (name ? `<h3>${name}</h3>` : '') + ps.map(p => {
      const f = foundIn(p).length, pct = Math.round(f / p.entries.length * 100);
      return `<details class="g-prompt" data-id="${p.id}"${open.has(p.id) ? ' open' : ''}><summary><span class="g-q">${esc(p.q)}</span>` +
        `<span class="g-count">${f} of ${p.entries.length}</span><span class="g-bar" aria-hidden="true"><i style="width:${pct}%"></i></span></summary>` +
        `<div class="g-body">${answerList(p, reveal)}</div></details>`;
    }).join('')).join('');
  }

  $('form').addEventListener('submit', e => { e.preventDefault(); submit(false); });
  $('passBtn').addEventListener('click', () => { $('answer').value = ''; submit(false); });
  $('dailyBtn').addEventListener('click', () => start('daily'));
  $('practiceBtn').addEventListener('click', () => start('practice'));
  $('againBtn').addEventListener('click', () => start('practice'));
  on('guideBtn', 'click', () => { show('guide'); renderGuide(); });
  on('guideBack', 'click', () => show('intro'));
  on('studyMode', 'change', renderGuide);
  document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', () => show('intro')));
  // Enter moves on early. preventDefault stops the same keypress from submitting the next prompt blank.
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && locked && run && !$('play').classList.contains('hidden') && e.target.id !== 'nextBtn') { e.preventDefault(); advance(); }
  });

  renderLog();
  // for pages and tests
  window.__dd = { match, PROMPTS, show, dailySet, dayNum, log, norm };
})();
