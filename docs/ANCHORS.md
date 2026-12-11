# Anchors

Pinned before any rule was written (plan U1). Each anchor has a URL, a read date and a status:
- READ: the page was fetched and its text checked.
- SNIP: only a search snippet was seen. Rules never rest on SNIP.

Vendored copies carry a sha256 in the MANIFEST.json of their directory. `tests/vendor.test.mjs` checks every hash.

Google pages are paraphrased. Literal values and regexes are copied exactly. Quotes are short.

---

## A1. GA4 default channel group, the rulebook for class 2b

- **URL:** https://support.google.com/analytics/answer/9756891 ("Default channel group - Analytics Help")
- **Read:** 2026-12-11, READ
- **Vendored:** `vendor/google/channel-rules.md`, the manual-traffic conditions and the three regexes, exact.
- **Case:** "Channel definitions aren't case sensitive and can't be edited."
- **Unassigned:** used when no other channel rule matches.
- **Google Ads traffic:** classified by platform fields (ad network type, campaign type), not by UTMs.
- **Evaluation order:** not stated on the page. The tool needs only "does any rule match", so the order does not affect any result.

## A2. GA4 source categories, the lists A1 refers to

- **URL:** https://storage.googleapis.com/support-kms-prod/qn1xhBu8MVcZPIZ2WZMNdI40FtZXFPGYxj2K, linked from A1 as the spreadsheet of sources and categories.
- **Read:** 2026-12-11, READ. Google serves it as a PDF, "GA4 Source Categories - Sheet1.pdf".
- **Vendored:** `vendor/google/ga4-source-categories.pdf` (original) and `vendor/google/source-categories.csv`.
  - The CSV was converted with `pdftotext -layout`, one row per line, and every line parsed.
  - It has 819 rows: SOCIAL 592, SEARCH 129, SHOPPING 52, VIDEO 46.
- **Membership facts the intent test relies on:**
  - `facebook`, `instagram`, `tiktok` and `fb` are SOCIAL.
  - `meta`, `tt`, `quellwood_news` and `partner_network` are absent.

## A3. UTM parameters

- **URL:** https://support.google.com/analytics/answer/10917952 ("URL builders: Collect campaign data with custom URLs")
- **Read:** 2026-12-11, READ
- **Parameters:** utm_id, utm_source, utm_medium, utm_campaign, utm_source_platform, utm_term, utm_content, utm_creative_format, utm_marketing_tactic.
- **Required:** none is labelled required. The page says you "should always use `utm_source`, `utm_medium`, and `utm_campaign`."
- **Case:** "Parameter values are case sensitive". Values split report rows by case, while channel rules (A1) ignore case. These two facts together are why class 2a fragments rows without changing the channel.
- **Missing:** "Missing UTM parameters will result in (not set) values being present in reporting."
- **Not covered:** the page does not describe medium-present, source-missing behaviour. RULES.md class 3 says only what the tool flags, without asserting GA4's displayed value.

## A4. (not set)

- **URL:** https://support.google.com/analytics/answer/13504892
- **Read:** 2026-12-11, READ
- **Session source / medium:** (not set) when `session_start` is missing. That is Campaign Math's A3 mechanism, which no landing URL shows.
- **Channel:** (not set) source / medium shows as Unassigned.
- **Tagging:** (not set) "can appear for URLs with incomplete or incorrect parameters."

## A5. Unwanted referrals, the rulebook for class 5

- **URL:** https://support.google.com/analytics/answer/10327750
- **Read:** 2026-12-11, READ
- **Mechanics:** a matching domain sets `ignore_referrer=true`. Conditions combine with OR. There is a limit of 50 per data stream.
- **Own domain:** own domains and subdomains are excluded by default.
- **Not retroactive:** earlier sessions keep their attribution.
- **Match types:** the page says only "Choose a match type" and does not list the options. RULES.md class 5 uses "contains", the reading Analyzify's partial entries (A7) rely on, and the page discloses that assumption.

## A6. Auto-tagging and gclid, the rulebook for class 7

