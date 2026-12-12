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

## Definition of done for this arc

- [x] ANCHORS.md pinned; every vendored file matches its MANIFEST.
- [x] RULES.md and expectations are committed before the engine, as the git history shows.
- [x] Readiness gate passes: classes 1, 2a and 2b match pre-registration; zero false positives on truth-clean sessions; the fixture passes; byte-identical reruns.
- [x] All five views render at 1440 and 375. The privacy sentinel test passes under the CSP.
- [x] verify and build CI green.

---

## Arc history

---

## Improvement history

<!-- Entries are added by /improve — don't delete this section -->
