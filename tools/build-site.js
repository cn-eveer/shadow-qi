#!/usr/bin/env node
'use strict';
/* Builds the public web site: a folder (and a .zip beside it) with ONLY the files the game needs, comments taken out and the scripts shortened,
   without a word about the repository it came from. The folder is what gets uploaded to the web host.
   Usage: node tools/build-site.js <empty output folder> <address of the site, https://.../> [more words that must not appear, comma separated]
   Needs npm (fetches terser into the temp folder once) and zip. Stops when anything in FORBID is left in the result. */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const root = path.resolve(__dirname, '..'), out = path.resolve(process.argv[2] || ''), url = (process.argv[3] || '').replace(/\/*$/, '/');
if (!process.argv[2] || !/^https:/.test(url)) throw new Error('node tools/build-site.js <empty folder> <https address of the site>'); // (the address is never written down here while this repository is public: it would connect the two)
if (fs.existsSync(out) && fs.readdirSync(out).length) throw new Error(out + ' is not empty');
const HOST = ['GitHub Pages（GitHub）', 'Cloudflare Pages（Cloudflare）', 'GitHub Pages (GitHub)', 'Cloudflare Pages (Cloudflare)']; // the host row of privacy.html
const ASSETS = ['apple-touch-icon.png', 'cover.png', 'icon-192.png', 'icon-512.png', 'fight.mp3', 'kanade.mp3', 'opening.mp3', 'CREDITS.md'];
const OLD = (/<link rel="canonical" href="([^"]+)"/.exec(fs.readFileSync(path.join(root, 'index.html'), 'utf8')) || [])[1];
const FORBID = [new URL(OLD).host, new URL(OLD).host.split('.')[0], 'github.io', 'github pages', 'this repository', '@gmail', 'claude', 'anthropic', '/home/', ...(process.argv[4] || '').split(',').filter(Boolean)];
const lib = path.join(os.tmpdir(), 'sq-terser'), TV = '5.51.4';
if (!fs.existsSync(path.join(lib, 'node_modules/terser'))) cp.execSync(`npm install --silent --no-audit --no-fund --prefix "${lib}" terser@${TV}`, { stdio: 'inherit' });
const { minify } = require(path.join(lib, 'node_modules/terser'));
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const put = (p, s) => { const f = path.join(out, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('not found: ' + a); return s.split(a).join(b); };

(async () => {
  let html = swap(read('index.html'), OLD, url), n = 0;
  const own = /<!-- Shadow Qi[\s\S]*?-->/.exec(html)[0];
  html = html.replace(/<!--[\s\S]*?-->/g, m => m === own ? m.replace('See LICENSE', 'See LICENSE.txt') : '');
  // the scripts stay separate files in their order (they share their top-level names, so those are not renamed)
  for (const m of html.matchAll(/<script\s+src="(js\/[^"?]+)[^"]*"/g)) {
    const r = await minify(read(m[1]), { compress: false, mangle: true, format: { comments: false, ascii_only: false } });
    put(m[1], r.code); n++;
  }
  put('index.html', html);
  const style = read('css/style.css').replace(/\/\*[\s\S]*?\*\//g, ''); put('css/style.css', style);
  put('legal.css', read('legal.css').replace(/\/\*[\s\S]*?\*\//g, ''));
  for (const f of ['terms', 'privacy']) { let s = swap(read(f + '.html'), OLD + f + '.html', url + f); if (f === 'privacy') { s = swap(s, HOST[0], HOST[1]); s = swap(s, HOST[2], HOST[3]); } put(f + '.html', s); }
  for (const f of ['manifest.webmanifest', 'version.json', 'THIRD-PARTY-NOTICES.txt']) put(f, read(f));
  put('LICENSE.txt', [['in this repository and on\n   its official web pages', 'on its\n   official web pages'], ['source code, in this repository or in a browser, is', 'source code in your browser is'], ['the terms of the site hosting this repository,', 'the terms of the site hosting the game,']].reduce((s, [a, b]) => swap(s, a, b), read('LICENSE')));
  for (const f of ASSETS) { fs.mkdirSync(path.join(out, 'assets'), { recursive: true }); fs.copyFileSync(path.join(root, 'assets', f), path.join(out, 'assets', f)); }
  put('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${url}sitemap.xml\n`);
  put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'terms', 'privacy'].map(p => `<url><loc>${url}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
  put('404.html', '<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Shadow Qi</title><link rel="stylesheet" href="/legal.css"><main><h1>ページが見つかりません / Page not found</h1><p><a href="/">Shadow Qi で遊ぶ / Play Shadow Qi</a></p></main></html>');
  // other sites may not show the game inside their own page; browsers ask again for the page and the version file
  put('_headers', `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Content-Security-Policy: frame-ancestors 'self'; base-uri 'self'; object-src 'none'\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n`);
  const files = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); e.isDirectory() ? walk(f) : files.push(f); } })(out);
  const bad = []; let size = 0;
  for (const f of files) { const b = fs.readFileSync(f); size += b.length; const s = b.toString('latin1').toLowerCase(); for (const w of FORBID) if (s.includes(w.toLowerCase())) bad.push(path.relative(out, f) + ': ' + w); }
  if (bad.length) { console.error('STOPPED, these must not be public:\n' + bad.join('\n')); process.exit(1); }
  const zip = out + '.zip'; fs.rmSync(zip, { force: true }); cp.execFileSync('zip', ['-q', '-r', '-X', zip, '.'], { cwd: out });
  console.log(url, files.length + ' files,', n + ' scripts,', (size / 1048576).toFixed(1) + ' MB, zip', (fs.statSync(zip).size / 1048576).toFixed(1) + ' MB:', zip);
})().catch(e => { console.error(e); process.exit(1); });
