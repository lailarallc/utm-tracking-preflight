# Rules (frozen 2026-12-11, before any engine code)

Each rule cites an anchor in `docs/ANCHORS.md` (A1–A10). If a rule changes after engine output has been seen, it changes only by a new dated entry at the bottom of this file. The entry must say why, and the old text is struck through, not deleted.

Lists are read from `vendor/` (hashed). The engine takes them as arguments.

---

## 1. Input parsing

**P1. Paste shape.**
- If the first non-empty line contains a comma or a tab, the paste is a table: comma-separated if the first line has more commas than tabs, else tab-separated. Fields follow RFC 4180 quoting.
- Otherwise the paste is one URL per line.
- Lines are split on `\n`, with `\r\n` folded. A line is trimmed of leading and trailing whitespace only. Spaces inside a URL are kept; Quellwood has them, e.g. `utm_campaign=qw meta_pro`.

**P2. Column detection (tables).** Header cells are trimmed and lowercased, then matched against these sets. The leftmost match wins, and the page shows which column was used.
- URL: `url`, `link`, `landing page`, `landing_page`, `final url`, `final_url`, `destination`, `destination url`
- Spend: `spend`, `budget`, `planned spend`, `planned_spend`
- Channel: `channel`, `platform`, `channel label`
- Weight: `sessions`, `weight`. Used for weighted counts only, never for classification or the 2a canonical pick.
- A table with no URL column is an error: "No URL column found. Name one column url, link or landing page." No row is screened (AE4).

**P3. Rejected rows.** After trimming, a row whose URL cell does not parse as an absolute `http:` or `https:` URL is rejected. This covers `javascript:`, `data:`, relative paths and plain words. Rejected rows are listed by 1-based line number, with header lines counted, and excluded from M and from every count.

