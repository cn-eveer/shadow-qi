#!/usr/bin/env node
'use strict';
/* Builds one self-contained HTML file from index.html: css/style.css and every js/*.js script are inlined in their original order,
   so the game can be opened straight from a file (double click, no server). Usage: node tools/build-single.js [out.html] */
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = path.resolve((process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null) || path.join(root, 'shadow-qi-' + JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8')).version + '.html'));
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const read = p => fs.readFileSync(path.join(root, p.split('?')[0]), 'utf8');
html = html.replace(/<link\s+rel="stylesheet"\s+href="(css\/[^"]+)"\s*\/?>/g, (m, p) => '<style>\n' + read(p) + '\n</style>');
html = html.replace(/<script\s+src="(js\/[^"]+)"\s*><\/script>/g, (m, p) => '<script>\n' + read(p).replace(/<\/script/gi, '<\\/script') + '\n</script>');
{ const i = html.indexOf('<script'); html = html.slice(0, i) + '<script type="text/plain" id="ofsnd">' + fs.readFileSync(path.join(root, 'assets/opening.mp3')).toString('base64') + '</script>\n<script type="text/plain" id="fssnd">' + fs.readFileSync(path.join(root, 'assets/fight.mp3')).toString('base64') + '</script>\n<script type="text/plain" id="kmsnd">' + fs.readFileSync(path.join(root, 'assets/kanade.mp3')).toString('base64') + '</script>\n' + html.slice(i); } // the opening film's sound track and the fighters' sounds, carried inside the page
html = html.replace(/<link\s+rel="manifest"[^>]*>/g, '');
{ const base = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1]; if (base) html = html.replace(/href="(terms|privacy)\.html/g, 'href="' + base + '$1.html'); } // the legal pages are not inside the single file: link to the live ones
if (process.argv.includes('--artifact')) { // a page for the Artifact viewer: it supplies the doctype/html/head/body skeleton itself, so those tags (and its charset/viewport metas) are taken out
  html = html.replace(/<!doctype[^>]*>/i, '').replace(/<\/?(html|head|body)\b[^>]*>/gi, '').replace(/<meta\s+charset[^>]*>/i, '').replace(/<meta\s+name="viewport"[^>]*>/i, '').replace(/<meta\s+name="viewport"\s+content="[^"]*"\s*\/?>/i, '').replace(/<title>[\s\S]*?<\/title>/i, '<title>Shadow ✕ Qi</title>').replace(/<link\s+rel="canonical"[^>]*>/i, ''); }
fs.writeFileSync(out, html);
console.log(out, (fs.statSync(out).size / 1024 | 0) + ' KB', 'scripts left external:', (html.match(/<script\s+src=/g) || []).length);
