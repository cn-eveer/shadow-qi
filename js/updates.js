'use strict';
/* ================= version, release notes (更新情報) and the update check ================= */
// RELEASES: newest first, always written in Japanese. The running version is the ?v= this script was loaded with (index.html);
// version.json on the server says which version is live. When the two differ, the player is asked to reload without the
// browser's cache, or to erase the site's saved data and reload.
const RELEASES = [ // notes: a string, or { g: 'group', items: [...] } (groups nest)
  // (1.8.7, the official release: the 74 older entries were folded into this one; they are still in the git history, last in commit 0303f7b)
  { v: '1.8.7', date: '2026-12-29', head: 'Shadow Qi、正式リリース！',
    cards: [
      ['15人のファイター', '忍者、剣士、魔法使い、サラリーマン、雷竜の男。戦い方も超必殺技も、ぜんぶちがう。'],
      ['ひとりでも、ふたりでも', '4段階の強さのCPU戦と、オンライン対戦。スマホでもパソコンでも、無料で遊べる。'],
      ['動画も配信も大歓迎', 'プレイ動画や配信は自由。収益化していても、連絡はいりません。'],
    ],
    notes: [
      { g: 'はじめての人へ', items: [
        { g: 'まずは', items: ['「チュートリアル」で基本の動きを。'] },
        { g: '気になるキャラができたら', items: ['「コンボ見本」で見て、「トレーニング」で練習。技は「設定」の技表でいつでも確認できる。'] },
        { g: '負けてばかりなら', items: ['CPUの強さは「設定」で変えられる。'] },
      ] },
      { g: 'これまでの更新のまとめ', items: ['ケイシーとレオが参戦して、15人に。', '超必殺技は、見てよけられるように。', 'アーマーに勝てる「対アーマー技」が登場。', 'オンライン対戦が、もっとなめらかに。', '約2分のオープニングが完成。'] },
      { g: '今回の変更', items: ['利用規約とプライバシーのページができた（メニューの下から読める）。', '更新情報を、この1ページにまとめた。', 'このゲームは、人の手とAIの両方で作っている。くわしくは利用規約の「作り方と権利」に。', '技や強さは変わっていない。'] },
    ] },
];
const APP_VERSION = ((document.currentScript && /[?&]v=([\d.]+)/.exec(document.currentScript.src)) || [])[1] || RELEASES[0].v;
let updLatest = null, updLast = 0, updAsked = null, updToast = null;
const updEl = document.getElementById('upd'), toastEl = document.getElementById('utoast');
document.getElementById('verD').textContent = 'v' + APP_VERSION;

const jaDate = d => { const [y, m, dd] = d.split('-').map(Number); return `${y}年${m}月${dd}日`; };
// a release with a headline (1.8.4, owner: 'too plain, make it easy to read, group it'): three cards, then groups; per-fighter lines carry the fighter's colour and a tag. Older releases stay plain lists.
const REL_TAG = { 新: 'n', 強: 'u', 弱: 'd', 調整: 'a' };
const relWho = rows => { const m = new Map(); for (const [k, t, x] of rows) { if (!m.has(k)) m.set(k, []); m.get(k).push([t, x]); }
  return `<div class="relwho">${[...m].map(([k, L2]) => `<div class="relc" style="--cc:var(--${k})"><b>${typeof CHARS !== 'undefined' && CHARS[k] ? CHARS[k].nameJa : k}</b>${L2.map(([t, x]) => `<p><i class="rt rt-${REL_TAG[t]}">${t}</i><span>${x}</span></p>`).join('')}</div>`).join('')}</div>`; };
const relBig = r => `<div class="relhead">${r.head}</div><div class="relcards">${r.cards.map(([t, d]) => `<div><b>${t}</b><p>${d}</p></div>`).join('')}</div>`
  + r.notes.map(n => { const body = n.who ? relWho(n.who) : n.items.some(x => x.g) ? `<div class="relhow">${n.items.map(x => `<div><b>${x.g}</b>${relList(x.items)}</div>`).join('')}</div>` : relList(n.items); return `<details class="relsec"${n.shut ? '' : ' open'}><summary>${n.g}</summary>${body}</details>`; }).join('');
