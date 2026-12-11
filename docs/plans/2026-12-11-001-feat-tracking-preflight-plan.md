---
title: "feat: Tracking Preflight, client-side campaign link and GA4 settings screen"
type: feat
status: active
date: 2026-12-11
deepened: 2026-12-11
origin: docs/brainstorms/2026-12-11-tracking-preflight-requirements.md
---

# feat: Tracking Preflight, client-side campaign link and GA4 settings screen

## Summary

Build in gated order:
1. Pin every external rule source, and Campaign Math's published Quellwood data, at dated or hashed versions.
2. Freeze the rules and the intent-test expectations in writing.
3. Build a framework-free rule engine, and prove it on the vendored Quellwood landing URLs and a hand-built fixture (the readiness gate).
4. Put the five views on a static SvelteKit page that makes no network request with pasted data.

The rule engine lives in its own module, with no DOM and no I/O, so tests and page run the same code.

---

## Problem Frame

See origin: `docs/brainstorms/2026-12-11-tracking-preflight-requirements.md`. Plan-specific framing: the brief's intent test assumed a link-level "Quellwood URL set". What Campaign Math actually publishes is a session-level GA4 event export, plus truth sessions and a seed log, hashed by decompressed content in `data/manifest.json` at the source commit. The plan turns that into a link-shaped test set without editing the source repo.

---

## Assumptions

*Authored headless. These are agent inferences, to be reviewed before implementation.*

- The published files at campaignmath.lailarallc.com/data/ are what pinned commit `4841f80` produced. U1 proves this by hash. On a mismatch, U1 stops and records it in FAILURES.md. Regenerating at the pinned commit then becomes its own sized step (U8), not a hidden part of U1.
- Real pasted final URLs rarely carry a gclid, because auto-tagging appends it at click time. The engine still parses a gclid when one is present and treats it as a Google Ads signal. The derived landing table replaces gclid values with a fixed placeholder. The intent harness relies on the channel column, not the gclid, to recognise Google Ads rows (see U4).
- Unassigned needs only "no default-channel rule matches". The tool therefore does not need Google's unstated evaluation order between channels, and v1 does not show a predicted channel.
- The URL-shortener list can be vendored under its licence. If it cannot, a short sourced list replaces it.
- A 5,000-row paste is the size bound for a large launch sheet. The figure is an assumption, recorded in RULES.md.

---

## Requirements

Carried from origin R1–R18. R10 and AE1 were amended on 2026-12-11 after plan review: unlabelled bare links go in the check bucket, and canonical cluster members are clean. This plan adds:

- R19. Every rule input is a vendored file: channel regexes, source-category list, placeholder list, alias list, gateway list and shortener list. Each file's sha256 lives in its directory's `MANIFEST.json`. `docs/ANCHORS.md` gives each one's source URL and read date and points to that MANIFEST. Rules cite these files, never memory.
- R20. Intent-test expectations come from Campaign Math truth (seed log plus truth sessions) and from hand adjudication written in RULES.md. They are committed **before** the rule engine exists. A failed expectation is reported, not tuned.
- R21. Hardening for the privacy line:
  - A Content-Security-Policy blocks outbound requests: `connect-src 'none'`, `form-action 'none'`, `base-uri 'none'`, no third-party script sources.
  - The page loads no third-party analytics.
  - Pasted values are rendered as text only.
  - CSV export neutralises spreadsheet formulas.
- R22. The intake link sits under an engine-built hook sentence. It carries no price.

**Origin actors:** A1 (campaign builder), A2 (cold reviewer)
**Origin flows:** F1 (screen a launch list)
**Origin acceptance examples:** AE1 (R5, R10), AE2 (R4, R9), AE3 (R8, R10), AE4 (R1), AE5 (R9)

---

## Scope Boundaries

- Carried from origin: no redirect following, no fetch of any pasted URL, no API, no backend, no uploads, no accounts. Classes 4a, 4b, 6, 8 and 9 are named, not screened. The tool does not build links and shows no price.
- No predicted-channel column (see Assumptions). The tool reports Unassigned or not, never "lands in Organic Social".
- "Clean" means the link will not land in Unassigned, Direct or (not set). View 5 says that a link reaching the wrong channel is not screened.

### Deferred to Follow-Up Work

- Regenerating Quellwood at the pinned commit (U8). This runs only if U1's hash check fails.

