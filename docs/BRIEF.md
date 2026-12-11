# Brief: Tracking Preflight (working name)

Lane: Campaign & web analytics
Sibling of: Campaign Math (campaignmath.lailarallc.com, repo lailarallc/campaign-attribution-audit)
Role: the lane's free tool, the equivalent of GTIN Validator and EDI Preflight in the CPG lane
Proposed repo: lailarallc/utm-tracking-preflight (private; flip public at launch via /publish; repo name is permanent and is not the tool name)
Author: Max, 2026-12-10. Status: draft for /ce -> clarify -> plan.

This brief is a process input, not a spec. The Code session clarifies, plans, and decides doctrine-derivable forks itself. Money, names, scope cuts, publishing, and credentials go to the owner.

Standing rulings that apply: nothing on this tool sells anything or shows a price (Dec 2026 ruling; the earlier "$149 kit" idea is dead). The practitioner anchor for this lane is research only; copy must not claim hands-on GA4 setup experience. No real client or employer is mirrored.

---

## 1. Business question

Campaign Math shows what tracking defects cost after a quarter has run: $5,064 of $72,621 in paid spend bought clicks the analytics could not trace. Every one of those defects was decided before the first click, in a URL builder sheet or a GA4 settings page.

The question Tracking Preflight answers, before launch:

> Of the links you are about to ship, how many will land in Unassigned, Direct or (not set), and which one setting fixes each?

It is a screen, not an audit. Paste the campaign URL list, answer four questions about the GA4 property, read the verdict.

## 2. Fit

- Free, no login, no upload to a server. Everything runs in the browser; the pasted data never leaves the page. Say so on the page, because the paste may contain a client's campaign plan.
- Lead-gen path is the written intake, not a kit. The hook: "This found N problems in your links before launch. Campaign Math shows what the other four defect classes cost once the quarter runs."
- Honest both ways: the tool states plainly which of Campaign Math's classes it can see from a URL list and a config, and which it cannot, and why. A preflight that claims to catch bots or Safari cookie loss from a paste is lying.
- Deterministic. Rules, not models. Same paste, same verdict, every time.

## 3. What it screens

Campaign Math's defect classes, split by what a preflight can see:

Visible from the paste (in scope):
1. Class 1, Missing UTMs: a URL with no utm_source or utm_medium, or with one but not the other.
2. Class 2a, Case and spelling variants: "Facebook", "facebook", "fb", "face book" across the list collapse to one source; same for medium and campaign. Report the clusters and the canonical value.
3. Class 2b, Off-spec medium: a medium value that GA4's default channel grouping will not map to a channel (so the session lands in Unassigned). Checked against the pinned GA4 channel definitions.
4. Class 3, (not set) source: URL has utm_medium but no utm_source, or utm_source is empty or a placeholder ("xxx", "TBD", "{source}").
5. Class 5, Payment gateway self-referral: the referral exclusion answer omits a gateway domain the user says they use.
6. Class 7, gclid lost on redirect: a Google Ads landing URL that is an http:// link, a vanity shortener, or a domain other than the site's own, where auto-tagging parameters are commonly dropped. Flag as "check the redirect", not as a defect found; the tool cannot follow redirects.

Not visible from a paste (out of scope, named on the page with the reason):
- Class 4a and 4b, duplicate purchase sends and missing transaction_id: needs event data.
- Class 6, bot and invalid traffic: needs session data.
- Class 8, Safari cookie expiry: a browser fact, not a tagging fact.
- Class 9, platform reports more than GA4: needs both reports.

## 4. Inputs

1. URL list: one URL per line, or a CSV paste with a URL column (campaign URL builder sheets export this way). Optional columns: planned spend, channel label. If spend is present, the verdict is spend-weighted.
2. Four GA4 questions, as a short form:
   - Your site's own domains (one per line).
   - Referral exclusions currently set (one per line).
   - Payment or checkout domains you use (pick from a short list, or type).
   - Google Ads auto-tagging on? (yes / no / not sure)
3. Nothing else. No GA4 export, no API, no login.

## 5. External anchors (pin with sources BEFORE writing rules)

- Google's GA4 default channel group definitions (the medium and source rules that map to each channel). This is the rulebook for Class 2b.
- Google's UTM parameter documentation (which parameters exist, case sensitivity).
- GA4 "unwanted referrals" documentation (referral exclusion mechanics). Class 5 rulebook.
- Google Ads auto-tagging and gclid documentation (where gclid is lost). Class 7 rulebook.
- Campaign Math's own seeded rates for classes 1, 2a, 2b, 3, 5, 7, as published on campaignmath.lailarallc.com. These are the known truth for the intent test.

