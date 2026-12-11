// docs/RULES.md sections 1.P5 and 2: per-row tags and cross-paste 2a clusters.
import { readParams } from './parse.js';

// vendor/google/channel-rules.md, exact regexes.
export const PAID_RE = /^(.*cp.*|ppc|retargeting|paid.*)$/;
export const SHOP_RE = /^(.*(([^a-df-z]|^)shop|shopping).*)$/;
export const VIDEO_RE = /^(.*video.*)$/;
const DISPLAY = ['display', 'banner', 'expandable', 'interstitial', 'cpm'];
const SOCIAL_MEDIUMS = ['social', 'social-network', 'social-media', 'sm', 'social network', 'social media'];
const EMAIL = ['email', 'e-mail', 'e_mail', 'e mail'];

// First default channel the manual pair reaches, or null for Unassigned. Inputs lowercased.
export function manualChannel(s, m, c, cats) {
  const cat = cats.get(s);
  const paid = PAID_RE.test(m), shopCamp = SHOP_RE.test(c);
  const rules = [
    ['Direct', s === '(direct)' && (m === '(not set)' || m === '(none)')],
    ['Cross-network', c.includes('cross-network')],
    ['Paid Shopping', (cat === 'SHOPPING' || shopCamp) && paid],
    ['Paid Search', cat === 'SEARCH' && paid],
    ['Paid Social', cat === 'SOCIAL' && paid],
    ['Paid Video', cat === 'VIDEO' && paid],
    ['Display', DISPLAY.includes(m)],
    ['Paid Other', paid],
    ['Organic Shopping', cat === 'SHOPPING' || shopCamp],
    ['Organic Social', cat === 'SOCIAL' || SOCIAL_MEDIUMS.includes(m)],
    ['Organic Video', cat === 'VIDEO' || VIDEO_RE.test(m)],
    ['Organic Search', cat === 'SEARCH' || m === 'organic'],
    ['Referral', ['referral', 'app', 'link'].includes(m)],
    ['Email', EMAIL.includes(s) || EMAIL.includes(m)],
    ['Affiliates', m === 'affiliate'],
    ['Audio', m === 'audio'],
    ['SMS', s === 'sms' || m === 'sms'],
    ['Mobile Push Notifications', m.endsWith('push') || m.includes('mobile') || m.includes('notification') || s === 'firebase'],
    ['AI Assistant', m === 'ai-assistant'],
  ];
  const hit = rules.find(([, ok]) => ok);
  return hit ? hit[0] : null;
}

const GROUPS = [
  ['Google Ads', ['google ads', 'google', 'adwords', 'search', 'shopping', 'pmax', 'youtube ads']],
  ['Meta', ['meta', 'facebook', 'instagram', 'fb', 'ig']],
  ['TikTok', ['tiktok']],
  ['Email', ['email', 'newsletter']],
  ['Affiliate', ['affiliate', 'partner']],
];
export function labelGroup(label) {
  const l = String(label ?? '').trim().toLowerCase();
  if (!l) return 'Unlabelled';
  return GROUPS.find(([, names]) => names.includes(l))?.[0] ?? 'Other';
}

const hostIn = (host, domains) => [...domains].some((d) => host === d || host.endsWith('.' + d));
const normDomain = (d) => String(d ?? '').trim().toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//, '').replace(/[/?#].*$/, '');
const TEMPLATE = [/^\{.*\}$/, /^\{\{.*\}\}$/, /^\[.*\]$/, /^<.*>$/];

export function tagRow(row, answers, lists) {
  const p = readParams(row.url);
  const get = (k) => p.values.get(k) ?? '';
  const source = get('utm_source'), medium = get('utm_medium'), campaign = get('utm_campaign');
  const sl = source.toLowerCase(), ml = medium.toLowerCase(), cl = campaign.toLowerCase();
  const u = new URL(row.url);
  const host = u.hostname.toLowerCase();
  const group = labelGroup(row.channel);
  const hasGclid = p.values.has('gclid');
  const googleAds = group === 'Google Ads' || hasGclid || (sl === 'google' && PAID_RE.test(ml));
  const at = answers?.autoTagging;
  const own = (answers?.ownDomains ?? []).map(normDomain).filter(Boolean);
  const anyUtmInQuery = [...p.values.keys()].some((k) => k.startsWith('utm_'));
  const tags = new Set();

  // C1
  const bare = !source && !medium;
  if (bare) {
    if (googleAds) { if (at === 'off') tags.add('C1'); }
    else if (group !== 'Unlabelled' || at === 'off') tags.add('C1');
  }
  if (source && !medium) tags.add('C1');
  if (!anyUtmInQuery && /(^|[&?])utm_[a-z_]+=/i.test(p.fragment)) tags.add('C1');

  // C2B
  if (source && medium && !(googleAds && at === 'on') && manualChannel(sl, ml, cl, lists.sourceCategories) === null) tags.add('C2B');

  // C3
  if (medium && (!source || lists.placeholders.has(sl) || TEMPLATE.some((re) => re.test(source)))) tags.add('C3');

  // C7
  if (googleAds && (u.protocol === 'http:' || hostIn(host, lists.shorteners) || (own.length && !hostIn(host, own)))) tags.add('C7');

  // CU, CA
  if (group === 'Unlabelled' && bare && !hasGclid && at !== 'off' && !googleAds) tags.add('CU');
  if (googleAds && bare && at !== 'on' && at !== 'off') tags.add('CA');

  // CK, CD
  if (p.rawNames.some((n) => n.toLowerCase().startsWith('utm_') && n !== n.toLowerCase())) tags.add('CK');
  if ([...p.counts].some(([n, k]) => n.startsWith('utm_') && k > 1)) tags.add('CD');

  return { ...row, group, googleAds, source, medium, campaign, channelReached: source && medium ? manualChannel(sl, ml, cl, lists.sourceCategories) : null, tags };
}

// C2A: cluster values across the paste by folded key; tag non-canonical rows.
export function clusterKey(field, value, lists) {
  const k = value.toLowerCase().trim().replace(/[\s_\-.+]+/g, '_');
  return field === 'source' ? (lists.aliases.get(k) ?? k) : k;
}

export function pickCanonical(valueRows) {
  const vals = [...valueRows.keys()];
  const lower = vals.filter((v) => v === v.toLowerCase() && !/\s/.test(v));
  if (lower.length === 1) return lower[0];
  const top = Math.max(...valueRows.values());
  return vals.filter((v) => valueRows.get(v) === top).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))[0];
}

export function applyClusters(rows, lists) {
  const clusters = [];
  for (const field of ['source', 'medium', 'campaign']) {
    const byKey = new Map();
    rows.forEach((r, i) => {
      const v = r[field];
      if (!v) return;
      const k = clusterKey(field, v, lists);
      if (!byKey.has(k)) byKey.set(k, new Map());
      const m = byKey.get(k);
      if (!m.has(v)) m.set(v, []);
      m.get(v).push(i);
    });
    for (const [key, m] of [...byKey].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
      if (m.size < 2) continue;
      const canonical = pickCanonical(new Map([...m].map(([v, idx]) => [v, idx.length])));
      for (const [v, idx] of m) if (v !== canonical) for (const i of idx) rows[i].tags.add('C2A');
      clusters.push({ field, key, canonical, values: [...m].map(([v, idx]) => ({ value: v, rows: idx.length })).sort((a, b) => b.rows - a.rows || (a.value < b.value ? -1 : 1)) });
    }
  }
  return clusters;
}
