# utm-tracking-preflight — Handoff Log

Session-by-session state. Updated by /log mid-session and /wrap at
session end.

For durable choices, see DECISIONS.md.
For the current work arc, see PLAN.md.
For things that didn't work, see FAILURES.md.

---

## 2026-12-14 13:39

**What changed:** Code review follow-ups merged (PR #10) and the pinned deploy passed on its first run.

**Why:** Closes the four engineering items from the 2026-12-12 review. The deploy job now runs one fixed reusable-workflow commit (28e799e, v1) and receives only the two Cloudflare secrets.

**State:** Merge commit 84df151. Run 49362220150 succeeded on all four jobs. utmcheck.lailarallc.com serves the merged code and matches the pre-registered example verdict (9 of 20) at 1440 and 375 with no sideways scroll. 102 unit tests pass (1 skipped) and 8 browser tests pass. Worktree and branch removed.

**Next:** Nothing further in this repo (owner, 2026-12-14). SvelteKit 3 is deferred fleet-wide, not per repo. Session closed.

---

## 2026-12-12 17:30 (wrap)

**Started from:** UTM Check was live at utmcheck.lailarallc.com and the repo was private. The website card had no placement yet, and /publish had failed its gate.

**Did:**
- Ran /ce:code-review (three reviewers) and /improve, and recorded both in project-health.md.
- PR #7: the V2 total now sums the shown bucket figures, and a header-only paste gives no verdict.
- PR #8 (owner rulings): SA counts only Google Ads links with no UTMs, and unreadable spend is listed by line (P5, V7). Both are logged in RULES and DECISIONS and confirmed on the live page.
- lailara-website PR #23: the UTM Check card on /work beside Campaign Math, checked at 1440 and 375.
- The repo is public, with description, homepage and topics (data-quality, ga4, marketing-attribution, sveltekit, campaign-tracking, utm).
- Pushed the profile README row. Every link returns 200.

**State:** everything is merged, deployed and public. No branches or worktrees are left open.

**Next:**
- Do the engineering follow-ups in PLAN.md "Code review follow-ups":
  - Remove the dead `channelReached`.
  - Share one copy of `normDomain`, `dec` and the fragment test.
  - Add the listed tests.
  - Pin the deploy workflow.
- Tracked sibling: weight cells still use the lenient toNumber, which silently nulls `€`/`(100)` and misreads `1.234,50`. Weight totals are not shown anywhere today, so nothing visible is wrong, but bring weight under P5 if a weighted view is ever added.
- Upgrade to SvelteKit 3 on its own branch.

## 2026-12-12 — Reviewed, amended, published

- /ce:code-review and /improve are done and recorded in project-health.md. PR #7 changed the V2 total to sum the shown buckets and made a header-only paste give no verdict.
- Owner rulings were merged in PR #8 and logged in RULES and DECISIONS. SA counts only Google Ads links with no UTMs. Spend that cannot be read is listed by line (P5, V7). Both were confirmed on the live page.
- The repo is public, with a description, homepage and six topics (Campaign Math's). The website card is on /work beside Campaign Math (lailara-website PR #23). The profile README row is pushed.
- **Next:** the engineering follow-ups under "Code review follow-ups" in PLAN.md, and the SvelteKit 3 upgrade on its own branch.

## 2026-12-12 — Launched at utmcheck.lailarallc.com

- **Live:** https://utmcheck.lailarallc.com returns 200 and is indexable. The Links table fits at 1440 (1135/1135) and the page is 375 wide at 375 with nothing scrolling sideways. PRs #5 and #6 are merged.
- **Blocked (owner):** the website card has no target (see DECISIONS). /publish failed its gate because there is no code review or /improve on record. The profile README row is waiting on /publish, because its repo link would 404 while the repo is private.
- **Next:** run /ce:code-review and /improve, then /publish, then the profile README row. The website card waits on the owner's placement.

## 2026-12-12 — Links table stacks at 640px and below; duplicate privacy line removed

- **Owner rulings applied:** the Links table stacks as labeled blocks on phones, the standalone privacy line is gone, and "Check before launch" stays.
- **Checked:** at 375 the page is 375 wide on landing and results, and nothing scrolls sideways. At 1440 the table geometry is identical to the previous build. `npm test` gives 94 pass and 1 skip. `npm run test:browser` passes 8/8, and its 375 gate now checks for sideways scroll boxes.
- **Open for owner:** there is no sort on phones, because the header is hidden. At 1440 the Links box scrolls 46px sideways; this was already the case.

## 2026-12-12 — Renamed to UTM Check; Max audit fixes; preview redeployed

- **Name:** UTM Check, which screened clean (docs/name-screen.md). The title, h1, header tool name, canonical and README are renamed. The preview project_name is `utmcheck`.
- **Max copy:** both [MAX] placeholders were replaced verbatim. The title is "UTM Check | Lailara LLC", with a new dash and title test in tests/static.test.mjs.
- **Above the fold at 1440x900:** the buttons sit under a 260px paste box, and their bottom edge is at 817px (it was 1393px).
- **Stopped:** renaming "Check before launch" to "Likely to break". RULES §7 V3 freezes that label. View 5 already had the five classes and the Campaign Math link.
- **Open for owner:** (1) the header now says "Nothing you paste leaves this page." twice: once at the end of Max's intro, and again in the privacy line under it. (2) At 375px the Links table on the results view still has its own sideways scroll box. The page stays 375 wide, but the new design-system table rule calls for stacking. (3) The old `trackingpreflight` Pages project still exists.
- **Tests:** `npm test` gives 94 pass and 1 skip. `npm run test:browser` gives 8/8.

## 2026-12-12 — Preview deploy (pages.dev, noindex); reports for the owner

- **Deploy:** the preview goes to trackingpreflight.pages.dev, noindex and nofollow, with no domain attached (owner). It deploys from main only.
- **Placeholders for Max:** [MAX: intro sentence] in src/routes/+page.svelte and [MAX: verdict sentence] in src/lib/views/Verdict.svelte. Do not attach the domain while either is on the page.
- **Design gate:** the browser suite passes 8/8. A cold read by a fresh agent narrowly passed. Its open copy and IA findings are listed in the owner report; only the verdict's scroll offset was fixed.
- **Flake fixed:** the sentinel test's baseline is now taken at networkidle (see FAILURES).
- **Next (owner):** write the two sentences and rule on the cold-read findings. Then a launch commit attaches the domain and removes noindex together with its test.

## 2026-12-11 — U5–U7 built: page, views, privacy test, CI

- **Branch:** build/page (worktree utm-tracking-preflight-plan), off main 8594e69.
- **Copy pre-registered first:** RULES section 7 and tests/expectations/copy.json (0da3f3b), before copy.js. Every copy test passed on its first run.
- **Page:** a SvelteKit 2 static page on the pure engine. It has the verdict and four tabbed views (a select at 375px), copy buttons, CSV export with corrected URLs, and Load example (the 20-row fixture). Lailara frame v1.5.1 is vendored and hash-checked.
- **Tests:** `npm test` runs 93: 92 pass, 0 fail, 1 skipped (the raw re-derivation). `npm run test:browser` (after `npm run build`) runs 7: sentinel, CSP block, bundled lists, design gate at 1440 and 375, and 5,000 rows. All pass. The 5,000-row timing failed 2 of about 8 runs while this machine was loaded; see FAILURES.
- **Design gate:** screenshots in test-results/ (gitignored; CI uploads them). No horizontal page scroll at 375. The container is 1200px or less. Touch targets are 44px or more.
- **Not done (owner):** publishing. There is no deploy job; CI is verify plus build. The deploy and domain jobs follow Payout Math's.
- **Not run:** /plan-eng-review and /plan-ceo-review (gstack not installed). There has been no Max audit.
- **Next:** owner approval to publish, then the launch arc: deploy job, Max audit, case study, grid cards.

## 2026-12-11 — U1–U4 built; readiness gate passes

- **Branch:** build/readiness-gate (worktree utm-tracking-preflight-plan), off main b24cdc4. Not merged yet.
- **U1:** ANCHORS pinned. Quellwood downloads matched the 4841f80 manifest on all four files, so U8 was not needed. The landing table has 405 rows covering 117,684 sessions.
- **U2:** RULES.md, the expectations and the fixture were committed (13292c3) before any engine file existed.
- **U3:** the engine is in src/lib/engine. The intent tests were written before it, in U4.
- **Gate:** `npm test` runs 73 tests: 73 pass, 0 fail. The re-derivation test runs only when QUELLWOOD_RAW points at the raw downloads.
- **Open owner item:** the name. PRE-FLIGHT is a live Class 42 mark; see docs/name-screen.md.
- **Next:** U5 (page shell and view 1), after the merge and the name ruling. Read the design system first.

## 2026-12-11 — Project initialized

**Started from:** New project setup.

**Did:** Created repo, set up CLAUDE.md/DECISIONS.md/HANDOFF.md/PLAN.md/
FAILURES.md, configured slash commands, ran 95% confidence prompt
in chat.

**State:** Foundation in place. PLAN.md arc defined. Ready to begin
work.

**Next:** [First task from PLAN.md]

---

## 2026-12-11 — /ce brainstorm, plan and doc review

**Did:**
- Ran /new-project and copied the brief to docs/BRIEF.md.
- Ran /ce:brainstorm (headless), which produced docs/brainstorms/... with six rebuttals of the brief.
- Ran /ce:plan, producing docs/plans/2026-12-11-001-...
- Ran ce-doc-review with seven reviewers. The P0/P1 findings were applied, and R10 and AE1 were amended.
- Wrote PLAN.md and DECISIONS.

**Not run:** /plan-eng-review and /plan-ceo-review. Both depend on gstack, which is not installed.

**State:** plan only; no code yet. Branch `plan/ce-requirements-and-plan` is not merged, pending the owner questions.

**Next:** U1. Pin ANCHORS.md and vendor Quellwood at 4841f80.

## 2026-12-21 13:43

**What changed:** SvelteKit moved to 2.70.4 and the other build tools updated within their major versions; cookie held at 0.7.2 or later by an npm override.

**Why:** OPEN-ITEMS #75: Dependabot and code-scan alerts.

**State:** The new build matches the old one pixel for pixel at 1440 and 375. 102 of 103 Node tests pass, 1 skipped; 8 browser tests pass. Nothing visitors see changed. Four SvelteKit alerts stay open: their only fix is version 3, and they concern server features this static site does not use.

**Next:** Nothing open from this change.

---

## 2026-12-23: 2027 refresh (Claude chat session)
Done: frame 1.6.0 colors and fonts, shared tab icon, three-lane footer, sample on arrival ("One campaign in this sample will report as four."), Counted tag, first-person and synthetic-data sentences, "How to Check These Figures", green main button, berry in place of orange, phone fold on the links table. 105 unit tests and 8 browser tests pass; no sideways scroll at 1440 or 375; phone page 9,412px to 5,169px.
Left open: a new screenshot, video and share image (redone once, last, with every other tool).

## 2026-12-23 23:05

**What changed:** Voice v3 replaces the Economist style bullet.

**Why:** Shawn approved voice v3 on 2026-12-23; it replaces the Economist voice.

**State:** `CLAUDE.md` only; no code or figure changed.

**Next:** Nothing open from this change.

---
