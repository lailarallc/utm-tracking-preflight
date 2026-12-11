// Test-only loader: reads the vendored lists from disk and hands them to the engine.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildLists } from '../src/lib/engine/lists.js';

export const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(repo, p), 'utf8');

export function vendorLists() {
  return buildLists({
    gateways: read('vendor/lists/gateways.txt'),
    shorteners: read('vendor/lists/shorteners.txt'),
    placeholders: read('vendor/lists/placeholders.txt'),
    aliases: read('vendor/lists/aliases.txt'),
    sourceCategories: read('vendor/google/source-categories.csv'),
  });
}
export const readRepo = read;
