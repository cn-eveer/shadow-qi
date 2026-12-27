'use strict';
/* ================= The sample combos on every move-list card (1.8.4, owner: 'make sure the sample combo is updated') =================
   One table per card, written from COMBO_SET itself: it cannot go out of date. The old hand-written tables ("1. ...", "20–26. ...") are taken off. Loaded after move-names.js. */
(function () {
  const show = (d, ja) => { let s = '', jump = false; for (const p of d.steps) { if (p.key === 'W') { if (p.inp && p.inp.up) jump = true; continue; } if (!p.inp || !(p.inp.btn || p.inp.sup)) continue;
      const c = cmdShow(p.key).replace(/^Counter hit: /, ''); s += (s ? (ja ? '、' : ', ') : '') + (jump ? (ja ? 'ジャンプ・' : 'jump ') : '') + c; jump = false; } return s; };
  for (const card of document.querySelectorAll('article.card[data-lang]')) { const k = card.dataset.tab, ja = card.dataset.lang === 'ja', set = COMBO_SET[k]; if (!set || !set.length) continue;
    for (const sc of card.querySelectorAll('.scroll')) { const td = sc.querySelector('tbody td'); if (!td || !/^\d+([–〜~-]\d+)?\./.test(td.textContent.trim())) continue; const h = sc.previousElementSibling; if (h && h.tagName === 'H3') h.remove(); sc.remove(); }
    const h = document.createElement('h3'), sc = document.createElement('div'); h.textContent = ja ? 'コンボ見本' : 'Sample combos'; sc.className = 'scroll combo';
    const tb = document.createElement('table'), body = document.createElement('tbody'); tb.appendChild(body); sc.appendChild(tb);
    for (const d of set) { const j = ja && (d.ja || JA_DEMO[d.name]) || d, tr = document.createElement('tr'), td = document.createElement('td'), sm = document.createElement('small'), b = document.createElement('b'); b.textContent = (ja ? j.n || d.name : d.name); sm.className = 'fv'; sm.textContent = show(d, ja); td.append(b, sm); tr.appendChild(td); body.appendChild(tr); }
    const at = card.querySelector('.watch'); if (at) at.after(h, sc); else card.append(h, sc); }
})();
