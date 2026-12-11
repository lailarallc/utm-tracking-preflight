---
date: 2026-12-11
topic: tracking-preflight
source: docs/BRIEF.md (Max, 2026-12-10)
mode: headless (owner instruction: decide doctrine-derivable forks, queue owner-class items)
---

# Tracking Preflight (working name): requirements

## Summary

A browser-only page. The user pastes the campaign links they are about to ship and answers four questions about their GA4 property. It returns four separate counts: links that will land in Unassigned, Direct or (not set); links that will split one source or campaign into several report rows; settings gaps; and links whose redirect needs checking. Each count comes with the one fix and the Google rule behind it.

---

## Problem Frame

Campaign Math (campaignmath.lailarallc.com) sizes tracking defects after a quarter has run: $5,064 of $72,621 paid spend bought clicks the analytics could not trace. Some of those defects are fixable before launch. Utm values are typed in a URL builder sheet; referral exclusions and auto-tagging are set on a GA4 or Google Ads settings page. The person shipping the links has no cheap check between "sheet filled in" and "campaign live". GA4 shows the damage only after the sessions arrive, and the default channel rules that decide Unassigned sit on a Google help page few people read against their own list.

The lane already has a paid-side worked example (Campaign Math). It lacks the free, paste-and-check tool that GTIN Validator and EDI Preflight are in the CPG lane.

**Brief rebuttals found in the context scan** (each carried into requirements or assumptions below):

1. *"Every one of those defects was decided before the first click"* is not true of the $5,064. Campaign Math's hygiene ledger puts $2,240.27 of spend against class 6, bot and invalid traffic, which no preflight can see. Its class 3 is a missing `session_start` from a tag-order race, also not a link defect. The plan must verify the split of the $5,064 before any copy quotes it.
2. **There is no "Quellwood URL set" as such.** Campaign Math publishes a session-level GA4 event export, the seed log and the truth sessions, all hashed in `data/manifest.json`. Its seeded rates are shares of *sessions* (A1 6% of paid-social and email sessions, A2a 12% and A2b 2% of tagged sessions, A3 1% of sessions, A5 4% of purchases, A7 2% of Google Ads clicks). A pasted link plan is a list of *links*. The intent test has to be defined on the session landing URLs, with truth-labelled denominators, and only for the classes that show up in a landing URL.
3. **Brief class 3 is not Campaign Math class 3.** The brief defines it as a URL shape (medium without source, or a placeholder source). Campaign Math seeds a missing `session_start`. The tool's class 3 is its own rule and the page must not present it as the same defect.
4. **Class 2a does not make a link untraceable.** Campaign Math's own anchor says GA4's channel rules are case-insensitive. Case variants split rows but keep the channel. Counting them in "N of M untraceable" would inflate the headline.
5. **Class 5 is a property setting, not a link defect.** A missing gateway exclusion hits every purchase that returns from the gateway, whatever link brought the session. It cannot be one of the "N of M links".
6. **"Fix these K settings and it is 0" is wrong for most rows.** Classes 1, 2a, 2b and 3 are fixed by editing the link, not a setting.

---

## Assumptions

*Authored without synchronous owner confirmation. These are agent inferences, to be reviewed in ce-plan and the plan reviews.*

- The audience is the person who fills in the URL builder sheet at a specialty food brand or its agency, a week before launch. No interview evidence exists; the bet rests on the lane pattern (free tool beside a worked example), not on observed demand.
- The incumbent alternatives are Google's Campaign URL Builder, which builds one link and checks nothing, plus spreadsheet data validation and GA4 Realtime after launch. Prior art for free UTM linters has not been surveyed. That survey is a plan-time research item, and the CEO review should read it.
- The smallest version that still proves the bet is the link screen alone (classes 1, 2a, 2b, 3). The four-question form adds classes 5 and 7 for little cost, so v1 keeps it.
- A Google Ads link is recognised from the row's channel label when the paste has one, else from a `gclid`/`utm_source=google` with a paid medium. The exact test is frozen in RULES.md.
- When the paste has no spend column, the verdict counts links. When spend is present, it adds spend-weighted figures. Spend never changes which class a link gets.

---

