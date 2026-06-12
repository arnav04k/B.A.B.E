/**
 * BABE — Build script
 *
 * Concatenates src/*.js → content.js so the extension can be
 * loaded directly as an unpacked Chrome extension.
 *
 *   node build.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC  = path.join(ROOT, 'src');
const OUT  = path.join(ROOT, 'content.js');

const BANNER = [
  '/**',
  ' * BABE — Bullies And Bullying Eradicated',
  ' * Built: ' + new Date().toISOString(),
  ' *',
  ' * This file is generated.  Edit sources in src/ and run:',
  ' *   node build.js',
  ' */',
  ''
].join('\n');

const files = [
  'filters.js',
  'overlay.js',
  'main.js'
];

let output = BANNER;

for (const file of files) {
  const filePath = path.join(SRC, file);
  if (!fs.existsSync(filePath)) {
    console.error('Missing source file:', filePath);
    process.exit(1);
  }
  let src = fs.readFileSync(filePath, 'utf8');
  // Strip leading JSDoc header only — keep the IIFE wrapper for scoping
  src = src.replace(/^\/\*\*[\s\S]*?\*\/\s*/m, '').trim();

  output += '\n// ── ' + file + ' ──\n\n';
  output += src + '\n';
}

fs.writeFileSync(OUT, output.trim() + '\n');
console.log('Built content.js from ' + files.length + ' source files.');
