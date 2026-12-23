# utm-tracking-preflight — Current Work Plan

The current arc of work. Produced by /ce:brainstorm → /ce:plan → ce-doc-review on 2026-12-11.
Full plan: `docs/plans/2026-12-11-001-feat-tracking-preflight-plan.md`.
Requirements: `docs/brainstorms/2026-12-11-tracking-preflight-requirements.md`. Brief: `docs/BRIEF.md`.

---

## Goal

A static, browser-only page that screens a pasted campaign link list and four GA4 answers. It says how many links will land in Unassigned, Direct or (not set), and it gives the one fix for each. The readiness gate passes on vendored Quellwood data before any UI exists.

## Why this arc, why now

The Campaign & web analytics lane has its worked example (Campaign Math), but no free tool. The CPG lane has two: GTIN Validator and EDI Preflight.

## Business question this arc answers

Of the links you are about to ship, how many will land in Unassigned, Direct or (not set), and which one fix clears each?

## Tasks

Gated order: no rule before U1, no engine before U2's commit, no UI before U4 passes.

- [x] U1. Pin `docs/ANCHORS.md`: Google channel rules, UTM, unwanted-referral and auto-tagging pages, the source-category sheet, gateway and shortener lists. Each has a URL, read date and sha256. Vendor Campaign Math's published Quellwood set at `4841f80`, hash-checked against its manifest, and derive the landing-URL table.
- [x] U2. Freeze `docs/RULES.md`, plus the pre-registered expectations: A2a split by variant kind, and A2b both seeded and hand-adjudicated. Also the 20-URL fixture. Commit this before any engine file exists.
- [x] U3. Pure JS parser and rule engine. Lists are passed in as arguments. Test-first on the fixture. Output is deterministic.
- [x] U4. Intent tests on Quellwood, which is the readiness gate. A mismatch goes to FAILURES.md and work stops; nothing is tuned.
- [x] U5. SvelteKit page shell, inputs and form, a Load example button, and view 1 (the verdict).
- [x] U6. Views 2–5, copy buttons, CSV export, the intake link under the hook sentence, and the empty and accessibility states.
- [x] U7. CSP headers, the sentinel privacy test, CI (verify and build only until the tool is named), README, and design-gate checks at 1440 and 375.
- [x] U8. (Not needed: all four hashes matched on 2026-12-11.) Only if U1's hash check fails: regenerate Quellwood at the pinned commit in a throwaway worktree.

## Out of scope for this arc

- Following redirects, fetching URLs, any API, backend, uploads or accounts.
- Screening classes 4a, 4b, 6, 8 or 9. They are named on the page.
- Any price, kit or sale. Third-party analytics on the page.
- A predicted-channel column.
- **Deferred to v2 (owner, 2026-12-11):** wrong-channel mediums. These are mediums that reach a channel, but the wrong one, such as paid traffic landing in Organic Social. Until then, view 5 names this blind spot.
- Launch: Max audit, case study, grid cards, `/publish`, README row. Deployed to utmcheck.lailarallc.com 2026-12-12 (owner). Still open: /publish (needs /ce:code-review and /improve), website card placement, profile README row.

## Code review follow-ups (/ce:code-review 2026-12-12)

The review fixed two findings: V2's total is now the sum of the whole-dollar bucket figures shown, and a paste that is only a header now gives no verdict (V5). The rest are logged here and not fixed.

**For owner ruling** (each would change frozen RULES or §7 copy):
- [x] (ruled and fixed 2026-12-12) SA gap with UTM-tagged Google Ads rows. "off" plus any Google Ads row counts as a gap (RULES SA), but the gap sentence counts only bare rows. So a paste where every Google Ads link has UTMs prints "auto-tagging is off while 0 Google Ads links carry no UTMs" and counts 1 gap. SA's own words ("those rows are already C1") assume the rows are bare, so the rule contradicts itself here. Recommended: the gap fires only when a bare Google Ads row exists.
- [x] (ruled and fixed 2026-12-12) Spend that does not parse becomes $0 with no warning. €500, £700, (100) and 1.234,50 all fail toNumber or misparse. Recommended: count the spend cells that did not parse and say so, the way rejected rows are reported.

**Engineering, no ruling needed:**
- [x] (done 2026-12-14) rules.js: `channelReached` (line 99) is computed and never read. Remove it.
- [x] (done 2026-12-14: `dec`, `normDomain` and `utmOnlyInFragment` live in parse.js) `normDomain` is duplicated in verdict.js and rules.js, and `dec` in copy.js and parse.js. The fragment-UTM test is copied in copy.js, so the fix text and the C1(c) tag can drift apart. Share one copy of each.
- [x] (done 2026-12-14: tests/review-followups.test.mjs) Tests:
  - Which channel `manualChannel` reaches, per rule.
  - A bare gclid row on an unlabelled line with auto-tagging off.
  - `autoTaggingGap` for on, not sure and blank.
  - `toCsv` with answers.
  - `correctedUrl` with encoded values.
- [x] (done 2026-12-14: both) Hardening: pin the reusable deploy workflow by SHA, or pass only the two Cloudflare secrets instead of `secrets: inherit`.

## Definition of done for this arc

- [x] ANCHORS.md pinned; every vendored file matches its MANIFEST.
- [x] RULES.md and expectations are committed before the engine, as the git history shows.
- [x] Readiness gate passes: classes 1, 2a and 2b match pre-registration; zero false positives on truth-clean sessions; the fixture passes; byte-identical reruns.
- [x] All five views render at 1440 and 375. The privacy sentinel test passes under the CSP.
- [x] verify and build CI green.

---

## Arc history

---

- 2026-12-23: 2027 refresh (frame 1.6.0, sample on arrival, check section, phone fold). Done and merged. See HANDOFF.

## Improvement history

<!-- Entries are added by /improve — don't delete this section -->

### 2026-12-12 — Improvement pass
- **Trigger:** user-initiated (owner, before /publish)
- **What was reviewed:** workflow files, README, .gitignore, tracked files, dependencies (npm audit, npm outdated), tests (npm test 95 pass / 1 env-gated skip; test:browser 8/8). Deep reviews: /ce:code-review with correctness, security and testing+maintainability reviewers. The correctness reviewer covered the spend math, so no separate data reviewer was run.
- **What was fixed:** the V2 spend total now sums the shown bucket figures; a header-only paste gives no verdict (both in PR #7); the CLAUDE.md stack section no longer says "Proposed".
- **Deferred:** the "Code review follow-ups" above (two for an owner ruling). Major upgrades are available (@sveltejs/kit 3, adapter-static 4, playwright-core 1.66). There are no known vulnerabilities (npm audit 0), so the upgrades wait. SvelteKit 3 is deferred fleet-wide, not per repo (owner, 2026-12-14): no upgrade branch here.
- **Next review:** 2027-01-09
