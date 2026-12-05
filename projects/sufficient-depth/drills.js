// Sufficient Depth drills: ten-card rounds from window.SD_DECKS (decks.js), with a "why" after every card.
// Every card is remembered. Misses go to a review pile until they're answered right twice in a row,
// rounds favor missed and unseen cards, and the start screen shows accuracy per skill with a suggestion.
(() => {
  const DECKS = window.SD_DECKS, ORDER = Object.keys(DECKS);
  const GROUPS = [...new Set(ORDER.map(k => DECKS[k].group))];
  const ROUND = 10, BEST_KEY = 'sufficientdepth-drills', CARD_KEY = 'sufficientdepth-cards';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const hash = s => { let h = 5381; for (const ch of s) h = ((h << 5) + h + ch.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };

  // A stable id from deck and text, so editing the order of a deck doesn't scramble anyone's history.
  const ALL = ORDER.flatMap(k => DECKS[k].cards.map(c => ({ ...c, deck: k, id: k + ':' + hash(c.s || c.parts.join(' ')) })));
  let hist = load(CARD_KEY, {});

  function stats(k) {
    let n = 0, r = 0, seen = 0, missed = 0;
    const cs = ALL.filter(c => c.deck === k);
    for (const c of cs) { const h = hist[c.id]; if (!h) continue; seen++; n += h.n; r += h.r; if (h.miss) missed++; }
    return { total: cs.length, seen, n, r, pct: n ? Math.round(r / n * 100) : null, missed };
  }
  const missedCards = () => ALL.filter(c => hist[c.id] && hist[c.id].miss);
  const statLine = s => s.n ? `${s.pct}% right, ${s.seen} of ${s.total} cards seen` : `${s.total} cards, not tried yet`;

  function suggestion() {
    const st = ORDER.map(k => [k, stats(k)]);
    const tried = st.filter(([, s]) => s.n >= 5).sort((a, b) => a[1].pct - b[1].pct);
    const untried = st.find(([, s]) => !s.n);
    if (tried.length && tried[0][1].pct < 80) return [tried[0][0], `${DECKS[tried[0][0]].name} is your lowest right now, at ${tried[0][1].pct}%.`];
    if (untried) return [untried[0], `You haven't tried ${DECKS[untried[0]].name} yet.`];
    if (tried.length) return [tried[0][0], `Everything is above 80%. ${DECKS[tried[0][0]].name} is still your lowest, at ${tried[0][1].pct}%.`];
    return [ORDER[0], ''];
  }

  // ---------- start screen: skills at a glance ----------
  function renderSkills() {
    const el = $('skills'); if (!el) return;
    hist = load(CARD_KEY, {});
    const [next, why] = suggestion(), miss = missedCards().length;
    el.innerHTML = GROUPS.map(g => `<h3>${g}</h3><ul class="skill-list">` + ORDER.filter(k => DECKS[k].group === g).map(k => {
      const s = stats(k);
      return `<li><button class="skill" data-deck="${k}"><span class="sk-name">${DECKS[k].name}</span>` +
        `<span class="sk-num">${s.n ? s.pct + '%' : 'New'}</span><span class="sk-bar" aria-hidden="true"><i style="width:${s.pct || 0}%"></i></span>` +
        `<span class="sk-sub">${statLine(s)}</span></button></li>`;
    }).join('') + '</ul>').join('') +
      `<p class="suggest">${why} <button class="linkish" data-deck="${next}">Start ${esc(DECKS[next].name)}</button></p>` +
      (miss ? `<button class="btn" id="reviewBtn">Review ${miss} missed card${miss === 1 ? '' : 's'}</button>` : '');
    el.querySelectorAll('[data-deck]').forEach(b => b.addEventListener('click', () => open(b.dataset.deck)));
    if ($('reviewBtn')) $('reviewBtn').addEventListener('click', () => open('review'));
  }

  const POCKET = `<details class="pocket"><summary>Pocket guide: conditionals and negations</summary>
    <h4>Translating conditionals</h4>
    <table><tbody>
      <tr><td>If A, then B</td><td>A → B</td></tr>
      <tr><td>A only if B</td><td>A → B</td></tr>
      <tr><td>Only B are A</td><td>A → B</td></tr>
      <tr><td>The only A are B</td><td>A → B</td></tr>
      <tr><td>All A are B. Every A is B.</td><td>A → B</td></tr>
      <tr><td>A requires B. B is necessary for A.</td><td>A → B</td></tr>
      <tr><td>Without B, no A</td><td>A → B</td></tr>
      <tr><td>No A are B</td><td>A → not B</td></tr>
      <tr><td>A unless B</td><td>not B → A</td></tr>
      <tr><td>A if and only if B</td><td>A ↔ B</td></tr>
    </tbody></table>
    <p>Valid: the contrapositive. Flip and negate, so A → B gives not B → not A.<br>Invalid: the reversal (B → A) and the negation (not A → not B).</p>
    <h4>Negating</h4>
    <table><tbody>
      <tr><td>All</td><td>Not all. One exception is enough.</td></tr>
      <tr><td>Some, at least one</td><td>None</td></tr>
      <tr><td>Most</td><td>Half or fewer</td></tr>
      <tr><td>None, never</td><td>At least one, at least once</td></tr>
      <tr><td>A and B</td><td>Not A, or not B</td></tr>
      <tr><td>A or B</td><td>Not A, and not B</td></tr>
      <tr><td>If A, then B</td><td>A can happen without B</td></tr>
    </tbody></table>
  </details>`;

  // ---------- deck menu ----------
  function menu() {
    hist = load(CARD_KEY, {});
    const best = load(BEST_KEY, {}), miss = missedCards().length;
    $('drillStage').innerHTML = `<p class="lede">Ten cards a round, no timer. Every answer comes with the why, and anything you miss comes back in your review pile until you get it right twice.</p>` +
      GROUPS.map(g => `<h3>${g}</h3><ul class="deck-list">` + ORDER.filter(k => DECKS[k].group === g).map(k => {
        const s = stats(k);
        return `<li><button class="deck" data-deck="${k}"><span class="dk-name">${DECKS[k].name}</span>` +
          `<span class="dk-sub">${statLine(s)}${best[k] != null ? `. Best round ${best[k]}/${ROUND}` : ''}</span></button></li>`;
      }).join('') + '</ul>').join('') +
      `<div class="row" style="margin-top:18px"><button class="btn" data-deck="mix">All six, mixed</button>` +
      (miss ? `<button class="btn ghost" data-deck="review">Review ${miss} missed</button>` : '') + `</div>` + POCKET;
    $('drillStage').querySelectorAll('[data-deck]').forEach(b => b.addEventListener('click', () => begin(b.dataset.deck)));
  }

  // ---------- a round ----------
  let deck = 'mix', cards = [], i = 0, score = 0, answered = false, t0 = 0, times = [], misses = [], clock = null;

  function open(k) { window.__dd.show('drills'); begin(k); }

  function begin(k) {
    deck = k; hist = load(CARD_KEY, {});
    const pool = k === 'review' ? missedCards() : k === 'mix' ? ALL : ALL.filter(c => c.deck === k);
    if (!pool.length) return menu();
    // missed cards first, then ones not seen yet, then the rest
    const tier = c => (hist[c.id] && hist[c.id].miss) ? 0 : !hist[c.id] ? 1 : 2;
    const pick = [0, 1, 2].flatMap(t => shuffle(pool.filter(c => tier(c) === t))).slice(0, ROUND);
    cards = shuffle(pick); i = 0; score = 0; times = []; misses = [];
    card();
  }

  const label = () => deck === 'review' ? 'Review pile' : deck === 'mix' ? 'Mixed' : DECKS[deck].name;

  function card() {
    answered = false;
    const c = cards[i], d = DECKS[c.deck], sentence = d.kind === 'sentence';
    const opts = sentence ? c.parts : shuffle([c.right, ...c.wrong]);
    const right = sentence ? c.parts[c.right] : c.right;
    $('drillStage').innerHTML = `<div class="drill-hud"><span>Card <b>${i + 1}</b> of ${cards.length}</span><span>${esc(label())}</span><span><b>${score}</b> right <span class="clock" id="drillClock">0:00</span></span></div>` +
      (deck === 'mix' || deck === 'review' ? `<p class="drill-kind">${esc(d.name)}</p>` : '') +
      (sentence ? `<p class="drill-ask first">${d.ask}</p>` : `<p class="drill-s">${esc(c.s)}</p><p class="drill-ask">${d.ask}</p>`) +
      `<div class="opts${sentence ? ' sentences' : ''}">${opts.map((o, k) => `<button class="opt" data-k="${k}"><span class="key">${k + 1}</span><span>${esc(o)}</span></button>`).join('')}</div>` +
      `<div class="drill-why" id="drillWhy" aria-live="polite"></div>`;
    $('drillStage').querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => choose(b, opts[+b.dataset.k] === right, opts, right)));
    t0 = performance.now();
    clearInterval(clock);
    clock = setInterval(() => { const s = Math.floor((performance.now() - t0) / 1000); if ($('drillClock')) $('drillClock').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000);
    window.scrollTo({ top: 0 });
  }

  function choose(btn, ok, opts, right) {
    if (answered) return;
    answered = true;
    clearInterval(clock);
    times.push(performance.now() - t0);
    const c = cards[i];
    const h = hist[c.id] || { n: 0, r: 0, streak: 0, miss: false };
    const wasMissed = h.miss;
    h.n++; if (ok) { h.r++; h.streak++; h.miss = wasMissed && h.streak < 2; } else { h.streak = 0; h.miss = true; }
    hist[c.id] = h; save(CARD_KEY, hist);
    if (ok) score++; else misses.push(c);
    $('drillStage').querySelectorAll('.opt').forEach(b => { b.disabled = true; if (opts[+b.dataset.k] === right) b.classList.add('right'); });
    if (!ok) btn.classList.add('wrong');
    const note = ok && wasMissed ? (h.miss ? ' One more right answer clears it from your review pile.' : ' Cleared from your review pile.') : !ok ? ' This one goes in your review pile.' : '';
    $('drillWhy').innerHTML = `<p><b>${ok ? 'Right.' : 'Not quite.'}</b> ${esc(c.why)}<span class="pile">${note}</span></p>` +
      `<button class="btn" id="drillNext">${i + 1 < cards.length ? 'Next card' : 'Finish'}</button>`;
    $('drillNext').addEventListener('click', () => { i++; i < cards.length ? card() : done(); });
    $('drillNext').focus({ preventScroll: true });
  }

  function done() {
    const best = load(BEST_KEY, {}), prev = best[deck];
    const full = cards.length === ROUND && deck !== 'review';
    if (full && (prev == null || score > prev)) { best[deck] = score; save(BEST_KEY, best); }
    const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length / 1000) : 0;
    const pct = score / cards.length;
    const line = pct === 1 ? 'Clean sweep.' : pct >= .8 ? 'Strong. Run it again to lock it in.' : pct >= .5 ? 'Getting there. The explanations are where the points are.' : 'Worth another round. Read each why slowly.';
    const left = missedCards().length;
    const revisit = misses.map(c => {
      const d = DECKS[c.deck];
      const stem = d.kind === 'sentence' ? c.parts.join(' ') : c.s;
      const ans = d.kind === 'sentence' ? c.parts[c.right] : c.right;
      return `<li><p class="rv-s">${esc(stem)}</p><p><b>${esc(ans)}</b></p><p class="rv-why">${esc(c.why)}</p></li>`;
    }).join('');
    $('drillStage').innerHTML = `<p class="drill-score">${score} of ${cards.length}</p>` +
      `<p class="lede">${line} ${avg < 1 ? 'Under a second' : `About ${avg} second${avg === 1 ? '' : 's'}`} a card.${full && prev != null && score > prev ? ' New best for this deck.' : ''}</p>` +
      `<div class="row"><button class="btn" id="drillAgain">Another round</button>` +
      (left ? `<button class="btn ghost" id="drillReview">Review ${left} missed</button>` : '') +
      `<button class="btn ghost" id="drillMenu">Pick a deck</button></div>` +
      (revisit ? `<h3>Worth another look</h3><ul class="revisit">${revisit}</ul>` : '');
    $('drillAgain').addEventListener('click', () => begin(deck === 'review' && !left ? 'mix' : deck));
    $('drillMenu').addEventListener('click', menu);
    if ($('drillReview')) $('drillReview').addEventListener('click', () => begin('review'));
    window.scrollTo({ top: 0 });
  }

  document.addEventListener('keydown', e => {
    if ($('drills').classList.contains('hidden') || answered || e.metaKey || e.ctrlKey) return;
    const n = parseInt(e.key, 10), opts = $('drillStage').querySelectorAll('.opt');
    if (n >= 1 && n <= opts.length) opts[n - 1].click();
  });
  document.addEventListener('dd:screen', e => { if (e.detail.id === 'intro') renderSkills(); else if (e.detail.id !== 'drills') clearInterval(clock); });

  $('drillsBtn').addEventListener('click', () => { window.__dd.show('drills'); menu(); });
  renderSkills();
  window.__drills = { DECKS, ALL, stats, renderSkills };
})();
