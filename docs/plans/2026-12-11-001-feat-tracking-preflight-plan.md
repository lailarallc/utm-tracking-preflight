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

- The published files at campaignmath.lailarallc.com/data/ are what pinned commit `4841f80` produced. U1 proves this by hash. If the live files fail the check, U1 falls back to regenerating at the pinned commit in a throwaway worktree.
- Normalising the gclid value to a fixed placeholder in the derived landing table loses nothing the tool screens. The tool never sees a gclid in a pasted final URL.
- Unassigned needs only "no default-channel rule matches". The tool therefore does not need Google's unstated evaluation order between channels, and v1 does not show a predicted channel.
- The URL-shortener list can be vendored under its licence. If it cannot, a short sourced list replaces it.

---

## Requirements

Carried from origin R1–R18 unchanged. This plan adds:

- R19. Every rule input (channel regexes, source-category list, placeholder list, gateway list, shortener list) is a vendored file with a source URL, read date and sha256 in `docs/ANCHORS.md`. Rules cite these files, never memory.
- R20. Intent-test expectations are computed from Campaign Math truth (seed log plus truth sessions) and committed **before** the rule engine exists. A failed expectation is reported, not tuned.

**Origin actors:** A1 (campaign builder), A2 (cold reviewer)
**Origin flows:** F1 (screen a launch list)
**Origin acceptance examples:** AE1 (R5, R10), AE2 (R4, R9), AE3 (R8, R10), AE4 (R1), AE5 (R9)

---

## Scope Boundaries

- Carried from origin: no redirect following, no fetch of any pasted URL, no API, no backend, no uploads, no accounts. Classes 4a, 4b, 6, 8 and 9 are named, not screened. The tool does not build links and shows no price.
- No predicted-channel column (see Assumptions). The tool reports Unassigned or not, never "lands in Organic Social".

### Deferred to Follow-Up Work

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
- **Test runner: Node's built-in `node:test` for engine and intent tests, plus stdlib Python only for the vendoring script.** The alternative, Vitest, adds a dependency. The CLAUDE.md rule is to explain any dependency first, and none is needed. Python is used only because it reads the Campaign Math gzip/CSV format beside its manifest the same way Campaign Math does.
- **Vendor a derived landing-URL table, not the raw 1.4M-event export.** The derived file holds distinct `session_start` `page_location` values (gclid value normalised) with session counts split by truth label. The MANIFEST records the source commit, the source decompressed-content hashes (re-verified on download), the derived file's sha256 and the derivation script's sha256. The raw files stay out of git (size; same choice Campaign Math made).
- **Intent-test denominators come from truth, not from the tool.** A1's rate is over sessions whose truth link is a paid-social or email campaign. A2a and A2b rates are over tagged sessions. Sessions with no campaign link (organic, direct) are excluded. Bot sessions are excluded, because class 6 is out of scope.
- **What each class is tested on:**
  - Classes 1, 2a and 2b: the Quellwood landing table, at seeded rate within rounding.
  - Classes 3, 5 and 7: the fixture only. Their Quellwood mechanisms (missing `session_start`, gateway return, stripped gclid) leave no defect in a landing URL.
  - A3 and A7 sessions in the table must come out clean, which pre-registers that the tool cannot see them.
- **Pre-registration order is enforced by commit order.** `docs/RULES.md` plus `tests/expectations/quellwood.json` land in a commit before any rule-engine file exists. The PR description shows the order.
- **If Google's rules and Campaign Math's labels disagree (2b), Google wins on the page and the disagreement is reported.** Integrity rule: no post-hoc tuning. Bounds are disclosed, not tuned.
- **Cloudflare Pages `project_name` and subdomain wait for the name.** They are not the repo name, by fleet pattern. Until the owner names the tool, the deploy job exists but no domain is attached.

---

## Open Questions

### Resolved During Planning