- Launch pattern: Max audit, case study at lailarallc.com/work/<name>, grid cards, `/publish`, profile README row. These follow the design gate in a later arc. The visibility flip is owner-gated.
- "Mis-channelled" mediums: a medium that maps to the wrong channel rather than to none (e.g. a paid medium without the paid regex, so it lands in Organic Social). This is a candidate class, not in the brief. It would add scope, so it is an owner question.
- Campaign Math follow-up, if U4 shows its A2b "Unassigned" labels disagree with Google's rules for any off-spec medium (e.g. `meta/social_ad`). Route it to that repo as a finding; do not change it from here.

---

## Context & Research

### Relevant Code and Patterns

- Deploy and stack: Payout Math `.github/workflows/deploy.yml`. Jobs `verify` → `build` → `deploy` (`lailarallc/reusable-workflows/.github/workflows/pages-deploy.yml@v1`, explicit `project_name`, `secrets: inherit`) → non-fatal `domain`. Actions are pinned by SHA.
- Web stack: SvelteKit ^2.70, Svelte ^5.56, adapter-static, Vite ^8 (Payout Math `web/package.json`; Campaign Math matches).
- Frame: `lailara-frame.css` v1.5.1 plus 8 woff2 fonts, vendored under `static/lailara/` (Payout Math and Campaign Math). Per memory, the font weight must be checked on v1.5.1+ copies.
- Vendoring with MANIFEST plus sha256: Reserve Math `vendor/payout-math/MANIFEST.json` `{source_repo, source_commit, excluded[], sha256{}}`, tested by `tests/test_engine.py::Vendored`.
- Byte-identical rebuild test: Payout Math `tests/test_pipeline.py::test_byte_identical_rebuild`.
- Campaign Math data:
  - `data/manifest.json` at `4841f80` gives the decompressed-content sha256 of `export/events.csv.gz`, `truth/sessions.csv.gz` and `truth/seed_log.csv.gz`.
  - `scripts/split_export.py`: the header plus rows of three monthly files reproduces `events.csv.gz`.
  - Truth sessions carry `link`, `campaign_id`, `bot`, `recorded_*`.
  - The seed log carries `class, sid, ref, detail`.
- Campaign Math canonical tagging is in code, not the roster (`generate_universe.py` `clean_recording()`):
  - google: gclid only
  - meta: facebook or instagram / paid_social
  - tiktok / paid_social
  - partner_network / affiliate
  - quellwood_news / email
  - Off-spec mediums seeded for A2b: `newsletter`, `partner`, `social_ad` (with sources `meta` and `tt`).
- GTIN Validator is server-side (FastAPI on Fly). Only its `triggerDownload()` blob pattern transfers. Nothing in the fleet is a client-side paste tool, so this pattern is new.

### Institutional Learnings

- Memory: `env_localhost_5432_prod_risk`. Not relevant here, because the tool has no DB. Memory: `project_frame_font_weight_bug`, so vendor fonts from v1.5.1 and check usWeightClass.
- Campaign Math anchors (`docs/anchors-research.md`) already READ 9756891, 15593651 and 12313109. They are reusable, but must be re-read and re-dated for this repo.

### External References (research agent, 2026-12-11; WebFetch extracts, re-read verbatim in U1)

- Default channel group: https://support.google.com/analytics/answer/9756891. Definitions are case-insensitive.
  - Paid regex `^(.*cp.*|ppc|retargeting|paid.*)$`.
  - Paid Search, Social, Video and Shopping need a source-category list.
  - Email matches source or medium `email|e-mail|e_mail|e mail`. Affiliates is medium exactly `affiliate`. There is a new AI Assistant channel.
  - Unassigned applies when nothing matches.
  - Source-category spreadsheet: linked from the page (storage.googleapis.com/support-kms-prod/…), not yet opened.
- UTM parameters: https://support.google.com/analytics/answer/10917952. Values are case-sensitive in reports. "Missing UTM parameters will result in (not set)". Medium-without-source behaviour is not stated.
- Unwanted referrals: https://support.google.com/analytics/answer/10327750. Uses `ignore_referrer`, max 50 per stream, own domains excluded by default. Match types and retroactivity are not stated on the page.
- Auto-tagging tests: https://support.google.com/analytics/answer/2938246 (redirect guidance). https://support.google.com/analytics/answer/15593651 covers the gclid-unusable fallback to UTMs.
- Gateways: Analyzify https://docs.analyzify.com/referral-exclusions-on-ga4 (17 entries). Square and Authorize.net are unsourced.
- Shorteners: github.com/PeterDaveHello/url-shorteners (CC-BY-SA-4.0) and github.com/sambokai/ShortURL-Services-List (MIT, snippet only).
- Prior art:
  - Leadfeeder UTM checker: single URL, client-side, predicts the GA4 channel.
  - GA4 UTM Channel Checker: a Chrome extension, single URL.
  - ga4-utm-hygiene-checker.vercel.app: naming only, bulk in "early access".
  - None asks about property settings, checks gateways or flags shorteners.

