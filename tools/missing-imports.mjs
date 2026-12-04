import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2];
const socle = 'I:/projects/master-digital-foundation/src';
const iwhwi = 'I:/projects/master-digital-foundation/packages/iwhwi/src';
const specs = new Set();

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const abs = path.join(dir, name);
    if (fs.statSync(abs).isDirectory()) walk(abs);
    else if (/\.(astro|ts|css)$/.test(name)) {
      const text = fs.readFileSync(abs, 'utf8');
      for (const match of text.matchAll(/['"](@(?:lib|iwhwi)\/[^'"]+)['"]/g)) specs.add(match[1]);
    }
  }
}

walk(root);
const missing = [];
for (const spec of [...specs].sort()) {
  const abs = spec.startsWith('@lib/')
    ? path.join(socle, 'lib', spec.slice('@lib/'.length))
    : path.join(iwhwi, spec.slice('@iwhwi/'.length));
  if (!fs.existsSync(abs)) missing.push(spec);
}
console.log(`${path.basename(root)} missing ${missing.length}`);
console.log(missing.join('\n'));
