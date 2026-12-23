# utm-tracking-preflight — Decisions Log

Permanent record of choices that should survive session turnover.
If a decision is reversed, strike it through and add the replacement
below — don't delete.

---

## Format

Each entry:
- **Date** — when decided
- **Decision** — one sentence, imperative voice
- **Why** — the reasoning, including what was tried and rejected
- **Scope** — what this applies to (file, chunk, deliverable, or "global")
- **Do not** — explicit anti-instructions, if any

---

## Architecture & Pipeline

[First arch decision goes here. Example structure:]

### YYYY-MM-DD — [Decision in one line]
- **Why:** [reasoning, including alternatives considered]
- **Scope:** [global / file / deliverable / etc.]
- **Do not:** [anti-instruction, if applicable]

---

### 2026-12-11 — Owner answers to the plan questions (owner)
- **Name:** Tracking Preflight, at trackingpreflight.lailarallc.com. The name is screened against real businesses in docs/name-screen.md before it appears on any page. If the screen is bad, stop and report; the fallback is UTM Preflight.
- **Class 7:** kept as "check the redirect" only.
- **Wrong-channel mediums:** deferred to v2 and logged in PLAN.md.
- **Approval:** all forks logged on 2026-12-11 are approved.

### 2026-12-11 — Verdict uses four buckets that sum to M (doctrine-derived; for Max's review)
- **Why:** this applies the honesty convention that breakdowns sum to verdicts. Class 2a only fragments rows, because GA4 channel rules are case-insensitive. Class 5 is a property setting, not a link defect. Counting either among "untraceable" would inflate the headline.
- **Buckets:** untraceable > check before launch > fragmented only > clean. Settings gaps get their own line.
- **Scope:** global.
- **Do not:** add 2a rows or settings gaps to the untraceable count.

### 2026-12-11 — Intent test redefined on Quellwood session landing URLs (doctrine-derived)
- **Why:** Campaign Math publishes a session-level event export, not a link list. Its rates are shares of sessions. Its A3 (missing session_start), A5 (gateway return) and A7 (stripped gclid) leave no defect in a landing URL.
- **Which data tests which class:**
  - Classes 1, 2a and 2b are tested on the vendored landing table. The harness feeds the truth channel label.
  - Classes 3, 5 and 7 are tested on the fixture.
  - Unrecoverable A2a spellings and A7 are disclosed blind spots, pre-registered at 0 flags.
- **2b numbers:** 2b carries the seeded count and a hand-adjudicated count. The gate uses the adjudicated count, and the gap is reported to Campaign Math.
- **Scope:** U1, U2 and U4.
- **Do not:** add aliases or edit expectations after seeing engine output without a new dated RULES.md entry.

### 2026-12-11 — Vendor Campaign Math at origin/main 4841f80, by decompressed-content hash
- **Why:** pre-registration. The local checkout was 3 commits behind origin. On a hash mismatch, stop and run U8.
- **Scope:** vendor/quellwood.
- **Do not:** edit the Campaign Math repo or its checkout.

### 2026-12-11 — Stack: SvelteKit static page and a pure JS engine; Node-only tests and vendoring
- **Why:** this is the same deploy and frame pattern as Payout Math and Campaign Math. Rejected: a no-build vanilla page, Vitest (an extra dependency), and a Python vendoring script (a second runtime).
- **Scope:** global.

### 2026-12-11 — Privacy is enforced by CSP, and the page loads no analytics
- **Why:** the paste may be a client's campaign plan. An in-origin analytics script can read it. The brief allows analytics "no more than the other free tools carry", and none is within that.
- **Scope:** U7.
- **Do not:** add an analytics or error-reporting script without revisiting this decision.

### 2026-12-11 — Do not quote "every one of those defects was decided before the first click"
- **Why:** $2,240.27 of Campaign Math's $5,064 untraced spend is class 6 bot traffic, per its hygiene ledger. U1 records the full composition.
- **Scope:** page copy and case study.