## Actors

- A1. Campaign builder: pastes the link list, answers the form, copies fixes, exports the CSV.
- A2. Reviewer (Max, cold): reads the verdict in 30 seconds without having seen Campaign Math.

---

## Key Flows

- F1. Screen a launch list
  - **Trigger:** A1 has a filled URL builder sheet.
  - **Steps:** paste one URL per line or a CSV with a URL column → optionally answer the four GA4 questions → read the verdict → open the link table or the variants view → copy a fix or export the annotated CSV.
  - **Outcome:** every pasted row has a class tag or a clean mark, and every flag has a one-line fix.
  - **Failure path:** a paste with no parseable URL column, or rows that are not URLs, gets a plain message naming the rows. Nothing is guessed.
  - **Covered by:** R1–R14

---

## Requirements

**Input**
- R1. Accept one URL per line, or a CSV/TSV paste with a header row that contains a URL column. Optional columns: planned spend, channel label. Rows that do not parse as URLs are listed back by line number and excluded from every count.
- R2. A four-question form: own domains; referral exclusions currently set; payment or checkout domains used (pick from a pinned list or type); Google Ads auto-tagging on, off or not sure. The link screen works with the form blank, and the settings view says which checks were skipped.
- R3. Parse defensively and identically every time: UTM keys matched case-insensitively, percent-decoded values, a fragment placed before the query string, duplicate parameters, leading and trailing whitespace. Each of these behaviours is written down in RULES.md before code.

**Rules (frozen in RULES.md before UI)**
- R4. Class 1, missing UTMs: no `utm_source` and no `utm_medium`, or exactly one of the pair missing. Exception: Google Ads rows where auto-tagging is on do not need UTMs.
- R5. Class 2a, variants: values that normalise to the same key collapse into one cluster. Normalising means case folding, trimming, separator folding, plus a pinned alias list such as fb → facebook. Rules run separately for source, medium and campaign. The canonical pick is the most frequent spelling, ties broken by a stated rule. 2a flags row fragmentation and never moves the link into the untraceable count.
- R6. Class 2b, off-spec medium: a medium that GA4's default channel group rules, as pinned in ANCHORS.md, map to no channel when combined with the row's source. The result is Unassigned.
- R7. Class 3, (not set) source: `utm_medium` present and `utm_source` absent, empty, or a pinned placeholder (e.g. `xxx`, `tbd`, `{source}`, `(not set)`). The page names it as the tool's link-shape rule and does not equate it with Campaign Math's class 3.
- R8. Class 5, gateway self-referral: a payment domain the user selected that is missing from the exclusions they listed. This is a settings gap, counted apart from links.
- R9. Class 7, check the redirect: a Google Ads row whose URL is `http://`, sits on a pinned shortener domain, or is on a host other than the user's own domains. It is labelled "check the redirect", never as a defect found. Separately, if auto-tagging is off and Google Ads rows carry no UTMs, those rows fall under class 1.

**Output**
- R10. The verdict counts four buckets, which always sum to M. In precedence order (a row with several flags goes in the first that applies):
  1. Untraceable: classes 1, 2b, 3.
  2. Check before launch: class 7, plus unlabelled bare links whose Google Ads status the tool cannot tell.
  3. Fragmented only: a non-canonical 2a spelling.
  4. Clean.

  Canonical members of a variant cluster are clean. (Amended 2026-12-11 after plan review; see DECISIONS.) Settings gaps (class 5, auto-tagging) appear in their own line. Spend-weighted figures appear when spend exists. One sentence under the verdict.
- R11. Link table: every row including clean rows, with parsed source, medium and campaign, every class tag, and a one-line fix. Sortable by class.
- R12. Variants view: each cluster with its member spellings, row counts and the canonical pick.
- R13. Settings view: the four answers, what each implies, and the gaps.
- R14. "What this cannot see": classes 4a, 4b, 6, 8 and 9, one line each with the reason, a link to Campaign Math as the worked example, and the privacy line.
- R15. A copy button on every fix. A client-side CSV export of the annotated table, including a corrected-URL column wherever the fix is mechanical (case canonicalisation, medium remap); the cell is blank where it is not.

