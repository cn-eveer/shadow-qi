#!/usr/bin/env node
'use strict';
/* Builds one self-contained HTML file from index.html: css/style.css and every js/*.js script are inlined in their original order,
   so the game can be opened straight from a file (double click, no server). Usage: node tools/build-single.js [out.html] */
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = path.resolve((process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null) || path.join(root, 'shadow-qi-' + JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8')).version + '.html'));
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const read = p => fs.readFileSync(path.join(root, p.split('?')[0]), 'utf8');
if (process.argv.includes('--lab')) html = html.replace(/<title>[^<]*<\/title>/, '<title>新キャラ デザインラボ</title>\n<meta name="claude:search" content="A design picker for two new fighters of a 2D fighting game (a flame samurai and a gadget girl): four looks each, three ways of moving, colour and accessory sliders, and a notes box. Also called a character design lab or costume and animation picker.">');
if (process.argv.includes('--lab')) html = html.replace(/(<script\s+src="js\/menus\.js[^>]*><\/script>)/, '$1\n    <script src="js/design-lab.js"></script>'); // (the design lab page: the game's own drawing code with the lab on top — see js/design-lab.js)
html = html.replace(/<link\s+rel="stylesheet"\s+href="(css\/[^"]+)"\s*\/?>/g, (m, p) => '<style>\n' + read(p) + '\n</style>');
html = html.replace(/<script\s+src="(js\/[^"]+)"\s*><\/script>/g, (m, p) => '<script>\n' + read(p).replace(/<\/script/gi, '<\\/script') + '\n</script>');
html = html.replace(/<link\s+rel="manifest"[^>]*>/g, '');
if (process.argv.includes('--artifact')) { // a page for the Artifact viewer: it supplies the doctype/html/head/body skeleton itself, so those tags (and its charset/viewport metas) are taken out
  html = html.replace(/<!doctype[^>]*>/i, '').replace(/<\/?(html|head|body)\b[^>]*>/gi, '').replace(/<meta\s+charset[^>]*>/i, '').replace(/<meta\s+name="viewport"[^>]*>/i, '').replace(/<meta\s+name="viewport"\s+content="[^"]*"\s*\/?>/i, '').replace(/<title>[\s\S]*?<\/title>/i, process.argv.includes('--lab') ? '<title>新キャラ デザインラボ</title>' : '<title>Shadow ✕ Qi</title>').replace(/<link\s+rel="canonical"[^>]*>/i, ''); }
fs.writeFileSync(out, html);
console.log(out, (fs.statSync(out).size / 1024 | 0) + ' KB', 'scripts left external:', (html.match(/<script\s+src=/g) || []).length);