### 2026-12-12 — Launched at utmcheck.lailarallc.com; Links table fits at 1440 (owner)
- **Launch:** the domain is attached by Payout Math's domain job, copied line for line. noindex is removed from the page and the headers, and the browser test now asserts the page is indexable with its canonical on the domain. The domain returned 200 on 2026-12-12, with no robots meta tag or header.
- **1440 fit:** URL 250, Class 130, Fix 240 (sum 1,132 in a 1,135px box), and no min-width. The design gate checks for sideways scroll boxes at 1440 and 375.
- **Website cards (owner step 3): not done.** /campaign-analytics was retired in site redo slice 8 (it redirects 301 to /work), and /work has had no free tools row since then. Waiting for the owner to say where the card goes.
- **/publish: gate failed.** project-health.md lists no /ce:code-review and no /improve for this project. The repo stays private.

### 2026-12-12 — Links table stacks on phones; one privacy line (owner)
- **Links table:** at 640px and below each row is a labeled block, per the design system's Tables → Mobile rule. The URL is the unlabeled first line. Empty cells are hidden, the header is visually hidden, and explicit table roles are set. There is no scroll box and no min-width. Desktop is unchanged, and the 1440 column and row geometry matches the previous build exactly.
- **Test:** the 375 design gate now fails if any element on any view scrolls sideways. It fails on the old table and passes on the new one.
- **Privacy line:** the standalone "Nothing you paste leaves this page." line under the intro is removed, because Max's intro sentence already says it. No test pinned it.
- **"Check before launch"** stays as frozen (owner).
- **Known, not changed:** on phones the sort buttons sit in the hidden header, so the table can't be sorted there. At 1440 the Links box (1135px) is narrower than its 1181px table, so it scrolls 46px sideways. That was already true and was left as is under "desktop unchanged".

### 2026-12-12 — Name: UTM Check; Max audit fixes (owner)
- **Name:** UTM Check, domain utmcheck.lailarallc.com (not attached yet). It screened clean (docs/name-screen.md). This supersedes the 2026-12-11 "Tracking Preflight" ruling. The repo name stays utm-tracking-preflight.
- **Preview project:** the Cloudflare Pages project_name is now `utmcheck`. A Pages project cannot be renamed, so the deploy job creates a new project. The old `trackingpreflight` project stays until the owner removes it.
- **Title:** "UTM Check | Lailara LLC", pinned by a static test. That test also checks that visitor-facing copy has no em or en dash. The footer dash became a colon, as on the rest of the fleet.
- **Paste box:** at desktop widths the buttons sit under a shorter paste box (260px), so Screen links and Load example are above the fold at 1440x900. At 640px and below the source order (paste, questions, buttons) is unchanged.
- **Not done: "Check before launch" → "Likely to break".** RULES.md is frozen, and section 7 V3 fixes this label (V6 uses the phrase in the hook). Per the owner's instruction, stopped and reported.
- **View 5 already existed** with classes 4a, 4b, 6, 8 and 9, one line each with the reason, and the Campaign Math link. No change.
- **Do not:** rename the bucket label without first amending RULES.md through the owner.

### 2026-12-11 — Name: keep "Tracking Preflight" (owner)
- **Why:** The owner accepted the risk from the live PRE-FLIGHT Class 42 mark after reading docs/name-screen.md. The fallback, UTM Preflight, carries the same exposure.
- **Scope:** global. Page title, domain trackingpreflight.lailarallc.com, deploy project_name.

### 2026-12-11 — Build forks during U1–U4 (doctrine-derived; for Max's review)
- **Name kept off every page.** PRE-FLIGHT is a live USPTO Class 42 mark (Reg. 6825208, Picasso Labs) covering digital-analytics SaaS. The fallback, UTM Preflight, shares the same word. Both are owner calls; see docs/name-screen.md.
- **Google's source-category "spreadsheet" is a PDF.** It is vendored as both the original PDF and a converted CSV (819 rows), each hashed. Nothing was reconstructed.
- **Shortener list:** sambokai/ShortURL-Services-List (MIT) at 9c281f6. PeterDaveHello's list was rejected because of its CC-BY-SA terms. `rebrand.ly` is missing from the list and was left missing.
- **Alias list:** only `fb` and `ig`. `tt` was dropped because I had already seen it in Quellwood's generator, and choosing it would have fitted the rule to the test data.
- **2a canonical, rule 3:** "lexically smallest" breaks a tie among the most-common values. It does not apply to all values.
- **.gitattributes** keeps `vendor/**` byte-exact (`-text`), so hashes survive a Windows checkout. A fresh clone was verified.
- **Scope:** RULES.md, vendor/, the engine.
- **Do not:** add an alias, placeholder or shortener after seeing engine output on Quellwood without a RULES.md Amendment.

