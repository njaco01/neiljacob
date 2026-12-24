# Site rules

This is Neil's personal site: a hub for small side projects that run in the browser.

- Static site only: plain HTML/CSS/JS. No build step, no frameworks or npm unless Neil asks.
- Every project lives in `projects/<name>/` with its own `index.html`, and links back to the homepage.
- Add each new project to the homepage list with a one-line description.
- Shared look lives in `/styles.css`; homepage-only styles live in `/home.css`; project-specific styles go inside the project.
- Homepage: projects are grouped by category (Games, Law stuff). Law stuff is split by practice area (h4.sub-title + its own
  ul.index, no description lines): Employment, Discrimination and civil rights, Wage and hour, Housing, Sports, Administrative law.
  Add new tools to the right practice area, or add a new one. The homepage tab title is just "NJ"; link previews still say Neil Jacob.
- The projects section is underwater: light rays, kelp, fish, jellyfish, bubbles from the kelp beds, and bubbles that rise
  from a project on hover or focus. All of it lives in .ocean-deco and is skipped for reduced motion.
- Before You Call a Lawyer (projects/before-you-call/) stores everything in localStorage only and never sends it anywhere.
  It hands off to Claim Deadlines with ?date=YYYY-MM-DD plus optional &where=ny, &kinds=disc,race,wages,equalpay,fmla,whistle,
  &gender=1 and &gov=1, all of which that page reads.
- Know Your Building (projects/know-your-building/) pulls live from NYC Open Data in the browser: HPD violations (wvxf-dwi5),
  complaints (ygpa-z7cr), Housing Litigations (59kj-x8nc), and marshal evictions (6z8x-wfk4), matched by BBL from NYC Planning
  GeoSearch (falls back to BIN if the lot has nothing). No key needed; APP_TOKEN in the script is optional (Socrata app tokens are
  public). Socrata is slow and throws 503s, so queries run 3 at a time with retries and cache 15 minutes in sessionStorage.
  It shows building-level records only: no respondent, marshal, or tenant names, and no apartment numbers for evictions.
  Floors, apartments, and year built come from MapPLUTO through NYC Planning's public Carto SQL API
  (planninglabs.carto.com, table dcp_mappluto); the facade drawing uses that floor count and drops impossible floors.
  The heat panel uses Open-Meteo (credit is in Sources) plus New York time. The apartment box filters violations and
  fetches that apartment's complaints on demand. Recently viewed buildings live in localStorage (kyb-recent) only.
  Shareable links: ?bbl=&bin=&a=&boro=&hood=&zip=&lat=&lon=.
