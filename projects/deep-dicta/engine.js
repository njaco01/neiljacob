// Shared rare-answer dive engine (Deep Dicta, Sufficient Depth).
// Each page sets window.DD_CONFIG and loads its own data.js before this file.
  (() => {
    const CFG = window.DD_CONFIG || { key: 'deepdicta', name: 'Deep Dicta', epoch: '2026-12-04' };
    const TIERS = window.DD_TIERS, SECONDS = 25, ROUNDS = 7, EMOJI = ['⬛', '⬜', '🟦', '🟩', '🟪', '🟧', '🟨'];
    const $ = id => document.getElementById(id);

    // ---------- answer matching ----------
    function norm(s) {
      return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/&/g, ' and ').replace(/['’`.]/g, '').replace(/[^a-z0-9]+/g, ' ')
        .replace(/\b(v|vs|versus)\b/g, ' ').replace(/\s+/g, ' ').trim()
        .replace(/^(the|a|an|chief justice|justice|judge)\s+/, '').trim();
    }
    const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth',
      'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth',
      'nineteenth', 'twentieth', 'twenty first', 'twenty second', 'twenty third', 'twenty fourth', 'twenty fifth',
      'twenty sixth', 'twenty seventh'];
    const suffix = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

    // Build entries: [{display, aliases[], tier}]
    const PROMPTS = window.DD_PROMPTS.map(p => {
      const entries = [];
      if (p.amendments) {
        p.amendments.forEach((list, i) => list.forEach(n => entries.push({
          display: suffix(n) + ' Amendment', tier: i + 1,
          aliases: [String(n), suffix(n), ORD[n]].map(norm),
        })));
      } else {
        p.tiers.forEach((str, i) => str.split(';').forEach(e => {
          const parts = e.split('|').map(x => x.trim()).filter(Boolean);
          if (!parts.length) return;
          const [display, def] = parts[0].split('::').map(x => x.trim());
          parts[0] = display;
          entries.push({ display, def: def || '', tier: i + 1, aliases: [...new Set(parts.map(norm))] });
        }));
      }
      return { id: p.id, q: p.q, entries, amend: !!p.amendments };
    });

    function lev(a, b) {
      if (Math.abs(a.length - b.length) > 2) return 9;
      const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
      for (let j = 1; j <= b.length; j++) d[0][j] = j;
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      return d[a.length][b.length];
    }

    function match(prompt, raw) {
      let s = norm(raw);
      if (!s) return null;
      if (prompt.amend) s = s.replace(/\b(amendment|amend|to|of|constitution|us)\b/g, ' ').replace(/\s+/g, ' ').trim();
      const E = prompt.entries;
      // 1) exact
      for (const e of E) if (e.aliases.includes(s)) return e;
      // 2) answer starts with a known alias ("miranda arizona 1966")
      let best = null, bestLen = 0;
      for (const e of E) for (const a of e.aliases)
        if (a.length >= 3 && s.startsWith(a + ' ') && a.length > bestLen) { best = e; bestLen = a.length; }
      if (best) return best;
      // 3) last word matches a one-word alias ("justice ruth ginsburg")
      const last = s.split(' ').pop();
      if (last.length >= 4) for (const e of E) if (e.aliases.includes(last)) return e;
      // 4) small typos
      for (const e of E) for (const a of e.aliases) {
        const tol = a.length >= 9 ? 2 : a.length >= 5 ? 1 : 0;
        if (tol && lev(s, a) <= tol) return e;
      }
      return null;
    }

    // ---------- daily selection (same prompts for everyone, keyed to New York date) ----------
    const nyDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date()); // YYYY-MM-DD
    const dayNum = Math.floor((Date.parse(nyDate) - Date.parse(CFG.epoch)) / 864e5) + 1;
    function seeded(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
    function shuffle(arr, rnd) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

    const store = {
      get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
      set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    };
    const DAILY_KEY = CFG.key + '-' + nyDate;

    // ---------- UI ----------
    $('tierList').innerHTML = TIERS.slice(1).map(t =>
      `<li><span class="dot" style="background:${t.color}"></span>${t.name}<span class="pts">+${t.pts * 10} m</span></li>`).join('');

    const done = store.get(DAILY_KEY);
    $('dailyNote').textContent = done ? `You've already dived today (#${dayNum}). Tap Today's Dive to see your result, or practice.` : `Dive #${dayNum}. New prompts every day at midnight New York time.`;

    let run = null, timerId = null, deadline = 0, locked = false;

    function show(id) { ['intro', 'play', 'results'].forEach(x => $(x).classList.toggle('hidden', x !== id)); window.scrollTo(0, 0); }

    function start(mode) {
      if (mode === 'daily' && store.get(DAILY_KEY)) return showResults(store.get(DAILY_KEY));
      const rnd = mode === 'daily' ? seeded(dayNum * 7919 + 17) : Math.random;
      run = { mode, prompts: shuffle(PROMPTS, rnd).slice(0, ROUNDS), i: 0, picks: [], total: 0 };
      show('play');
      nextPrompt();
    }

    function nextPrompt() {
      const p = run.prompts[run.i];
      $('qnum').textContent = run.i + 1;
      $('prompt').textContent = p.q;
      $('answer').value = '';
      $('answer').disabled = false; $('submitBtn').disabled = false; $('passBtn').disabled = false;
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

    function submit(timeUp) {
      if (locked) return;
      locked = true;
      clearInterval(timerId);
      const p = run.prompts[run.i];
      const raw = $('answer').value.trim();
      const hit = raw ? match(p, raw) : null;
      const tier = hit ? hit.tier : 0;
      const pts = tier ? TIERS[tier].pts : 0;
      run.total += pts;
      run.picks.push({ id: p.id, raw, display: hit ? hit.display : null, def: hit ? hit.def : '', tier, pts });
      $('answer').disabled = true; $('submitBtn').disabled = true; $('passBtn').disabled = true;

      let html;
      if (hit) {
        const t = TIERS[tier];
        html = `<span class="verdict" style="background:${t.color}22;border:1px solid ${t.color};color:${t.color}">${t.name} · ${hit.display} · +${pts * 10} m</span>` +
          (hit.def ? `<div class="small" style="margin-top:8px">${hit.def}</div>` : '');
      } else if (raw) {
        html = `<span class="verdict" style="border:1px solid #7c8a96;color:#c9d6de">Not in the record · +0 m</span><div class="small" style="margin-top:6px">If you think "${escapeHtml(raw)}" should count, it might just be one we haven't added yet.</div>`;
      } else {
        html = `<span class="verdict" style="border:1px solid #7c8a96;color:#c9d6de">${timeUp ? "Time's up" : 'Passed'} · +0 m</span>`;
      }
      $('feedback').innerHTML = html;
      updateDepth();
      setTimeout(() => {
        run.i++;
        if (run.i < ROUNDS) nextPrompt(); else finish();
      }, hit && hit.def ? 2600 : hit ? 1500 : 1900);
    }

    function updateDepth() {
      const m = run.total * 10;
      $('depth').textContent = m.toLocaleString() + ' m';
      $('diver').style.left = Math.min(100, m / 70) + '%';
    }

    function zoneFor(m) {
      if (m >= 6000) return 'Hadal Zone. Cert granted.';
      if (m >= 4000) return 'Abyssal Zone. Law review material.';
      if (m >= 2000) return 'Midnight Zone. Solid footnotes.';
      if (m >= 800)  return 'Twilight Zone. Getting somewhere.';
      if (m >= 200)  return 'Sunlight Zone. Still in the shallows.';
      return 'Wading. Everyone said that one too.';
    }

    function finish() {
      const result = { mode: run.mode, day: dayNum, total: run.total, picks: run.picks };
      if (run.mode === 'daily') store.set(DAILY_KEY, result);
      showResults(result);
    }

    function escapeHtml(s) { return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

    function showResults(r) {
      show('results');
      const m = r.total * 10;
      $('resultLabel').textContent = r.mode === 'daily' ? `Daily Dive #${r.day}` : 'Practice Dive';
      $('finalDepth').textContent = m.toLocaleString() + ' m';
      $('zone').textContent = zoneFor(m);
      $('answers').innerHTML = r.picks.map(pk => {
        const p = PROMPTS.find(x => x.id === pk.id);
        const deep = p.entries.filter(e => e.tier >= 5);
        const picks2 = shuffle(deep, Math.random).slice(0, 2);
        const ex = picks2.map(e => `<b>${e.display}</b>` + (e.def ? ` (${e.def})` : '')).join('; ');
        const t = TIERS[pk.tier];
        const badge = t ? `<span style="color:${t.color}">${t.name} +${pk.pts * 10} m</span>` : `<span class="small">+0 m</span>`;
        const said = pk.display || (pk.raw ? escapeHtml(pk.raw) + ' (not in the record)' : '(no answer)');
        const own = pk.display && pk.def ? `<div class="deeper">${pk.def}</div>` : '';
        return `<li><div class="q">${p.q}</div><div class="a"><span>${said}</span>${badge}</div>${own}` +
               (ex ? `<div class="deeper">Deeper cuts: ${ex}</div>` : '') + `</li>`;
      }).join('');
      $('shareBtn').onclick = () => {
        const text = `${CFG.name} ${r.mode === 'daily' ? '#' + r.day : '(practice)'}: ${m.toLocaleString()} m\n` +
          r.picks.map(pk => EMOJI[pk.tier]).join('') + '\n' + location.href.split('?')[0];
        const ok = () => { $('toast').textContent = 'Copied!'; setTimeout(() => $('toast').textContent = '', 2000); };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, () => prompt('Copy your result:', text));
        else prompt('Copy your result:', text);
      };
    }

    $('form').addEventListener('submit', e => { e.preventDefault(); submit(false); });
    $('passBtn').addEventListener('click', () => { $('answer').value = ''; submit(false); });
    $('dailyBtn').addEventListener('click', () => start('daily'));
    $('practiceBtn').addEventListener('click', () => start('practice'));
    $('againBtn').addEventListener('click', () => start('practice'));

    // expose for testing
    window.__dd = { match, PROMPTS };
  })();
