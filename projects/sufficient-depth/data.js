// Sufficient Depth prompt bank (LSAT edition).
// Format: entries separated by ";", aliases by "|". The first alias is the display name,
// optionally followed by "::" and a one-line study note shown after the player answers.
// Rarity is an editorial estimate of how often an LSAT student would give each answer.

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
  id: 'lr-types', q: 'Name a Logical Reasoning question type.',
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
  id: 'flaws', q: 'Name a reasoning flaw that shows up on the LSAT.',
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
  id: 'sufficient', q: 'Name a word or phrase that introduces a SUFFICIENT condition.',
  tiers: [
    "If::'If A, then B' makes A sufficient for B.|if|if then",
    "When::'When A happens, B happens' makes A sufficient.|when; All::'All A are B' means being A is sufficient for being B.|all; Every::'Every A is B' means A is sufficient for B.|every",
    "Whenever::'Whenever A, B' makes A sufficient.|whenever; Any::'Any A is B' means A is sufficient for B.|any; Each::'Each A is B' means A is sufficient for B.|each; People who::'People who do A do B' makes A sufficient.|people who|those who|anyone who|everyone who|whoever",
    "In any case where::Introduces the condition that guarantees the outcome.|in any case where|in every case|in all cases where; Provided that::'B, provided that A' usually makes A sufficient.|provided|provided that; As long as::'B as long as A' makes A sufficient.|as long as|so long as",
    "In the event that::'In the event that A, B' makes A sufficient.|in the event that|in the event; No (as in 'No A is B')::'No A is B' means A is sufficient for not-B.|no|none",
    "Once::'Once A happens, B follows' makes A sufficient.|once; Wherever::'Wherever A, B' makes A sufficient.|wherever; Without exception::Signals that the condition always produces the result.|without exception",
  ],
},
{
  id: 'necessary', q: 'Name a word or phrase that introduces a NECESSARY condition.',
  tiers: [
    "Only if::'A only if B' makes B necessary for A.|only if; Unless::'A unless B' means if not A, then B (B is necessary for not-A).|unless; Requires::'A requires B' makes B necessary for A.|requires|require|required|requirement",
    "Must::'To do A, you must do B' makes B necessary.|must; Necessary::'B is necessary for A' makes B necessary.|necessary|necessary for; Only::'Only B are A' (or 'The only A are B') makes B necessary for A.|only|only ones; Without::'Without B, no A' makes B necessary for A.|without",
    "Depends on::'A depends on B' makes B necessary for A.|depends on|depends|dependent on; Need::'A needs B' makes B necessary.|need|needs|needed; Except::Works like 'unless' in conditional statements.|except|except if; Until::'Not A until B' makes B necessary for A.|until; Essential::'B is essential for A' makes B necessary.|essential",
    "Only when::'A only when B' makes B necessary.|only when; Prerequisite::'B is a prerequisite for A' makes B necessary.|prerequisite; Cannot occur without::'A cannot occur without B' makes B necessary.|cannot occur without|cannot without|can't without",
    "Indispensable::'B is indispensable to A' makes B necessary.|indispensable; Precondition::'B is a precondition of A' makes B necessary.|precondition; Hinges on::'A hinges on B' makes B necessary.|hinges on|hinges; Unless and until::Both parts point to the necessary condition.|unless and until",
    "Contingent on::'A is contingent on B' makes B necessary.|contingent on|contingent; Sine qua non::Latin for 'without which not', the essential condition.|sine qua non; Presupposes::'A presupposes B' makes B necessary.|presupposes|presuppose",
  ],
},
{
  id: 'conclusion', q: 'Name a word or phrase that signals a CONCLUSION.',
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
  id: 'premise', q: 'Name a word or phrase that signals a PREMISE (evidence).',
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
  id: 'rc-types', q: 'Name a Reading Comprehension question type.',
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
  id: 'contrast', q: 'Name a word that signals a CONTRAST or shift in view.',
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
  id: 'quantifiers', q: 'Name a quantifier you need to watch on the LSAT.',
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
  id: 'admissions', q: 'Name part of the LSAT or the law school admissions process.',
  tiers: [
    "Logical Reasoning|logical reasoning|lr; Reading Comprehension|reading comprehension|rc; Personal Statement|personal statement",
    "LSAT Score::Scored on a 120–180 scale.|lsat score|score|scaled score; GPA|gpa|undergraduate gpa|ugpa; Letters of Recommendation|letters of recommendation|lors|lor|recommendation letters|recommendations; LSAC::The Law School Admission Council, which runs the LSAT and the application system.|lsac",
    "Argumentative Writing::The LSAT's writing component.|argumentative writing|lsat writing|writing sample|writing section; Unscored Section::An extra variable section that doesn't count toward the score.|experimental|experimental section|unscored section|variable section; Diversity Statement|diversity statement; Addendum::A short explanation of something in the application, like a low GPA term.|addendum|gpa addendum|lsat addendum; Percentile::How a score compares to other test-takers.|percentile; Resume|resume; Waitlist|waitlist|wait list",
    "CAS::LSAC's Credential Assembly Service, which compiles transcripts and letters.|cas|credential assembly service; Early Decision::A binding application option at many schools.|early decision|ed|binding early decision; Rolling Admissions::Schools review applications as they come in, so applying early helps.|rolling admissions|rolling; Score Preview::Lets you see your score before deciding to keep it.|score preview; PrepTest::An official past LSAT used for practice.|preptest|prep test|practice test|pt; LawHub::LSAC's official digital practice platform.|lawhub|law hub; Scholarship::Merit or need-based aid offered with admission.|scholarship|merit scholarship|merit aid; Accommodations::Testing adjustments approved for test-takers with documented needs.|accommodations|testing accommodations; Fee Waiver::LSAC waiver covering test and application fees for eligible applicants.|fee waiver",
    "Why X Essay::A short essay on why you want to attend a particular school.|why x|why x essay|why school essay; Character and Fitness::Disclosure questions about conduct, relevant later for bar admission.|character and fitness|c and f; ABA 509 Report::Each school's required public disclosure of admissions, costs, and scholarship data.|509|aba 509|509 report|standard 509; Splitter::An applicant with a high LSAT and a lower GPA.|splitter; Reverse Splitter::An applicant with a high GPA and a lower LSAT.|reverse splitter; Seat Deposit::Payment to hold your place in an incoming class.|seat deposit|deposit; Scholarship Negotiation::Asking a school to reconsider its aid offer, often using competing offers.|scholarship negotiation|negotiating scholarships|negotiation; Score Band::The range around your score that reflects measurement error.|score band|band",
    "KJD::'Kindergarten through J.D.', an applicant going straight through school without working first.|kjd|k jd; Interview::Some schools offer or invite admissions interviews.|interview|admissions interview; Dean's Certification::A form some schools require from your college confirming good standing.|deans certification|dean certification; Score Cancellation::Choosing not to keep a test score.|cancel|score cancellation|cancellation; Withdrawal::Leaving the test before it ends, recorded on the score report.|withdrawal|withdraw; Score Release Day::The day LSAT scores come out, usually a few weeks after the test.|score release|score release day|release day; Optional Essay|optional essay",
  ],
},
];
