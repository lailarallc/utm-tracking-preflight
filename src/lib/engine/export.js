// CSV download of the screened rows (RULES R21: formula-leading cells neutralised;
// section 7: fixed column order, corrected URL only where the fix is mechanical).
import { fixFor, correctedUrl } from './copy.js';

export const EXPORT_COLUMNS = ['line', 'url', 'channel', 'source', 'medium', 'campaign', 'bucket', 'tags', 'fix', 'corrected_url'];

const neutral = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(result, answers) {
  const body = result.rows.map((r) =>
    [r.line, r.url, r.channel, r.source, r.medium, r.campaign, r.bucket, r.tags.join(' '), fixFor(result, r, answers), correctedUrl(result, r)].map(neutral).join(','),
  );
  return [EXPORT_COLUMNS.join(','), ...body].join('\n') + '\n';
}