- Lease Rider Builder (projects/lease-rider/) is New York only and neutral between landlord and tenant. "Build a rider" turns
  agreed terms into plain-language clauses with warnings (Won't hold up / Limited by law / Ask a lawyer / Good to know) and
  a printed "Notes for the lawyer" page; "Check a clause" matches pasted lease text against New York rules (238-a fees,
  7-108 deposits, 235-b, 5-321, 259-c, 235-f, 226-b, 227-e, 5-905, FARE Act, Good Cause). Not for rent-stabilized units
  (builder turns off). Saves only to localStorage (lease-rider-v1). Rules last checked Dec 7, 2026; ?mode=check opens the checker.
  Look: the draft is a stapled sheet over the lease, with margin flags; editing a term highlights it in the draft (sun accent).
  Terms are a numbered, collapsible list with "What the landlord gets / What the tenant gets" for each (keep it neutral);
  the checker returns the pasted text marked up with numbered highlights tied to the findings.
- NIL Deal Checker (projects/nil-checker/, logic in checker.js) marks up a pasted college athlete deal and shows today's rules next to
  what S. 4668 (Protect College Sports Act of 2026) would change. Congress passed it Dec 20, 2026; as of Dec 23 it was NOT signed.
  WHEN IT'S SIGNED: set ACT.signed in checker.js to the date, re-read each "act"/"now" note, the drive strip and must-have wording
  ("would"), and change the homepage fact line. Text was read on GovInfo (Senate-passed text plus House amendments); check it
  against the enrolled bill or public law once posted. New York is the only state covered. Nothing pasted is saved or sent: keep it so.
  Findings: Get help before signing / Runs into the rules / Push back on this / Good to know. Rules last checked Dec 23, 2026.
- Good Service (projects/good-service/) is a canvas parkour game: a process server chases a defendant over rooftops in five levels.
  physics.js (movement, runs in the page and in Node), levels.js (level builder), ghosts.js (bot inputs the defendant and title screen
  replay), art.js (all drawing, five themes), audio.js (synthesized, off by default), game.js (loop, camera, menus, results).
  AFTER ANY CHANGE to physics.js or levels.js run `node projects/good-service/bot.js`: it proves every level can be finished, with all
  three seals and at the slowest speed, then rewrites ghosts.js. Old ghosts break if movement changes.
  Days: 60 or under = 308(1), 90 or under = 308(2), under 120 = 308(4), then dismissed under 306-b. Falls cost 5 days, seals give back 4.
  Results live in localStorage only (good-service-v1). ?debug exposes GSDebug for testing. Characters and cases are made up: keep them so.
  Legal facts (CPLR 306-b, 308, GBL 11, 6 RCNY 2-233b) last checked Dec 23, 2026.
- Use RELATIVE links only (`projects/x/`, `../../styles.css`), never ones starting with `/`.
  The site is currently served from a subpath (njaco01.github.io/neiljacob/) and will later move
  to a custom domain at the root; relative links work in both places.
- Everything must work on phones as well as desktop browsers.
- Commit with a clear message after each finished change and push to `main`; pushing publishes the site.
- Law Stuff tools share `/projects/law-tools.css`. Every legal tool must cite sources, show a "last checked" date,
  and say it's general information, not legal advice. Re-verify rates and deadlines before changing them.
- Deep Dicta and Sufficient Depth share `projects/deep-dicta/engine.js`; each has its own `data.js`. The engine's newer
  features (topics, wrong-way `nope` answers, logbook, dive profile, Enter to advance) switch on only when the page has the
  matching elements, so Deep Dicta keeps working without them. Sufficient Depth also has `decks.js` (six drill decks, original
  arguments and stems, never copied from PrepTests) and `drills.js` (rounds, per-card history, review pile, skills panel).
  Its look is a coral reef, with a pink "made for Belen" note and heart in the hero. Keep that note.
  Its LSAT facts (format, the August 2027 change, test centers, Score Preview) were checked against lsac.org on Dec 4, 2026.
- Homepage hero has four scenes (Long Beach, Manhattan, Churchill Downs, 2099) that share the sky/sun/moon time-of-day code.
  The city, the racetrack, and 2099 are drawn by script in index.html; each scene has its own lat/lon in SCENES (Churchill Downs
  uses Louisville sun times). Preview with ?scene=beach|city|derby|neon and ?t=HH:MM. The toggle reads Long Beach, Manhattan,
  Churchill Downs, 2099. 2099 (data-scene "neon") is an original neon New York: dark sky all day (NKEYS), wireframe skyline,
  ring sun and crescent moon (.neon-only inside #sun/#moon), a grid floor and light pulses animated by one rAF loop that runs
  only while 2099 is showing and on screen, and a short power-up (.n-boot) when opened. Keep it original: no light cycles,
  discs, logos, or anything else from the TRON films. Reduced motion gets a still frame.
- Churchill Downs is painter's order: buildDerby draws each structure whole, back to front, and colors come from the --d-* CSS
  variables in DERBY (day, night) that paintDerby sets. NEVER group shapes by color there: that is what made the end towers' windows
  show through the grandstand. TOWERS places the light towers and the pools under them; fitStand slides both on tall screens (and only
  then shows the middle tower, which would otherwise stand behind the name). The race is one rAF loop that runs only during a race;
  the finish pole's disc takes the winner's silks. Rain makes the track sloppy (--d-wet), snow covers roof and turf (--d-snow).
  Horses run right to left, which is correct seen from the infield. Reduced motion gets a still pack.
- Sky details shared by all scenes: the beach's night tint is an SVG rect in the sea's own frame (so its edge is the horizon on any
  screen shape); stars and clouds are anchored to the top (YMin); the sun and moon arc is fitted to the visible area and stays above the
  name; text turns light at tint > .2. A gradient must live in an SVG that is showing: one inside a hidden scene won't paint.
- Live weather comes from Open-Meteo (free, no key, attribution required: keep the footer credit). It is per scene,
  cached 15 minutes in sessionStorage, and fails quietly to just the time. Preview with ?wx=clear|cloudy|overcast|fog|drizzle|rain|heavy|snow|storm.
- 404.html is the message-in-a-bottle page. It is self-contained and sets <base> by script so links work at any depth.
- Every page links /favicon.svg and /analytics.js (GoatCounter; off until a code is set in analytics.js).
- Link previews: og.png at the root, and og:image/og:url tags use absolute URLs on njaco01.github.io/neiljacob.
  Every page also has a matching <link rel="canonical">, and sitemap.xml and robots.txt list the same URLs.
  When the custom domain goes live, update og:image, og:url, canonical, sitemap.xml, robots.txt, and the homepage JSON-LD.
  (robots.txt is only read at a domain's root, so it starts working after the move.)
- Home screen: manifest.webmanifest + apple-touch-icon.png + icons/ at the root for the site. Sufficient Depth has its own
  manifest and icons in its folder (standalone app, turtle icon), so it can be added to a phone's home screen on its own.
- Homepage has a skip link (Skip to projects), a <main> landmark, preloaded fonts, and Person JSON-LD with the LinkedIn link.
- Deep Dicta now uses the engine's logbook, dive profile, and real ocean zones too (law school flavored zone lines).
- The resume prints cleanly (Print or save as PDF button); print styles live at the bottom of home.css.
- Design system (Dec 2026 refresh): Libre Caslon (headings; self-hosted in /fonts) + Public Sans (body).
  Palette: ink #12324a, deep water #0a2234, sea-foam paper #eef3f0, sun #f2b84b (sparing accent), sea glass #3f7d70.
  Avoid generic tells: no all-caps eyebrow labels, no middle-dot meta strings, no arrows tacked onto links,
  no big-number stat tiles, no identical rounded cards for lists. Pre-refresh version: commit d346471.
- Cache busting: every local CSS/JS link carries ?v=VERSION. Bump it in all pages whenever CSS or JS changes, or visitors may see new HTML with old styles (GitHub Pages caches files ~10 minutes).
- Spanish: pages are written in English and i18n.js swaps in Spanish (?lang=es, or the switch by the back link; remembered per device).
  Words live in es/<page>.js as ["English", "Spanish"] pairs, matched on the exact English text, so WHEN YOU CHANGE ENGLISH TEXT, UPDATE
  ITS PAIR TOO or that line falls back to English. {0} is a value the page fills in, {1?s} is a conditional ending, {2*} is the user's own words.
  A line must be all Spanish or all English, never mixed. Use usted, and the agency names New York uses in its own Spanish materials.
  Mark things that must stay English with data-i18n="off" (the lease draft and lawyer notes, pasted contracts, HPD's violation notes).
  To check: open each page with ?lang=es, use every option, and look for leftover English; check that numbers match in every pair.
  Test Know Your Building with a real building that has hundreds of violations (2201 Davidson Avenue, Bronx): small ones hide problems.
  Not translated: Deep Dicta and Sufficient Depth (answers are typed in English, and the LSAT is in English),
  and Good Service (not done yet).
  Published Dec 23, 2026 at Neil's request BEFORE a fluent speaker reviewed it, so every Spanish page shows a "Traducción en revisión" note.
  Keep the note until a page is reviewed, then add that page's name to REVIEWED in i18n.js.
