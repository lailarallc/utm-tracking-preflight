// docs/RULES.md sections 3-4: buckets, weighted summary, settings checks.
import { parsePaste } from './parse.js';
import { tagRow, applyClusters } from './rules.js';

const ORDER = ['C1', 'C2A', 'C2B', 'C3', 'C7', 'CU', 'CK', 'CD', 'CA'];
export const BUCKETS = ['untraceable', 'check', 'fragmented', 'clean'];

export function bucketOf(tags) {
  if (['C1', 'C2B', 'C3'].some((t) => tags.includes(t))) return 'untraceable';
  if (['C7', 'CU', 'CK', 'CD', 'CA'].some((t) => tags.includes(t))) return 'check';
  if (tags.includes('C2A')) return 'fragmented';
  return 'clean';
}

const zero = () => Object.fromEntries(BUCKETS.map((b) => [b, 0]));
const normDomain = (d) => String(d ?? '').trim().toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//, '').replace(/[/?#].*$/, '');

function settings(answers, rows) {
  const blank = !answers || (!(answers.ownDomains ?? []).length && !answers.autoTagging && !(answers.gateways ?? []).length && !(answers.exclusions ?? []).length);
  if (blank) return { skipped: true, gatewayGaps: null, autoTaggingGap: null };
  const ex = (answers.exclusions ?? []).map(normDomain).filter(Boolean);
  const gateways = (answers.gateways ?? []).map(normDomain).filter(Boolean);
  return {
    skipped: false,
    gatewayGaps: gateways.filter((g) => !ex.some((e) => g.includes(e))),
    autoTaggingGap: answers.autoTagging ? answers.autoTagging === 'off' && rows.some((r) => r.googleAds && !r.source && !r.medium) : null,
  };
}

export function screen(text, answers, lists) {
  const parsed = parsePaste(text);
  if (parsed.error) return { error: parsed.error, columns: {}, rows: [], rejected: [], clusters: [], unreadSpend: [], summary: { rows: zero() }, settings: settings(answers, []) };
  const tagged = parsed.rows.map((r) => tagRow(r, answers, lists));
  const clusters = applyClusters(tagged, lists);
  const rows = tagged.map((r) => {
    const tags = ORDER.filter((t) => r.tags.has(t));
    return { ...r, tags, bucket: bucketOf(tags) };
  });
  const summary = { rows: zero() };
  if (parsed.columns.spend) summary.spend = zero();
  if (parsed.columns.weight) summary.weight = zero();
  for (const r of rows) {
    summary.rows[r.bucket]++;
    if (summary.spend) summary.spend[r.bucket] += r.spend ?? 0;
    if (summary.weight) summary.weight[r.bucket] += r.weight ?? 0;
  }
  return { columns: parsed.columns, rows, rejected: parsed.rejected, unreadSpend: parsed.unreadSpend, clusters, summary, settings: settings(answers, rows) };
}