const relList = items => `<ul>${items.map(n => typeof n === 'string' ? `<li>${n}</li>` : `<li class="relgi"><b class="relg">${n.g}</b>${relList(n.items)}</li>`).join('')}</ul>`; // (nested bullets: groups, then their changes)
function renderNews() { // the drawer's release notes
  const el = document.getElementById('news'), newer = updLatest && updLatest !== APP_VERSION;
  el.innerHTML = `<div class="nowver">${L('This page', 'このページ')}：<b>v${APP_VERSION}</b>${newer ? ` · ${L('live', '公開中')}：<b>v${updLatest}</b> <button class="pill" data-u="reload">${L('Reload', '再読み込み')}</button>` : ''}</div>`
    + RELEASES.map(r => `<div class="rel"><div class="relh"><b>v${r.v}</b><span>${jaDate(r.date)}</span></div>${r.head ? relBig(r) : relList(r.notes)}</div>`).join('');
  bindUpd(el);
}
function freshReload() { // load the page again around the browser's cache: a new address each time (tidied away once it's loaded)
  const u = new URL(location.href); u.searchParams.set('r', Date.now().toString(36)); location.replace(u.href);
}
async function eraseSiteData() { // everything this site keeps in the browser: settings, caches, service workers
  try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
  try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); } catch (e) {}
  try { if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch (e) {}
  freshReload();
}
async function checkUpdate() {
  if (location.protocol === 'file:' || Date.now() - updLast < 60000) return; // (opened from a file: nothing to compare)
  updLast = Date.now();
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    const v = r.ok && String((await r.json()).version || '');
    if (v) updLatest = v;
  } catch (e) {} // (offline)
}
function showUpdatePrompt() {
  updEl.innerHTML = `<div class="updc">
    <div class="updt" id="updTitle">${L('A new version is available', '新しいバージョンがあります')}</div>
    <p>${L(`Version ${updLatest} is out (this page is ${APP_VERSION}). Reload without the browser's cache to get it. If it still doesn't update, erase this site's data and reload: your settings go back to their defaults.`,
      `v${updLatest} が公開されています（このページは v${APP_VERSION}）。キャッシュを使わずに再読み込みして、最新版にしてください。それでも更新されないときは、サイトのデータを消去して再読み込みしてください（言語などの設定は初期状態に戻ります）。`)}</p>
    <div class="updb"><button class="go" data-u="reload">${L('Reload', '再読み込み')}</button><button class="ghost" data-u="erase">${L('Erase data and reload', 'データを消去して再読み込み')}</button><button class="ghost" data-u="later">${L('Later', 'あとで')}</button></div>
  </div>`;
  updEl.hidden = false; bindUpd(updEl); updEl.querySelector('[data-u=reload]').focus();
}
function showToast(v) { // just updated: a note pointing to what's new
  toastEl.innerHTML = `<span>${L(`Updated to v${v}`, `v${v} に更新しました`)}</span><button class="pill" data-u="news">${L('What’s new', '更新情報')}</button><button class="pill" data-u="close" aria-label="${L('Close', '閉じる')}">✕</button>`;
  toastEl.hidden = false; bindUpd(toastEl); setTimeout(() => { toastEl.hidden = true; }, 12000);
}
function bindUpd(root) {
  root.querySelectorAll('[data-u]').forEach(b => b.addEventListener('click', () => {
    const u = b.dataset.u;
    if (u === 'reload') { try { if (updLatest) sessionStorage.setItem('sq-upd-tried', updLatest); } catch (e) {} freshReload(); } // (if that still isn't it, it isn't asked again this visit)
    else if (u === 'erase') eraseSiteData();
    else if (u === 'later') { try { sessionStorage.setItem('sq-upd-later', updLatest); } catch (e) {} updEl.hidden = true; }
    else if (u === 'news') { toastEl.hidden = true; openDrawer(true, 'news'); }
    else if (u === 'close') toastEl.hidden = true;
  }));
}
function updTick() { // never in the middle of a fight: asked once it's over or paused
  const busy = game.mode === 'fight' && !game.paused;
  if (updToast && !busy && game.mode !== 'opening') { showToast(updToast); updToast = null; }
  if (!updLatest || updLatest === APP_VERSION || updAsked === updLatest || busy) return;
  try { if (sessionStorage.getItem('sq-upd-later') === updLatest || sessionStorage.getItem('sq-upd-tried') === updLatest) return; } catch (e) {}
  updAsked = updLatest; showUpdatePrompt();
}
(() => {
  const u = new URL(location.href); // tidy the address after a reload around the cache
  if (u.searchParams.has('r')) { u.searchParams.delete('r'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
  let seen = null; try { seen = localStorage.getItem('sq-version'); localStorage.setItem('sq-version', APP_VERSION); } catch (e) {}
  if (seen && seen !== APP_VERSION) updToast = APP_VERSION;
})();
addEventListener('keydown', e => { // the prompt is open: keys go to its buttons, not the game (Esc: later)
  if (updEl.hidden) return;
  if (e.key === 'Escape') { const b = updEl.querySelector('[data-u=later]'); if (b) b.click(); }
  e.stopImmediatePropagation();
}, true);
setTimeout(checkUpdate, 2500); setInterval(checkUpdate, 10 * 60 * 1000); setInterval(updTick, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