**P4. Parameters.**
- Only the query string before the first `#` is read (A6: Google's auto-tagging test appends parameters "before the #").
- Parameter names are matched case-insensitively, so `UTM_SOURCE` is read as `utm_source`. Values are percent-decoded, with `+` read as a space, as `URLSearchParams` does.
- A value is trimmed of leading and trailing whitespace for every check.
- If a parameter appears more than once, the first value is used.

**P5. Spend cells** (added 2026-12-12, see Amendments). A spend cell is read only as a plain dollar amount: digits with an optional leading `-` or `$`, optional `,` thousands groups and an optional decimal part (`1500`, `1,500.00`, `$1,500`). A blank cell is no spend. Any other non-blank cell on a screened row is unread: its spend is not counted, and the row is listed by line number. This covers other currency symbols, parentheses and `1.234,50`. Unread spend is never counted as $0 without being listed.

**P5. Channel label.** A label normalised to one of these groups marks the row's platform:
- `google ads`, `google`, `adwords`, `search`, `shopping`, `pmax`, `youtube ads` → **Google Ads**
- `meta`, `facebook`, `instagram`, `fb`, `ig` → **Meta**
- `tiktok` → **TikTok**
- `email`, `newsletter` → **Email**
- `affiliate`, `partner` → **Affiliate**
- Any other non-empty label → **Other (labelled)**
- Empty → **Unlabelled**

A row is a **Google Ads row** if its label is Google Ads, or if it has a `gclid` parameter, or if `utm_source` is `google` with a medium matching PAID_RE.

---

## 2. Classes (tags on a row)

**C1. Missing UTMs** (A1, A3). Untraceable. Tagged when:
- (a) the row has no `utm_source` and no `utm_medium`, and is not a Google Ads row with auto-tagging = on, and is labelled; or
- (b) `utm_source` is present and non-empty but `utm_medium` is absent or empty; or
- (c) the only UTMs are after `#`. The fix says: "Move the parameters before the #."

**C2A. Variant spelling** (A3 values are case-sensitive in reports; A1 channel rules are not). Fragmented. Applied separately to source, medium and campaign values across the whole paste:
- **Key.** The key is the value lowercased, trimmed, with every run of space, `_`, `-`, `.` and `+` folded to one `_`. For source only, the key is then mapped through `vendor/lists/aliases.txt` (`fb` → `facebook`, `ig` → `instagram`).
- **Cluster.** A cluster is a set of rows with the same key and two or more distinct raw values.
- **Canonical pick**, in this order:
  1. If exactly one distinct value in the cluster is already all-lowercase and contains no space, it is canonical. Google recommends strict lowercase naming (A3).
  2. Else, the value on the most rows, counting rows, not weights.
  3. Else, the lexically smallest value.
  - Disclosure: this order was chosen after seeing that Quellwood's variants are case and separator changes. It was not chosen by running any code, and Google's lowercase guidance is its stated basis.
- **Tagging.** Only rows carrying a non-canonical value are tagged C2A. Canonical rows are not tagged.
- Aliased sources count as variants: a `fb` row in a cluster with canonical `facebook` is tagged C2A.

**C2B. Off-spec medium → Unassigned** (A1, A2). Untraceable. Tagged when the row has both `utm_source` and `utm_medium` and the pair meets no condition in `vendor/google/channel-rules.md`:
- Values are compared case-insensitively.
- List membership is an exact, case-insensitive match against `source-categories.csv`.
- Campaign is the `utm_campaign` value (empty if absent).
- Google Ads rows with auto-tagging = on are not checked, because GA4 classifies them from platform fields (A1).

**C3. Source missing or placeholder** (A3, A4). Untraceable. Tagged when `utm_medium` is present and non-empty, and `utm_source` is:
- absent, or
- empty, or
- in `vendor/lists/placeholders.txt` (case-insensitive), or
- wrapped as a template token: the whole value matches `^\{.*\}$`, `^\{\{.*\}\}$`, `^\[.*\]$` or `^<.*>$`.

This is the tool's link-shape rule. The page must not equate it with Campaign Math's class 3 (a missing `session_start`). Placeholder matching applies to `utm_source` only, so a `{gclid}` value never matches.

**C7. Check the redirect** (A6, A8). Check before launch. Tagged on a Google Ads row when its URL:
- uses `http:`; or
- has a host in `vendor/lists/shorteners.txt` (exact host, or a subdomain of a listed domain); or
- has a host that is neither one of the user's own domains nor a subdomain of one. This check is skipped when no own domain is given.

The fix reads: "Check the redirect: auto-tagging's gclid must survive it. Test with ?gclid=TeSter-123." It never says the gclid was lost.

**CU. Unlabelled bare link.** Check before launch. Tagged when the row is Unlabelled, has no `utm_source`, no `utm_medium` and no `gclid`, and auto-tagging is not "off". The fix reads: "If this is a Google Ads final URL with auto-tagging on, it is fine. Otherwise add utm_source and utm_medium."
- With auto-tagging "off", the same row is C1(a). Labels do not matter then, because no gclid will be added.

**CK. Parameter name not lowercase.** Check before launch. Tagged when any `utm_` parameter name contains an uppercase letter. Google documents only the lowercase names (A3) and does not say whether others are read. The row is still classified as if the name were lowercase.

**CD. Duplicate parameter.** Check before launch. Tagged when any `utm_` parameter appears twice or more. Google does not document which value GA4 keeps. The row is classified on the first value.

**Auto-tagging "not sure".** A Google Ads row with no UTMs gets tag CA, a check before launch, with the fix "Confirm auto-tagging is on in Google Ads." It is not C1.

---

## 3. Verdict buckets (origin R10, amended 2026-12-11)

Each screened row goes in exactly one bucket, the first that applies:
1. **Untraceable:** any of C1, C2B, C3.
2. **Check before launch:** any of C7, CU, CK, CD, CA.
3. **Fragmented only:** C2A.
4. **Clean:** none of the above. Clean means "will not land in Unassigned, Direct or (not set) by these rules". It does not mean the channel is the intended one; wrong-channel mediums are deferred to v2.

The four bucket counts sum to M, the number of screened rows. Weighted counts, when a weight or spend column exists, sum to the column total over screened rows.

---

## 4. Settings checks (not part of M)

**S5. Gateway not excluded** (A5, A7). For each payment domain the user selected or typed, a gap exists unless some referral exclusion line `e` (trimmed, lowercased, with any scheme or path removed) is a substring of the gateway domain. This is the "contains" reading.
- Disclosure on the page: "GA4 offers several match types; this check assumes contains."

**SA. Auto-tagging.** ~~"off" with any Google Ads row present is a gap, and those rows are already C1.~~ "off" is a gap only when at least one Google Ads row has no `utm_source` and no `utm_medium`; those rows are already C1 (amended 2026-12-12). "not sure" is a note, not a gap.

A blank form skips S5 and SA. The settings view says the checks were skipped, never "0 gaps".

---

## 5. Intent-test pre-registration (Quellwood, U4)

**Harness paste:**
- Build a table `url, channel, sessions` from `vendor/quellwood/landing_urls.csv`, one row per table row, in file order.
- Map the channel from `sub`:
  - `brand_search`, `nonbrand_search`, `shopping` → `Google Ads`
  - `meta_prospecting`, `meta_retargeting` → `Meta`
  - `tiktok` → `TikTok`
  - `email` → `Email`
  - `affiliate` → `Affiliate`
- Answers: own domain `quellwoodprovisions.com`, auto-tagging on, no gateways, no exclusions.

**Hand adjudication of 2b pairs.** These are the only off-spec pairs in the table, each checked against every condition in channel-rules.md:
- `quellwood_news` / `newsletter`: Email fails (neither value is in the email set), every other condition fails → **Unassigned**.
- `meta` / `social_ad`: `meta` is not in any source list, `social_ad` fails PAID_RE and is not a social medium, every other condition fails → **Unassigned**.
- Canonical pairs for contrast: `facebook`, `instagram` and `tiktok` with `paid_social` → Paid Social; `quellwood_news`/`email` → Email; `partner_network`/`affiliate` → Affiliates.

**Hand adjudication of 2a spellings.** Every A2a `spelling` row in the table changes `qw_` to `qw ` (underscore to space) and nothing else. The C2A key folds this, so none is a blind spot. The general disclosed blind spots stand: chili→chilli, a stripped trailing s and `_v2` are not folded.

**Expected (exact; the engine is deterministic, so the tolerance is 0 sessions):** see `tests/expectations/quellwood.json`. Session-weighted and row counts per seeded class and bucket:

| Seeded | Rows | Sessions | Expected bucket | Expected class tag |
|---|---|---|---|---|
| A1 | 37 | 4,198 | untraceable | C1 |
| A2b | 23 | 1,469 | untraceable | C2B |
| A2a (case 7,006 + spelling 1,561) | 202 | 8,567 | fragmented | C2A |
| A7 | 14 | 1,065 | clean | none (pre-registered blind spot) |
| none (truth-clean) | 129 | 102,385 | clean | none |
| **Total** | **405** | **117,684** | | |

Expected bucket totals (sessions): untraceable 5,667; check 0; fragmented 8,567; clean 103,450.

**Rates, reported (not gates).**
- Denominators: paid-social plus email sessions = 66,702. Tagged sessions = 66,082 (meta, tiktok, email and affiliate, minus A1).
- A1 = 6.29% (seeded 6%).
- A2a = 12.96% (seeded 12%).
- A2b = 2.22% (seeded 2%).
- The table's denominators exclude bots and sessions without a `session_start`, so they differ from Campaign Math's.

**Not in the table, by construction:** A3 (no `session_start`) and A5 (gateway return sessions do not join to a campaign session). Both are proven on the fixture instead.

---

## 6. Fixture pre-registration (U3)

`tests/fixtures/preflight-20.csv` has 20 URL rows plus 2 rejected lines. The expected tags and buckets per line are in `tests/expectations/fixture.json`. Answers:
- own domain `shop.example.com`
- auto-tagging on
- gateway `paypal.com` selected
- exclusions: `stripe.com`

So S5 expects exactly one gap, paypal.com.

---

## Amendments


### 2026-12-11 (U5, before any page or copy code): section 7 added

New section, no change to any class, bucket or settings rule above. It fixes the words the page builds from engine output, so the verdict text is pre-registered like the counts.

### 2026-12-12 (owner ruling, after launch): SA narrowed; P5 and V7 added

Found by /ce:code-review on 2026-12-12. Neither change moves a class, a bucket or the readiness gate: Quellwood and the fixture give the same counts before and after.

- **SA.** The old text made "off" plus any Google Ads row a gap, and said those rows "are already C1", which is true only of rows with no UTMs. When every Google Ads link carried UTMs, the page counted 1 gap and printed "auto-tagging is off while 0 Google Ads links carry no UTMs". Now the gap counts only Google Ads rows with no UTMs, and the V4 sentence takes the singular for one link.
- **P5 and V7.** Spend cells were read by stripping `$`, commas and spaces. `€500`, `(100)` and `£700` became no spend and were summed as $0 without notice. `1.234,50` was read as 1.2345. Now only plain dollar amounts are read. Other non-blank cells are listed by line number, the same way rejected rows are (P3).

## 7. Verdict, fix and hook copy

All copy is built from engine output only. Numbers use en-US grouping (`1,234`); spend uses `$` and whole dollars.

**V1. Verdict sentence.** `{U} of {M} links are untraceable as written: they will report as Unassigned, (not set) or without their campaign.` With `M = 1` the word is `link is`. When `U = 0`: `None of the {M} links is untraceable as written.`
**V2. Spend line** (only when a spend column exists): `They carry ${u} of ${total} planned spend.` When `U = 0` the line is omitted.
**V3. Breakdown** (always four items, in this order, summing to M): `Untraceable {U}`, `Check before launch {K}`, `Fragmented reporting {F}`, `Clean {C}`.
**V4. Settings line.**
- Blank form: `Settings not checked: the form is blank, so payment-domain exclusions and auto-tagging were skipped.`
- Otherwise, gaps are listed: one per gateway not excluded, `{domain} is not in your referral exclusions`, and when SA is a gap, `auto-tagging is off while {n} Google Ads links carry no UTMs` (amended 2026-12-12: n counts Google Ads rows with no UTMs, so n is at least 1; with n = 1 it reads `1 Google Ads link carries no UTMs`). The line reads `Settings: {g} gap(s). {gap}. {gap}.` or `Settings: no gaps found in the answers given.`
- No gateways given (form not blank): append `No payment domains given, so class 5 was not checked.`
- Auto-tagging "not sure": append `Auto-tagging unconfirmed: Google Ads links without UTMs are marked to check.`
**V5. Empty states.** No paste: no verdict. All rows rejected: `No rows could be screened.` A table with no URL column shows the P2 error and no verdict.
**V7. Unread spend** (added 2026-12-12, P5). Beside the rejected-rows notice: `Spend not read and not counted: line(s) {lines}. Each is not a plain dollar amount such as 1500 or 1,500.00.`
**V6. Hook** (R22): `This found {N} of {M} links that need a fix or a check before launch.` N = M − Clean. Followed by `Campaign Math shows what tracking defects cost once a quarter runs.` and the intake link `https://lailarallc.com/contact` with the text `Ask about a tracking review`. No price.

**Fix per row.** The row's fix is the fix for its first tag in this order: C1, C3, C2B, C7, CA, CU, CD, CK, C2A.
- C1: `Add utm_medium.` when source is present and medium is not; `Move the parameters before the #.` for (c); `Auto-tagging is off: turn it on in Google Ads, or add utm_source and utm_medium.` for a Google Ads row with auto-tagging off; else `Add utm_source and utm_medium.`
- C3: `Add utm_source.` when absent or empty; else `Replace the placeholder utm_source "{s}" with the platform name.`
- C2B: `utm_medium "{m}" with utm_source "{s}" matches no GA4 default channel, so it lands in Unassigned. Use a medium GA4 recognizes.`
- C7: the RULES C7 text. CU and CA: their RULES texts.
- CD: `Remove the repeated {name}; Google does not document which value GA4 keeps.`
- CK: `Write UTM parameter names in lowercase.`
- C2A: `Use "{canonical}" for utm_{field}; "{value}" splits the report row.` (first non-canonical field in source, medium, campaign order).

**Corrected URL.** Mechanical only when every tag on the row is C2A or CK: utm_ parameter names are lowercased and non-canonical source, medium and campaign values are replaced by the canonical value. All other bytes of the URL are kept. Otherwise the cell is blank. There is no pre-registered medium remap table, so C2B rows get no corrected URL.

**Export columns** (fixed order): `line, url, channel, source, medium, campaign, bucket, tags, fix, corrected_url`.