### 2026-12-12 — Preview deploy to pages.dev only; SvelteKit 3 not now (owner)
- **Preview deploy:** the owner approved deploying to trackingpreflight.pages.dev only. The deploy job is Payout Math's (reusable pages-deploy.yml@v1, project_name trackingpreflight, secrets: inherit) and runs only on main.
- **No domain:** the domain job is left out. trackingpreflight.lailarallc.com is not attached.
- **noindex, nofollow:** set by a robots meta tag and an X-Robots-Tag header. A browser test checks both, so they cannot be dropped by accident. Remove them, and that test, in the commit that attaches the domain.
- **Copy placeholders:** the intro lede and a verdict lead sentence are [MAX: ...] placeholders for the owner to write. The draft lede is kept in an HTML comment. The computed verdict sentence and its figures stay, because they are pre-registered (RULES section 7) and fed by the engine. Changing them would need a RULES amendment.
- **SvelteKit 3: not now (owner).** The page stays on SvelteKit 2.x. The npm audit advisories cover server features this static page does not use.
- **Do not:** attach the domain, remove noindex, or ship with a [MAX: ...] placeholder visible except on the pages.dev preview.

### 2026-12-11 — Build forks during U5–U7 (doctrine-derived; for Max's review)
- **Verdict copy pre-registered.** RULES.md section 7 (verdict, settings, fix and hook strings) and tests/expectations/copy.json were committed (0da3f3b) before copy.js existed. This is logged under Amendments as an addition; no class or bucket rule changed.
- **Verdict wording:** "untraceable as written: they will report as Unassigned, (not set) or without their campaign". This replaces the brief's "Direct": a bare link clicked in Meta can arrive as facebook.com / referral, which is Organic Social, so the sentence claims only what the rules show.
- **Hook N** counts check-bucket rows, so the sentence reads "links that need a fix or a check", not the brief's "problems found".
- **No medium remap table** was pre-registered, so off-spec-medium rows get no corrected URL. Corrected URLs cover case, alias and parameter-name fixes only.
- **SvelteKit 2.x kept** (fleet version, ^2.70), not 3.x. npm audit lists 3 advisories (kit ≤3.1, cookie). All concern server features: form actions, remote functions, cookies and prerender cache headers. This page has no server, and these are build-time devDependencies. Moving the fleet to kit 3 is a separate follow-up.
- **CSP split.** The meta CSP (SvelteKit hash mode) carries script-src with the boot-script hash. static/_headers carries only the no-egress directives plus frame-ancestors. A header default-src blocked the boot script, which the browser test caught. style-src-attr allows only SvelteKit's route-announcer style, by hash.
- **playwright-core 1.60.0, exact.** This is the fleet's version (data-standards-cheat-sheet), and its Chromium 1223 is already installed. It is test-only and not shipped. The alternatives were Puppeteer (not in the fleet) and no browser test, which would leave R16 unproven.
- **Link table renders in 150-row chunks** after the verdict paints. A single 5,000-row table layout blocked input for about 4.5s. Every row is rendered; nothing is paginated. The 1s bound in the test is unchanged.
- **Intake link:** https://lailarallc.com/contact, as on Payout Math, with no price. **Load example** is the 20-row pre-registered fixture.
- **No deploy job** even though the name is ruled. Publishing to trackingpreflight.lailarallc.com is an owner step; CI runs verify and build only.
- **Do not:** add default-src or script-src to static/_headers; it blocks the hashed boot script. Do not loosen the 5,000-row bound to make CI green. Report the timing instead.

