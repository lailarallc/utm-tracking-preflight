# UTM Check

**Live:** https://utmcheck.lailarallc.com

Campaign links ship with tagging defects that GA4 cannot repair afterwards. A missing medium, an off-spec medium such as `social_ad`, a placeholder source or a stray capital letter sends sessions to Unassigned or (not set), or splits one campaign across several report rows. UTM Check screens the link list before launch. Paste the URLs and, optionally, answer four questions about the GA4 property. The page counts how many links are untraceable as written and gives the fix for each. It runs in the browser, and nothing pasted leaves the page.

## What it does

- Sorts every pasted link into one of four buckets that sum to the number of links screened: untraceable, check before launch, fragmented reporting, or clean. Rows that are not http or https URLs are listed by line number and left out of every count.
- Applies Google's published GA4 default-channel rules and source-category list, pinned and hash-checked under `vendor/google/`. Each rule is written down in `docs/RULES.md`, with its source in `docs/ANCHORS.md`.
- Checks the GA4 settings it is given: payment domains missing from the referral exclusions, and auto-tagging off while Google Ads links carry no UTMs.
- Shows five views: the verdict, the link table with one fix per row, spelling-variant clusters with their canonical spelling, the settings, and the classes a link list cannot reveal. Fixes can be copied. The annotated CSV can be exported, with a corrected URL wherever the fix is mechanical.
- Readiness gate: before any page code existed, the rule engine was run on Campaign Math's synthetic Quellwood quarter, vendored at commit `4841f80`. Every seeded missing-UTM, off-spec-medium and spelling-variant session landed in its pre-registered bucket. No truth-clean session was flagged. The tolerance was zero (`tests/expectations/quellwood.json`).
- Privacy is enforced as well as tested. A Content-Security-Policy blocks every outbound request. A headless-browser test pastes a sentinel and checks that no request, URL, storage or console line carries it.

## Stack

- SvelteKit 2 (adapter-static), Svelte 5 and Vite 8, built as a single prerendered page
- Rule engine in plain JavaScript (`src/lib/engine/`), with no DOM and no I/O; the page and the tests run the same code
- Node built-in test runner (`node:test`) for the unit, intent and copy tests
- playwright-core 1.60.0 for the privacy and design-gate tests (test-only, not shipped)
- Lailara brand frame v1.5.1, vendored under `static/lailara/`

## Run

```
git clone https://github.com/lailarallc/utm-tracking-preflight.git
cd utm-tracking-preflight
npm ci
npm test                 # vendor hashes, rules, intent (readiness gate), copy, source greps
npm run build            # static site in build/
npm run preview          # serve build/ locally
npx playwright-core install chromium   # once
npm run test:browser     # privacy sentinel, CSP and design-gate checks on build/
```

---

Built by [Lailara LLC](https://lailarallc.com): data and process hygiene for data operations, AI auditing and training, and business intelligence.
