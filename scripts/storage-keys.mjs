#!/usr/bin/env node
// Lists every localStorage key used in Banquo and writes
// knowledge/banquo/storage-keys.generated.md. Node 18+, no dependencies.
// Run with: npm run keys

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'knowledge/banquo/storage-keys.generated.md');
const CODE_EXT = new Set(['.js', '.jsx', '.mjs', '.html']);

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (CODE_EXT.has(extname(name))) out.push(p);
  }
  return out;
}

function sourceFiles() {
  const files = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'js'))];
  const script = join(ROOT, 'script.js');
  if (existsSync(script)) files.push(script);
  for (const name of readdirSync(ROOT)) {
    if (extname(name) === '.html') files.push(join(ROOT, name));
  }
  return files.sort();
}

const looksLikeKey = (s) => /^[A-Za-z_][A-Za-z0-9_.:\-]{2,}$/.test(s);
const lineOf = (text, index) => text.slice(0, index).split('\n').length;
const inLineComment = (text, index) => {
  const start = text.lastIndexOf('\n', index) + 1;
  const prefix = text.slice(start, index);
  return /(^|[^:])\/\//.test(prefix) || /^\s*\*/.test(prefix);
};

// Nearest earlier `const name = 'x'` or `const name = \`x_${id}\`` in the same file.
function localValue(text, name, before) {
  const re = new RegExp(`\\b(?:const|let|var)\\s+${name.replace(/\$/g, '\\$')}\\s*=\\s*(['"\`])([^'"\`\\n]+)\\1`, 'g');
  let value = null;
  for (const m of text.matchAll(re)) {
    if (m.index > before) break;
    value = m[2].replace(/\$\{([^}]+)\}/g, '{$1}');
  }
  return value && looksLikeKey(value.replace(/[{}.]/g, '')) ? value : null;
}

// key -> { access: Set, locations: Map<file, Set<line>> }
const keys = new Map();
const unresolved = [];

function record(key, access, file, line) {
  if (!keys.has(key)) keys.set(key, { access: new Set(), locations: new Map() });
  const entry = keys.get(key);
  entry.access.add(access);
  if (!entry.locations.has(file)) entry.locations.set(file, new Set());
  entry.locations.get(file).add(line);
}

const ACCESS = { getItem: 'read', setItem: 'write', removeItem: 'remove' };

for (const abs of sourceFiles()) {
  const file = relative(ROOT, abs);
  const text = readFileSync(abs, 'utf8');
  const consts = new Map();

  // 1. String constants assigned to identifiers containing KEY:
  //    const STORAGE_KEY = 'x';  LS_KEY: 'x'
  const constRe = /\b([A-Za-z_$][\w$]*KEY[\w$]*)\s*[:=]\s*(['"`])([^'"`\n]+)\2/g;
  for (const m of text.matchAll(constRe)) {
    if (inLineComment(text, m.index) || !looksLikeKey(m[3])) continue;
    consts.set(m[1], m[3]);
    record(m[3], 'defined', file, lineOf(text, m.index));
  }

  // 2. Objects assigned to identifiers containing KEY:
  //    const STORAGE_KEYS = { CONTACTS: 'x', SHIFTS: 'y' }
  const objRe = /\b([A-Za-z_$][\w$]*KEY[\w$]*)\s*=\s*\{([^{}]*)\}/g;
  for (const m of text.matchAll(objRe)) {
    if (inLineComment(text, m.index)) continue;
    const bodyStart = m.index + m[0].indexOf('{') + 1;
    for (const p of m[2].matchAll(/([A-Za-z_$][\w$]*)\s*:\s*(['"`])([^'"`\n]+)\2/g)) {
      if (!looksLikeKey(p[3])) continue;
      consts.set(`${m[1]}.${p[1]}`, p[3]);
      record(p[3], 'defined', file, lineOf(text, bodyStart + p.index));
    }
  }

  // 3. localStorage.getItem / setItem / removeItem calls.
  const callRe = /localStorage\s*\.\s*(getItem|setItem|removeItem)\s*\(\s*([^,)]+?)\s*[,)]/g;
  for (const m of text.matchAll(callRe)) {
    if (inLineComment(text, m.index)) continue;
    const access = ACCESS[m[1]];
    const arg = m[2].trim();
    const line = lineOf(text, m.index);
    const literal = arg.match(/^(['"])([^'"]+)\1$/);
    const template = arg.match(/^`([^`]+)`$/);
    if (literal) {
      record(literal[2], access, file, line);
    } else if (template) {
      record(template[1].replace(/\$\{([^}]+)\}/g, '{$1}'), access, file, line);
    } else if (consts.has(arg)) {
      record(consts.get(arg), access, file, line);
    } else if (/^[A-Za-z_$][\w$]*$/.test(arg) && localValue(text, arg, m.index)) {
      record(localValue(text, arg, m.index), access, file, line);
    } else {
      unresolved.push({ file, line, access, arg });
    }
  }
}

// Remove "defined" when a real read or write exists for the key.
for (const entry of keys.values()) {
  if (entry.access.size > 1) entry.access.delete('defined');
}

const sorted = [...keys.entries()].sort(([a], [b]) => a.localeCompare(b));
const fmtLocations = (locations) =>
  [...locations.entries()]
    .map(([f, lines]) => `\`${f}\`: ${[...lines].sort((a, b) => a - b).join(', ')}`)
    .join('<br>');
const order = ['read', 'write', 'remove', 'defined'];
const fmtAccess = (set) => order.filter((a) => set.has(a)).join(', ');

const lines = [
  '# localStorage Keys (generated)',
  '',
  'Generated by `scripts/storage-keys.mjs`. Do not edit by hand: run `npm run keys` and commit the result.',
  '',
  'Rules for these keys live in `data-contract.md`. Never rename, remove or reshape a key listed here.',
  '',
  `Keys found: ${sorted.length}. Scanned: \`src/\`, \`js/\`, \`script.js\` and the root \`.html\` files.`,
  '',
  'Access: **read** (`getItem`), **write** (`setItem`), **remove** (`removeItem`), **defined** (a key constant with no direct call found; it may be used through a variable the scanner could not follow). Keys written as `{expr}` are built at runtime from a template string.',
  '',
  '| Key | Access | Files and line numbers |',
  '|---|---|---|',
  ...sorted.map(([key, e]) => `| \`${key}\` | ${fmtAccess(e.access)} | ${fmtLocations(e.locations)} |`),
  '',
  '## Calls the scanner could not resolve',
  '',
  'These calls pass a variable or expression as the key. Check them by hand when changing nearby code.',
  '',
];
if (unresolved.length === 0) {
  lines.push('None.');
} else {
  lines.push('| File | Line | Access | Argument |', '|---|---|---|---|');
  for (const u of unresolved) lines.push(`| \`${u.file}\` | ${u.line} | ${u.access} | \`${u.arg.replace(/\|/g, '\\|')}\` |`);
}
lines.push('');

writeFileSync(OUT, lines.join('\n'));
console.log(`Wrote ${relative(ROOT, OUT)}: ${sorted.length} keys, ${unresolved.length} unresolved calls.`);