---

## Key Technical Decisions

- **Rules in a framework-free JS module; the page in SvelteKit static.** The alternative was a no-build vanilla HTML page. SvelteKit wins on fleet consistency: the same deploy workflow, the same frame, and Max audits a familiar shape. The pure module keeps logic testable without a browser.
- **One toolchain: Node's built-in `node:test` and `node:zlib` for everything, including vendoring and derivation.** The alternatives were Vitest, which adds a dependency, and a Python vendoring script, which would mean a second runtime and duplicate hash tests. Neither is needed.
- **The engine takes its lists as arguments and never imports them.** A small loader per runtime reads the raw files: Vite `?raw` in the page, `fs` in tests. One shared parse function turns the raw text into lists. A test proves both loaders give identical lists. This keeps "tests run what ships" true.
- **Vendor a derived landing-URL table, not the raw 1.4M-event export.**
  - Contents: distinct `session_start` `page_location` values (gclid value normalised) with session counts, split by truth link group and seeded class (with the A2a `detail` kind).
  - Join: the export has no sid, so the derivation joins it to truth on (client_id, ga_session_id = session ts). A5 gateway-return `session_start` rows have no truth campaign session and are excluded by a stated rule.
  - MANIFEST: the source commit, the source decompressed-content hashes (re-verified on download), the derived file's sha256 and the derivation script's sha256.
  - The raw files stay out of git, for size (the same choice Campaign Math made).
  - Rejected alternative: rebuilding one URL per link from truth `recorded_*` fields. Those are post-GA4 values, not the URL text a builder pastes, so they would skip the parser.
- **The intent harness feeds a labelled paste.** It builds a CSV with columns url, channel and sessions.
  - The channel comes from the truth link group, mapped Google Ads / Meta / TikTok / Email / Affiliate. RULES.md pre-registers the mapping.
  - The engine accepts an optional weight column. It is used for counts only and never for classification or for the 2a canonical pick, which is row-weighted.
  - This is the labelled-paste path. The unlabelled path is proven on the fixture.
- **Intent-test denominators come from truth, not from the tool.**
  - A1's rate is over sessions whose truth link is a paid-social or email campaign. A2a and A2b rates are over tagged sessions.
  - All denominators include only sessions that have a `session_start` row.
  - Sessions with no campaign link (organic, direct) are excluded. Bot sessions are excluded, because class 6 is out of scope.
  - Both session-weighted and link-weighted rates are reported, because the verdict counts links.
- **A2a tags only non-canonical members.** A2a expectations are split by seed-log `detail`. Before the engine exists, RULES.md lists which `spelling_variant` transforms the normaliser recovers:
  - Separator swaps are recovered.
  - chili→chilli, a stripped trailing s and `_v2` are not.
  - The expectation is case variants plus recoverable spelling variants. The rest is a disclosed blind spot with expected 0 flags. No alias is added to fit Quellwood.
- **Google Ads recognition when the paste has no channel column.** A bare link with no UTMs and no gclid could be an auto-tagged Google Ads final URL. It goes to "check before launch", with the fix "if this is a Google Ads link with auto-tagging on, it is fine; otherwise add UTMs". It does not go to untraceable. Auto-tagging "not sure" treats Google Ads rows as check-before-launch with "confirm auto-tagging".
- **What each class is tested on:**
  - Classes 1, 2a and 2b: the Quellwood landing table.
  - Classes 3, 5 and 7: the fixture only. Their Quellwood mechanisms (missing `session_start`, gateway return, stripped gclid) leave no defect in a landing URL.
  - A7 sessions in the labelled table must come out clean, which pre-registers that the tool cannot see them.
  - A3 sessions are absent from the table by construction (they have no `session_start`). The test asserts zero A3 sids rather than "clean".