Pin them in docs/ANCHORS.md with URLs and the date read, as plan step one.

## 6. Views, each with a 30-second verdict

1. The verdict. "N of M links will be untraceable in GA4. Fix these K settings and it is 0." If spend was pasted: "$X of $Y planned spend." One sentence under it.
2. The link table. Every URL, its parsed source / medium / campaign, the class tag, and the one-line fix. Sortable by class. Clean rows shown too, marked clean.
3. The variants view. Clusters of values that should be one value, with the canonical pick and the count behind each. This is the view that makes people wince.
4. The settings view. The four answers, what each one implies, and the gap (a gateway domain not excluded, auto-tagging off with Google Ads links present).
5. What this cannot see. The four out-of-scope classes, one line each, and the link to Campaign Math as the worked example of what they cost. Also the privacy line: nothing you pasted left this page.

Copy button on every fix. Export of the annotated table as CSV, client-side.

Static site, all logic client-side, no backend, no analytics on the tool page beyond what the other free tools carry. Design system as-is.

## 7. Gates, pre-registered

Readiness gate (before any UI):
- ANCHORS.md pinned.
- Rules frozen in docs/RULES.md: the exact test for each in-scope class, the GA4 medium list used for 2b, the gateway domain list for 5.
- Intent tests, run on Campaign Math's published Quellwood URL set (vendored at a pinned commit, hash-checked):
  - Each in-scope class is detected on the rows Campaign Math seeded with it, at the seeded rate, within rounding.
  - Zero false positives on the clean rows.
  - A hand-built fixture of 20 URLs covering every rule, including the edge cases: uppercase UTM keys, URL-encoded values, fragments before the query string, duplicate parameters, trailing whitespace, a shortener domain.
  - Same paste twice gives byte-identical output.

Design gate (before the case study):
- Verdict legible cold in 30 seconds, nav included in the test.
- No view requires reading Campaign Math first.
- Design system compliance at 1440 and 375.
- Honest-both-ways: view 5 names the four classes it cannot see and the clean rows are visible in view 2.
- Privacy line present and true: a test proves no network request carries pasted data.
- Guardrail: no real client, no real campaign, no claim of hands-on GA4 setup work.

Launch pattern after the design gate: tool live -> Max audits -> case study at lailarallc.com/work/<name> -> grid card on /work and /campaign-analytics -> /publish -> profile README row.

## 8. Reuse inventory

| Reuse | From | How |
|---|---|---|
| Quellwood URL set and seeded defect rates | campaign-attribution-audit | Vendor at a pinned commit, hash-checked; never edit the source repo |
| Client-side paste tool pattern (no backend, copy buttons, CSV export) | gtin-validator | Pattern, not code |
| Design system | lailara-frame | As-is |
| Static deploy, org workflow, domain step | reserve-math / payout-math | As-is |
| Case study template, grid card, README row | lailara-website, profile repo | As-is |

## 9. Open questions (owner decides where marked)

1. Name (owner). Candidates: Tracking Preflight (the candidate to beat), UTM Preflight, Link Check, Tag Check. The CPG free tools are not "X Math", so this one need not be. Screen the pick against real businesses before it goes on a page. Note preflight.lailarallc.com is taken by EDI Preflight; domain follows the name (trackingpreflight. or utm.lailarallc.com).
2. Scope cut (owner): Class 7 as "check the redirect" only, or drop it. Default keep; it costs one rule.
3. Spend column: required, optional, or dropped. Default optional; the verdict works without it.
4. Gateway domain list: how long, and from where. Session picks a public list, pins it, and logs the source.
5. GTIN Validator currently has no kit offer and no price; this tool matches it. Confirm nothing on the page points at the intake with a price attached.

## 10. Estimate

3 to 4 days of Code sessions. Fastest build in the plan.

| Step | Time |
|---|---|
| /ce, clarify, plan, pin anchors, freeze rules | half a day |
| Parser, rules, intent tests on the Quellwood set (readiness gate) | 1 day |
| Five views, client-side export, deploy | 1 day |
| Design gate, Max audit, case study, cards, /publish, README row | 1 day |

First number on screen: view 1 at end of day 2.
