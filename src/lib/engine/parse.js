// docs/RULES.md section 1: paste -> rows. Pure; no DOM, no I/O.

const HEADERS = {
  url: ['url', 'link', 'landing page', 'landing_page', 'final url', 'final_url', 'destination', 'destination url'],
  spend: ['spend', 'budget', 'planned spend', 'planned_spend'],
  channel: ['channel', 'platform', 'channel label'],
  weight: ['sessions', 'weight'],
};

// RFC 4180 records with the 1-based physical line each record starts on.
// A quote opens a quoted field only at the start of a field.
export function parseDelimited(text, delim) {
  const out = [];
  let row = [], field = '', quoted = false, atStart = true, line = 1, rowLine = 1;
  const endField = () => { row.push(field); field = ''; atStart = true; };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else { if (ch === '\n') line++; field += ch; }
      continue;
    }
    if (ch === '"' && atStart) { quoted = true; atStart = false; continue; }
    if (ch === delim) { endField(); continue; }
    if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      endField(); out.push({ line: rowLine, cells: row }); row = []; line++; rowLine = line; continue;
    }
    field += ch; atStart = false;
  }
  if (field !== '' || row.length) { endField(); out.push({ line: rowLine, cells: row }); }
  return out;
}

function toNumber(v) {
  if (v == null) return null;
  const s = String(v).trim().replace(/[$,\s]/g, '');
  if (s === '') return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function isScreenableUrl(s) {
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function parsePaste(text) {
  const src = String(text ?? '').replace(/\r\n?/g, '\n');
  const lines = src.split('\n');
  const first = lines.find((l) => l.trim() !== '');
  const rows = [], rejected = [];
  if (first === undefined) return { columns: {}, rows, rejected };

  const accept = (line, url, extra) => {
    if (isScreenableUrl(url)) rows.push({ line, url, ...extra });
    else rejected.push({ line, value: url });
  };

  if (!first.includes(',') && !first.includes('\t')) {
    lines.forEach((l, i) => { const t = l.trim(); if (t) accept(i + 1, t, { channel: '', spend: null, weight: null }); });
    return { columns: { url: null }, rows, rejected };
  }

  const delim = (first.match(/,/g) || []).length > (first.match(/\t/g) || []).length ? ',' : '\t';
  const recs = parseDelimited(src, delim).filter((r) => r.cells.some((c) => c.trim() !== ''));
  const head = recs[0].cells.map((c) => c.trim().toLowerCase());
  const pick = (names) => { const i = head.findIndex((h) => names.includes(h)); return i < 0 ? null : i; };
  const idx = Object.fromEntries(Object.entries(HEADERS).map(([k, v]) => [k, pick(v)]));
  if (idx.url === null) return { error: 'No URL column found. Name one column url, link or landing page.', columns: {}, rows: [], rejected: [] };
  const columns = Object.fromEntries(Object.entries(idx).map(([k, i]) => [k, i === null ? null : recs[0].cells[i].trim()]));

  for (const r of recs.slice(1)) {
    const cell = (i) => (i === null ? '' : (r.cells[i] ?? ''));
    accept(r.line, cell(idx.url).trim(), {
      channel: cell(idx.channel).trim(),
      spend: idx.spend === null ? null : toNumber(cell(idx.spend)),
      weight: idx.weight === null ? null : toNumber(cell(idx.weight)),
    });
  }
  return { columns, rows, rejected };
}

// RULES P4: query before '#', names case-insensitive, values decoded and trimmed, first value wins.
export function readParams(url) {
  const hash = url.indexOf('#');
  const beforeHash = hash < 0 ? url : url.slice(0, hash);
  const fragment = hash < 0 ? '' : url.slice(hash + 1);
  const q = beforeHash.indexOf('?');
  const query = q < 0 ? '' : beforeHash.slice(q + 1);
  const dec = (s) => { const t = s.replace(/\+/g, ' '); try { return decodeURIComponent(t); } catch { return t; } };
  const values = new Map(), counts = new Map(), rawNames = [];
  for (const part of query.split('&')) {
    if (!part) continue;
    const eq = part.indexOf('=');
    const rawName = dec(eq < 0 ? part : part.slice(0, eq));
    const value = dec(eq < 0 ? '' : part.slice(eq + 1)).trim();
    const name = rawName.toLowerCase();
    rawNames.push(rawName);
    counts.set(name, (counts.get(name) ?? 0) + 1);
    if (!values.has(name)) values.set(name, value);
  }
  return { values, counts, rawNames, fragment };
}
