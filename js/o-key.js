'use strict';
/* ================= "Punch + Kick" is shown as the O button (1.7.23, owner: "with パンチ + キック I can't tell") =================
   Display only, in one place: the pages (move lists, samples, menus) and canvas text. The data keeps "Punch + Kick". */
const O_RE = /(Punch ?\+ ?Kick|パンチ ?[+＋] ?キック|P ?[+＋] ?K(?![a-z]))/g;
const cmdShow = s => s.replace(O_RE, 'O').replace(/O ?\/ ?O\b/g, 'O');
(function () {
  const fix = n => {
    if (n.nodeType === 3) { const s = n.nodeValue, t = cmdShow(s); if (t !== s) n.nodeValue = t; return; }
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
    for (const c of n.childNodes) fix(c);
  };
  fix(document.body);
  new MutationObserver(list => { for (const m of list) if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(fix); }).observe(document.body, { childList: true, characterData: true, subtree: true });
  const P = CanvasRenderingContext2D.prototype;
  for (const k of ['fillText', 'strokeText', 'measureText']) { const base = P[k]; P[k] = function (s, ...a) { return base.call(this, typeof s === 'string' ? cmdShow(s) : s, ...a); }; }
})();
