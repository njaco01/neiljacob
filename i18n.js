/* Spanish versions. Pages stay written in English; this swaps the text for the matching line in es/<page>.js.
   Turn it on with ?lang=es or the switch at the top of a page (remembered on this device).
   A line with no translation stays in English, so nothing breaks when a page changes: see CLAUDE.md for how to check for gaps.
   In a translation, {0} is a value filled in by the page, {1?s} prints "s" only when value 1 isn't empty, and {2*} marks
   the user's own words, which are never translated. A line is either all Spanish or left in English, never a mix.
   Add data-i18n="off" to anything that should stay in English (the user's own text, a draft for a lawyer). */
(() => {
  const me = document.currentScript, page = me.dataset.page, root = me.src.replace(/i18n\.js.*$/, ''), v = (me.src.match(/\?.*$/) || [''])[0];
  const q = new URLSearchParams(location.search).get('lang');
  let lang = q === 'es' || q === 'en' ? q : '';
  try { if (lang) localStorage.setItem('lang', lang); else lang = localStorage.getItem('lang') || 'en'; } catch (e) { lang = lang || 'en'; }
  const es = lang === 'es';
  const REVIEWED = [];   // pages whose Spanish a fluent speaker has approved, like 'claim-deadlines'
  window.tr = s => s;

  /* ---------- the switch ---------- */
  function addSwitch() {
    const a = document.createElement('a');
    a.className = 'lang-switch no-print'; a.dataset.i18n = 'off';
    a.textContent = es ? 'English' : 'En español'; a.lang = a.hreflang = es ? 'en' : 'es';
    const u = new URL(location.href); u.searchParams.set('lang', es ? 'en' : 'es'); a.href = u.search + u.hash;
    const back = document.querySelector('.tool .back, .wrap > .back, a.back'), nav = document.querySelector('.hero-links');
    if (nav) nav.append(a); else if (back) back.after(a); else return;
    if (!es) return;
    // Shown until a fluent speaker has read the page. To take it down for reviewed pages, add their names to REVIEWED.
    const n = document.createElement('p'), en = document.createElement('a'), h = document.querySelector(nav ? '#projects .section-title' : 'h1');
    n.className = 'lang-note'; n.dataset.i18n = 'off';
    const b = document.createElement('b'), tool = document.body.classList.contains('tool'), pending = !REVIEWED.includes(page);
    if (pending) { b.textContent = 'Traducción en revisión.'; n.append(b, ' Todavía no la ha revisado una persona con dominio del español, así que puede tener errores. Si algo no queda claro, guíese por la '); en.href = a.href; en.textContent = 'versión en inglés'; en.hreflang = 'en'; n.append(en, '.'); }
    if (tool) n.append(' Las leyes y los formularios enlazados están en inglés.');
    if (h && n.textContent) h.after(n);
  }
  const ready = f => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', f) : f();
  if (!es) { ready(addSwitch); return; }
  document.documentElement.lang = 'es';

  /* ---------- looking lines up ---------- */
  const exact = new Map(), lower = new Map(), pats = [];   // lower: words that show up in either case
  const MON = { jan: 'enero', feb: 'febrero', mar: 'marzo', apr: 'abril', may: 'mayo', jun: 'junio', jul: 'julio', aug: 'agosto', sep: 'septiembre', oct: 'octubre', nov: 'noviembre', dec: 'diciembre' };
  const DAY = { Mon: 'lunes', Tue: 'martes', Wed: 'miércoles', Thu: 'jueves', Fri: 'viernes', Sat: 'sábado', Sun: 'domingo' };
  const M = '(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
  const RX = { full: new RegExp(`(?:\\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun), )?\\b${M}\\.? (\\d{1,2}), (\\d{4})\\b`, 'g'), my: new RegExp(`^${M} (\\d{4})$`) };
  const dates = s => s.replace(RX.full, (m, w, a, d, y) => `${w ? DAY[w] + ', ' : ''}${+d} de ${MON[a.slice(0, 3).toLowerCase()]} de ${y}`).replace(RX.my, (m, a, y) => `${MON[a.slice(0, 3).toLowerCase()]} de ${y}`);
  const norm = s => s.replace(/\s+/g, ' ').trim();
  function load(list) {
    for (const [en, sp] of list) {
      if (!/\{\d+\}/.test(en)) { if (!exact.has(en)) exact.set(en, sp); if (/^[a-z]/.test(en)) lower.set(en.toLowerCase(), sp); continue; }
      const ids = []; const src = en.split(/\{(\d+)\}/).map((p, i) => i % 2 ? (ids.push(p), '(.*?)') : p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('');
      pats.push({ re: new RegExp(`^${src}$`), ids, sp, free: new Set([...sp.matchAll(/\{(\d+)\*\}/g)].map(x => x[1])), w: en.replace(/\{\d+\}/g, '').replace(/[^a-z]/gi, '').length });
    }
    pats.sort((a, b) => b.w - a.w);
  }
  const BREAK = /[.!?]”? ["“(]?[A-Z$\d]/;                    // a sentence ends and another begins
  const PLAIN = /^[\s\d.,:;$%£°()\/+×#-]*(?:st|nd|rd|th|M|K|x|s)?$|^[A-Z]$|^(?=.*\d)[A-Z\d\/-]{1,8}$/;  // numbers, money, percentages, apartment numbers
  // Fill in a matched pattern. Gives up (null) rather than mixing two languages in one line.
  function fill(p, m, deep) {
    const val = {};
    for (let i = 0; i < p.ids.length; i++) {
      const id = p.ids[i], v = m[i + 1];
      if (p.free.has(id) || !v || PLAIN.test(v)) { val[id] = (v || '').replace(/^(\d+)(st|nd|rd|th)$/, '$1'); continue; }
      const t = deep > 4 ? null : look(v, deep + 1);
      if (t != null) val[id] = v.match(/^\s*/)[0] + t + v.match(/\s*$/)[0];
      else if (p.w < 9 || BREAK.test(v) || /(^|[\s(])[a-z]{3,}/.test(v)) return null;  // lowercase words left over are English
      else val[id] = v;                                     // a name or address: leave it
    }
    return p.sp.replace(/\{(\d+)\?([^}]*)\}/g, (x, id, s) => val[id] ? s : '').replace(/\{(\d+)\*?\}/g, (x, id) => val[id] ?? '');
  }
  function whole(s, deep) {
    if (exact.has(s)) return exact.get(s);
    const lc = lower.get(s.toLowerCase()); if (lc) return s === s.toUpperCase() && s.length > 3 ? lc.toUpperCase() : /^[A-Z]/.test(s) ? lc[0].toUpperCase() + lc.slice(1) : lc;
    if (deep > 5) return null;
    for (const p of pats) { const m = s.match(p.re); if (m) { const t = fill(p, m, deep); if (t != null) return t; } }
    return null;
  }
  const list = (n, sep, deep) => { if (!n.includes(sep)) return null; const l = n.split(sep).map(x => whole(x, deep + 1)); return l.every(x => x != null) ? l.join(sep) : null; };
  function look(s, deep = 0) {
    const n = norm(s); if (!n || !/[A-Za-z]/.test(n)) return null;
    if (exact.has(n)) return exact.get(n);
    // several sentences: translate each, but only if every one is known
    const parts = n.replace(/([.!?]”?) (?=["“(]?[A-Z$\d¿_])/g, '$1\u0001').split('\u0001');
    if (parts.length > 1) {
      const from = i => {
        if (i === parts.length) return [];
        for (let j = i + 1; j <= parts.length; j++) {
          if (j - i === parts.length) break;
          const hit = whole(parts.slice(i, j).join(' '), deep); if (hit == null) continue;
          const rest = from(j); if (rest) return [hit, ...rest];
        }
        return null;
      };
      const all = from(0); if (all) return all.join(' ');
    }
    let t = whole(n, deep) ?? list(n, ', ', deep) ?? list(n, '; ', deep); if (t != null) return t;
    // two known pieces run together, like " and any renewal of it" + ", up to a total of $500"
    for (let i = n.indexOf(', '); i > 0; i = n.indexOf(', ', i + 1)) { const l = whole(n.slice(0, i), deep), r = l != null && whole(n.slice(i), deep); if (l != null && r != null) return l + r; }
    // a known phrase wrapped in punctuation, like ": which laws apply."
    const w = n.match(/^([:;,.(]?\s*)(.+?)([.:;,)]?)$/);
    if (w && (w[1] || w[3])) { t = whole(w[2], deep) ?? (w[1].trim() ? whole(w[1] + w[2], deep) : null); if (t != null) return exact.has(w[2]) || !w[1].trim() ? w[1] + t + w[3] : t + w[3]; }
    // a bare date, or one that starts a line of the user's own notes; never a date inside an English sentence
    const d = dates(n); return d !== n && (!/[A-Za-z]/.test(n.replace(RX.full, '').replace(RX.my, '')) || new RegExp(`^${M}\\.? \\d{1,2}, \\d{4}[:,]`).test(n)) ? d : null;
  }
  function keep(s) { const t = look(s); return t == null ? s : s.match(/^\s*/)[0] + t + s.match(/\s*$/)[0]; }
  window.tr = s => String(s).split('\n').map(x => keep(x)).join('\n');

  /* ---------- swapping text on the page ---------- */
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'], done = new WeakMap();
  const off = el => { if (!el || el.closest('script,style,textarea,[contenteditable]')) return true; const c = el.closest('[data-i18n]'); return !!c && c.dataset.i18n === 'off'; };
  function text(n) {
    if (done.get(n) === n.nodeValue || off(n.parentElement)) return;
    const t = keep(n.nodeValue); done.set(n, t); if (t !== n.nodeValue) n.nodeValue = t;
  }
  function attrs(el) { if (off(el) && !el.matches('textarea')) return; for (const a of ATTRS) { const x = el.getAttribute(a); if (x) { const t = look(x); if (t != null && t !== x) el.setAttribute(a, t); } } }
  function walk(node) {
    if (node.nodeType === 3) return text(node);
    if (node.nodeType !== 1 || node.matches('script,style')) return;
    if (node.matches('option') && !node.hasAttribute('value')) node.setAttribute('value', node.textContent);  // keep saved answers in one language
    attrs(node); node.childNodes.forEach(walk);
  }
  window.__es = { exact, pats, look };
  function start() {
    load((window.ES || {})[page] || []); load((window.ES || {}).shared || []);
    document.title = keep(document.title);
    const d = document.querySelector('meta[name=description]'); if (d) d.content = keep(d.content);
    walk(document.body); addSwitch();
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === 'characterData') text(m.target);
      else if (m.type === 'attributes') attrs(m.target);
      else m.addedNodes.forEach(walk);
    })).observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATTRS });
    new MutationObserver(() => { const t = keep(document.title); if (t !== document.title) document.title = t; }).observe(document.querySelector('title'), { childList: true });
    document.documentElement.classList.remove('es-wait');
  }
  // load the words before the page paints, so English doesn't flash first
  const st = document.createElement('style'); st.textContent = '.es-wait body { visibility: hidden; }'; document.head.append(st);
  document.documentElement.classList.add('es-wait');
  setTimeout(() => document.documentElement.classList.remove('es-wait'), 2500);
  const go = () => ready(start);
  const s = document.createElement('script'); s.src = `${root}es/${page}.js${v}`; s.onload = go; s.onerror = go; document.head.append(s);
})();
