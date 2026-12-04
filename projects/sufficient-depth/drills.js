// Sufficient Depth drills: quick conditional-logic reps with an explanation after every card.
// Three decks. Each card has one right answer; `why` is shown after the pick.
(() => {
  const DECKS = {
    necessary: {
      name: 'Find the necessary condition',
      ask: 'Which part is the necessary condition?',
      cards: [
        { s: 'You can vote only if you are registered.', right: 'being registered', wrong: ['voting'], why: "'Only if' introduces the necessary condition. Voting requires registration." },
        { s: 'If the bakery is open, the lights are on.', right: 'the lights being on', wrong: ['the bakery being open'], why: "'If' introduces the sufficient condition, so the other part is necessary." },
        { s: 'The play will be canceled unless it stops raining.', right: 'it stopping raining', wrong: ['the play being canceled'], why: "The 'unless' part is necessary. Negate the rest: if the play isn't canceled, it stopped raining." },
        { s: 'Every member of the choir can read music.', right: 'reading music', wrong: ['being in the choir'], why: "'Every' introduces the sufficient condition. Choir member → reads music." },
        { s: 'Getting the grant requires a letter of support.', right: 'a letter of support', wrong: ['getting the grant'], why: "What follows 'requires' is necessary." },
        { s: "Without a permit, you can't build a deck.", right: 'a permit', wrong: ['building a deck'], why: "'Without' introduces the necessary condition. Build a deck → permit." },
        { s: 'The only students who passed were the ones who attended the review session.', right: 'attending the review session', wrong: ['passing'], why: "'The only' introduces the sufficient condition (passing). The other part is necessary." },
        { s: 'Only licensed drivers may rent a car.', right: 'being a licensed driver', wrong: ['renting a car'], why: "Plain 'only' introduces the necessary condition. Rent → licensed." },
        { s: 'Whenever the river floods, the road closes.', right: 'the road closing', wrong: ['the river flooding'], why: "'Whenever' introduces the sufficient condition." },
        { s: 'A strong economy depends on stable prices.', right: 'stable prices', wrong: ['a strong economy'], why: "What follows 'depends on' is necessary." },
        { s: 'To win the case, the firm must find the email.', right: 'finding the email', wrong: ['winning the case'], why: "'To do A, you must do B' makes B necessary." },
        { s: 'No one gets dessert until they finish dinner.', right: 'finishing dinner', wrong: ['getting dessert'], why: "'Not A until B' makes B necessary for A, much like 'unless'." },
        { s: 'Anyone who skips practice will sit out the game.', right: 'sitting out the game', wrong: ['skipping practice'], why: "'Anyone who' introduces the sufficient condition." },
        { s: 'The bridge is safe only when the inspection is current.', right: 'a current inspection', wrong: ['the bridge being safe'], why: "'Only when' works like 'only if': it introduces the necessary condition." },
        { s: 'A quorum is essential for a vote.', right: 'a quorum', wrong: ['a vote'], why: "Whatever is 'essential' is necessary." },
        { s: 'Any applicant with a 3.8 GPA gets an interview.', right: 'getting an interview', wrong: ['having a 3.8 GPA'], why: "'Any' introduces the sufficient condition." },
        { s: "The garden won't survive the summer unless someone waters it.", right: 'someone watering it', wrong: ['the garden surviving'], why: "The 'unless' part is necessary. If the garden survives, someone watered it." },
        { s: 'In order to graduate, a student must complete an internship.', right: 'completing an internship', wrong: ['graduating'], why: "'In order to A, must B' makes B necessary." },
        { s: 'If a contract is signed under duress, it is voidable.', right: 'the contract being voidable', wrong: ['signing under duress'], why: "'If' introduces the sufficient condition, so the outcome is necessary." },
        { s: 'Partners vote on a merger only if the managing partner calls a meeting.', right: 'a meeting being called', wrong: ['partners voting'], why: "'Only if' introduces the necessary condition." },
        { s: 'Each exhibit in the gallery is insured.', right: 'being insured', wrong: ['being an exhibit in the gallery'], why: "'Each' introduces the sufficient condition." },
        { s: "A will is valid only if two witnesses sign it.", right: 'two witnesses signing', wrong: ['the will being valid'], why: "'Only if' introduces the necessary condition." },
        { s: 'Being a citizen is a prerequisite for serving on a jury.', right: 'being a citizen', wrong: ['serving on a jury'], why: "A prerequisite is a necessary condition. Serve → citizen." },
        { s: 'Unless the judge grants an extension, the brief is due Friday.', right: 'the judge granting an extension', wrong: ['the brief being due Friday'], why: "The 'unless' part is necessary. If the brief isn't due Friday, the judge granted an extension." },
        { s: 'All of the finalists were law students.', right: 'being a law student', wrong: ['being a finalist'], why: "'All' introduces the sufficient condition." },
      ],
    },
    contra: {
      name: 'Pick what must follow',
      ask: 'Which one must also be true?',
      cards: [
        { s: 'If the store is open, the lights are on.', right: "If the lights aren't on, the store isn't open.", wrong: ['If the lights are on, the store is open.', "If the store isn't open, the lights aren't on."], why: 'The contrapositive flips and negates. The other two are a reversal and a negation.' },
        { s: 'If Maya testifies, the jury will hear about the email.', right: "If the jury doesn't hear about the email, Maya didn't testify.", wrong: ['If the jury hears about the email, Maya testified.', "If Maya doesn't testify, the jury won't hear about the email."], why: 'Flip and negate. Someone else could tell the jury about the email, so the other two fail.' },
        { s: 'Only members can use the pool.', right: "If someone isn't a member, they can't use the pool.", wrong: ['If someone is a member, they can use the pool.', "If someone can't use the pool, they aren't a member."], why: "Use → member. The contrapositive is not member → can't use." },
        { s: 'Every lawyer at the firm passed the bar.', right: "Anyone who didn't pass the bar isn't a lawyer at the firm.", wrong: ['Anyone who passed the bar is a lawyer at the firm.', "Anyone who isn't a lawyer at the firm didn't pass the bar."], why: 'Lawyer at firm → passed. Flip and negate.' },
        { s: 'The motion succeeds only if the judge agrees.', right: "If the judge doesn't agree, the motion fails.", wrong: ['If the judge agrees, the motion succeeds.', "If the motion fails, the judge didn't agree."], why: "Succeeds → judge agrees. Agreement is necessary, not enough on its own." },
        { s: 'Whenever it snows, school closes.', right: "If school doesn't close, it isn't snowing.", wrong: ["If school closes, it's snowing.", "If it isn't snowing, school doesn't close."], why: 'Snow → closed. School can close for other reasons.' },
        { s: "You can't board without a ticket.", right: "If you don't have a ticket, you can't board.", wrong: ['If you have a ticket, you can board.', "If you don't board, you don't have a ticket."], why: "Board → ticket. 'Without' sentences already read like the contrapositive." },
        { s: 'The plan works unless costs rise.', right: "If the plan doesn't work, costs rose.", wrong: ["If the plan works, costs didn't rise.", "If costs rise, the plan doesn't work."], why: "Unless: if costs don't rise, the plan works. Its contrapositive: plan fails → costs rose. Rising costs don't guarantee failure." },
        { s: 'All of the mammals in the study were vaccinated.', right: "Any animal in the study that wasn't vaccinated isn't a mammal.", wrong: ['Every vaccinated animal in the study is a mammal.', "Any animal in the study that isn't a mammal wasn't vaccinated."], why: 'Mammal → vaccinated. Flip and negate.' },
        { s: "If the defendant was in Boston, she couldn't have been at the scene.", right: "If she was at the scene, she wasn't in Boston.", wrong: ["If she wasn't at the scene, she was in Boston.", "If she wasn't in Boston, she was at the scene."], why: 'Boston → not at scene. Negating "not at scene" gives "at scene".' },
        { s: 'The museum gets the grant only if attendance rises.', right: "If attendance doesn't rise, the museum doesn't get the grant.", wrong: ['If attendance rises, the museum gets the grant.', "If the museum doesn't get the grant, attendance didn't rise."], why: 'Grant → attendance rises. Flip and negate.' },
        { s: 'Anyone who reads the brief will spot the error.', right: "Anyone who doesn't spot the error didn't read the brief.", wrong: ['Anyone who spots the error read the brief.', "Anyone who doesn't read the brief won't spot the error."], why: 'Read → spot. Someone could spot it another way.' },
        { s: 'No undergraduates may enter the faculty lounge.', right: "Anyone allowed in the faculty lounge isn't an undergraduate.", wrong: ["Anyone who isn't allowed in the faculty lounge is an undergraduate.", "Anyone who isn't an undergraduate may enter the faculty lounge."], why: "Undergrad → can't enter. Contrapositive: can enter → not an undergrad." },
        { s: 'To qualify for the scholarship, you must have a 3.5 GPA.', right: "If you don't have a 3.5 GPA, you don't qualify.", wrong: ['If you have a 3.5 GPA, you qualify.', "If you don't qualify, you don't have a 3.5 GPA."], why: 'Qualify → 3.5. The GPA is necessary, not sufficient.' },
        { s: 'The deal closes if both boards approve.', right: "If the deal doesn't close, at least one board didn't approve.", wrong: ['If the deal closes, both boards approved.', "If the deal doesn't close, neither board approved."], why: "Negating 'both' gives 'at least one didn't' (De Morgan). 'Neither' goes too far." },
        { s: 'If the witness is credible or the video is clear, the jury will convict.', right: "If the jury doesn't convict, the witness wasn't credible and the video wasn't clear.", wrong: ["If the jury doesn't convict, the witness wasn't credible or the video wasn't clear.", 'If the jury convicts, the witness was credible or the video was clear.'], why: "Negating 'or' gives 'and not' (De Morgan). Either one alone would have triggered a conviction." },
        { s: 'A bill becomes law only if the governor signs it or the legislature overrides a veto.', right: "If the governor doesn't sign it and the legislature doesn't override, the bill doesn't become law.", wrong: ["If the governor doesn't sign it, the bill doesn't become law.", 'If the governor signs it, the bill becomes law.'], why: "Law → sign or override. To block the necessary condition, both routes have to fail." },
        { s: 'Whoever wins the primary will face the incumbent.', right: "Anyone who won't face the incumbent didn't win the primary.", wrong: ['Anyone who faces the incumbent won the primary.', "Anyone who didn't win the primary won't face the incumbent."], why: 'Win → face. Flip and negate.' },
        { s: 'The experiment is valid only when the sample is random.', right: "If the sample isn't random, the experiment isn't valid.", wrong: ['If the sample is random, the experiment is valid.', "If the experiment isn't valid, the sample isn't random."], why: "Valid → random. A random sample alone doesn't make it valid." },
        { s: 'Each tenant who signed the petition attended the meeting.', right: "Any tenant who didn't attend the meeting didn't sign the petition.", wrong: ['Any tenant who attended the meeting signed the petition.', "Any tenant who didn't sign the petition didn't attend the meeting."], why: 'Signed → attended. Flip and negate.' },
      ],
    },
    negate: {
      name: 'Negate it',
      ask: 'Which statement is the negation?',
      cards: [
        { s: 'All of the jurors were convinced.', right: 'At least one juror was not convinced.', wrong: ['None of the jurors were convinced.', 'Some of the jurors were convinced.'], why: "The negation of 'all' is 'not all'. One exception is enough." },
        { s: 'Some of the witnesses lied.', right: 'None of the witnesses lied.', wrong: ["Some of the witnesses didn't lie.", 'Not all of the witnesses lied.'], why: "'Some' means at least one, so its negation is none." },
        { s: 'Most voters supported the measure.', right: 'Half or fewer of the voters supported the measure.', wrong: ['Most voters opposed the measure.', 'None of the voters supported the measure.'], why: "'Most' means more than half. The negation is half or fewer, not that most did the opposite." },
        { s: 'The defendant always arrives on time.', right: 'The defendant has been late at least once.', wrong: ['The defendant is never on time.', 'The defendant is usually late.'], why: "Negating 'always' takes just one exception." },
        { s: 'None of the samples were contaminated.', right: 'At least one sample was contaminated.', wrong: ['All of the samples were contaminated.', 'Most of the samples were contaminated.'], why: "Negating 'none' gives 'some', meaning at least one." },
        { s: 'If it rains, the game is canceled.', right: "Rain doesn't necessarily cancel the game.", wrong: ["If it rains, the game isn't canceled.", "If it doesn't rain, the game isn't canceled."], why: "To negate a conditional, show the 'if' part can happen without the 'then' part. Saying rain never cancels the game goes too far." },
        { s: 'The new policy will reduce costs.', right: "The new policy won't reduce costs.", wrong: ['The new policy will increase costs.', 'The new policy will barely reduce costs.'], why: "Not reducing costs includes keeping them flat. 'Increase' is too strong." },
        { s: 'Every associate billed over 2,000 hours.', right: 'At least one associate billed 2,000 hours or fewer.', wrong: ['No associate billed over 2,000 hours.', 'Every associate billed under 2,000 hours.'], why: "One exception negates 'every'. And 'not over 2,000' includes exactly 2,000." },
        { s: 'At least one of the studies was flawed.', right: 'None of the studies were flawed.', wrong: ['All of the studies were flawed.', "At least one study wasn't flawed."], why: "'At least one' is 'some', and the negation of 'some' is none." },
        { s: 'The senator is the only member who opposed the bill.', right: "Either the senator didn't oppose the bill, or another member opposed it too.", wrong: ['Every member except the senator opposed the bill.', 'The senator supported the bill.'], why: "'The only' makes two claims at once. Breaking either one negates it." },
        { s: 'The treatment is necessary for recovery.', right: 'Some patients recover without the treatment.', wrong: ['The treatment guarantees recovery.', 'No patient recovers with the treatment.'], why: 'To negate "necessary", show the outcome can happen without it.' },
        { s: 'The plan is sufficient to cut emissions.', right: 'The plan could be carried out without cutting emissions.', wrong: ['The plan is necessary to cut emissions.', 'Emissions can be cut without the plan.'], why: 'To negate "sufficient", show the condition can happen without the result.' },
        { s: 'Both the lease and the deed were signed.', right: "At least one of them wasn't signed.", wrong: ['Neither was signed.', "The lease was signed but the deed wasn't."], why: "Negating 'and' gives 'not this or not that' (De Morgan)." },
        { s: 'Either the witness lied or the camera malfunctioned.', right: "The witness didn't lie, and the camera didn't malfunction.", wrong: ["The witness didn't lie, or the camera didn't malfunction.", 'The witness lied, and the camera malfunctioned.'], why: "Negating 'or' gives 'neither' (De Morgan)." },
        { s: 'The merger will likely close.', right: 'The chance the merger closes is 50 percent or less.', wrong: ['The merger will not close.', 'The merger is very unlikely to close.'], why: "'Likely' means more probable than not. Its negation includes a coin flip." },
        { s: 'Some of the documents are not privileged.', right: 'All of the documents are privileged.', wrong: ['None of the documents are privileged.', 'Some of the documents are privileged.'], why: "'Some are not' is negated by 'all are'." },
        { s: 'The witness never contradicted herself.', right: 'The witness contradicted herself at least once.', wrong: ['The witness always contradicted herself.', 'The witness usually contradicted herself.'], why: "Negating 'never' takes just one instance." },
        { s: 'Most of the evidence was admitted.', right: 'Half or less of the evidence was admitted.', wrong: ['Most of the evidence was excluded.', 'None of the evidence was admitted.'], why: "The negation of 'most' is 'half or fewer'." },
      ],
    },
  };

  const KEY = 'sufficientdepth-drills';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };
  const ROUND = 10;

  let deck = 'mix', cards = [], i = 0, score = 0, answered = false;

  function menu() {
    const best = load();
    $('drillStage').innerHTML = `<p class="lede">Ten quick cards on the logic behind half of Logical Reasoning. No timer. Each answer comes with the why.</p>
      <div class="deckpick" role="radiogroup" aria-label="Deck">${[['mix', 'All three, mixed']].concat(Object.entries(DECKS).map(([k, d]) => [k, d.name])).map(([k, n]) =>
        `<label class="chip"><input type="radio" name="deck" value="${k}"${k === deck ? ' checked' : ''}><span>${n}${best[k] != null ? ` <small>best ${best[k]}/${ROUND}</small>` : ''}</span></label>`).join('')}</div>
      <div class="row"><button class="btn" id="drillGo">Start drill</button></div>`;
    $('drillStage').querySelector('.deckpick').addEventListener('change', e => { deck = e.target.value; });
    $('drillGo').addEventListener('click', begin);
  }

  function begin() {
    const pool = deck === 'mix'
      ? Object.entries(DECKS).flatMap(([k, d]) => d.cards.map(c => ({ ...c, deck: k })))
      : DECKS[deck].cards.map(c => ({ ...c, deck }));
    cards = shuffle(pool).slice(0, ROUND); i = 0; score = 0;
    card();
  }

  function card() {
    answered = false;
    const c = cards[i], d = DECKS[c.deck];
    const opts = shuffle([c.right, ...c.wrong]);
    $('drillStage').innerHTML = `<div class="drill-hud"><span>Card <b>${i + 1}</b> of ${cards.length}</span><span>${d.name}</span><span><b>${score}</b> right</span></div>
      <p class="drill-s">${esc(c.s)}</p><p class="drill-ask">${d.ask}</p>
      <div class="opts">${opts.map((o, k) => `<button class="opt" data-k="${k}"><span class="key">${k + 1}</span>${esc(o)}</button>`).join('')}</div>
      <div class="drill-why" id="drillWhy" aria-live="polite"></div>`;
    $('drillStage').querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => pick(b, opts[+b.dataset.k] === c.right, opts)));
    $('drillStage').querySelector('.opt').focus({ preventScroll: true });
  }

  function pick(btn, ok, opts) {
    if (answered) return;
    answered = true;
    const c = cards[i];
    if (ok) score++;
    $('drillStage').querySelectorAll('.opt').forEach(b => {
      b.disabled = true;
      if (opts[+b.dataset.k] === c.right) b.classList.add('right');
    });
    if (!ok) btn.classList.add('wrong');
    $('drillWhy').innerHTML = `<p><b>${ok ? 'Right.' : 'Not quite.'}</b> ${esc(c.why)}</p><button class="btn" id="drillNext">${i + 1 < cards.length ? 'Next card' : 'Finish'}</button>`;
    $('drillNext').addEventListener('click', () => { i++; i < cards.length ? card() : done(); });
    $('drillNext').focus({ preventScroll: true });
  }

  function done() {
    const best = load(), prev = best[deck];
    if (prev == null || score > prev) { best[deck] = score; save(best); }
    const line = score === cards.length ? 'Clean sweep.' : score >= 8 ? 'Strong. Run it again to lock it in.' : score >= 5 ? 'Getting there. The explanations are where the points are.' : 'Worth another round. Read each why slowly.';
    $('drillStage').innerHTML = `<p class="drill-score">${score} of ${cards.length}</p><p class="lede">${line}${prev != null && score > prev ? ' New best for this deck.' : ''}</p>
      <div class="row"><button class="btn" id="drillAgain">Another round</button><button class="btn ghost" id="drillMenu">Pick a deck</button></div>`;
    $('drillAgain').addEventListener('click', begin);
    $('drillMenu').addEventListener('click', menu);
  }

  document.addEventListener('keydown', e => {
    if ($('drills').classList.contains('hidden') || answered) return;
    const n = parseInt(e.key, 10);
    const opts = $('drillStage').querySelectorAll('.opt');
    if (n >= 1 && n <= opts.length) opts[n - 1].click();
  });

  $('drillsBtn').addEventListener('click', () => { window.__dd.show('drills'); menu(); });
  window.__drills = { DECKS };
})();