- **URL:** https://support.google.com/analytics/answer/2938246 ("Check if Google Ads auto-tagging works")
- **Read:** 2026-12-11, READ
- **Redirects:** "it's important that you preserve the gclid URL parameter in your redirect."
- **Test method:** append a test gclid and check that it survives. The gclid can be up to 100 characters.
- **Related page:** https://support.google.com/analytics/answer/15593651 (READ, 2026-12-11).
  - When a gclid is unusable, GA4 fills traffic-source dimensions from UTMs.
  - The enhancements apply only to allow-listed properties.

## A7. Payment gateway domains, the list for class 5

- **URL:** https://docs.analyzify.com/referral-exclusions-on-ga4 (vendor documentation, Shopify-oriented)
- **Read:** 2026-12-11, READ
- **Vendored:** `vendor/lists/gateways.txt`, 17 entries in published order.
- **Match:** the page says a partial match is enough.
- **Gaps:** Square and Authorize.net are not listed, and no citable list was found for them. They are left off; users can type them.

## A8. URL shorteners, the list for class 7

- **URL:** https://github.com/sambokai/ShortURL-Services-List @ `9c281f64b058dd991b1b4c1bd40aef43cd90b6c9`, MIT licence (`vendor/lists/shorteners.LICENSE`).
- **Read:** 2026-12-11, READ
- **Vendored:** `vendor/lists/shorteners.txt`, 646 domains.
- **Gaps:** `rebrand.ly` is absent and is not added (a recorded gap). Class 7's "host other than your own domains" test still catches it whenever the user gives their own domains.
- **Rejected:** PeterDaveHello/url-shorteners, because its CC-BY-SA-4.0 ShareAlike terms are unclear for a bundled copy.

## A9. Campaign Math's Quellwood set, the intent-test truth

- **Source:** `lailarallc/campaign-attribution-audit` @ `4841f8055bbe94329e9025dc238e5a67e6390df8` (origin/main on 2026-12-11).
  - Read via `git show 4841f80:data/manifest.json`. The local checkout was not touched.
- **Files:** downloaded 2026-12-11 from https://campaignmath.lailarallc.com/data/
  - `events_2026-07/08/09.csv.gz`
  - `truth_sessions.csv.gz`
  - `truth_seed_log.csv.gz`
  - `truth_orders.csv.gz`
- **Verification:** each decompressed-content sha256 equals the pinned manifest, with events reassembled per `scripts/split_export.py`. All four matched on the first download, so the regenerate fallback (U8) was not needed.
- **Vendored:** `vendor/quellwood/landing_urls.csv`, made by `scripts/vendor-quellwood.mjs`. MANIFEST.json records the source hashes, the script hash and the derivation stats.
- **Derivation:**
  - Takes `session_start` rows joined to truth on (client_id, epoch second of ts), keeping campaign-linked human sessions only.
  - gclid values are replaced by `{gclid}`.
  - Stats: 247,606 session_start rows; 238 unjoined (equal to the 238 seeded A5 gateway returns); 126,512 without a campaign link; 3,172 bots; 117,684 kept in 405 distinct rows.
  - No A3 sid appears, by construction. No session carries two link classes.
- **Seeded rates (Campaign Math `generate_universe.py` RATE):**
  - A1: 6% of paid-social and email sessions.
  - A2a: 12% of tagged sessions, of which 85% are case-only.
  - A2b: 2% of tagged sessions.
  - A3: 1% of sessions.
  - A5: 4% of purchases.
  - A7: 2% of Google Ads clicks.

## A10. Composition of Campaign Math's $5,064 untraced spend

- **Source:** `4841f80:data/results.json`. `measures.U_untraced_spend` = 5064.26 of `S_total_spend` = 72621.29.
- **By class:** the hygiene ledger attributes `spend_affected` = $2,240.27 to A6 (bot and invalid traffic) and $0 to every other class. The remaining $2,823.99 is not attributed to any class by Campaign Math.
- **Definition:** untraced spend is per-campaign spend × (clicks − campaign-matched sessions) / clicks (`scripts/attribute.py`).
- **Consequence for copy:** no page may say the $5,064 was all decided before the first click. At least $2,240.27 of it is bot traffic, which a preflight cannot see.
