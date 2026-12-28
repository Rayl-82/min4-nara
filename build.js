#!/usr/bin/env node
/* Build tema Blogger MIN 4 Nagan Raya — tanpa dependensi */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const isDev = process.argv.includes('--dev') || process.argv.includes('dev');

const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const owner = process.env.GITHUB_OWNER || config.owner || 'YOUR_GITHUB_USER';
const repo = process.env.GITHUB_REPO || config.repo || 'min4-nara';
const tag = process.env.CDN_TAG || config.tag || 'v1.0.0';
const cdnBase = process.env.CDN_BASE || `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${tag}/src/assets`;

const assetsBase = isDev ? 'assets' : cdnBase;
const cssUrl = `${assetsBase}/style.css`;
const jsUrl = `${assetsBase}/main.js`;
const logoUrl = `${assetsBase}/images/logo.png`;

const template = fs.readFileSync(path.join(SRC, 'theme.xml'), 'utf8');
const css = fs.readFileSync(path.join(SRC, 'assets', 'style.css'), 'utf8');
const js = fs.readFileSync(path.join(SRC, 'assets', 'main.js'), 'utf8');

const cssTag = `<link href='${cssUrl}' rel='stylesheet'/>`;
const jsTag = `<script defer='defer' src='${jsUrl}' type='text/javascript'></script>`;

if (!template.includes('<!-- BUILD:CSS -->') || !template.includes('<!-- BUILD:JS -->')) {
  fail('Marker <!-- BUILD:CSS --> / <!-- BUILD:JS --> tidak ditemukan di src/theme.xml');
}

let out = template
  .replace('<!-- BUILD:CSS -->', cssTag)
  .replace('<!-- BUILD:JS -->', jsTag)
  .replace(/__LOGO_URL__/g, logoUrl)
  .replace(/__ASSETS_URL__/g, assetsBase);

/* Validasi dasar sebelum ditulis */
const checks = [
  [/<b:skin[\s>]/g, 1, false, 'harus tepat 1 <b:skin>'],
  [/<b:widget id='Blog1'/g, 1, false, 'harus ada widget Blog1'],
  [/<b:section\s/g, 1, true, 'harus ada minimal 1 <b:section>'],
  [/xmlns:b='http:\/\/www\.google\.com\/2005\/gml\/b'/g, 1, false, 'namespace b: hilang'],
  [/xmlns:data='http:\/\/www\.google\.com\/2005\/gml\/data'/g, 1, false, 'namespace data: hilang'],
  [/xmlns:expr='http:\/\/www\.google\.com\/2005\/gml\/expr'/g, 1, false, 'namespace expr: hilang']
];
for (const [re, expected, isMin, msg] of checks) {
  const count = (out.match(re) || []).length;
  if (isMin ? count < expected : count !== expected) fail(`Validasi gagal: ${msg} (ditemukan ${count})`);
}
if (/<!-- BUILD:/.test(out)) fail('Ada marker BUILD yang belum terganti');
if (out.includes('__LOGO_URL__')) fail('Marker __LOGO_URL__ belum terganti');
if (out.includes('__ASSETS_URL__')) fail('Marker __ASSETS_URL__ belum terganti');
if (/<script\b[^>]*\/>/i.test(out)) fail('Tag <script> tidak boleh self-closing; gunakan </script>');
if (/&amp;(?:copy|nbsp|amp|lt|gt|quot);/.test(out)) {
  fail('Ada entity HTML yang ter-double-escape (mis. &amp;copy;)');
}
if (/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(out)) {
  fail('Ada karakter & yang belum di-escape sebagai &amp; di XML');
}
if (Buffer.byteLength(out, 'utf8') > 2000000) fail('Ukuran tema melebihi batas Blogger (2.000.000 byte)');

fs.mkdirSync(DIST, { recursive: true });
const outFile = path.join(DIST, isDev ? 'theme.dev.xml' : 'theme.xml');
fs.writeFileSync(outFile, out, 'utf8');

console.log(`OK → ${path.relative(ROOT, outFile)} (${(Buffer.byteLength(out, 'utf8') / 1024).toFixed(1)} KB, mode ${isDev ? 'dev' : 'prod'})`);
console.log(`CSS : ${cssTag}`);
console.log(`JS  : ${jsTag}`);
console.log(`LOGO: ${logoUrl}`);
if (!isDev && (owner === 'YOUR_GITHUB_USER' || tag === 'v1.0.0')) {
  console.log('Catatan: isi owner/tag di config.json (atau GITHUB_OWNER / CDN_TAG) sebelum upload ke Blogger.');
}
console.log(`Sumber: style.css ${(Buffer.byteLength(css) / 1024).toFixed(1)} KB, main.js ${(Buffer.byteLength(js) / 1024).toFixed(1)} KB`);

function fail(msg) {
  console.error('ERROR:', msg);
  process.exit(1);
}