- **Pre-registration order is enforced by commit order.** `docs/RULES.md` plus `tests/expectations/quellwood.json` land in a commit before any rule-engine file exists. The PR description shows the order.
- **2b has two pre-registered numbers.**
  - The first is the seed-log count, what Campaign Math labels Unassigned.
  - The second is a hand-adjudicated verdict for each off-spec pair (`newsletter`, `partner`, `meta`/`tt` + `social_ad`). It is written in RULES.md from the vendored channel rules with ANCHORS citations, not computed by code.
  - The gate is the adjudicated count. The gap to the seeded count is reported in HANDOFF and routed to Campaign Math as a finding, and is never called a pass on the seeded rate.
  - Google wins on the page. This applies the integrity rules: no post-hoc tuning, and bounds are disclosed rather than tuned.
- **Privacy is enforced, not only tested.**
  - A `_headers` CSP and no third-party analytics. The alternative was the other free tools' analytics. It was rejected: an in-origin script can read the paste box, and CSP `connect-src 'none'` would block it anyway.
  - Paste box set to `autocomplete=off` and `spellcheck=false`.
  - Values rendered only as text, with no `{@html}`. Corrected URLs are never clickable. Only http and https rows parse.
  - CSV cells starting with `= + - @`, tab or CR are prefixed with `'`.
- **Page layout.**
  - One route. Inputs sit at the top, with an explicit Screen button and a "Load example" button that loads the 20-row fixture.
  - The verdict follows, with anchor tabs for views 2–5. At 375px the tabs collapse into a select.
  - The verdict hierarchy puts the sentence and the untraceable count first. The other buckets appear as one ordered list that sums to M. The settings line is set apart.
- **Cloudflare Pages `project_name` and subdomain wait for the name.** They are not the repo name, by fleet pattern. Until the owner names the tool, the workflow runs verify and build only. There is no deploy job, so nothing is published under a placeholder. The deploy and domain jobs land in the naming commit.

---

## Open Questions

### Resolved During Planning

- Stack: SvelteKit static plus a pure JS engine (above).
- Gateway list source: Analyzify's 17, pinned. Square and Authorize.net are left off unless a source is found in U1.
- Predicted channel shown? No (avoids an unstated evaluation order).
- Column detection: header names are matched case-insensitively against listed sets in RULES.md: url / link / landing page / final url; spend / budget / planned spend; channel / platform. The leftmost match wins, and the page shows which column it used. With no header, the paste is treated as one URL per line.
- Hook sentence N: the number of rows not clean. Settings gaps are named separately, not added to N.
- Is the $5,064 a link-defect figure? No. $2,240.27 is class 6 spend. U1 records the composition in ANCHORS.md so copy never says "every defect was decided before the first click".

### Deferred to Implementation

- Exact GA4 behaviour for medium-without-source. Re-read 10917952 and 13504892 in U1. If the docs don't say, the page says what the tool flags and why, without asserting GA4's display value.
- Referral exclusion match semantics (contains vs exact). Read in U1. RULES.md's class 5 test follows the doc, and if unstated, uses "domain or any subdomain" and states the assumption on the page.
- Whether live published data hashes match `4841f80`. This decides download vs regenerate.
- Shortener list licence fit.

---

