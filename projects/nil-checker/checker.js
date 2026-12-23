/* NIL Deal Checker. Everything runs in the browser; nothing pasted here is saved or sent.
   The bill: S. 4668, Protect College Sports Act of 2026. When it's signed, set ACT.signed to the date
   (e.g. 'December 30, 2026') and re-check every "act" note: the page rewords itself from "would" labels to current law. */
(() => {
  const ACT = { signed: '' };

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => { const n = parseFloat(String(v ?? '').replace(/[$,\s]/g, '')); return isFinite(n) ? n : null; };
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RANK = { stop: 0, cap: 1, ask: 2, info: 3 };
  const LEVEL = { stop: 'Get help before signing', cap: 'Runs into the rules', ask: 'Push back on this', info: 'Good to know' };
  const ICON = {
    stop: '<path d="M5 2.5v15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M5 3.5h11l-3 3.75 3 3.75H5z" fill="currentColor"/>',
    cap: '<circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 2.75a7.25 7.25 0 0 0 0 14.5z" fill="currentColor"/>',
    ask: '<circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7.8 8a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.4v.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="14.3" r="1.1" fill="currentColor"/>',
    info: '<circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="6.6" r="1.15" fill="currentColor"/><path d="M10 9.3v5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    yes: '<circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="2"/><path d="m6.6 10.2 2.3 2.3 4.6-4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    no: '<circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="2"/><path d="m7 7 6 6m0-6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };
  ICON.chk = ICON.ask;
  const icon = k => `<svg class="ic" viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" focusable="false">${ICON[k]}</svg>`;

  /* ---------- sources ---------- */
  const BILL = 'https://www.govinfo.gov/content/pkg/BILLS-119s4668es/pdf/BILLS-119s4668es.pdf';
  const HOUSE = 'https://www.govinfo.gov/content/pkg/BILLS-119s4668eah/html/BILLS-119s4668eah.htm';
  const LAW = {
    bill101: ['S. 4668 § 101 (NIL rights and reporting)', BILL],
    bill102: ['S. 4668 § 102 (agents and deal terms)', BILL],
    bill114: ['S. 4668 § 114 (business purpose and boosters)', BILL],
    house: ['House amendments to S. 4668, passed December 15, 2026', HOUSE],
    senate: ['Senate Commerce Committee: bill heads to the president', 'https://www.commerce.senate.gov/press/rep/release/protect-college-sports-act-heads-to-president-trumps-desk/'],
    csc: ['College Sports Commission: NIL rules and NIL Go', 'https://www.collegesportscommission.org/focus-areas/nil/'],
    memo: ['College Sports Commission: third-party deal reminder (April 2026)', 'https://www.collegesportscommission.org/guidance-memo/third-party-nil-deals-revenue-share-reminder-april-7-2026/'],
    sparta: ['Sports Agent Responsibility and Trust Act, 15 U.S.C. § 7801', 'https://www.law.cornell.edu/uscode/text/15/7801'],
    ny: ['N.Y. Educ. Law § 6438-c', 'https://www.nysenate.gov/legislation/laws/EDN/6438-C'],
    replica: ['N.Y. Gen. Oblig. Law § 5-302', 'https://www.nysenate.gov/legislation/laws/GOB/5-302'],
    freelance: ['N.Y. Gen. Bus. Law art. 44-A (Freelance Isn’t Free Act)', 'https://www.nysenate.gov/legislation/laws/GBS/A44-A'],
    irs: ['IRS: What is NIL income?', 'https://www.irs.gov/nil'],
    ftc: ['FTC: Disclosures 101 for Social Media Influencers', 'https://www.ftc.gov/influencers'],
    visa: ['Fisher Phillips: international student-athletes and NIL deals', 'https://www.fisherphillips.com/en/insights/insights/international-student-athletes-nil-deals']
  };
  const cites = keys => `<span class="cites">${keys.map(k => `<a href="${LAW[k][1]}" target="_blank" rel="noopener">${esc(LAW[k][0])}</a>`).join('; ')}</span>`;

  /* ---------- reading the text ---------- */
  const clean = s => ' ' + String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/non-?\s?exclusiv/g, 'nonexcl').replace(/\s+/g, ' ') + ' ';
  const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, eighteen: 18, twenty: 20, 'twenty-four': 24, 'thirty-six': 36 };
  const N = '(twenty-four|thirty-six|one|two|three|four|five|six|seven|eight|nine|ten|twelve|eighteen|twenty|\\d+)';
  const wordNum = w => WORDS[w] ?? num(w);
  function termMonths(t) {
    const forms = [
      new RegExp(`(?:\\bterm\\b|this agreement|contract)[^.;]{0,90}?${N} ?(?:\\(\\d+\\) ?)?-?(year|month)`),
      new RegExp(`${N} ?(?:\\(\\d+\\) ?)?-?(year|month)s?'? (?:initial )?(?:term|agreement|contract)`)
    ];
    for (const re of forms) { const m = t.match(re); if (m) { const n = wordNum(m[1]); if (n) return m[2] === 'year' ? n * 12 : n; } }
    return null;
  }
  const FOREVER = /perpetu|in perpetuity|irrevocabl|forever/;
  const span = m => m % 12 === 0 ? (m === 12 ? '1 year' : `${m / 12} years`) : `${m} months`;
  const ENROLL = /(remain|stay|continu\w*|maintain)[^.;]{0,40}(enroll|roster|team member|member of the team)|(condition|contingent|subject to|depend|provided that|only if|so long as|as long as)[^.;]{0,80}(enroll|attend|commit|roster|transfer)|enters? the transfer portal|transfers? (to|from) (another|any other)/;
  const NOTCOND = /(not|nor|neither|no)\b[^.;]{0,70}(condition|contingent|depend)[^.;]{0,90}(enroll|attend|resid|location)/;
  const rateOver = t => { const all = [...t.matchAll(/(\d+(?:\.\d+)?) ?(?:%|percent)/g)].map(m => parseFloat(m[1])); return all.length ? Math.max(...all) : null; };
  const near = (t, re, n = 130) => { const m = t.match(re); return m ? t.slice(Math.max(0, m.index - n), m.index + m[0].length + n) : ''; };

  /* ---------- what it looks for ---------- */
  // Each check: what triggers it (re), what it means (plain), and eval() returning the level plus
  // now (rules today), act (what the federal bill does), ask (what to ask for), law (sources).
  const CHECKS = [
    { id: 'future', re: /(percent|%|share|portion)[^.;]{0,60}(future|professional|nfl|nba|wnba|career)[^.;]{0,30}(earnings|income|compensation|salary|contract)|future (earnings|income)|professional earnings|cash advance|\bloans?\b(?! of)|repaid with interest/, title: 'A cut of future earnings, or a loan',
      plain: 'Takes a share of what the athlete earns later, or treats the money as something to pay back.',
      eval: () => ({ lvl: 'stop', now: 'A deal like this can cost far more than it pays, and it may follow the athlete into a pro career. No rule listed here bans it outright, so the protection is in what you agree to.', act: 'A deal that runs past college eligibility could be canceled by the athlete. How that applies to a share of later earnings hasn’t been tested.', ask: 'Take this part out. If the other side won’t, don’t sign without a lawyer who has handled sports contracts.', law: ['bill102'] }) },
    { id: 'forever', re: /perpetu|irrevocabl|forever|now known or (hereafter|later)|throughout the universe/, title: 'Rights that never end',
      plain: 'Lets the other side keep using the athlete’s name, image, or likeness after the deal is over, maybe for good.',
      eval: () => ({ lvl: 'stop', now: 'The College Sports Commission looks for clear, specific use of an athlete’s NIL. Buying rights without saying how they’ll be used can keep a deal from being cleared.', act: 'A deal whose term runs past the athlete’s eligibility could be canceled by the athlete. Whether a permanent license counts as part of the term isn’t settled.', ask: 'Tie every right to the length of the deal. A short window to run ads already made, such as 30 to 60 days, is a common middle ground.', law: ['csc', 'bill102'] }) },
    { id: 'term', re: new RegExp(`${N} ?(?:\\(\\d+\\) ?)?-?(year|month)s?|initial term|term of this agreement|the term shall`), title: 'How long it lasts',
      plain: 'Sets how long the athlete is tied to the deal.',
      eval(t, c) {
        const m = termMonths(t); const left = c.elig ? c.elig * 12 : null;
        const act = 'A deal can’t run past the athlete’s eligibility to play college sports. If it does, the athlete can cancel it.';
        if (m && left && m > left) return { lvl: 'stop', now: `This looks like it lasts ${span(m)}, longer than the ${span(left)} of eligibility you entered.`, act, ask: 'End the deal on a set date before eligibility runs out, with any renewal agreed to in writing later.', law: ['bill102'] };
        if (m && m > 12) return { lvl: 'ask', now: `This looks like it lasts ${span(m)}. An athlete’s value can change a lot in a season, and a long deal locks in today’s price.`, act, ask: 'Ask for one year or less, or for the pay to go up each year.', law: ['bill102'] };
        return { lvl: 'info', now: m ? `This looks like it lasts ${span(m)}.` : 'The length wasn’t clear from this text. Make sure the deal has a start date and an end date.', act, ask: 'Check that the end date falls before eligibility runs out.', law: ['bill102'] };
      } },
    { id: 'renew', re: /automatic(ally)? (renew|extend)|auto-?renew|option to (renew|extend)|right of first (refusal|negotiation)|right to match|matching right|successive (terms|periods)/, title: 'Renewals and first-refusal rights',
      plain: 'Lets the deal continue, or gives the other side first shot at the next one.',
      eval: () => ({ lvl: 'ask', now: 'If only the other side can renew, the athlete is locked in while the sponsor gets to wait and see. A right to match can scare off better offers.', act: 'Renewals can’t carry a deal past the athlete’s eligibility.', ask: 'Make renewal something both sides agree to in writing. Drop any right to match, or limit it to a short window.', law: ['bill102'] }) },
    { id: 'exclusive', re: /exclusiv|sole and|(shall|will|may|agrees?) not (to )?[^.;]{0,50}(endorse|promote|advertise|appear|enter into|sponsor)|any (other|competing|competitive) (brand|product|compan|business|sponsor)|competitor/, title: 'Exclusivity',
      plain: 'Limits the other brands the athlete can work with.',
      eval(t, c) {
        const wide = /any other (brand|product|compan|business|sponsor|entity|person|third)|all (categories|products|brands)|exclusive (right|license|representative|worldwide)|worldwide/.test(near(t, this.re, 170));
        const ny = c.state === 'ny' ? ' In New York, a college can also object to a deal that makes an athlete promote a rival of one of its sponsors.' : '';
        return { lvl: wide ? 'stop' : 'ask', now: (wide ? 'This reads broadly. It could block deals that have nothing to do with this sponsor’s business.' : 'Exclusivity is common, but it has a price: every deal the athlete has to turn down.') + ny, ask: 'Limit it to a short list of named competitors or one product type, only while the deal lasts, and ask for more pay in return.', law: c.state === 'ny' ? ['ny'] : [] };
      } },
    { id: 'enroll', re: ENROLL, title: 'Pay tied to staying at a school',
      plain: 'Makes the money depend on enrolling, staying enrolled, or being on the roster.',
      eval(t, c) {
        if (NOTCOND.test(t) && !/enters? the transfer portal|transfers? (to|from)/.test(t)) return { lvl: 'info', now: 'This says the deal doesn’t depend on where the athlete goes to school. That protects the athlete.', act: 'Most NIL deals would need a statement like this one.', ask: 'Keep it in.', law: ['bill102'] };
        const inside = c.payer === 'assoc' || c.payer === 'school';
        return { lvl: 'stop', now: c.payer === 'school' ? 'Schools can pay athletes directly, so some of these deals do depend on staying enrolled. Look closely at what has to be paid back after a transfer, injury, or roster cut.' : 'A payment for choosing or staying at a school isn’t payment for the use of NIL. The College Sports Commission may refuse to clear it, and going ahead anyway can cost the athlete eligibility.',
          act: inside ? 'A school, or a collective or booster tied to it, could include this only if the deal is signed after the athlete enrolls there.' : 'The deal has to say that it doesn’t depend on enrolling at a school or living in a certain place. Without that, the athlete can cancel it.',
          ask: 'Tie pay to work the athlete actually does, such as posts or appearances. Money already earned should stay earned.', law: ['csc', 'bill102'] };
      } },
    { id: 'payback', re: /repay|pay back|refund|claw-?back|athlete[^.;]{0,60}reimburse|buy-?out|liquidated damages|return (all|any) (compensation|payments|amounts)|forfeit/, title: 'Paying money back',
      plain: 'Says when the athlete has to return money or pay a penalty.',
      eval: () => ({ lvl: 'stop', now: 'This can turn a payday into a debt, especially after an injury or a transfer. A penalty far larger than the real loss may not hold up in court, but fighting it takes time and money.', ask: 'Limit repayment to money paid ahead for work that was never done. No penalties for injury, illness, or losing playing time.', law: [] }) },
    { id: 'results', re: /per (touchdown|win|goal|point|game|start)|touchdowns?|playing time|starting (lineup|position|role)|all-?(american|conference)|championship|statistic|win bonus|performance (bonus|incentive)|heisman|playoffs?/, title: 'Pay for results on the field',
      plain: 'Ties money to stats, wins, awards, or playing time.',
      eval: (t, c) => c.payer === 'school'
        ? { lvl: 'ask', now: 'Schools can pay athletes directly within a yearly cap. Bonuses like these depend on things the athlete can’t fully control.', act: 'The yearly cap on what schools can pay is written into the bill.', ask: 'Get as much of the pay as possible guaranteed, and spell out what happens after an injury.', law: ['csc', 'bill114'] }
        : { lvl: 'cap', now: 'An outside deal has to pay for using the athlete’s NIL to promote something sold to the public. Bonuses for wins or stats look like pay for playing, so the deal may not be cleared.', act: 'Outside deals still need a valid business purpose, and pay in line with what similar people who aren’t athletes would get.', ask: 'Pay for posts, appearances, or sales instead of results.', law: ['csc', 'bill114'] } },
    { id: 'vague', re: /any (and all|lawful)? ?(purposes?|manner|media)|any (and all )?(purpose|manner|media)|sole discretion|as (company|sponsor|brand) (sees fit|determines)|without (further|prior|any) (approval|consent|notice|compensation)/, title: 'Open-ended control',
      plain: 'Gives the other side wide freedom to decide how to use the athlete’s NIL, or whether it owes money.',
      eval: (t, c) => ({ lvl: c.payer === 'assoc' ? 'cap' : 'ask', now: c.payer === 'assoc' ? 'For a payer tied to the school, this can sink the deal. The College Sports Commission wants the use of NIL to be clear and specific, and may not clear a deal that just buys up rights.' : 'If one side decides everything, the athlete has little to enforce. Vague uses can also slow down clearance.', act: 'A deal has to describe the services and state the pay. If it doesn’t, the athlete can cancel it.', ask: 'List exactly what will be made and where it will run. Ask to approve each use before it goes out.', law: ['csc', 'bill102'] }) },
    { id: 'ai', re: /digital (replica|double|likeness|avatar)|avatar|artificial intelligence|\bai\b|machine learning|synthetic|voice (clone|model)|computer-generated|deepfake|train(ing)? (any |a )?(model|algorithm)/, title: 'AI and digital copies',
      plain: 'Lets the other side make or use a computer-made version of the athlete’s face, body, or voice.',
      eval: (t, c) => ({ lvl: 'stop', now: c.state === 'ny' ? 'New York can void a term like this if it replaces work the athlete would have done in person, doesn’t clearly describe the uses, and the athlete had no lawyer or clear signed terms for it.' : 'Some states limit these terms. New York, for one, can void a vague one that replaces in-person work when the person had no lawyer. Check the rules where you are.', act: 'The bill counts computer-made images and the athlete’s voice as part of NIL, so its rules reach these uses too.', ask: 'Take it out, or require written approval and separate pay for each use, and deletion when the deal ends.', law: ['replica', 'bill101'] }) },
    { id: 'own', re: /work[- ]made[- ]for[- ]hire|work for hire|assigns?[^.;]{0,60}(right|title|interest)|(own|owns|ownership of|property of)[^.;]{0,50}(content|material|work|image|post|copyright)|all right, title/, title: 'Who owns the content',
      plain: 'Hands over ownership of photos, videos, or posts instead of just letting the sponsor use them.',
      eval: () => ({ lvl: 'ask', now: 'If the sponsor owns the content, the athlete may need permission to post their own highlights or reuse the footage.', ask: 'Offer a license: the sponsor can use the content for set purposes while the deal lasts, and the athlete keeps the rest.', law: [] }) },
    { id: 'agentfee', re: /commission|agency fee|management fee|(retain|deduct|receive|charge|paid?|fee of)[^.;]{0,40}\d+(\.\d+)? ?(%|percent)|\d+(\.\d+)? ?(%|percent) of (all |any |gross |net |the )*(compensation|gross|earnings|revenue|value|income|deal)/, title: 'Agent or marketing fees',
      plain: 'Sets what someone takes for finding or managing deals.',
      eval(t, c) {
        if (c.payer !== 'agent' && (/athlete[^.;]{0,30}(receive|earn|be paid|collect)[^.;]{0,60}(commission|%|percent)/.test(t) || !/agent|agency|manager|management|marketing|represent|commission/.test(near(t, this.re, 90)))) return null;
        const r = rateOver(near(t, this.re, 90)); const over = r != null && r > 5;
        const act = 'Agents can’t charge more than 5% of the value of an endorsement deal. They have to be registered and have a signed contract with the athlete before representing them.';
        return { lvl: over ? 'cap' : 'ask', now: `${over ? `This mentions ${r}%. ` : ''}Federal law doesn’t cap these fees yet. ${c.state === 'ny' ? 'New York requires athlete agents to be registered with the state.' : 'Many states require athlete agents to register.'}`, act, ask: over ? 'Ask for 5% or less, only on deals the agent actually brings in.' : 'Make sure the fee applies only to deals the agent actually brings in, and ask for proof of registration.', law: c.state === 'ny' ? ['bill102', 'ny', 'sparta'] : ['bill102', 'sparta'] };
      } },
    { id: 'pay', re: /net ?\d+|within (\w+-?\w*|\d+) ?(\(\d+\) )?days|upon (completion|receipt|approval)|payment|compensation|\$ ?\d/, title: 'When and how the athlete gets paid',
      plain: 'Covers the amount, the timing, and what has to happen first.',
      eval(t, c) {
        if (c.payer === 'agent') return null;
        const seg = (t.match(/[^.;]*(net ?\d+|within[^.;]{0,30}days)[^.;]*/g) || []).filter(s => /pa(y|id)|compens|invoice|net/.test(s)).join(' ');
        const d = seg.match(/net ?(\d+)|(\d+)\)? ?(?:business )?days/); const days = d ? num(d[1] || d[2]) : null;
        const amt = /\$ ?\d/.test(t); const slow = days != null && days > 30;
        const ny = c.state === 'ny' ? ' New York’s freelancer law may also apply to deals worth $800 or more: it requires a written contract, and payment within 30 days after the work if the contract gives no date.' : '';
        return { lvl: slow || !amt ? 'ask' : 'info', now: (!amt ? 'No dollar amount turned up in this text.' : slow ? `Payment looks like it comes ${days} days out. That’s a long wait for work already done.` : 'Match each payment to a date or a finished task, so there’s no argument about when it’s due.') + ny, act: 'The deal has to state how much the athlete is paid. If it doesn’t, the athlete can cancel it.', ask: slow ? 'Ask for payment within 30 days, with part of it up front.' : 'Get the amount, the due date, and the payment method in writing.', law: c.state === 'ny' ? ['bill102', 'freelance'] : ['bill102'] };
      } },
    { id: 'end', re: /terminat|cancel/, title: 'Ending the deal early',
      plain: 'Says who can get out, and why.',
      eval(t) {
        const one = /(company|sponsor|brand|collective|agency|university|school|licensee)[^.;]{0,60}(may|can|shall have the right to|reserves the right to) (terminate|cancel)/.test(t) && !/(either party|athlete|talent|licensor)[^.;]{0,40}(may|can|shall have the right to) (terminate|cancel)/.test(t);
        return { lvl: one ? 'ask' : 'info', now: one ? 'Only the other side seems able to end this. The athlete would have to keep going even if payments stop.' : 'Make sure the athlete can leave if payments are late or the other side breaks its promises.', act: 'The deal has to include a way to end it when one side doesn’t do its part. If it doesn’t, the athlete can cancel it.', ask: 'Ask for the same right to end the deal on both sides, and payment for work finished before it ends.', law: ['bill102'] };
      } },
    { id: 'morals', re: /moral|disrepute|public (scandal|ridicule|contempt)|reputation|embarrass|conduct (that|which|detrimental|unbecoming)/, title: 'Morals clause',
      plain: 'Lets the sponsor walk away if the athlete does something that makes it look bad.',
      eval: () => ({ lvl: 'ask', now: 'These are normal, but loose wording such as “in Company’s opinion” can cover almost anything, including a rumor or a post about a cause.', ask: 'Tie it to something specific, such as a criminal conviction. Ask for the same right if the sponsor has a scandal.', law: [] }) },
    { id: 'injury', re: /injur|unable to (play|compete|perform)|ineligib|active roster|suspended/, title: 'Injury or losing eligibility',
      plain: 'Covers what happens if the athlete gets hurt or can’t play.',
      eval: (t, c) => ({ lvl: /(injur|ineligib|active roster|unable to)[^.;]{0,120}(terminat|reduc|suspend|cease|cancel|repay|refund)|(terminat|reduc|suspend|cease|cancel|repay|refund)[^.;]{0,120}(injur|ineligib|active roster|unable to)/.test(t) ? 'stop' : 'ask', now: c.payer === 'school' ? 'Pay from a school can stop after an injury if the contract says so. Find out exactly what happens to the money, and to the scholarship.' : 'An injured athlete can usually still post, appear, and sign autographs. Losing the deal over an injury suggests the pay was for playing, not for NIL.', act: c.payer === 'school' ? 'The bill limits when a school can cut a scholarship over roster decisions. It doesn’t guarantee NIL pay after an injury.' : 'Outside deals still need a valid business purpose apart from playing.', ask: c.payer === 'school' ? 'Ask for pay to continue after an injury, at least through the season.' : 'Keep the deal going after an injury as long as the athlete can still do the promotional work.', law: ['csc', 'bill114'] }) },
    { id: 'secret', re: /confidential|non-?disclosure|shall not disclose|not (to )?disclose/, title: 'Keeping it secret',
      plain: 'Limits who the athlete can tell about the deal.',
      eval: (t, c) => ({ lvl: /(except|other than|provided)[^.;]{0,120}(school|institution|university|counsel|attorney|law|nil go|commission)/.test(t) ? 'info' : 'cap', now: 'Secrecy can’t get in the way of reporting. ' + (c.div === 'd1' ? 'Division I athletes have to report outside deals worth $600 or more.' : 'Your school or conference may have its own reporting rule.') + (c.state === 'ny' ? ' In New York, the athlete has to show the deal to the college before signing.' : ''), act: 'Division I athletes have to report deals over $600 to their school and athletic association. In turn, the school can’t release details that identify the athlete without written consent.', ask: 'Add that the athlete can always share the deal with parents, a lawyer, a tax preparer, the school, and anyone the rules require.', law: c.state === 'ny' ? ['csc', 'ny', 'bill101'] : ['csc', 'bill101'] }) },
    { id: 'court', re: /arbitrat|class action|\bjury\b|waives? (any|the|all) right to/, title: 'Giving up the right to go to court',
      plain: 'Sends disputes to private arbitration, or drops the right to a jury or a group lawsuit.',
      eval: () => ({ lvl: 'ask', now: 'Courts usually enforce these. Arbitration can be faster, but it’s private and hard to appeal.', act: 'These terms can’t be enforced against an athlete in a dispute over the bill’s agent and deal rules. Other kinds of disputes could still end up in arbitration.', ask: 'Ask to take it out, or at least to have the sponsor pay the fees and hold it near campus.', law: ['bill102'] }) },
    { id: 'marks', re: /(school|university|college|team|institution|athletic department)('s)? [^.;]{0,30}(logo|name|colors|\bmarks?\b|trademark|facilit|equipment)|uniform|jersey|helmet|stadium/, title: 'School logos, uniforms, and buildings',
      plain: 'Touches on using things that belong to the school.',
      eval: (t, c) => /(\bnot\b|without|\bno\b)[^.;]{0,60}(use|wear|display|show)[^.;]{0,80}(logo|uniform|marks?|jersey|colors|facilit|name)/.test(t)
        ? { lvl: 'info', now: 'This keeps school property out of the deal, which avoids a common problem.', act: 'A school could restrict an athlete’s eligibility for using its uniforms, logos, or facilities in a deal without its clear consent.', ask: 'Keep it in.', law: c.state === 'ny' ? ['bill101', 'ny'] : ['bill101'] }
        : ({ lvl: 'cap', now: 'The athlete can’t give a sponsor permission to use the school’s marks or facilities. Only the school can.' + (c.state === 'ny' ? ' In New York, using them is a reason the college can object to the deal.' : ''), act: 'A school could restrict an athlete’s eligibility for using its uniforms, logos, or facilities in a deal without its clear consent.', ask: 'Get the school’s permission in writing, or say that no school property will be used.', law: c.state === 'ny' ? ['bill101', 'ny'] : ['bill101'] }) },
    { id: 'group', re: /group (license|licensing)|teammates|entire team|other (student-?)?athletes|members of the team/, title: 'Deals that cover a group',
      plain: 'Uses the athlete’s NIL together with teammates’.',
      eval: () => ({ lvl: 'info', now: 'Each athlete should know how the money is split, and be able to say no.', act: 'No one can use a group of athletes’ NIL to sell something without a written agreement from each of them.', ask: 'Ask how pay is divided and whether the athlete can opt out.', law: ['bill101'] }) },
    { id: 'indemnify', re: /indemnif|hold harmless/, title: 'Covering the other side’s losses',
      plain: 'Makes the athlete pay if the other side gets sued or loses money.',
      eval: t => ({ lvl: /mutual|each party (shall|will|agrees)/.test(near(t, /indemnif|hold harmless/, 140)) ? 'info' : 'stop', now: 'A company can carry insurance for this. A student usually can’t, and one lawsuit could cost more than the deal is worth.', ask: 'Make it go both ways, cover only what the athlete did wrong on purpose, and cap it at what the athlete was paid.', law: [] }) },
    { id: 'banned', re: /alcohol|beer|liquor|spirits|gambl|betting|sportsbook|casino|wager|tobacco|vape|vaping|nicotine|cannabis|marijuana|\bcbd\b|adult entertainment|firearm/, title: 'Products schools often won’t allow',
      plain: 'Involves alcohol, gambling, tobacco, cannabis, or something similar.',
      eval: (t, c) => ({ lvl: 'cap', now: 'Many schools and some states bar athletes from promoting these, and sports betting can put eligibility at risk.' + (c.state === 'ny' ? ' In New York, a college can object to a deal that would break its handbook or conduct code.' : ''), act: 'A school could still restrict eligibility if a deal breaks a conduct code that applies to all of its students.', ask: 'Check with the compliance office before going any further.', law: c.state === 'ny' ? ['ny', 'bill101'] : ['bill101'] }) },
    { id: 'posts', re: /instagram|tiktok|\bposts?\b|social media|stories|reels?|youtube|\btweets?\b|snapchat/, title: 'Social media posts',
      plain: 'Asks the athlete to post about the sponsor.',
      eval: () => ({ lvl: 'info', now: 'Paid posts have to make the relationship obvious, and that includes posts for free products. The athlete is responsible for this, not only the brand.', ask: 'Set the number of posts, how long they stay up, and how many rounds of edits the sponsor gets.', law: ['ftc'] }) },
    { id: 'assign', re: /(company|sponsor|brand|agency|collective)[^.;]{0,40}may (freely )?assign|assign(able)? (this agreement )?without|successors and assigns/, title: 'Handing the deal to someone else',
      plain: 'Lets the other side transfer the contract to another company.',
      eval: () => ({ lvl: 'ask', now: 'The athlete could end up promoting a company they never chose.', ask: 'Require the athlete’s written consent before the deal changes hands.', law: [] }) }
  ];

  const quiet = new Set(['pay', 'term', 'end']);  // basics: shown even when harmless, but always below real problems
  const ctx = () => ({ payer: $('payer').value, div: $('div').value, state: $('state').value, value: num($('value').value), elig: num($('elig').value) });

  function check(raw, c) {
    const t = clean(raw), out = [];
    for (const k of CHECKS) { if (!k.re.test(t)) continue; const r = k.eval(t, c); if (r) out.push({ ...r, id: k.id, title: k.title, plain: k.plain, re: k.re }); }
    if (c.payer === 'assoc') out.push({ id: 'assoc', title: 'The payer is tied to the school', plain: 'Collectives, boosters who have given more than $50,000, and groups that help recruit are treated as part of the school’s circle.', lvl: 'info', now: 'These deals get a closer look. They need a valid business purpose, and the pay has to be in a reasonable range. Since July 2026, deals from $600 to $15,000 skip the pay check unless the athlete’s deals like this pass $50,000 in a school year.', act: `${c.div === 'recruit' ? 'They can’t pay a recruit before enrollment unless the recruit has signed a letter of intent or another binding agreement to enroll. A verbal commitment doesn’t count. ' : ''}The business purpose and fair pay rules are written into the bill.`, ask: 'Ask the payer to put in writing what it’s promoting and why the pay is fair.', law: ['csc', 'bill114', 'house'] });
    return out.sort((a, b) => RANK[a.lvl] - RANK[b.lvl] || quiet.has(a.id) - quiet.has(b.id));
  }

  /* ---------- the bill's list of must-haves ---------- */
  function mustHaves(raw, c) {
    const t = clean(raw); const m = termMonths(t); const left = c.elig ? c.elig * 12 : null;
    const row = (st, name, note, label) => ({ st, name, note, label: label || { yes: 'Found', no: 'Not found', chk: 'Check this' }[st] });
    const termRow = FOREVER.test(t) ? row('no', 'It ends by the time eligibility does', 'The text mentions rights that never end.', 'Problem')
      : m && left ? (m > left ? row('no', 'It ends by the time eligibility does', `It looks like ${span(m)}, with ${span(left)} of eligibility left.`, 'Problem') : row('yes', 'It ends by the time eligibility does', `It looks like ${span(m)}, with ${span(left)} of eligibility left.`))
      : row('chk', 'It ends by the time eligibility does', m ? `It looks like ${span(m)}. Compare that with the eligibility the athlete has left.` : 'No clear end date turned up.');
    const names = /\b(between|by and among)\b.{3,200}?\band\b/.test(t);
    if (c.payer === 'agent') {
      const r = rateOver(near(t, /commission|fee|percent|%/, 120));
      return [
        row('chk', 'It’s in writing, and signed before any work starts', 'An agent has to have a signed contract before representing the athlete in a deal.'),
        row(names ? 'yes' : 'no', 'It names both sides', 'Full legal names of the athlete and the agent.'),
        row(m ? 'yes' : 'no', 'It says how long it lasts', m ? `It looks like ${span(m)}.` : 'No clear length turned up.'),
        termRow,
        row(/regist|licens(e|ed) (number|no)|certif/.test(t) ? 'yes' : 'no', 'It gives the agent’s registration information', 'The state registration, or good standing with a league or players’ association.'),
        r == null ? row('no', 'It states the fee, at 5% or less', 'No percentage turned up.') : r > 5 ? row('no', 'It states the fee, at 5% or less', `It mentions ${r}%.`, 'Problem') : row('yes', 'It states the fee, at 5% or less', `It mentions ${r}%.`)
      ];
    }
    const cond = ENROLL.test(t), not = NOTCOND.test(t), inside = (c.payer === 'assoc' || c.payer === 'school') && c.div !== 'recruit';
    return [
      row('chk', 'It’s in writing and spells out the terms', 'Texts and verbal promises don’t count. Keep a signed copy.'),
      row(/(right|opportunity|entitled|encouraged|advised) (to|of)[^.;]{0,60}(agent|counsel|attorney|lawyer|legal representation|representation)/.test(t) ? 'yes' : 'no', 'It says the athlete can get an agent or a lawyer', 'It has to be stated plainly in the deal.'),
      row(names ? 'yes' : 'no', 'It names both sides', 'Full legal names of the athlete and whoever is paying.'),
      row(/(shall|will|agrees to|must) (post|appear|attend|provide|participate|create|sign|perform|make|record|publish|wear)|services|deliverables/.test(t) ? 'yes' : 'no', 'It describes what the athlete will do', 'The posts, appearances, or uses of NIL being paid for.'),
      row(/\$ ?\d/.test(t) ? 'yes' : 'no', 'It states the pay', 'A dollar amount, or the value of products.'),
      row(/(terminat|cancel)[^.;]{0,160}(breach|fail|default|nonperform|non-perform|does not perform)|(breach|fail|default|nonperform|non-perform)[^.;]{0,160}(terminat|cancel)/.test(t) ? 'yes' : 'no', 'It can be ended if one side doesn’t do its part', 'A clause for ending the deal over nonperformance.'),
      inside ? row('yes', 'It doesn’t depend on enrolling or living somewhere', 'Schools and groups tied to them don’t need this if the deal is signed after the athlete enrolls.', 'Not required')
        : cond && !not ? row('no', 'It says it doesn’t depend on enrolling or living somewhere', 'The text seems to tie the deal to a school.', 'Problem')
        : row(not ? 'yes' : 'no', 'It says it doesn’t depend on enrolling or living somewhere', 'The deal has to say this directly.'),
      termRow
    ];
  }

  /* ---------- after signing ---------- */
  function afterSigning(c) {
    const li = [];
    if (c.payer === 'agent') li.push('<b>Reporting.</b> This is a contract with a representative, not a sponsor. Deals the agent brings in still have to be reported by the athlete.');
    else if (c.div === 'd1' && c.payer === 'school') li.push('<b>Reporting now.</b> NIL Go is for outside deals, not pay from the school. Ask the compliance office how the school records direct pay.');
    else if (c.div === 'd1') li.push(c.value != null && c.value < 600
      ? '<b>Reporting now.</b> At under $600, this deal alone doesn’t have to go into NIL Go. Deals from the same payer add up, though, so keep count.'
      : '<b>Reporting now.</b> Division I athletes have to report outside deals worth $600 or more in NIL Go, within five business days of signing or agreeing on pay. Deals from the same payer add up.');
    else if (c.div === 'recruit') li.push('<b>Reporting now.</b> Athletes heading to a Division I school may have up to 14 days to report earlier deals in NIL Go. High school associations have their own NIL rules, so check those before signing.');
    else li.push('<b>Reporting now.</b> NIL Go is for Division I. Ask the compliance office what your school and division require.');
    if (c.payer !== 'agent' && c.div !== 'other') li.push(`<b>${actLabel()}.</b> ${c.div === 'recruit' ? 'Recruits have to report current deals worth more than $600 to the Division I school they’ll attend and to its athletic association.' : 'Division I athletes have to report deals worth more than $600 to their school and athletic association within five days of signing. Payments from the same source over 12 months are added together.'}`);
    if (c.state === 'ny') li.push('<b>New York.</b> The athlete has to show the deal to the college’s designated official <em>before</em> signing. The college can object if it conflicts with a team contract, school rules, or a school sponsor.');
    li.push('<b>Taxes.</b> NIL income is taxable, and that includes free products. Usually nothing is withheld, so set some aside. For 2026, payers send a Form 1099-NEC at $2,000 or more, but the income counts even without a form.');
    li.push('<b>On a student visa?</b> Most NIL work can count as unauthorized employment and put the visa at risk. Talk to the international student office and an immigration lawyer before signing.');
    li.push('<b>Under 18?</b> Have a parent or guardian and a lawyer involved before anyone signs.');
    return li;
  }

  /* ---------- drawing it ---------- */
  const actLabel = () => ACT.signed ? 'Under the new federal law' : 'If the new federal law is signed';
  function markUp(raw, res) {
    const items = res.map((r, i) => ({ n: i + 1, r })).filter(x => x.r.re), has = new Set();
    const html = String(raw).split(/\n\s*\n/).map(p => p.replace(/\s+/g, ' ').trim()).filter(Boolean).map(p =>
      `<p>${p.replace(/([.;])\s+(?=[A-Z(“"\d])/g, '$1\u0001').split('\u0001').map(s => {
        const hits = items.filter(x => x.r.re.test(clean(s)));
        if (!hits.length) return esc(s);
        hits.forEach(h => has.add(h.n));
        const worst = hits.map(h => h.r.lvl).sort((a, b) => RANK[a] - RANK[b])[0];
        return `<mark class="hl ${worst}" data-f="${hits.map(h => h.n).join(' ')}">${esc(s)}${hits.map(h => `<sup><a href="#ck-f${h.n}" aria-label="See finding ${h.n}">${h.n}</a></sup>`).join('')}</mark>`;
      }).join(' ')}</p>`).join('');
    return { html, has };
  }
  const finding = (r, n, inText) => `<li class="finding ${r.lvl}" id="ck-f${n}" tabindex="-1">
      <span class="f-num" aria-hidden="true">${n}</span>
      <div>
        <p class="f-lvl">${icon(r.lvl)}<span>${LEVEL[r.lvl]}</span></p>
        <h3>${esc(r.title)}</h3>
        <p>${esc(r.plain)}</p>
        <dl>
          <dt>Right now</dt><dd>${esc(r.now)}</dd>
          ${r.act ? `<dt>${actLabel()}</dt><dd>${esc(r.act)}</dd>` : ''}
          <dt>What to ask for</dt><dd class="next">${esc(r.ask)}</dd>
        </dl>
        ${r.law.length ? cites(r.law) : ''}
        ${inText ? `<button type="button" class="linkbtn show" data-show="${n}">Show in your text</button>` : ''}
      </div>
    </li>`;

  function run() {
    const raw = $('ckText').value, c = ctx();
    if (!raw.trim()) { $('ckOut').innerHTML = '<p class="small">Paste some of the deal above, then choose Check it.</p>'; return; }
    const res = check(raw, c), must = mustHaves(raw, c), missing = must.filter(m => m.st === 'no').length;
    const stops = res.filter(r => r.lvl === 'stop').length;
    const short = clean(raw).split(' ').length < 90;
    const m = markUp(raw, res);
    $('ckOut').innerHTML = `
      <h2 id="mustH">What the new federal law would require</h2>
      <p class="ck-sum">${c.payer === 'agent' ? 'The bill sets rules for contracts between athletes and agents.' : 'Under the bill, an athlete could cancel a deal that’s missing any of these.'}${missing ? ` ${missing === 1 ? 'One is missing or has a problem.' : `${missing} are missing or have a problem.`}` : ''}${short ? ' You pasted a short piece, so the rest may be elsewhere in the contract.' : ''} ${ACT.signed ? 'It isn’t clear whether it reaches deals signed before it became law.' : 'It isn’t law yet, and it isn’t clear whether it would reach deals signed before it takes effect.'}</p>
      <ul class="must">${must.map(x => `<li class="${x.st}">${icon(x.st)}<span><b>${esc(x.name)}</b><small>${esc(x.note)}</small></span><span class="st">${esc(x.label)}</span></li>`).join('')}</ul>
      <p class="cites" style="margin-top:8px">${cites(['bill102'])}</p>
      <h2 id="foundH">Terms to look at</h2>
      ${res.length ? `<p class="ck-sum">${res.length === 1 ? 'One thing to look at.' : `${res.length} things to look at.`}${stops ? ` ${stops === 1 ? 'One of them is worth getting help with before anyone signs.' : `${stops} of them are worth getting help with before anyone signs.`}` : ''} Where the bill doesn’t change a term, only today’s rules are listed.</p>
      <div class="ck-grid">
        <div class="marked-col"><h3 class="mk-h">Your text, marked up</h3><div class="marked" id="marked" data-i18n="off" tabindex="0" role="region" aria-label="Your text, marked up">${m.html}</div></div>
        <ol class="findings">${res.map((r, i) => finding(r, i + 1, m.has.has(i + 1))).join('')}</ol>
      </div>` : '<p class="ck-sum">Nothing here matched the terms this tool looks for. That doesn’t mean the deal is fine. A lawyer can review the rest.</p>'}
      <h2>Before and after signing</h2>
      <ul class="after">${afterSigning(c).map(x => `<li>${x}</li>`).join('')}</ul>
      <p class="cites">${cites(c.state === 'ny' ? ['csc', 'memo', 'bill101', 'ny', 'irs', 'visa'] : ['csc', 'memo', 'bill101', 'irs', 'visa'])}</p>
      <p class="no-print"><button type="button" class="go" id="printBtn">Print or save as PDF</button></p>`;
    $('printBtn').addEventListener('click', () => print());
  }

  const EXAMPLE = `This Agreement is between Harborline Motors LLC (“Company”) and Jordan Avery (“Athlete”). The initial term of this Agreement is three (3) years and shall automatically renew for successive one-year periods unless Company gives notice.

Athlete shall post four Instagram stories each month and appear at two dealership events. Company shall pay Athlete $12,000 within ninety (90) days after approval of the posts in Company’s sole discretion. Athlete shall receive an additional $500 per touchdown.

Athlete grants Company the exclusive, worldwide, irrevocable right to use Athlete’s name, image, voice, and likeness, including any digital replica, for any purpose and in any media in perpetuity. Athlete shall not endorse or promote any other brand during the term. Company owns all content created under this Agreement.

Athlete must remain enrolled at the University and on the active roster. If Athlete enters the transfer portal or is injured, Company may terminate this Agreement and Athlete shall repay all compensation received. Athlete shall wear the University uniform in photographs.

Athlete shall not disclose the terms of this Agreement to anyone. Athlete shall indemnify and hold harmless Company from all claims. Any dispute shall be resolved by binding arbitration, and Athlete waives the right to a jury trial.`;

  $('ckGo').addEventListener('click', run);
  $('ckText').addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') run(); });
  $('ckClear').addEventListener('click', () => { $('ckText').value = ''; $('ckOut').innerHTML = ''; $('ckText').focus(); });
  $('ckEx').addEventListener('click', () => {
    $('ckText').value = EXAMPLE; if (!$('value').value) $('value').value = '12,000'; if (!$('elig').value) $('elig').value = '2';
    run(); $('ckOut').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
  });
  ['payer', 'div', 'state', 'elig', 'value'].forEach(id => $(id).addEventListener('change', () => { if ($('ckOut').innerHTML.trim() && $('ckText').value.trim()) run(); }));
  $('ckOut').addEventListener('click', e => {
    const sh = e.target.closest('[data-show]');
    if (sh) {
      const mk = document.querySelector(`#marked mark[data-f~="${sh.dataset.show}"]`); if (!mk) return;
      const box = $('marked');
      if (matchMedia('(min-width: 981px)').matches && box.scrollHeight > box.clientHeight) box.scrollTo({ top: Math.max(0, mk.offsetTop - box.offsetTop - 60), behavior: RM() ? 'auto' : 'smooth' });
      else mk.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'center' });
      mk.classList.add('flash'); setTimeout(() => mk.classList.remove('flash'), 1400); return;
    }
    const sup = e.target.closest('mark sup a');
    if (sup) { e.preventDefault(); const f = document.querySelector(sup.getAttribute('href')); if (f) { f.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' }); f.focus({ preventScroll: true }); } }
  });

  /* ---------- the bill's progress ---------- */
  $('driveP').textContent = ACT.signed
    ? 'The Protect College Sports Act is now law. It sets national rules for NIL deals, and each result below shows what it changed.'
    : 'Congress has passed the Protect College Sports Act (S. 4668), which would set national rules for NIL deals. It’s waiting for the president’s signature. Until it’s signed, today’s rules apply, so each result shows both.';
  if (ACT.signed) $('driveH').textContent = 'The rules have changed';
  $('driveL').innerHTML = [['Senate', 'Passed 77 to 22, September'], ['House', 'Passed with changes 218 to 205, December 15'], ['Senate again', 'Agreed 71 to 27, December 20'], ['President', ACT.signed ? `Signed ${ACT.signed}` : 'Waiting for a signature']]
    .map(([a, b], i) => `<li${i === 3 && !ACT.signed ? ' class="wait"' : ''}><b>${a}</b>${b}</li>`).join('');
  $('sourceList').innerHTML = Object.values(LAW).filter((v, i, a) => a.findIndex(x => x[0] === v[0]) === i).map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('');

  window.NIL = { check, mustHaves, termMonths, clean };
})();
