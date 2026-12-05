// Sufficient Depth prompt bank (LSAT edition).
// Format: entries separated by ";", aliases by "|". The first alias is the display name,
// optionally followed by "::" and a one-line study note shown after the player answers.
// Rarity is an editorial estimate of how often an LSAT student would give each answer.
// Optional 'nope' lists answers that point the wrong way (e.g. 'only if' on the SUFFICIENT prompt);
// they score nothing but show their note. LSAT facts last checked Dec 4, 2026 against lsac.org.

window.DD_TOPICS = [
  { id: 'logic', name: 'Logic words' },
  { id: 'lr', name: 'Logical Reasoning' },
  { id: 'rc', name: 'Reading Comp' },
  { id: 'prep', name: 'Test day and admissions' },
];

window.DD_TIERS = [
  null,
  { name: 'Warm-Up',         pts: 5,   color: '#7c8a96' },
  { name: 'Credited',        pts: 15,  color: '#3f9bc6' },
  { name: 'Prep Book Deep',  pts: 30,  color: '#2fb39a' },
  { name: '170+ Territory',  pts: 50,  color: '#8a6cf0' },
  { name: '175+ Instinct',   pts: 75,  color: '#e0883a' },
  { name: 'Perfect 180',     pts: 100, color: '#f2c14e' },
], window.DD_PROMPTS = [
{
  id: 'lr-types', topic: 'lr', q: 'Name a Logical Reasoning question type.',
  nope: "Logic Games::Logic Games (Analytical Reasoning) left the LSAT in 2024. Today it's Logical Reasoning and Reading Comprehension only.|logic games|logic game|games|analytical reasoning|lg",
  tiers: [
    "Strengthen::Pick the answer that makes the conclusion more likely to be true.|strengthen|strengthener|strengthen question; Weaken::Pick the answer that makes the conclusion less likely to be true.|weaken|weakener|weaken question; Flaw::Describe the error in the argument's reasoning.|flaw|flawed reasoning|flaw question|identify the flaw",
    "Necessary Assumption::An unstated premise the argument requires. If it's false, the argument falls apart.|assumption|necessary assumption|assumption required; Sufficient Assumption::An unstated premise that, if added, guarantees the conclusion.|sufficient assumption|justify|justify the conclusion; Inference::What must be true based on the stimulus. No new information allowed.|inference|must be true|must be true question; Main Conclusion::Identify the argument's main point.|main conclusion|main point|main idea|conclusion",
    "Parallel Reasoning::Find the answer whose logical structure matches the stimulus.|parallel|parallel reasoning|parallel structure; Paradox::Resolve an apparent contradiction between two facts.|paradox|resolve|resolve the paradox|explain|resolve the discrepancy|discrepancy; Principle::Match a general rule to a specific situation, or vice versa.|principle|principle question|apply the principle|identify the principle; Method of Reasoning::Describe how the argument is built, not whether it works.|method|method of reasoning|technique; Most Strongly Supported::Like Inference, but the answer only needs strong support, not certainty.|most strongly supported|mss|strongly supported",
    "Parallel Flaw::Match the answer that commits the same error as the stimulus.|parallel flaw|flawed parallel|parallel flawed reasoning; Role of a Statement::Identify the job a specific claim does in the argument (premise, conclusion, etc.).|role|argument part|role of a statement|ap|argument part question; Point at Issue::Find the claim two speakers disagree about.|point at issue|disagreement|point of disagreement|disagree|disagree question; Evaluate::Pick the question whose answer would best help judge the argument.|evaluate|evaluate the argument|evaluation",
    "Point of Agreement::Find the claim two speakers would both accept.|point of agreement|agreement|agree; Cannot Be True::Pick the answer the stimulus rules out.|cannot be true|must be false|except must be true; Strengthen Principle::Find the principle that best justifies the argument.|principle strengthen|strengthen principle|justify principle; Weaken Except::Four answers weaken. Find the one that doesn't.|weaken except|except",
    "Strengthen EXCEPT::Four answers strengthen. Find the one that doesn't.|strengthen except; Principle Conform::Pick the situation that fits a stated rule.|conform|principle conform|conforms to principle; Fill in the Blank::Complete the argument's conclusion or final premise.|fill in the blank|fill in|blank|logical completion",
  ],
},
{
  id: 'flaws', topic: 'lr', q: 'Name a reasoning flaw that shows up on the LSAT.',
  tiers: [
    "Correlation vs. Causation::Assumes that because two things go together, one causes the other.|correlation causation|correlation vs causation|correlation does not imply causation|causation|causal flaw|correlation; Ad Hominem::Attacks the person making the argument instead of the argument.|ad hominem|attacking the person|personal attack; Circular Reasoning::The conclusion is just restated as a premise.|circular|circular reasoning|begging the question|circular argument",
    "Straw Man::Misrepresents the opponent's position, then attacks the weaker version.|straw man|strawman; Hasty Generalization::Draws a broad conclusion from too few examples.|hasty generalization|overgeneralization|generalization; Appeal to Authority::Relies on someone's authority on a topic outside their expertise.|appeal to authority|inappropriate authority|unqualified authority|authority; False Dichotomy::Treats two options as the only ones when others exist.|false dichotomy|false choice|either or|false dilemma; Sampling Flaw::Draws a conclusion from a survey or sample that isn't representative.|sampling|sampling flaw|unrepresentative sample|biased sample|survey flaw",
    "Mistaken Reversal::Treats 'if A then B' as if it meant 'if B then A'.|mistaken reversal|reversal|affirming the consequent|confusing sufficient and necessary|sufficient necessary confusion|necessary sufficient; Mistaken Negation::Treats 'if A then B' as if it meant 'if not A then not B'.|mistaken negation|negation|denying the antecedent; Equivocation::Uses one word in two different senses within the argument.|equivocation|shifting meaning; Appeal to Popularity::Treats something as true because many people believe it.|appeal to popularity|bandwagon|ad populum|popularity; Slippery Slope::Claims one step will inevitably lead to an extreme outcome without support.|slippery slope",
    "Part-to-Whole::Assumes what's true of the parts is true of the whole.|part to whole|composition|fallacy of composition; Whole-to-Part::Assumes what's true of the whole is true of each part.|whole to part|division|fallacy of division; Percentages vs. Numbers::Confuses a rate or percentage with an absolute amount.|percentage|percentages vs numbers|numbers vs percentages|rates vs numbers|percent vs amount; Absence of Evidence::Treats lack of proof that something is true as proof that it's false.|absence of evidence|lack of evidence|appeal to ignorance|ignorance; False Analogy::Compares two things that aren't alike in the relevant way.|false analogy|bad analogy|analogy|comparison flaw; Possibility vs. Certainty::Treats something that could happen as if it must happen.|possibility certainty|possible vs certain|possibility vs certainty",
    "Tu Quoque::Dismisses a claim because the person making it doesn't follow it.|tu quoque|hypocrisy|you too; Self-Contradiction::The premises conflict with each other or with the conclusion.|self contradiction|contradiction|internal contradiction; Overlooked Alternative Cause::Ignores other possible explanations for an effect.|alternative cause|alternate cause|alternative explanation|overlooked alternative; Reverse Causation::Ignores that the supposed effect might be causing the supposed cause.|reverse causation|reversed causation|reverse causality; Ambiguous Comparison::Compares groups without establishing a fair baseline.|comparison|unfair comparison; Survivorship Bias::Draws conclusions only from cases that made it through some filter.|survivorship bias|survivorship",
    "Genetic Fallacy::Judges a claim by its origin rather than its merits.|genetic fallacy|genetic; Appeal to Emotion::Uses feelings in place of evidence.|appeal to emotion|emotional appeal|pathos; Red Herring::Introduces an irrelevant point to distract from the issue.|red herring|irrelevant; Gambler's Fallacy::Assumes past random outcomes change future odds.|gamblers fallacy; Base Rate Fallacy::Ignores how common something is in the first place.|base rate|base rate fallacy|base rate neglect; Scope Shift::The conclusion is about something broader or different than what the premises support.|scope shift|shift in scope|scope; Quantifier Shift::Moves from 'some' or 'most' to 'all' without justification.|quantifier shift|quantifier flaw|some to all",
  ],
},
{
  id: 'sufficient', topic: 'logic', q: 'Name a word or phrase that introduces a SUFFICIENT condition.',
  nope: "Only if::'Only if' introduces a NECESSARY condition. Plain 'if' is the sufficient one.|only if; Unless::'Unless' introduces a NECESSARY condition. Negate the other part to get the sufficient one.|unless|except|except if; Only::Plain 'only' introduces a NECESSARY condition. 'The only' is the sufficient one.|only; Requires::That word introduces a NECESSARY condition, not a sufficient one.|requires|require|required|must|necessary|necessary for|need|needs|essential|depends on|without|until|prerequisite|only when",
  tiers: [
    "If::'If A, then B' makes A sufficient for B.|if|if then",
    "When::'When A happens, B happens' makes A sufficient.|when; All::'All A are B' means being A is sufficient for being B.|all; Every::'Every A is B' means A is sufficient for B.|every",
    "Whenever::'Whenever A, B' makes A sufficient.|whenever; Any::'Any A is B' means A is sufficient for B.|any; Each::'Each A is B' means A is sufficient for B.|each; People who::'People who do A do B' makes A sufficient.|people who|those who|anyone who|everyone who|whoever",
    "In any case where::Introduces the condition that guarantees the outcome.|in any case where|in every case|in all cases where; Provided that::'B, provided that A' usually makes A sufficient.|provided|provided that; As long as::'B as long as A' makes A sufficient.|as long as|so long as",
    "In the event that::'In the event that A, B' makes A sufficient.|in the event that|in the event; No (as in 'No A is B')::'No A is B' means A is sufficient for not-B.|no|none",
    "Once::'Once A happens, B follows' makes A sufficient.|once; The Only::'The only A are B' makes A sufficient for B. Plain 'only' works the other way.|the only; Wherever::'Wherever A, B' makes A sufficient.|wherever; Without exception::Signals that the condition always produces the result.|without exception",
  ],
},
{
  id: 'necessary', topic: 'logic', q: 'Name a word or phrase that introduces a NECESSARY condition.',
  nope: "The only::'The only' introduces a SUFFICIENT condition. Plain 'only' is the necessary one.|the only; If::That word introduces a SUFFICIENT condition, not a necessary one.|if|when|whenever|all|every|each|any|provided that|as long as|once|in the event that|anyone who|people who",
  tiers: [
    "Only if::'A only if B' makes B necessary for A.|only if; Unless::'A unless B' means if not A, then B (B is necessary for not-A).|unless; Requires::'A requires B' makes B necessary for A.|requires|require|required|requirement",
    "Must::'To do A, you must do B' makes B necessary.|must; Necessary::'B is necessary for A' makes B necessary.|necessary|necessary for; Only::'Only B are A' makes B necessary for A. Careful: 'the only' works the other way.|only|only ones; Without::'Without B, no A' makes B necessary for A.|without",
    "Depends on::'A depends on B' makes B necessary for A.|depends on|depends|dependent on; Need::'A needs B' makes B necessary.|need|needs|needed; Except::Works like 'unless' in conditional statements.|except|except if; Until::'Not A until B' makes B necessary for A.|until; Essential::'B is essential for A' makes B necessary.|essential",
    "Only when::'A only when B' makes B necessary.|only when; Prerequisite::'B is a prerequisite for A' makes B necessary.|prerequisite; Cannot occur without::'A cannot occur without B' makes B necessary.|cannot occur without|cannot without|can't without",
    "Indispensable::'B is indispensable to A' makes B necessary.|indispensable; Precondition::'B is a precondition of A' makes B necessary.|precondition; Hinges on::'A hinges on B' makes B necessary.|hinges on|hinges; Unless and until::Both parts point to the necessary condition.|unless and until",
    "Contingent on::'A is contingent on B' makes B necessary.|contingent on|contingent; Sine qua non::Latin for 'without which not', the essential condition.|sine qua non; Presupposes::'A presupposes B' makes B necessary.|presupposes|presuppose",
  ],
},
{
  id: 'conclusion', topic: 'logic', q: 'Name a word or phrase that signals a CONCLUSION.',
  nope: "Because::That word signals a PREMISE (evidence), not a conclusion.|because|since|for|given that|given|due to|after all|as|in light of|owing to|for example|for instance",
  tiers: [
    "Therefore|therefore; Thus|thus; So|so",
    "Hence|hence; Consequently|consequently; It follows that|it follows that|it follows; As a result|as a result",
    "Accordingly|accordingly; Clearly|clearly; This shows that|shows that|this shows that|which shows that|this shows; We can conclude|we can conclude|conclude that|conclude; This means that|means that|this means that|this means",
    "Which suggests that|suggests that|which suggests|this suggests; It is likely that|it is likely that|likely; Should|should; Must be|must be; Probably|probably",
    "In conclusion|in conclusion; Ergo|ergo; For this reason|for this reason; Which proves that|proves that|which proves; It can be inferred|it can be inferred|we can infer|infer",
    "Then (in 'if… then')::Rarely a true conclusion indicator. It marks the result of a conditional.|then; Wherefore|wherefore; Whence|whence; Thereby|thereby",
  ],
},
{
  id: 'premise', topic: 'logic', q: 'Name a word or phrase that signals a PREMISE (evidence).',
  nope: "Therefore::That word signals a CONCLUSION, not a premise.|therefore|thus|so|hence|consequently|as a result|accordingly|it follows that|clearly",
  tiers: [
    "Because|because; Since|since",
    "For|for; Given that|given that|given; Due to|due to; After all|after all",
    "As|as; In light of|in light of; Owing to|owing to; The reason is that|the reason is|reason is; For example|for example|for instance",
    "Inasmuch as|inasmuch as; In that|in that; As shown by|as shown by|as shown; As indicated by|as indicated by|indicated by; Studies show|studies show|research shows|evidence shows",
    "For the reason that|for the reason that; Insofar as|insofar as; Seeing that|seeing that; On the grounds that|on the grounds that|on grounds that",
    "Considering that|considering that|considering; Being that|being that; Attributable to|attributable to",
  ],
},
{
  id: 'rc-types', topic: 'rc', q: 'Name a Reading Comprehension question type.',
  tiers: [
    "Main Point::What the whole passage is arguing or explaining.|main point|main idea|main conclusion|primary purpose|purpose; Inference::What the passage supports without stating outright.|inference|infer|inferred|most strongly supported",
    "Author's Attitude::How the author feels about the subject or a view in the passage.|author attitude|authors attitude|attitude|tone|author's tone; Detail::What the passage explicitly says.|detail|specific detail|according to the passage|explicit; Function::Why the author included a particular word, sentence, or paragraph.|function|purpose of a statement|role|function of a paragraph",
    "Structure::How the passage is organized from start to finish.|structure|organization|passage structure; Strengthen/Weaken::Which new fact would help or hurt a view in the passage.|strengthen|weaken|strengthen weaken; Comparative Passage Relationship::How Passage A relates to Passage B.|comparative|comparative passage|relationship between passages|passage a passage b",
    "Analogy::Find the situation most similar to one in the passage.|analogy|analogous|most analogous; Application::Apply a passage's principle to a new case.|application|apply; Meaning in Context::What a word or phrase means as used in the passage.|meaning in context|word in context|vocabulary in context|definition",
    "Agreement::Which statement the author (or a person in the passage) would agree with.|agree|agreement|author would agree|would agree; Title::Pick the best title for the passage.|title|best title; Continuation::What the author would most likely discuss next.|continuation|next paragraph",
    "Principle::Identify the principle underlying a view in the passage.|principle; Evaluate::What information would help assess a claim in the passage.|evaluate; Paradox::Explain an apparent conflict described in the passage.|paradox|resolve|discrepancy",
  ],
},
{
  id: 'contrast', topic: 'logic', q: 'Name a word that signals a CONTRAST or shift in view.',
  nope: "Therefore::That word signals a conclusion, not a contrast.|therefore|thus|so|hence|consequently; Furthermore::That word signals more of the same, not a shift.|furthermore|moreover|also|additionally|in addition|and|likewise|similarly|besides",
  tiers: [
    "But|but; However|however",
    "Yet|yet; Although|although|though; Despite|despite|in spite of; Nevertheless|nevertheless",
    "Nonetheless|nonetheless; Whereas|whereas; On the other hand|on the other hand; Even though|even though; Conversely|conversely; In contrast|in contrast|by contrast",
    "Still|still; Admittedly|admittedly; Granted|granted; While|while; Instead|instead; Rather|rather",
    "Notwithstanding|notwithstanding; Regardless|regardless; Alternatively|alternatively; Then again|then again; Even so|even so; On the contrary|on the contrary",
    "Albeit|albeit; Be that as it may|be that as it may; Contrariwise|contrariwise; That said|that said; All the same|all the same",
  ],
},
{
  id: 'quantifiers', topic: 'logic', q: 'Name a quantifier you need to watch on the LSAT.',
  tiers: [
    "All::Every single one, no exceptions.|all; Some::At least one, and possibly all.|some; Most::More than half, and possibly all.|most",
    "None::Zero.|none|no; Every::Same as 'all'.|every; Many::An unspecified amount. Logically, treat it like 'some'.|many",
    "Few::A small number. Often implies 'some, but not most'.|few|a few; At least one::Same as 'some'.|at least one; Never::Zero instances.|never; Always::Every instance.|always",
    "Several::More than two, but logically treated like 'some'.|several; Not all::At least one is not. It doesn't mean none.|not all; Sometimes::At least once. Like 'some', but for time.|sometimes; Usually::More often than not. Like 'most', but for time.|usually",
    "The majority::Same as 'most'.|majority|the majority; Almost all::Most, but at least one exception is implied.|almost all|nearly all; Often|often; Rarely::Infrequently, but at least sometimes.|rarely|seldom",
    "Not every::At least one exception. Same as 'not all'.|not every; Any::In conditionals, usually works like 'all'.|any; At most::Sets a ceiling. Zero is still possible.|at most; Exactly one|exactly one|only one",
  ],
},
{
  id: 'admissions', topic: 'prep', q: 'Name part of the LSAT or the law school admissions process.',
  nope: "Logic Games::Logic Games (Analytical Reasoning) left the LSAT in 2024. Today's test has no games.|logic games|logic game|games|analytical reasoning|lg",
  tiers: [
    "Logical Reasoning::Two scored sections, 50 of the 77 scored questions.|logical reasoning|lr; Reading Comprehension::One scored section, 27 of the 77 scored questions.|reading comprehension|rc; Personal Statement|personal statement",
    "LSAT Score::Scored on a 120–180 scale.|lsat score|score|scaled score; GPA|gpa|undergraduate gpa|ugpa; Letters of Recommendation|letters of recommendation|lors|lor|recommendation letters|recommendations; LSAC::The Law School Admission Council, which runs the LSAT and the application system.|lsac",
    "Argumentative Writing::Unscored and taken separately online, but it has to be approved before your score is released.|argumentative writing|lsat writing|writing sample|writing section; Unscored Section::One of the four sections doesn't count, and you can't tell which. From August 2027, unscored questions move inside the scored sections instead.|experimental|experimental section|unscored section|variable section; Diversity Statement|diversity statement; Addendum::A short explanation of something in the application, like a low GPA term.|addendum|gpa addendum|lsat addendum; Percentile::How a score compares to other test-takers.|percentile; Resume|resume; Waitlist|waitlist|wait list",
    "CAS::LSAC's Credential Assembly Service, which compiles transcripts and letters.|cas|credential assembly service; Early Decision::A binding application option at many schools.|early decision|ed|binding early decision; Rolling Admissions::Schools review applications as they come in, so applying early helps.|rolling admissions|rolling; Score Preview::An add-on that shows you your score, then gives you six days to keep or cancel it.|score preview; PrepTest::An official past LSAT used for practice.|preptest|prep test|practice test|pt; LawHub::LSAC's official digital practice platform.|lawhub|law hub; Scholarship::Merit or need-based aid offered with admission.|scholarship|merit scholarship|merit aid; Accommodations::Testing adjustments approved for test-takers with documented needs.|accommodations|testing accommodations; Fee Waiver::LSAC waiver covering test and application fees for eligible applicants.|fee waiver",
    "Why X Essay::A short essay on why you want to attend a particular school.|why x|why x essay|why school essay; Character and Fitness::Disclosure questions about conduct, relevant later for bar admission.|character and fitness|c and f; ABA 509 Report::Each school's required public disclosure of admissions, costs, and scholarship data.|509|aba 509|509 report|standard 509; Splitter::An applicant with a high LSAT and a lower GPA.|splitter; Reverse Splitter::An applicant with a high GPA and a lower LSAT.|reverse splitter; Seat Deposit::Payment to hold your place in an incoming class.|seat deposit|deposit; Test Center::Starting August 2026, almost everyone takes the multiple-choice LSAT at a test center.|test center|testing center|in center|in person|test centre; Scholarship Negotiation::Asking a school to reconsider its aid offer, often using competing offers.|scholarship negotiation|negotiating scholarships|negotiation; Score Band::The range around your score that reflects measurement error.|score band|band",
    "KJD::'Kindergarten through J.D.', an applicant going straight through school without working first.|kjd|k jd; Interview::Some schools offer or invite admissions interviews.|interview|admissions interview; Dean's Certification::A form some schools require from your college confirming good standing.|deans certification|dean certification; Score Cancellation::Without Score Preview, you have six days after the test to cancel. Canceled scores still count toward retake limits.|cancel|score cancellation|cancellation; Withdrawal::Leaving the test before it ends, recorded on the score report.|withdrawal|withdraw; Embedded Pretesting::Starting August 2027, unscored questions sit inside the scored sections.|embedded pretesting|pretesting|pretest questions; Retake Limits::LSAC caps how many times you can test, and canceled scores count toward the cap.|retake limits|retake limit|retake|retaking|retakes; Score Release Day::The day LSAT scores come out, usually a few weeks after the test.|score release|score release day|release day; Optional Essay|optional essay",
  ],
},
{
  id: 'formal-logic', topic: 'logic', q: 'Name a term from conditional (formal) logic.',
  tiers: [
    "Contrapositive::Flip and negate: 'if A then B' becomes 'if not B then not A'. Always valid.|contrapositive|contra positive|contrapose; Conditional::An if-then statement.|conditional|conditional statement|if then statement; Sufficient Condition::The part that guarantees the outcome.|sufficient|sufficient condition; Necessary Condition::The part that has to be true for the outcome.|necessary|necessary condition",
    "Negation::The statement that's true exactly when the original is false.|negation|negate|negating; Biconditional::'A if and only if B'. Each side is both sufficient and necessary for the other.|biconditional|bi conditional|if and only if|iff; Valid::If the premises are true, the conclusion has to be.|valid|validity|valid argument; Diagram::Writing a conditional as an arrow, like A → B.|diagram|diagramming|arrow|arrows",
    "Chain::Linking conditionals: A → B and B → C give A → C.|chain|conditional chain|chaining|linking|transitive|transitivity; Mistaken Reversal::Invalid: reading A → B as B → A.|mistaken reversal|reversal|converse; Mistaken Negation::Invalid: reading A → B as not A → not B.|mistaken negation|inverse; Invalid::The premises could all be true while the conclusion is false.|invalid; Antecedent::The 'if' part of a conditional.|antecedent; Consequent::The 'then' part of a conditional.|consequent",
    "Modus Ponens::A → B, and A. So B.|modus ponens|affirming the antecedent; Modus Tollens::A → B, and not B. So not A.|modus tollens|denying the consequent; Unless Equation::Make the 'unless' term necessary and negate the rest.|unless equation|unless rule; Conjunction::An 'and' statement. Both parts must hold.|conjunction|and statement; Disjunction::An 'or' statement. At least one part holds.|disjunction|or statement|either or; Trigger::Whether the sufficient condition is met. If it isn't, the conditional tells you nothing.|trigger|triggered|triggering",
    "De Morgan's Law::Negating 'A and B' gives 'not A or not B', and negating 'A or B' gives 'not A and not B'.|de morgans law|de morgan|demorgan|de morgans|demorgans law; Inclusive Or::On the LSAT, 'or' means at least one, possibly both.|inclusive or|inclusive; Exclusive Or::Exactly one, not both. The LSAT spells it out when it means this.|exclusive or|xor|exclusive; Logical Equivalence::Two statements that are always true or false together.|logical equivalence|equivalent|equivalence; Some Statement::'Some A are B' reverses cleanly: some B are A.|some statement; Most Statement::'Most A are B' means more than half, and it doesn't reverse.|most statement",
    "Syllogism::Two premises that share a term lead to a conclusion.|syllogism|categorical syllogism; Double Negative::Phrasing like 'not without' or 'not unlikely'. Untangle it before you diagram.|double negative|double negation; Contradictory::Two statements where exactly one must be true.|contradictory|contradiction|contradictories; Contrary::Two statements that can't both be true but can both be false.|contrary|contraries; Necessary and Sufficient::Another name for a biconditional.|necessary and sufficient",
  ],
},
{
  id: 'extreme', topic: 'logic', q: 'Name a strong (extreme) word that makes an answer choice risky.',
  nope: "Some::That's a hedged word, the soft opposite of extreme.|some|may|might|could|can|possibly|probably|likely|often|sometimes|perhaps|usually",
  tiers: [
    "Always::Hard to support unless the stimulus is just as strong.|always; Never::Rules out every exception, so it needs strong support.|never; All::Covers every case.|all; Must::Claims certainty, not likelihood.|must",
    "Only::Rules out everything else.|only; None::Zero exceptions.|none|no; Proves::Arguments rarely prove anything. Watch this verb in Main Point answers.|proves|prove|proven; Every|every; Certainly::Certainty is a high bar.|certainly|certain|certainty",
    "Impossible::The flip side of 'must'.|impossible|cannot|cant; Completely::Leaves no room for partial cases.|completely|complete|totally|total; Definitely|definitely|definite; Entirely|entirely|entire; Guarantees::Usually too strong for Inference, but exactly right for Sufficient Assumption.|guarantees|guarantee|guaranteed",
    "Solely|solely|sole; Exclusively|exclusively; Invariably::Another way to say 'always'.|invariably; Most Important::Ranking claims need ranking evidence.|most important|the most|best|primary reason; Primarily::Says one factor outweighs the rest.|primarily|mainly|chiefly",
    "Undeniably|undeniably|undeniable; Wholly|wholly; Conclusively|conclusively|conclusive; Unprecedented::Claims nothing like it ever happened. Hard to support.|unprecedented; Necessarily::Strong on its own. 'Not necessarily' is the hedge.|necessarily",
    "Irrefutably|irrefutably|irrefutable; Categorically|categorically; Universally|universally|universal; Unequivocally|unequivocally|unequivocal; Incontrovertibly|incontrovertibly|incontrovertible; Indisputably|indisputably|indisputable",
  ],
},
{
  id: 'hedge', topic: 'logic', q: 'Name a hedged (softer) word that makes an answer easier to support.',
  nope: "Always::That's an extreme word. Hedges are the soft ones.|always|never|all|must|none|every|only|certainly|definitely|proves|cannot|impossible|completely",
  tiers: [
    "Some::At least one. Easy to support, which is why it shows up in right Inference answers.|some; May::Claims only that something is possible.|may; Might|might; Could::Claims only possibility.|could",
    "Possibly|possibly|possible; Likely::More probable than not, not certain.|likely; Probably|probably|probable; Often::Frequent, not always.|often; Sometimes|sometimes; Can::Possibility or ability, not certainty.|can",
    "Tends To|tends to|tend to|tendency; At Least One::Same as 'some'.|at least one; Perhaps|perhaps; Not Necessarily::Denies certainty without claiming the opposite.|not necessarily; Generally|generally; Usually|usually; In Part::A partial role, not the whole explanation.|in part|partly|partially",
    "Suggests::Claims support, not proof.|suggests|suggest; Typically|typically|typical; Frequently|frequently; Potentially|potentially; At Times|at times; Plausibly|plausibly|plausible",
    "Arguably|arguably; Conceivably|conceivably|conceivable; In Some Cases|in some cases; To Some Extent::Claims a degree, not all of it.|to some extent|to some degree; Occasionally|occasionally; Contributes To::One factor among others.|contributes to|contributing factor|contributes|contribute",
    "Ostensibly::Apparently, though maybe not really.|ostensibly; Ceteris Paribus::'All else being equal.'|ceteris paribus; Prima Facie::'At first glance.'|prima facie; Presumably|presumably; Seemingly|seemingly; Tentatively|tentatively|tentative",
  ],
},
{
  id: 'wrong-answers', topic: 'lr', q: 'Name a common trap in wrong answer choices.',
  tiers: [
    "Out of Scope::Talks about something the argument never addresses.|out of scope|outside the scope|scope|irrelevant; Too Extreme::Says more than the passage supports.|too extreme|extreme|too strong|overstated|overstatement; Opposite::Does the reverse of the task, like strengthening on a Weaken question.|opposite|opposite answer|reverse answer",
    "Reversal::Flips a conditional or a cause and its effect.|reversal|reversed|flips the relationship; Half Right, Half Wrong::Starts well, then adds a piece that fails.|half right half wrong|half right|half and half|partially correct|partly right; Irrelevant Comparison::Compares things the argument doesn't care about.|irrelevant comparison|comparison; True but Irrelevant::Accurate, but doesn't do what the question asks.|true but irrelevant|doesnt answer the question|true but doesnt answer",
    "Restates a Premise::Repeats the evidence instead of supplying the missing link. A classic Assumption trap.|premise restatement|restates a premise|restates the premise|premise booster|repeats the premise; Could Be True::Possible, but the question needs what must be true.|could be true|possible|merely possible; Shell Game::Swaps in a term that looks like the original but isn't.|shell game|term shift|bait and switch; Too Narrow::Covers only part of the passage on a Main Point question.|too narrow|narrow; Too Broad::Claims more ground than the passage covers.|too broad|broad",
    "Mistaken Negation::Negates both parts of a conditional without flipping them.|mistaken negation|negation trap|negation; Wrong Degree::Right idea, wrong strength, like 'proves' for 'suggests'.|wrong degree|degree|degree shift; Detail as Main Point::A true detail dressed up as the passage's main point.|detail as main point|detail|detail trap; Wrong Part of the Passage::Accurate about a different section than the one asked about.|wrong part|wrong paragraph|wrong part of the passage|wrong section; Outside Knowledge::Needs facts the passage never gives.|outside knowledge|real world|real world knowledge|outside information",
    "Wrong Subject::Swaps who or what the claim is about.|wrong subject|wrong group|subject shift|wrong actor; New Information::Brings in facts an Inference answer can't use.|new information|new info|unsupported; Distortion::Twists what the author said.|distortion|distorted|misrepresents|misrepresentation; Too Weak::Too soft to guarantee the conclusion on a Sufficient Assumption question.|too weak|weaker than needed|weak; Wrong Time Frame::Moves a claim about the past to the future, or the reverse.|wrong time frame|time shift|wrong time|timeframe",
    "Attractive Distractor::Built to catch test-takers who read too fast.|attractive distractor|distractor|trap answer; Answers the Wrong Question::Fits a different stem, like Strengthen when the stem asks for an Assumption.|answers a different question|wrong question|wrong question type|answers the wrong question; Conclusion Restatement::Repeats the conclusion instead of supporting it.|conclusion restatement|restates the conclusion|circular answer; Mixes Up Views::Gives one speaker's or group's view to another.|mixes up views|wrong viewpoint|wrong view|wrong speaker|mixes up the views; Unsupported Ranking::Ranks things the passage never ranks.|unsupported ranking|ranking|unsupported comparison",
  ],
},
{
  id: 'causal', topic: 'lr', q: 'Name a way to weaken a causal argument.',
  tiers: [
    "Alternative Cause::Something else caused the effect.|alternative cause|alternate cause|another cause|other cause|alternative explanation|different cause; Reverse Causation::The supposed effect actually caused the supposed cause.|reverse causation|reversed causation|reverse causality|reverse|reversal",
    "Coincidence::The two happened together by chance.|coincidence|chance|random chance; Cause Without Effect::The cause showed up and the effect didn't.|cause without effect|cause no effect|cause but no effect; Effect Without Cause::The effect showed up without the supposed cause.|effect without cause|effect no cause|effect but no cause",
    "Common Cause::A third factor causes both.|common cause|third factor|third variable|confounding variable|confounder|confound|lurking variable; Bad Data::The study or numbers behind the correlation are flawed.|bad data|flawed data|flawed study|problem with the data|data problem; Wrong Timing::The effect started before the cause did.|wrong timing|timing|effect before cause|temporal|effect came first",
    "Unrepresentative Sample::The pattern was found in a group that doesn't stand for the whole.|unrepresentative sample|sample|sampling|biased sample; Control Group::A comparable group without the cause shows the same effect.|control group|comparison group|control; No Mechanism::There's no plausible way the cause could produce the effect.|no mechanism|mechanism|no plausible mechanism|impossible",
    "No Dose Response::More of the cause doesn't bring more of the effect.|no dose response|dose response|dose; Effect Persists::Take away the cause and the effect stays.|effect persists|remove the cause|cause removed|effect remains",
    "Selection Effect::People who chose the cause differ in ways that explain the effect.|selection effect|self selection|selection bias|self selection bias; Regression to the Mean::An extreme result drifts back toward normal on its own.|regression to the mean|regression|regression toward the mean; Placebo Effect::Expectation, not the treatment, produced the change.|placebo|placebo effect; Hawthorne Effect::People changed because they knew they were being studied.|hawthorne|hawthorne effect|observer effect",
  ],
},
{
  id: 'flaw-language', topic: 'lr', q: 'Name a phrase that shows up in Flaw answer choices.',
  tiers: [
    "Fails to Consider::The argument overlooks a possibility that would hurt it.|fails to consider|fails to consider the possibility|fail to consider; Takes for Granted::LSAT for 'assumes without support'.|takes for granted|take for granted|taken for granted; Presumes Without Justification::Assumes something it never supports.|presumes without justification|presumes without providing justification|presumes|presume|without justification|without providing justification",
    "Overlooks the Possibility::Same idea as 'fails to consider'.|overlooks the possibility|overlooks|overlook; Confuses::Treats two different things as the same, like sufficient and necessary.|confuses|confuse|confusing; Relies On::Points at something the argument leans on, often a sample or a source.|relies on|rely on|relying on; Ignores|ignores|ignore",
    "Treats as Sufficient::Mistakes a necessary condition for a sufficient one.|treats as sufficient|treats a necessary condition as sufficient|taken as sufficient; Treats as Necessary::Mistakes a sufficient condition for a necessary one.|treats as necessary|treats a sufficient condition as necessary|taken as necessary; Draws a Conclusion From::Flags the jump from the evidence to the conclusion.|draws a conclusion from|draws a conclusion|concludes from; Infers::Flags an unsupported step from one claim to another.|infers|infer|inferring",
    "Uses a Term in Two Senses::Equivocation.|uses a term in two senses|two senses|two different senses|uses a key term ambiguously|ambiguously; Attacks the Source::Ad hominem in LSAT dress.|attacks the source|directs attention to the source|attacks the person|criticizes the source; Mistakes::As in 'mistakes a correlation for a cause'.|mistakes|mistake|mistaking; Inappropriately::Flags a move the argument had no right to make.|inappropriately|improperly",
    "Concludes Merely Because::Treats thin evidence as enough.|merely because|concludes merely because; Fails to Establish::Never shows something the argument needs.|fails to establish|fail to establish|does not establish; On the Basis Of::Points at the evidence the conclusion rests on.|on the basis of|based on; Generalizes From::Hasty generalization.|generalizes from|generalizes|generalizing|draws a generalization",
    "Rejects a Claim Because::Often flags rejecting a claim because one argument for it is weak.|rejects a claim because|rejects|rejects a position; Fails to Rule Out::Leaves an alternative open.|fails to rule out|does not rule out; Presupposes What It Seeks to Establish::Circular reasoning in LSAT wording.|presupposes what it seeks to establish|assumes what it seeks to establish|presupposes|restates its conclusion; Takes a Lack of Evidence::No proof it's true, treated as proof it's false.|lack of evidence|takes a lack of evidence|absence of evidence",
  ],
},
{
  id: 'stem-language', topic: 'lr', q: 'Name a phrase from a Logical Reasoning question stem.',
  tiers: [
    "Most Strengthens::Strengthen question.|most strengthens|strengthens|strengthen the argument|most strongly supports the argument|supports the argument; Most Seriously Weakens::Weaken question.|most seriously weakens|seriously weakens|weakens|undermines|most undermines|calls into question; Main Conclusion::Main Conclusion question.|main conclusion|main point|the main conclusion of the argument",
    "The Argument Relies on the Assumption::Necessary Assumption.|relies on the assumption|argument relies on|assumption required|requires the assumption|depends on the assumption|assumption on which the argument depends; The Conclusion Follows Logically If::Sufficient Assumption.|follows logically if|the conclusion follows logically if|conclusion follows logically|if assumed|properly drawn if|properly inferred if; Vulnerable to Criticism::Flaw question.|vulnerable to criticism|most vulnerable to criticism|reasoning is flawed|flawed because; Must Also Be True::Inference. Nothing new allowed.|must also be true|must be true",
    "Most Strongly Supported::Strong support, not certainty.|most strongly supported|strongly supported|most strongly supported by the information; Most Helps to Resolve::Paradox question.|most helps to resolve|helps to resolve|resolve the apparent discrepancy|explain the discrepancy|helps to explain|most helps to explain; Most Closely Parallel::Parallel Reasoning.|most closely parallel|most similar in its reasoning|similar in its pattern of reasoning|parallel; Plays Which Role::Role of a Statement.|plays which role|role played|figures in the argument|role in the argument",
    "Conforms Most Closely To::Principle Conform.|conforms most closely to|conforms most closely|conforms to; Proceeds By::Method of Reasoning.|proceeds by|argument proceeds by|method|technique; Disagree Over::Point at Issue.|disagree over|disagree about|committed to disagreeing|point at issue|at issue; Most Useful to Know::Evaluate the argument.|most useful to know|useful to determine|would be most useful|most important to know|evaluate",
    "Most Helps to Justify::Principle Strengthen.|most helps to justify|helps to justify|justify; EXCEPT::Flips the task. Four answers do the job, so find the one that doesn't.|except|each of the following except; Most Logically Completes::Fill in the blank.|most logically completes|logically completes|completes the argument|fill in; Cannot Be True::Pick what the facts rule out.|cannot be true|could not be true|must be false",
    "Committed to Agreeing::Point of Agreement.|committed to agreeing|agree about|agree that|would both agree; If True::Accept each answer as fact. Shows up on Strengthen, Weaken, and Paradox.|if true|which of the following if true; Responds By::One speaker answering another.|responds by|responds to|response; Most Accurately Expresses::Usually a Main Conclusion question.|most accurately expresses|accurately expresses",
  ],
},
{
  id: 'argument-parts', topic: 'lr', q: 'Name a part of an LSAT argument or question.',
  tiers: [
    "Premise::Evidence offered for the conclusion.|premise|premises|evidence; Conclusion::The claim the argument is trying to prove.|conclusion|claim; Assumption::An unstated premise the argument needs.|assumption|unstated premise|missing premise",
    "Stimulus::The short passage before the question.|stimulus|stim|passage; Question Stem::The question itself. It tells you the job.|question stem|stem|question; Answer Choices|answer choices|answers|choices|answer choice; Main Conclusion::The final point everything else supports.|main conclusion|main point",
    "Intermediate Conclusion::A conclusion that also serves as a premise for the main one.|intermediate conclusion|sub conclusion|subconclusion|subsidiary conclusion|intermediate; Background Information::Context that's neither premise nor conclusion.|background|background information|context; Opposing View::A position the author argues against.|opposing view|opposing point|counterpoint|other view|opposing position",
    "Counterpremise::A point against the author's conclusion, usually conceded.|counterpremise|counter premise|counterargument|counter argument; Concession::The author grants a point to the other side.|concession|concede; Example::A specific case used as evidence.|example|illustration; Principle::A general rule the argument applies.|principle|rule",
    "Hypothesis::A proposed explanation the argument tests or defends.|hypothesis; Rebuttal::The response to an opposing view.|rebuttal|refutation|response; Phenomenon::The fact an explanation tries to account for.|phenomenon|observation; Analogy::A comparison used as evidence.|analogy|comparison",
    "Supporting Premise::A premise that backs an intermediate conclusion.|supporting premise|support; Prediction::A claim about what will happen.|prediction|forecast; Recommendation::A conclusion about what should be done.|recommendation|proposal|plan; Paradox::Two facts that seem to conflict.|paradox|discrepancy; Qualifier::A word that limits how strong a claim is.|qualifier|hedge|qualification",
  ],
},
{
  id: 'reasoning-types', topic: 'lr', q: 'Name a kind of reasoning the LSAT tests.',
  tiers: [
    "Causal::Concludes that one thing causes another.|causal|causal reasoning|cause and effect|causation; Conditional::If-then logic.|conditional|conditional reasoning|if then|formal logic; Analogy::Two things are alike, so what's true of one is true of the other.|analogy|analogical|analogical reasoning|argument by analogy",
    "Statistical::Draws conclusions from numbers, rates, or percentages.|statistical|statistics|numbers|percentages; Sampling::Generalizes from a survey or sample.|sampling|survey|surveys|sample; Deductive::The premises guarantee the conclusion.|deductive|deduction; Inductive::The premises make the conclusion likely, not certain.|inductive|induction",
    "Appeal to Authority::Relies on an expert's view.|appeal to authority|expert|expert opinion|authority|testimony; Principle-Based::Applies a general rule to a case.|principle|principle based|principles; Comparison::Contrasts two groups, times, or places.|comparison|comparative|comparing; Generalization::Moves from specific cases to a general rule.|generalization|generalizing",
    "Counterexample::Refutes a general claim with one case that breaks it.|counterexample|counter example; Elimination::Rules out alternatives until one is left.|elimination|process of elimination|disjunctive; Explanation::Offers a hypothesis to account for a fact.|explanation|inference to the best explanation|best explanation|abductive|abduction; Plan::Argues a proposal will reach a goal.|plan|proposal|means and ends|means ends|recommendation",
    "Reductio ad Absurdum::Shows a view leads to an absurd result.|reductio|reductio ad absurdum|reduction to absurdity; Probabilistic::Reasons about what's likely.|probabilistic|probability|likelihood; Definitional::Turns on what a term means.|definitional|definition|definitions; Prediction::Infers what will happen from what has happened.|prediction|predictive|forecasting",
    "Hypothetical::Reasons from a supposed situation.|hypothetical|thought experiment; Classification::Argues something belongs in a category.|classification|categorization|categorical; Cost-Benefit::Weighs advantages against drawbacks.|cost benefit|cost benefit analysis|tradeoff|trade off; Argument from Silence::Treats the lack of a record as evidence.|argument from silence|silence",
  ],
},
{
  id: 'rc-tone', topic: 'rc', q: "Name a word that could describe an author's attitude in Reading Comprehension.",
  tiers: [
    "Critical|critical; Supportive|supportive; Neutral::Purely descriptive passages exist, but most authors take some stance.|neutral|objective; Skeptical::Doubtful. A very common LSAT tone.|skeptical|sceptical|skepticism",
    "Optimistic|optimistic; Cautious::Common, and often the right answer.|cautious|caution; Positive|positive; Negative|negative; Approving|approving|approval; Concerned|concerned|concern",
    "Qualified::Approval or criticism with limits. Often the right answer.|qualified|qualified approval|qualified support|qualified criticism; Ambivalent::Truly mixed feelings. Right only when the author is really torn.|ambivalent|ambivalence; Respectful|respectful; Tentative|tentative; Admiring|admiring|admiration; Dismissive::Too harsh for most LSAT authors.|dismissive",
    "Measured|measured; Appreciative|appreciative; Wary|wary; Guarded|guarded; Reserved|reserved; Enthusiastic::Rare. LSAT authors seldom gush.|enthusiastic|enthusiasm; Hostile::Almost never right.|hostile; Indifferent::Rarely right. The author cared enough to write the passage.|indifferent|apathetic",
    "Sanguine::Cheerfully optimistic.|sanguine; Circumspect::Careful, unwilling to take risks.|circumspect; Equivocal::Noncommittal, or open to more than one reading.|equivocal; Laudatory::Full of praise.|laudatory; Incredulous::Unwilling to believe.|incredulous; Disdainful::Contemptuous. Too strong for most passages.|disdainful|disdain",
    "Censorious::Severely critical.|censorious; Sardonic::Mocking. Very rare on the LSAT.|sardonic; Begrudging::Giving credit reluctantly.|begrudging|grudging|grudging respect; Diffident::Lacking confidence.|diffident; Approbatory::Expressing approval.|approbatory|approbation; Querulous::Complaining.|querulous",
  ],
},
{
  id: 'rc-passages', topic: 'rc', q: "Name a subject or structure you'll find in Reading Comprehension.",
  tiers: [
    "Law::Most sections include a passage about law or legal thinking.|law|legal; Science::Often natural science, like biology or geology.|science|natural science|natural sciences|physical science; Humanities::Art, literature, music, philosophy, history.|humanities|the arts",
    "Social Science::Fields like economics, sociology, and anthropology.|social science|social sciences; Comparative Passages::Two shorter passages on a related topic, read as a pair.|comparative|comparative passages|comparative reading|paired passages|passage a and b|dual passage|two passages; History|history|historical",
    "Literature|literature|literary criticism|literary; Philosophy|philosophy; Biology|biology; Economics|economics|economic; Art History|art history|art",
    "Old View vs. New View::A traditional view, then a challenger.|old view new view|traditional view|old view vs new view|competing views|two views; Problem and Solution::A problem, then a proposed fix.|problem solution|problem and solution; Phenomenon and Explanation::Something puzzling, then theories about it.|phenomenon explanation|phenomenon and explanation|explanation; Geology|geology|earth science; Anthropology|anthropology; Sociology|sociology",
    "Critique of a Theory::The author evaluates someone else's argument.|critique|critique of a theory|critical evaluation|evaluating a theory; Physics|physics|astronomy; Music|music|musicology; Legal Theory::How courts reason, interpret, and decide.|legal theory|jurisprudence|legal philosophy; Intellectual Property|intellectual property|copyright|ip|patent|patents",
    "Linguistics|linguistics|language; Environmental Science|environmental science|ecology|environment; Archaeology|archaeology|archeology; International Law|international law; Chronology::Events traced in time order.|chronology|chronological|timeline; Biography::Built around one person's life or work.|biography|biographical",
  ],
},
{
  id: 'study-habits', topic: 'prep', q: 'Name an LSAT study habit or strategy.',
  tiers: [
    "Practice Tests::Full, timed PrepTests under test conditions.|practice tests|practice test|preptests|preptest|pt|pts|full length|mock test|mock tests; Timed Sections|timed sections|timed section|timing|timed; Review::Going back over every question you missed, and the ones you guessed.|review|reviewing",
    "Blind Review::Redo a test's questions untimed before checking answers, so you can tell knowledge gaps from timing problems.|blind review|br; Drilling::Practicing one question type at a time.|drilling|drills|drill|drill by type|question type drills; Process of Elimination|process of elimination|poe|elimination; Wrong Answer Journal::A log of why you missed each question.|wrong answer journal|wrong answer log|error log|mistake log|wrong answer notebook",
    "Prephrasing::Predicting the answer before reading the choices.|prephrasing|prephrase|predict the answer|anticipate the answer|anticipating|predicting; Read the Stem First::Know the job before you read the stimulus.|read the stem first|stem first|question first; Skip and Flag::Mark the hard ones and come back.|skip|skipping|flagging|flag|skip and flag; Pacing|pacing|pace; Untimed Practice::Builds accuracy before speed.|untimed|untimed practice",
    "Diagramming::Writing conditionals as arrows.|diagramming|diagram|diagrams; Passage Mapping::A short note on what each paragraph does.|passage mapping|mapping|map|roadmap|passage map; Highlighting::Marking key words in the digital test.|highlighting|highlight|underline|annotating|annotate; LawHub::LSAC's official practice platform, with real PrepTests in the test interface.|lawhub|law hub; Tutoring|tutor|tutoring; Study Schedule|study schedule|study plan|schedule",
    "Spaced Repetition::Reviewing at growing intervals so it sticks.|spaced repetition|spacing; Endurance Training::Back-to-back sections to build stamina.|endurance|stamina|endurance training; Test-Center Practice::Most people now test in a center, so rehearse somewhere that feels like one.|test center practice|practice in a test center|simulate test center|test conditions|simulate test conditions; Low-Resolution Summary::A one-line gist of each paragraph.|low resolution summary|low res|low res summary; Score Tracking::Logging practice scores to spot trends.|score tracking|tracking scores|track scores",
    "Foolproofing::Redoing the same questions until you'd get them right every time. Started with Logic Games, works for LR too.|foolproofing|fool proofing|foolproof; Reading for Structure::Focus on what each part does, not every detail.|reading for structure|structure; Rest Before Test Day::A rested brain beats one more PrepTest the night before.|sleep|rest|rest day; Study Group|study group; Diagnostic Test::Your first timed test, to set a baseline.|diagnostic|diagnostic test|baseline; Stem Recognition::Naming the question type from the stem in a second.|stem recognition|identify question type|question type recognition",
  ],
},
{
  id: 'rc-support', topic: 'rc', q: 'Name a way an author can support a claim in a Reading Comprehension passage.',
  tiers: [
    "Example::A specific case that illustrates the claim.|example|examples|give an example; Evidence|evidence; Statistics::Numbers or data.|statistics|statistic|data|numbers",
    "Expert Opinion::Citing an authority in the field.|expert opinion|expert|experts|authority|citing an expert; Research::Pointing to studies or findings.|research|study|studies|findings; Analogy::Comparing the case to a similar one.|analogy|comparison",
    "Historical Precedent::What happened in similar past cases.|historical precedent|precedent|history|historical example; Case Study::A close look at one instance.|case study; Quotation::Using someone's own words.|quotation|quote|quotes|quoting; Experiment::A test designed to check the claim.|experiment|experiments",
    "Counterexample::A case that breaks a rival view.|counterexample|counter example; Anecdote::A short story. Weaker support than data.|anecdote|personal story|story; Survey|survey|poll|polling; Definition::Pinning down what a key term means.|definition|defining terms|define",
    "Rebutting an Objection::Answering a likely criticism before it lands.|rebutting an objection|answering objections|responding to objections|addressing counterarguments; Concession::Granting a small point to make the main claim more credible.|concession|conceding|concede; Hypothetical::An imagined scenario that tests the claim.|hypothetical|thought experiment; Primary Source::A document from the time or place in question.|primary source|primary sources|archival evidence|archives",
    "Reductio ad Absurdum::Showing a rival view leads somewhere absurd.|reductio|reductio ad absurdum; Inference to the Best Explanation::Arguing the claim explains the facts better than its rivals.|best explanation|inference to the best explanation; Etymology::Tracing where a word came from.|etymology; Close Reading::Careful analysis of a text's language.|close reading|textual analysis",
  ],
},
{
  id: 'rc-function', topic: 'rc', q: 'Name something a paragraph can do in a Reading Comprehension passage.',
  tiers: [
    "Introduce a Topic|introduce a topic|introduce|introduces the topic|introduction; Give an Example|give an example|example|provide an example|illustrate|illustration; Provide Evidence|provide evidence|evidence|support a claim|support",
    "Raise an Objection::Brings up a challenge to a view.|raise an objection|objection|raises an objection|object; Summarize|summarize|summary|sum up; Describe a Problem|describe a problem|problem|present a problem; Explain a Theory|explain a theory|explain|describe a theory|theory",
    "Respond to an Objection|respond to an objection|rebut|rebuttal|answer an objection|respond; Propose a Solution|propose a solution|solution|offer a solution; Contrast Two Views|contrast two views|contrast|compare|compare two views; Give Background::Context the reader needs first.|give background|background|context|provide context",
    "Qualify a Claim::Limits how far an earlier claim reaches.|qualify a claim|qualify|qualification|limit a claim; Critique a View|critique a view|critique|criticize|criticism; Present the Traditional View::Sets up the view the author will challenge.|present the traditional view|traditional view|old view|conventional view|conventional wisdom; Define a Term|define a term|define|definition",
    "Concede a Point|concede a point|concede|concession; Trace a History::Shows how something developed over time.|trace a history|history|chronology|historical overview; Predict Consequences|predict consequences|predict|prediction|implications; Apply a Principle|apply a principle|apply|application",
    "Reconcile Two Views::Shows that views that seem to clash can both hold.|reconcile two views|reconcile|synthesize|synthesis; Pose a Question|pose a question|raise a question|question; Acknowledge Limitations::Admits what the evidence can't show.|acknowledge limitations|limitations|admit limits; Speculate|speculate|speculation|hypothesize",
  ],
},
{
  id: 'rc-viewpoint', topic: 'rc', q: "Name a word that reveals the author's own opinion in a passage.",
  tiers: [
    "Unfortunately|unfortunately; However::Often marks the turn to the author's own view.|however; Clearly|clearly; Should|should",
    "Surprisingly|surprisingly|surprising; Regrettably|regrettably; Fortunately|fortunately; Must|must; Admittedly::Concedes a point, which usually means the author is on the other side.|admittedly",
    "Rightly|rightly|correctly; Wrongly|wrongly|mistakenly; Unconvincing|unconvincing; Compelling|compelling|persuasive; Flawed|flawed; Overlooks|overlooks|overlooked; Merely::Shrinks whatever follows.|merely|simply|only just",
    "Arguably|arguably; Dubious|dubious|questionable; Ironically|ironically; Undoubtedly|undoubtedly|doubtless; Valuable|valuable; Misguided|misguided; Naive|naive",
    "Laudable|laudable|commendable; Problematic|problematic; Simplistic|simplistic|oversimplified; Insightful|insightful; Tellingly|tellingly; Notably|notably",
    "Specious::Seems right but isn't.|specious; Facile::Too easy, glossing over the hard parts.|facile; Salutary::Helpful, good for things.|salutary; Lamentably|lamentably; Belies::Shows something to be false.|belies|belie; Untenable|untenable",
  ],
},
];
