// Write <dir>/MANIFEST.json with the sha256 of every other file in <dir>.
// Usage: node scripts/write-manifest.mjs <dir> '<json of source metadata>'
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [dir, meta = '{}'] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter((f) => f !== 'MANIFEST.json' && fs.statSync(path.join(dir, f)).isFile()).sort();
const sha256 = Object.fromEntries(files.map((f) => [f, crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex')]));
fs.writeFileSync(path.join(dir, 'MANIFEST.json'), JSON.stringify({ ...JSON.parse(meta), sha256 }, null, 2) + '\n');
console.log(dir, files.length, 'files');
