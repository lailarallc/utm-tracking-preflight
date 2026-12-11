// Turns vendored list texts into lookup structures. Callers supply the text
// (Vite ?raw on the page, fs in tests); this module does no I/O.
import { parseDelimited } from './parse.js';

const lines = (text) => String(text).split(/\r?\n/).map((l) => l.trim().toLowerCase()).filter(Boolean);

export function buildLists({ gateways, shorteners, placeholders, aliases, sourceCategories }) {
  const cats = new Map();
  for (const { cells } of parseDelimited(String(sourceCategories).replace(/\r\n?/g, '\n'), ',').slice(1)) {
    if (cells.length < 2) continue;
    cats.set(cells[0].trim().toLowerCase(), cells[1].trim().replace(/^SOURCE_CATEGORY_/, ''));
  }
  return {
    gateways: lines(gateways),
    shorteners: new Set(lines(shorteners)),
    placeholders: new Set(lines(placeholders)),
    aliases: new Map(lines(aliases).map((l) => l.split(',').map((s) => s.trim()))),
    sourceCategories: cats,
  };
}
