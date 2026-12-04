/**
 * Copy the visual closure of one site into a theme tree.
 * Shop components stay on the socle (@components/shop).
 *
 *   node tools/extract-theme.mjs --source I:/projects/idee-web/v0.4 --out ./out --with-catalog
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
function flag(name) {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : '';
}

const source = path.resolve(flag('source'));
const out = path.resolve(flag('out'));
const srcRoot = path.join(source, 'src');

const IMPORT_RE = /(?:from\s+|import\s+)['"]([^'"]+)['"]/g;
const CSS_IMPORT_RE = /@import\s+(?:url\()?['"]([^'"]+)['"]\)?/g;
const CSS_URL_RE = /url\(\s*['"]?([^'")]+)['"]?\s*\)/g;

/** @type {Map<string, string>} absolute source file -> theme-relative posix path */
const copied = new Map();

function toPosix(value) {
  return value.split(path.sep).join('/');
}

function themeRel(abs) {
  const rel = path.relative(srcRoot, abs);
  return toPosix(rel);
}

function isInsideSrc(abs) {
  const rel = path.relative(srcRoot, abs);
  return rel && !rel.startsWith('..') && !path.isAbsolute(rel);
}

const withCatalog = args.includes('--with-catalog');
const SOCLE_DIRS = [
  'components/shop/',
  withCatalog ? '' : 'components/catalog/',
  'components/forms/',
  'components/compte/',
  'components/rdv/',
].filter(Boolean);

function staysOnSocle(abs) {
  const rel = themeRel(abs);
  return SOCLE_DIRS.some((prefix) => rel.startsWith(prefix));
}

function resolveSpec(fromAbs, spec) {
  const clean = spec.split('?')[0];
  if (clean.startsWith('@components/')) {
    return path.join(srcRoot, 'components', clean.slice('@components/'.length));
  }
  if (clean.startsWith('@styles/')) {
    return path.join(srcRoot, 'styles', clean.slice('@styles/'.length));
  }
  if (clean.startsWith('@layouts/')) {
    return path.join(srcRoot, 'layouts', clean.slice('@layouts/'.length));
  }
  if (clean.startsWith('.')) {
    return path.resolve(path.dirname(fromAbs), clean);
  }
  return null;
}

function shouldCopy(abs) {
  if (!abs || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) return false;
  if (!isInsideSrc(abs)) return false;
  if (staysOnSocle(abs)) return false;
  return true;
}

function collect(abs) {
  if (!shouldCopy(abs) || copied.has(abs)) return;
  copied.set(abs, themeRel(abs));
  const text = fs.readFileSync(abs, 'utf8');
  const specs = new Set();
  for (const match of text.matchAll(IMPORT_RE)) specs.add(match[1]);
  if (abs.endsWith('.css')) {
    for (const match of text.matchAll(CSS_IMPORT_RE)) specs.add(match[1]);
    for (const match of text.matchAll(CSS_URL_RE)) {
      const url = match[1];
      if (!url.startsWith('data:') && !url.startsWith('http') && !url.startsWith('#')) specs.add(url);
    }
  }
  for (const spec of specs) {
    const resolved = resolveSpec(abs, spec);
    if (resolved) collect(resolved);
  }
}

const entries = [
  path.join(srcRoot, 'layouts', 'Layout.astro'),
  path.join(srcRoot, 'components', 'Header.astro'),
  path.join(srcRoot, 'components', 'Footer.astro'),
  path.join(srcRoot, 'components', 'sections', 'SectionRenderer.astro'),
];
for (const entry of entries) {
  if (!fs.existsSync(entry)) {
    console.error(`missing entry ${entry}`);
    process.exit(1);
  }
  collect(entry);
}

function rewrite(fromAbs, text) {
  const replaceSpec = (spec) => {
    const resolved = resolveSpec(fromAbs, spec);
    if (!resolved) return null;
    if (staysOnSocle(resolved)) {
      const rel = themeRel(resolved).replace(/^components\//, '');
      return `@components/${rel}`;
    }
    if (!copied.has(resolved)) return null;
    const fromRel = copied.get(fromAbs);
    const toRel = copied.get(resolved);
    let relative = toPosix(path.relative(path.dirname(fromRel), toRel));
    if (!relative.startsWith('.')) relative = `./${relative}`;
    const suffix = spec.includes('?') ? spec.slice(spec.indexOf('?')) : '';
    return `${relative}${suffix}`;
  };
  let next = text.replace(IMPORT_RE, (full, spec) => {
    const rewritten = replaceSpec(spec);
    return rewritten ? full.replace(spec, rewritten) : full;
  });
  if (fromAbs.endsWith('.css')) {
    next = next.replace(CSS_IMPORT_RE, (full, spec) => {
      const rewritten = replaceSpec(spec);
      return rewritten ? full.replace(spec, rewritten) : full;
    });
  }
  return next;
}

fs.rmSync(out, { recursive: true, force: true });
for (const [abs, rel] of copied) {
  const target = path.join(out, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const text = fs.readFileSync(abs, 'utf8');
  fs.writeFileSync(target, rewrite(abs, text));
}

console.log(`copied ${copied.size} files to ${out}`);