- Stack: SvelteKit static plus a pure JS engine (above).
- Gateway list source: Analyzify's 17, pinned. Square and Authorize.net are left off unless a source is found in U1.
- Predicted channel shown? No (avoids an unstated evaluation order).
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
    vendor/google/{source-categories.csv, channel-rules.md}
    vendor/lists/{gateways.txt, shorteners.txt, placeholders.txt, aliases.txt}
    scripts/vendor_quellwood.py
    src/lib/engine/{parse.js, rules.js, verdict.js, export.js}
    src/routes/+page.svelte, src/lib/views/*.svelte
    static/lailara/ (frame v1.5.1 + fonts)
    tests/{vendor.test.mjs, engine.test.mjs, intent.test.mjs, determinism.test.mjs, privacy.test.mjs}
    tests/fixtures/preflight-20.csv, tests/expectations/quellwood.json
    tests/test_vendor.py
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

Bucket precedence per row: untraceable (1, 2b, 3) > check redirect (7) > fragmented only (2a) > clean. The sum of the buckets equals parsed rows M. Rejected rows are listed apart and never counted.

---

## Implementation Units

### U1. Pin anchors and vendor Quellwood (plan step one: before any rule)

**Goal:** `docs/ANCHORS.md` lists every external source with URL, read date, READ/SNIP status and key rule text. Each rule input is vendored with a sha256. Campaign Math's published set is vendored at commit `4841f80` (or a later origin/main commit, recorded) and checked by hash.

**Requirements:** R19, origin success criteria; brief §5.

**Dependencies:** none.

**Files:**
- Create: `docs/ANCHORS.md`, `vendor/google/source-categories.csv`, `vendor/google/channel-rules.md`, `vendor/lists/gateways.txt`, `vendor/lists/shorteners.txt`, `vendor/quellwood/landing_urls.csv`, `vendor/quellwood/MANIFEST.json`, `vendor/quellwood/NOTICE.md`, `scripts/vendor_quellwood.py`
- Test: `tests/test_vendor.py`, `tests/vendor.test.mjs`

**Approach:**
- Re-read each Google page (9756891, 10917952, 10327750, 2938246, 15593651, 13504892) and the Analyzify list in full. Record the date, and quote rule text only where the rule needs it.
- Open and vendor Google's source-category spreadsheet as CSV with its sha256. If it is unreachable, stop and record the gap. Do not reconstruct it from memory.
- Download the published Quellwood files (three monthly event files, truth sessions, truth seed log). Decompress, concatenate per `split_export.py`, and compare each decompressed-content sha256 with `data/manifest.json` read via `git show 4841f80:data/manifest.json`. Do not touch the Campaign Math checkout or its branches. On mismatch, regenerate at the pinned commit in a throwaway worktree, re-verify, and log which path was used.
- Derive the landing table from `session_start` rows: page_location with the gclid value replaced by `{gclid}`, joined to truth sessions and the seed log. Count sessions per (URL, truth link group, seeded class).
- Record the composition of the $5,064 by class from Campaign Math's `results.json` hygiene ledger in ANCHORS.md.

**Patterns to follow:** Reserve Math `vendor/payout-math/MANIFEST.json` and its `Vendored` tests.

**Test scenarios:**
- Happy path: every file under `vendor/` matches its MANIFEST sha256, and the file set equals the manifest keys.
- Happy path: the recorded source hashes equal `4841f80:data/manifest.json` values.
- Edge case: re-running the derivation on the same downloads gives a byte-identical `landing_urls.csv`.
- Error path: a tampered vendored file fails the hash test with the file named.

**Verification:** ANCHORS.md has no rule source without a date and URL. Vendor tests pass in both runners.

### U2. Freeze rules and pre-register expectations

**Goal:** `docs/RULES.md` states the exact test for each in-scope class, the parsing behaviours (R3), bucket precedence, and the 2b check as "no rule in `vendor/google/channel-rules.md` matches". It names the gateway, placeholder, alias and shortener lists. `tests/expectations/quellwood.json` holds the expected flagged-session counts per class, computed from truth alone.

**Requirements:** R3–R10, R20.

**Dependencies:** U1.

**Files:**
- Create: `docs/RULES.md`, `vendor/lists/placeholders.txt`, `vendor/lists/aliases.txt`, `tests/expectations/quellwood.json`, `tests/fixtures/preflight-20.csv` (with expected tags per row)

**Approach:**
- Expectations come from the seed log and truth sessions, never from running a rule.
  - A1, A2a, A2b: expected counts.
  - A3, A7, A5 and truth-clean campaign sessions: expected 0 flags.
  - Rounding tolerance is stated up front.
- The fixture holds 20 URLs, at least one per rule and every brief edge case: uppercase keys, encoded values, a fragment before the query, duplicate params, whitespace, a shortener, plus a gateway gap and an auto-tagging-off Google row.
- This lands as its own commit before U3.

**Test expectation:** none in this unit; it produces the expectations U3 and U4 test against.

**Verification:** RULES.md cites an ANCHORS entry for every rule. Expectations and fixture are committed before any engine file exists.

### U3. Parser and rule engine

**Goal:** a pure module. It takes paste text and four answers and returns parsed rows, class tags, fixes, settings gaps, the verdict and the export rows, deterministically.

**Requirements:** R1–R10, R15 (corrected URL), R17; AE1–AE5.

**Dependencies:** U2.

**Files:**
- Create: `src/lib/engine/parse.js`, `src/lib/engine/rules.js`, `src/lib/engine/verdict.js`, `src/lib/engine/export.js`
- Test: `tests/engine.test.mjs`, `tests/determinism.test.mjs`

**Approach:**
- Parse with the platform URL API. Key handling follows RULES.md: duplicate params take the first value, as RULES.md states.
- Lists are imported as static assets at build time, never fetched at runtime.
- Clustering for 2a picks the canonical by count, then lexical order. Output ordering is stable (input order) everywhere.

**Execution note:** Test-first against `tests/fixtures/preflight-20.csv`.

**Test scenarios:**
- Covers AE1. Facebook, facebook and fb across 10 links → 0 untraceable, 10 fragmented, canonical `facebook`.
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
- Session-weight using the counts.
- Answers fixture: own domain = Quellwood's site; auto-tagging on; no gateways (A5 is fixture-tested).
- On any mismatch, write it to FAILURES.md and stop. Do not edit rules or expectations after a failure without a new dated RULES.md entry explaining why, per the integrity rule.

**Test scenarios:**
- A1, A2a, A2b flagged counts equal expectations within the stated tolerance.
- Zero flags on truth-clean campaign sessions.
- A3 and A7 sessions are all clean (pre-registered blind spot).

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
- View 5 links to campaignmath.lailarallc.com and names 4a, 4b, 6, 8 and 9 with reasons.

**Test scenarios:**
- Exported CSV columns and order are fixed. The corrected URL is blank where the fix is not mechanical.
- Export bytes are identical across two runs.

**Verification:** every view is reachable from nav, and clean rows are visible in the table.

### U7. Privacy, deploy and design-gate checks

**Goal:** prove no pasted data leaves the page, and wire the deploy workflow.

**Requirements:** R16, R17, R18; brief §7 design gate.

**Dependencies:** U6.

**Files:**
- Create: `.github/workflows/deploy.yml`, `tests/privacy.test.mjs`, `README.md` (per README template), `DECISIONS.md` entries

**Approach:**
- Privacy test: load the built page in a headless browser, paste a sentinel string, run every view and export, and assert that no request URL or body contains the sentinel. Also grep the built JS for `fetch(`, `XMLHttpRequest` and `sendBeacon` outside the frame's own analytics.
- The headless browser is a test-only dependency. Explain it to the owner before adding it, or use Playwright if the fleet already has it (check first).
- Deploy follows the Payout Math jobs. `project_name` waits on the tool name. No domain job until named.
- Grep page copy for `$`, "price", "kit" and "hands-on".
- The paste and answers are held in memory only. They never go into the URL, hash, localStorage, sessionStorage, cookies or console logs. Page analytics, if any, match the configuration GTIN Validator and Campaign Math carry, and send no page state.

**Test scenarios:**
- Integration: the sentinel never appears in any network request during a full paste → verdict → export session.
- Integration: built assets contain no runtime fetch of the lists.
- Integration: after a full session, `location.href`, localStorage, sessionStorage and `document.cookie` contain no sentinel.

**Verification:** CI green, design gate checklist run at 1440 and 375, and the results recorded for Max's audit.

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
| `meta`/`tt` + `social_ad` resolves to Organic Social, not Unassigned, under Google's lists | Pre-registered: Google wins, and the disagreement is reported to Campaign Math. The intent test's 2b expectation is computed per source/medium pair from the vendored rules, not assumed. |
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
