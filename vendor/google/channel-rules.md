# GA4 default channel group: manual-traffic rules (vendored)

Source: https://support.google.com/analytics/answer/9756891, read 2026-12-11.
The rule conditions are paraphrased. Literal values and the three regexes are copied exactly from the page.
The page states the case rule: "Channel definitions aren't case sensitive and can't be edited."
Source categories: `source-categories.csv`, converted from the page's linked file `ga4-source-categories.pdf`. That file has 819 rows; its sha256 is in MANIFEST.json.

This file is the rulebook for class 2b. A session is **Unassigned** when none of the conditions below match.
The page states no evaluation order, and the tool needs none: it only asks whether any rule matches.

Only manual (UTM) traffic is listed here. Google Ads, DV360, CM360, SA360 and Merchant Center traffic is classified from platform fields, not UTMs.

| Channel | Matches when (manual traffic) |
|---|---|
| Direct | source = `(direct)` AND medium in (`(not set)`, `(none)`) |
| Cross-network | campaign name contains `cross-network` |
| Paid Shopping | (source in SHOPPING list OR campaign matches SHOP_RE) AND medium matches PAID_RE |
| Paid Search | source in SEARCH list AND medium matches PAID_RE |
| Paid Social | source in SOCIAL list AND medium matches PAID_RE |
| Paid Video | source in VIDEO list AND medium matches PAID_RE |
| Display | medium in (`display`, `banner`, `expandable`, `interstitial`, `cpm`) |
| Paid Other | medium matches PAID_RE |
| Organic Shopping | source in SHOPPING list OR campaign matches SHOP_RE |
| Organic Social | source in SOCIAL list OR medium in (`social`, `social-network`, `social-media`, `sm`, `social network`, `social media`) |
| Organic Video | source in VIDEO list OR medium matches VIDEO_RE |
| Organic Search | source in SEARCH list OR medium = `organic` |
| Referral | medium in (`referral`, `app`, `link`) |
| Email | source OR medium in (`email`, `e-mail`, `e_mail`, `e mail`) |
| Affiliates | medium = `affiliate` |
| Audio | medium = `audio` |
| SMS | source = `sms` OR medium = `sms` |
| Mobile Push Notifications | medium ends with `push` OR medium contains `mobile` or `notification` OR source = `firebase` |
| AI Assistant | medium = `ai-assistant` (the referrer-list part does not apply to UTM rows) |
| Unassigned | none of the above |

Regexes (exact):
- PAID_RE = `^(.*cp.*|ppc|retargeting|paid.*)$`
- SHOP_RE = `^(.*(([^a-df-z]|^)shop|shopping).*)$`
- VIDEO_RE = `^(.*video.*)$`

"In list" means an exact, case-insensitive match against a `source` value in `source-categories.csv` with that category. The page says "matches a list"; exact match is the tool's reading of that phrase, recorded in docs/RULES.md.
