// CSV download of the screened rows (RULES R21: formula-leading cells neutralised).
const neutral = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(result) {
  const head = ['line', 'url', 'channel', 'bucket', 'tags'];
  const body = result.rows.map((r) => [r.line, r.url, r.channel, r.bucket, r.tags.join(' ')].map(neutral).join(','));
  return [head.join(','), ...body].join('\n') + '\n';
}