**Trust**
- R16. Nothing pasted leaves the page. A test proves no network request carries pasted data. Page analytics are limited to what the other free tools carry.
- R17. Deterministic: the same paste and answers produce byte-identical verdict text and CSV.
- R18. No price, no kit, no sale anywhere on the page. The intake link carries no price. No claim of hands-on GA4 setup work. No real client or campaign.

---

## Acceptance Examples

- AE1. **Covers R5, R10.** Given 10 links with valid mediums and sources `facebook` ×5, `Facebook` ×3 and `fb` ×2, the verdict counts 0 untraceable, 5 fragmented and 5 clean. The variants view shows one cluster with canonical `facebook`.
- AE2. **Covers R4, R9.** Given auto-tagging on and a Google Ads row `https://site.com/p` with no UTMs, it is clean. With auto-tagging off, the same row is class 1.
- AE3. **Covers R8, R10.** Given every link clean, PayPal selected and no PayPal exclusion, the verdict reads 0 of M links untraceable, with one settings gap: paypal.com not excluded.
- AE4. **Covers R1.** Given a CSV paste with no URL-like column, the page names the problem and screens nothing.
- AE5. **Covers R9.** Given a Google Ads row on `bit.ly`, it lands in "check the redirect", and the row's text never says the gclid was lost.

---

## Success Criteria

- A cold reader gets the verdict in 30 seconds, nav included, without knowing Campaign Math (design gate).
- On the vendored Quellwood landing URLs, classes 1, 2a and 2b are flagged at their seeded session rates within rounding, over truth-labelled denominators. Zero false positives on truth-clean sessions. Classes 3, 5 and 7 are proven on the hand-built fixture, because their Quellwood mechanisms are not in a landing URL.
- Every verdict number traces to a rule in RULES.md and an anchor in ANCHORS.md.
- Handoff: ce-plan does not have to invent any class test, bucket rule or page claim.

---

## Scope Boundaries

- Following redirects, fetching any URL, or calling any API (GA4, Google Ads, a shortener).
- Uploads, accounts, saved history, a backend.
- Classes 4a, 4b, 6, 8 and 9 (named on the page, not screened).
- Building links (the URL builder's job). The tool screens and suggests corrections only.
- Any price, kit, or paid offer.

---

## Key Decisions (doctrine-derived, logged for Max's after-the-fact review)

- Verdict in four buckets that sum to M: honesty convention, breakdowns sum to verdicts; rebuttals 4 and 5.
- Intent test redefined on Quellwood session landing URLs with truth denominators: integrity rule, pre-registration. The test is written before code and cannot be satisfied on classes the set cannot show.
- Spend column optional (brief default; the verdict works without it).
- Gateway list: the plan picks a public source, pins it, logs it (brief §9.4 delegates this).
- Class 7 kept as "check the redirect" (brief default). Dropping it is a scope cut and stays the owner's.
- The intake link appears with no price attached, consistent with the Dec 2026 ruling. The design gate checks for it.

---

## Dependencies / Assumptions

- Campaign Math artefacts at a pinned commit: `data/manifest.json` hashes, the three monthly event files, `truth_seed_log`, `truth_sessions` (published downloads).
- Google help pages for the default channel group, UTM parameters, unwanted referrals and auto-tagging, read and dated in ANCHORS.md.

---

## Outstanding Questions

### Resolve Before Planning
(none: owner-class items are queued in the plan's owner questions, and none blocks planning)

### Deferred to Planning
- [Affects R6][Needs research] The exact current GA4 default channel group conditions, including the source-category lists that some channels require. Pin with the read date.
- [Affects R7][Needs research] What GA4 actually reports for medium-without-source. The page copy must match the doc, not the brief's assumption.
- [Affects R8][Needs research] A public, citable payment-gateway domain list.
- [Affects success criteria][Technical] How to derive the landing-URL set from the export (session_start `page_location`) and which truth fields give the denominators. Vendor the derived file plus source hashes, or the raw files?
- [Affects copy][Technical] Verify the class composition of the $5,064 untraced spend before any page or case study quotes it.
- [Affects positioning][Needs research] Prior-art survey of free UTM checkers.
