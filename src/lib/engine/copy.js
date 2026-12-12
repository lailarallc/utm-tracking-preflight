// docs/RULES.md section 7: every word the page builds from engine output.
// Pure: takes a screen() result (and the answers), returns strings.
import { readParams } from './parse.js';

export const num = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const usd = (n) => '$' + num(n);

const M = (r) => r.rows.length;
const counts = (r) => r.summary.rows;

// V1
export function verdictSentence(r) {
  const m = M(r);
  if (!m) return r.rejected.length ? 'No rows could be screened.' : '';
  const u = counts(r).untraceable;
  if (!u) return `None of the ${num(m)} links is untraceable as written.`;
  return `${num(u)} of ${num(m)} ${m === 1 ? 'link is' : 'links are'} untraceable as written: they will report as Unassigned, (not set) or without their campaign.`;
}

// V2
export function spendLine(r) {
  if (!r.summary.spend || !counts(r).untraceable) return '';
  // Sum the whole-dollar figures the bucket list shows, so the total equals what the reader can add up.
  const total = Object.values(r.summary.spend).reduce((a, b) => a + Math.round(b), 0);
  return `They carry ${usd(r.summary.spend.untraceable)} of ${usd(total)} planned spend.`;
}

// V3
export const BUCKET_LABEL = { untraceable: 'Untraceable', check: 'Check before launch', fragmented: 'Fragmented reporting', clean: 'Clean' };
export function breakdown(r) {
  return Object.entries(BUCKET_LABEL).map(([k, label]) => ({ bucket: k, label, rows: counts(r)[k], spend: r.summary.spend?.[k], text: `${label} ${num(counts(r)[k])}` }));
}

// V4
export function settingsGaps(r) {
  const s = r.settings;
  if (s.skipped) return [];
  const gaps = (s.gatewayGaps ?? []).map((d) => `${d} is not in your referral exclusions`);
  if (s.autoTaggingGap) {
    const n = r.rows.filter((x) => x.googleAds && !x.source && !x.medium).length;
    gaps.push(`auto-tagging is off while ${num(n)} Google Ads ${n === 1 ? 'link carries' : 'links carry'} no UTMs`);
  }
  return gaps;
}
export function settingsLine(r, answers) {
  if (r.settings.skipped) return 'Settings not checked: the form is blank, so payment-domain exclusions and auto-tagging were skipped.';
  const gaps = settingsGaps(r);
  let line = gaps.length ? `Settings: ${gaps.length} gap${gaps.length === 1 ? '' : 's'}. ${gaps.map((g) => g + '.').join(' ')}` : 'Settings: no gaps found in the answers given.';
  if (!(answers?.gateways ?? []).length) line += ' No payment domains given, so class 5 was not checked.';
  if (answers?.autoTagging === 'not sure') line += ' Auto-tagging unconfirmed: Google Ads links without UTMs are marked to check.';
  return line;
}

// V6
export function hookSentence(r) {
  const m = M(r);
  return `This found ${num(m - counts(r).clean)} of ${num(m)} links that need a fix or a check before launch.`;
}
export const INTAKE_URL = 'https://lailarallc.com/contact';

// Fix per row.
const FIX_ORDER = ['C1', 'C3', 'C2B', 'C7', 'CA', 'CU', 'CD', 'CK', 'C2A'];
const FIELDS = ['source', 'medium', 'campaign'];

function canonicalFor(r, field, value) {
  const c = r.clusters.find((k) => k.field === field && k.values.some((v) => v.value === value));
  return c && c.canonical !== value ? c.canonical : null;
}

export function fixFor(r, row, answers) {
  const tag = FIX_ORDER.find((t) => row.tags.includes(t));
  const p = readParams(row.url);
  switch (tag) {
    case undefined: return '';
    case 'C1':
      if (row.source && !row.medium) return 'Add utm_medium.';
      if (![...p.values.keys()].some((k) => k.startsWith('utm_')) && /(^|[&?])utm_[a-z_]+=/i.test(p.fragment)) return 'Move the parameters before the #.';
      if (row.googleAds && answers?.autoTagging === 'off') return 'Auto-tagging is off: turn it on in Google Ads, or add utm_source and utm_medium.';
      return 'Add utm_source and utm_medium.';
    case 'C3':
      return row.source ? `Replace the placeholder utm_source "${row.source}" with the platform name.` : 'Add utm_source.';
    case 'C2B':
      return `utm_medium "${row.medium}" with utm_source "${row.source}" matches no GA4 default channel, so it lands in Unassigned. Use a medium GA4 recognizes.`;
    case 'C7': return "Check the redirect: auto-tagging's gclid must survive it. Test with ?gclid=TeSter-123.";
    case 'CA': return 'Confirm auto-tagging is on in Google Ads.';
    case 'CU': return 'If this is a Google Ads final URL with auto-tagging on, it is fine. Otherwise add utm_source and utm_medium.';
    case 'CD': {
      const name = [...p.counts].find(([n, k]) => n.startsWith('utm_') && k > 1)[0];
      return `Remove the repeated ${name}; Google does not document which value GA4 keeps.`;
    }
    case 'CK': return 'Write UTM parameter names in lowercase.';
    case 'C2A': {
      for (const f of FIELDS) {
        const c = canonicalFor(r, f, row[f]);
        if (c) return `Use "${c}" for utm_${f}; "${row[f]}" splits the report row.`;
      }
      return '';
    }
  }
}

// Corrected URL: only when every tag is C2A or CK. Other bytes are kept as written.
export function correctedUrl(r, row) {
  if (!row.tags.length || !row.tags.every((t) => t === 'C2A' || t === 'CK')) return '';
  const hash = row.url.indexOf('#');
  const head = hash < 0 ? row.url : row.url.slice(0, hash);
  const tail = hash < 0 ? '' : row.url.slice(hash);
  const q = head.indexOf('?');
  if (q < 0) return '';
  const dec = (s) => { const t = s.replace(/\+/g, ' '); try { return decodeURIComponent(t); } catch { return t; } };
  const parts = head.slice(q + 1).split('&').map((part) => {
    const eq = part.indexOf('=');
    const rawName = eq < 0 ? part : part.slice(0, eq);
    const name = dec(rawName).toLowerCase();
    if (!name.startsWith('utm_')) return part;
    let value = eq < 0 ? '' : part.slice(eq + 1);
    const field = name.slice(4);
    if (FIELDS.includes(field)) {
      const c = canonicalFor(r, field, dec(value).trim());
      if (c) value = encodeURIComponent(c);
    }
    return eq < 0 ? name : `${name}=${value}`;
  });
  return head.slice(0, q + 1) + parts.join('&') + tail;
}

// Class tags carry text, not colour alone.
export const TAG_LABEL = {
  C1: 'Missing UTMs',
  C2A: 'Variant spelling',
  C2B: 'Off-spec medium',
  C3: 'Source missing or placeholder',
  C7: 'Check the redirect',
  CU: 'Unlabelled bare link',
  CK: 'Uppercase parameter name',
  CD: 'Duplicate parameter',
  CA: 'Confirm auto-tagging',
};