### 2026-12-11 — Brief defaults kept
- **Spend column:** optional.
- **Gateway list:** Analyzify's 17 entries, pinned. Square and Authorize.net are left off as unsourced.
- **Class 7:** kept as "check the redirect".
- **Intake link:** shown with no price.
- **Deploy:** none until the tool is named, so nothing is published under a placeholder.

---

### 2026-12-12 — Auto-tagging gap counts only Google Ads links with no UTMs (owner ruling)
- **Decision:** "off" is a settings gap only when at least one Google Ads link has no utm_source and no utm_medium. The gap sentence counts those links and never reads 0.
- **Why:** the old SA rule said those rows "are already C1", which only holds for bare rows. A paste whose Google Ads links all carried UTMs printed "0 Google Ads links carry no UTMs" as 1 gap. Found by /ce:code-review.
- **Scope:** RULES SA and V4; verdict.js, copy.js, Settings.svelte.
- **Do not:** count a Google Ads row that has UTMs toward the auto-tagging gap.

### 2026-12-12 — Unreadable spend is listed, never summed as $0 (owner ruling)
- **Decision:** spend is read only as a plain dollar amount. Other non-blank spend cells on screened rows are listed by line number in a notice beside the rejected rows (RULES P5, V7).
- **Why:** stripping only `$`, commas and spaces turned other currencies and parentheses into silent $0, and read 1.234,50 as 1.2345. A figure the reader cannot see was dropped must not shrink the spend line. Converting currencies was not considered: the page has no rate to convert with.
- **Scope:** parse.js (toSpend), verdict.js (unreadSpend), +page.svelte. Weight cells are unchanged.
- **Do not:** guess a currency or a decimal convention.

---

### 2026-12-14 — Deploy job pinned by SHA and passes only the two Cloudflare secrets (doctrine-derived; for Max's review)
- **Why:** the code review's hardening item. The deploy job runs code from another repo while it holds deploy credentials. A tag like `@v1` can be moved; a commit SHA cannot. `secrets: inherit` hands over every org secret, but the reusable workflow declares only CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID.
- **Pin:** `pages-deploy.yml@28e799e` (the commit annotated tag v1 pointed at on 2026-12-14).
- **Scope:** .github/workflows/deploy.yml. The rest of the fleet still uses `@v1` with `secrets: inherit`.
- **Do not:** move back to `@v1` or `secrets: inherit` without a new entry. To take a reusable-workflow change, bump the SHA and its comment together.

---

### 2026-12-14 — SvelteKit 3 deferred fleet-wide, not per repo (owner)
- **Ruling:** this repo gets no SvelteKit 3 branch of its own. The upgrade, when it comes, is one fleet-wide move. Nothing further is open in utm-tracking-preflight.
- **Scope:** global. Supersedes the "upgrade on its own branch" next step in HANDOFF (2026-12-12 and 2026-12-14).
- **Do not:** open a per-repo SvelteKit 3 upgrade here.

---

## Data & Schema

[Decisions about data sources, schemas, transformations]

---

## Visualization

[Chart conventions, palette decisions, interactivity choices]

---

## Output Formats

[Decisions about deliverable formats, structure, organization]

---

## Writing & Voice

[Voice, style, terminology decisions specific to this project]

---

## Reversed / Superseded

When a decision is overturned:
1. Strike through the original entry above (don't delete)
2. Add a new entry below with the replacement decision
3. Note the link in both directions

This preserves the history of why something is the way it is.

## 2026-12-23: 2027 refresh
- The page opens on the built-in sample, already screened. The headline is counted from the sample: lines 2 to 5 are one Meta campaign written four ways (a test guards the count). No cost-per-error figure: the tool is for a data lead.
- Frame 1.6.0 is pinned by version and commit (30d5e03), because the v1.6.0 tag was not pushed when it was vendored.
- On phones the links table opens on the first four rows with one button for the rest. Computers still render every row.
- The browser tests take CHROME_PATH so they can run where the Playwright browser cannot be downloaded. CI is unchanged.