## Output Structure

    docs/ANCHORS.md
    docs/RULES.md
    vendor/quellwood/{landing_urls.csv, MANIFEST.json, NOTICE.md}
    vendor/google/{source-categories.csv, channel-rules.md, MANIFEST.json}
    vendor/lists/{gateways.txt, shorteners.txt, placeholders.txt, aliases.txt, MANIFEST.json}
    scripts/vendor-quellwood.mjs
    src/lib/engine/lists.js (shared list parser; loaders per runtime)
    static/_headers (CSP)
    src/lib/engine/{parse.js, rules.js, verdict.js, export.js}
    src/routes/+page.svelte, src/lib/views/*.svelte
    static/lailara/ (frame v1.5.1 + fonts)
    tests/{vendor.test.mjs, engine.test.mjs, intent.test.mjs, determinism.test.mjs, privacy.test.mjs}
    tests/fixtures/preflight-20.csv, tests/expectations/quellwood.json
    .github/workflows/deploy.yml

---

## High-Level Technical Design

> *Directional guidance for review, not implementation specification.*

```mermaid
flowchart LR
  P[paste text] --> PA[parse: rows, columns, URL parts]
  F[4 answers] --> R
  PA --> R[rules: per-row class tags + settings gaps]
  V[(vendored lists + channel rules)] --> R
  R --> VD[verdict: 4 buckets sum to M, settings line, spend]
  VD --> UI[5 views]
  R --> X[CSV export + corrected URL]
```

Bucket precedence per row: untraceable (1, 2b, 3) > check before launch (7, plus unlabelled bare links) > fragmented only (non-canonical 2a) > clean. This matches the amended origin R10. The sum of the buckets equals parsed rows M. Rejected rows are listed apart and never counted.

---

## Implementation Units

### U1. Pin anchors and vendor Quellwood (plan step one: before any rule)

**Goal:** `docs/ANCHORS.md` lists every external source with URL, read date, READ/SNIP status and key rule text. Each rule input is vendored with a sha256. Campaign Math's published set is vendored at commit `4841f80` (or a later origin/main commit, recorded) and checked by hash.

**Requirements:** R19, origin success criteria; brief §5.

**Dependencies:** none.

**Files:**
- Create: `docs/ANCHORS.md`, `vendor/google/*` (with MANIFEST), `vendor/lists/gateways.txt`, `vendor/lists/shorteners.txt`, `vendor/lists/MANIFEST.json`, `vendor/quellwood/landing_urls.csv`, `vendor/quellwood/MANIFEST.json`, `vendor/quellwood/NOTICE.md`, `scripts/vendor-quellwood.mjs`
- Test: `tests/vendor.test.mjs`

**Approach:**
- Re-read each Google page (9756891, 10917952, 10327750, 2938246, 15593651, 13504892) and the Analyzify list in full. Record the date, and quote rule text only where the rule needs it.
- Open and vendor Google's source-category spreadsheet as CSV with its sha256. If it is unreachable, stop and record the gap. Do not reconstruct it from memory.
- Download the published Quellwood files (three monthly event files, truth sessions, truth seed log). Decompress, concatenate per `split_export.py`, and compare each decompressed-content sha256 with `data/manifest.json` read via `git show 4841f80:data/manifest.json`. Do not touch the Campaign Math checkout or its branches. On a mismatch, stop and record it in FAILURES.md, then do U8.
- Derive the landing table from `session_start` rows: page_location with the gclid value replaced by `{gclid}`, joined to truth sessions and the seed log. Count sessions per (URL, truth link group, seeded class).
- Record the composition of the $5,064 by class from Campaign Math's `results.json` hygiene ledger in ANCHORS.md.

**Patterns to follow:** Reserve Math `vendor/payout-math/MANIFEST.json` and its `Vendored` tests.

**Test scenarios:**
- Happy path: every file under `vendor/` matches its MANIFEST sha256, and the file set equals the manifest keys.
- Happy path: the recorded source hashes equal `4841f80:data/manifest.json` values.
- Edge case: re-running the derivation on the same downloads gives a byte-identical `landing_urls.csv`.
- Error path: a tampered vendored file fails the hash test with the file named.
- Happy path: the landing table contains zero A3 sids.

**Verification:** ANCHORS.md has no rule source without a date and URL. Vendor tests pass.

### U2. Freeze rules and pre-register expectations

**Goal:** `docs/RULES.md` states the exact test for each in-scope class, the parsing behaviours (R3), bucket precedence, and the 2b check as "no rule in `vendor/google/channel-rules.md` matches". It names the gateway, placeholder, alias and shortener lists. `tests/expectations/quellwood.json` holds the expected flagged-session counts per class, computed from truth alone.

**Requirements:** R3–R10, R20.

**Dependencies:** U1.

**Files:**
- Create: `docs/RULES.md`, `vendor/lists/placeholders.txt`, `vendor/lists/aliases.txt`, `tests/expectations/quellwood.json`, `tests/fixtures/preflight-20.csv` (with expected tags per row)

**Approach:**
- Expectations come from the seed log, truth sessions and written adjudication, never from running a rule.
  - A1: expected count.
  - A2a: split by `detail`; the recoverable transforms are listed.
  - A2b: seeded count plus the hand-adjudicated per-pair count.
  - A7 and truth-clean campaign sessions: expected 0 flags.
  - A3: absent.
  - Rounding tolerance is stated up front.
- RULES.md also pre-registers: the truth-group → channel-label mapping; column-detection header sets; the placeholder scope (utm_source only, so `{gclid}` never matches); "not sure" handling; and the definition of clean.
- The fixture holds 20 URLs, at least one per rule and every brief edge case: uppercase keys, encoded values, a fragment before the query, duplicate params, whitespace, a shortener, plus a gateway gap and an auto-tagging-off Google row.
- This lands as its own commit before U3.

**Test expectation:** none in this unit; it produces the expectations U3 and U4 test against.

**Verification:** RULES.md cites an ANCHORS entry for every rule. Expectations and fixture are committed before any engine file exists.

### U3. Parser and rule engine

**Goal:** a pure module. It takes paste text and four answers and returns parsed rows, class tags, fixes, settings gaps, the verdict and the export rows, deterministically.

**Requirements:** R1–R10, R15 (corrected URL), R17; AE1–AE5.

**Dependencies:** U2.

**Files:**
- Create: `src/lib/engine/parse.js`, `src/lib/engine/rules.js`, `src/lib/engine/verdict.js`, `src/lib/engine/export.js`, `src/lib/engine/lists.js`
- Test: `tests/engine.test.mjs`, `tests/determinism.test.mjs`

**Approach:**
- Parse with the platform URL API. Key handling follows RULES.md: duplicate params take the first value, as RULES.md states.
- Lists are passed in as arguments. The loaders are `?raw` in the page and `fs` in tests, with one shared parser. Nothing is fetched at runtime.
- An optional weight column is used for counts only.
- Only http and https rows parse.
- CSV export prefixes formula-leading cells.
- Clustering for 2a picks the canonical by count, then lexical order. Output ordering is stable (input order) everywhere.

**Execution note:** Test-first against `tests/fixtures/preflight-20.csv`.

**Test scenarios:**
- Covers AE1. `facebook` ×5, `Facebook` ×3, `fb` ×2 → 0 untraceable, 5 fragmented, 5 clean, canonical `facebook`.
- Unlabelled bare link with no UTMs → check before launch, not untraceable. The same link labelled Meta → class 1.
- `javascript:alert(1)` row → rejected. A utm value containing `<script>` appears in output as inert text.
- An export cell `=HYPERLINK(...)` is written as `'=HYPERLINK(...)`.
- The `?raw` and `fs` list loaders give identical parsed lists.
- Covers AE2. A Google Ads row with no UTMs is clean when auto-tagging is on and class 1 when it is off.
- Covers AE3. PayPal selected and not excluded → a settings gap, and the link count is unchanged.
- Covers AE4. A CSV with no URL-like column → error naming the issue; no rows screened.
- Covers AE5. A `bit.ly` Google Ads row lands in "check the redirect". The fix text never says "lost".
- Edge cases:
  - `UTM_SOURCE=` uppercase key is recognised.
  - `%20Facebook` is decoded and clustered.
  - In `https://x.com/#/p?utm_source=a`, a UTM after the fragment is handled per RULES.md.
  - Duplicate `utm_medium` takes the first value.
  - Trailing whitespace is trimmed.
  - `utm_source={source}` is class 3.
- Error path: a non-URL line is listed by line number and excluded from M.
- Bucket sums: for every fixture row combination, untraceable + redirect + fragmented + clean = M.
- Determinism: the same input twice gives byte-identical verdict JSON and CSV.

**Verification:** all fixture rows match their pre-registered tags.

### U4. Intent tests on Quellwood (readiness gate)

**Goal:** run the engine over `vendor/quellwood/landing_urls.csv` and compare with U2 expectations.

**Requirements:** origin success criteria; brief §7 readiness gate.

**Dependencies:** U3.

**Files:**
- Test: `tests/intent.test.mjs`

**Approach:**
- Build the labelled paste (url, channel, sessions) from the table, using the pre-registered mapping.
- Answers fixture: own domain = Quellwood's site; auto-tagging on; no gateways (A5 is fixture-tested).
- Report session-weighted and link-weighted rates.
- On any mismatch, write it to FAILURES.md and stop. Do not edit rules or expectations after a failure without a new dated RULES.md entry explaining why, per the integrity rule.

**Test scenarios:**
- A1 and A2a (case plus recoverable spelling) flagged counts equal expectations within tolerance.
- A2b equals the adjudicated count. The gap to the seeded count is printed.
- Zero flags on truth-clean campaign sessions, including canonical members of variant clusters.
- A7 sessions are all clean (pre-registered blind spot). Unrecoverable spellings get 0 flags.

**Verification:** readiness gate passes, and the result is recorded in HANDOFF with counts.

### U5. Page shell, inputs and verdict view

**Goal:** the SvelteKit static page, with frame v1.5.1, paste box and CSV paste, the four-question form, and view 1 (the verdict).

**Requirements:** R1, R2, R10, R16, R18; F1.

**Dependencies:** U4 (no UI before the readiness gate, per brief §7).

**Files:**
- Create: `package.json`, `svelte.config.js`, `vite.config.js`, `src/app.html`, `src/routes/+page.svelte`, `src/routes/+layout.svelte`, `src/lib/views/Verdict.svelte`, `src/lib/views/Inputs.svelte`, `static/lailara/*`
- Test: `tests/engine.test.mjs` (verdict sentence strings)

**Approach:**
- Read `LAILARA_DESIGN_SYSTEM.md` before writing UI.
- Layout as in Key Technical Decisions: inputs, the Screen and Load example buttons, the verdict, then tabs.
- Re-screening clears the old verdict and shows a short "Screening N rows" state.
- Form controls:
  - Own domains and exclusions: one-per-line textareas, trimmed and lowercased.
  - Gateways: checkboxes from `gateways.txt` plus an "other" field.
  - Auto-tagging: three radio buttons.
  - All controls labelled.
- Brand frame, header linking lailarallc.com, standard footer, max-width ~1200px.
- The verdict sentence is built from engine output only.
- The privacy line appears in the page header region and in view 5.

**Patterns to follow:** Campaign Math `src/routes/+layout.svelte` and `src/app.html` frame linking.

**Test scenarios:**
- Happy path: the verdict text for fixture input equals the pre-registered sentence. The spend version appears only with a spend column.
- Edge case: an empty paste shows no verdict and no zero-count sentence, only the input prompt.
- Edge case (R2): a blank form still screens links. The settings line says the class 5 and auto-tagging checks were skipped, not "0 gaps".
- Edge case: a paste of 5,000 rows screens without blocking input for more than a second on a mid-range laptop. This is the size bound of a large launch sheet; the figure is an assumption, recorded in RULES.md.
- Error path: rejected rows show their line numbers above the verdict, and M excludes them.
- Happy path: Load example produces the pre-registered fixture verdict.

**Verification:** view 1 renders on the fixture paste at 1440 and 375.

### U6. Views 2–5, copy and export

**Goal:** link table (sortable, clean rows shown), variants view, settings view, the "cannot see" view, copy buttons and client-side CSV download.

**Requirements:** R11–R15, R18.

**Dependencies:** U5.

**Files:**
- Create: `src/lib/views/LinkTable.svelte`, `src/lib/views/Variants.svelte`, `src/lib/views/Settings.svelte`, `src/lib/views/CannotSee.svelte`
- Test: `tests/engine.test.mjs` (export rows), `tests/determinism.test.mjs`

**Approach:**
- Export uses Blob plus object URL (GTIN Validator `triggerDownload` pattern).
- Copy uses the clipboard API, with a plain text-select fallback.
- View 5 links to campaignmath.lailarallc.com and names 4a, 4b, 6, 8 and 9 with reasons, plus the wrong-channel blind spot.
- Under the hook sentence ("This found N problems in your links before launch…"), view 5 carries the intake link with no price.
- Empty states:
  - Variants: "No spelling variants found."
  - Settings with a blank form: lists the skipped checks.
- The link table scrolls inside a labelled region and is not paginated.
- Accessibility:
  - Sort headers are buttons with `aria-sort`.
  - Copy and export confirm through a polite live region.
  - Class tags carry text, not colour alone.
  - Touch targets are at least 44px.

**Test scenarios:**
- Exported CSV columns and order are fixed. The corrected URL is blank where the fix is not mechanical.
- A clean list shows the Variants empty state.
- The hook sentence's N equals the non-clean row count. The intake link is present with no price near it.
- Export bytes are identical across two runs.

**Verification:** every view is reachable from nav, and clean rows are visible in the table.

### U7. Privacy, deploy and design-gate checks

**Goal:** prove no pasted data leaves the page, and wire the deploy workflow.

**Requirements:** R16, R17, R18; brief §7 design gate.

**Dependencies:** U6.

**Files:**
- Create: `.github/workflows/deploy.yml` (verify plus build only until named), `static/_headers`, `tests/privacy.test.mjs`, `README.md` (per README template)

**Approach:**
- Privacy test: load the built page in a headless browser with the `_headers` CSP applied, paste a sentinel string, run every view and export, and assert that no request URL or body contains the sentinel. Assert that an injected external fetch is blocked by CSP.
- Grep the app's own source (`src/lib` and `src/routes`, not the SvelteKit runtime) for `fetch(`, `XMLHttpRequest` and `sendBeacon`.
- CI layout:
  - verify: `node --test` over the vendor, engine, intent and determinism tests.
  - build: `npm run build`, then the privacy test against the build output.
- The headless browser is a test-only dependency. Explain it to the owner before adding it, or use Playwright if the fleet already has it (check first).
- Deploy follows the Payout Math jobs. `project_name` waits on the tool name. No domain job until named.
- Grep page copy for `$`, "price", "kit" and "hands-on".
- The paste and answers are held in memory only. They never go into the URL, hash, localStorage, sessionStorage, IndexedDB, cookies or console logs. No analytics, error reporting or service worker.
- The headless-browser test dependency is a pinned devDependency (lockfile, `npm ci`). It is explained before it is installed, and not shipped.

**Test scenarios:**
- Integration: the sentinel never appears in any network request during a full paste → verdict → export session.
- Integration: built assets contain no runtime fetch of the lists.
- Integration: after a full session, `location.href`, localStorage, sessionStorage and `document.cookie` contain no sentinel.

**Verification:** verify and build green, design gate checklist run at 1440 and 375, and the results recorded for Max's audit.

### U8. Regenerate Quellwood at the pinned commit (only if U1's hash check fails)

**Goal:** reproduce the published files from Campaign Math at `4841f80` in a throwaway worktree, never its main checkout, and re-verify against the manifest.

**Requirements:** R19, R20.

**Dependencies:** U1 mismatch recorded.

**Files:** none in this repo beyond the U1 outputs. The FAILURES.md entry records which path was used.

**Approach:** run Campaign Math's own generator and split script as-is. If the generator will not run on this machine, stop and report. Time: half a day.

**Test expectation:** the U1 vendor tests, unchanged.

**Verification:** the decompressed hashes equal `4841f80:data/manifest.json`.

---

## System-Wide Impact

- **Interaction graph:** this repo only. Campaign Math is read-only, via published files and `git show` of a pinned commit.
- **Unchanged invariants:** Campaign Math repo, its data and its branches are untouched. Any disagreement found in U4 is routed there as a finding.
- **Integration coverage:** the privacy test (U7) is the only cross-layer proof the page's core claim needs.

---

## Risks & Dependencies

| Risk | Mitigation |
|------|------------|
| Google source-category spreadsheet unreachable or changes | Vendor with sha256 and date. 2b results cite the vendored copy. Re-read is a dated update. |
| Live Quellwood downloads differ from the pinned manifest | Regenerate at the pinned commit in a throwaway worktree. Log the path. |
| `meta`/`tt` + `social_ad` resolves to Organic Social, not Unassigned, under Google's lists | 2b is pre-registered twice: the seeded count, and a hand-adjudicated per-pair count with citations. The gate uses the adjudicated count. The gap is reported to Campaign Math. |
| Leadfeeder already offers a free single-URL GA4 channel check | Positioning: bulk paste, cross-list variant clusters, settings gaps and spend weighting are what it lacks (CEO review). |
| Paste persists outside the page (URL, storage, analytics payload) and breaks the privacy line | State lives in memory only. The U7 sentinel test covers network, URL and storage. |
| Headless-browser dependency for the privacy test | Explain before installing (CLAUDE.md). Reuse the fleet's existing tool if present. |

---

## Documentation / Operational Notes

- README per `reference/README-TEMPLATE.md`. The Live URL waits for the name.
- No secrets. Deploy uses the org-level `CLOUDFLARE_*` via `secrets: inherit`.

---

## Sources & References

- **Origin document:** `docs/brainstorms/2026-12-11-tracking-preflight-requirements.md`
- Brief: `docs/BRIEF.md`
- Campaign Math @ `4841f80`: `data/manifest.json`, `scripts/split_export.py`, `scripts/generate_universe.py`, `docs/defect-taxonomy.md`, `data/results.json`
- Payout Math: `.github/workflows/deploy.yml`, `tests/test_pipeline.py`
- Reserve Math: `vendor/payout-math/MANIFEST.json`, `tests/test_engine.py`
