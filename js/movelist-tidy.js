'use strict';
/* ================= a readable move list (1.7.23, owner: "the command list is a mess") =================
   Runs over the cards after they are written (js/movelist/*.js), in both languages. It keeps every move and every word, but:
   - the command comes first, then the name, its height and tags, and ONE short line of what it does;
   - moves are grouped: normals, air, specials, supers and power-up, throw and guard dash;
   - frame numbers and long explanations are hidden until "詳しい説明 / Details" is pressed; old version numbers are removed. */
(function () {
  const css = `.card.tidy tbody tr:not(.sec){display:flex;gap:10px;align-items:flex-start}
  .card.tidy tbody tr:not(.sec)>td:last-child{order:-1;flex:0 0 130px;box-sizing:border-box;text-align:left;white-space:normal}
  .card.tidy tbody tr:not(.sec)>td:first-child{flex:1;min-width:0}
  .card.tidy tr.sec td{font-weight:800;font-size:13px;padding:12px 6px 4px;border-bottom:2px solid currentColor;opacity:.85}
  .card.tidy .ht{display:inline-block;font-size:10px;font-weight:700;border:1px solid currentColor;border-radius:4px;padding:0 4px;margin-left:6px;opacity:.75;vertical-align:middle}
  .card.tidy .more{display:none;opacity:.75;margin-top:2px} .card.tidy.full .more{display:block}
  .card.tidy .notes{display:none} .card.tidy.full .notes{display:block}
  .card.tidy .tidybtn{margin:4px 0 8px;padding:6px 12px;border-radius:8px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer}`;
  document.head.insertAdjacentHTML('beforeend', `<style id="tidycss">${css}</style>`);
  const HT = /^\s*(HIGH \(head\)|HIGH \(body\)|High|Mid|Low|上段（頭）|上段（胴）|上段|中段|下段)([^.。]*?(\d+ ?hits?|\d+ヒット))?[.。]\s*/i;
  const NUM = /\d+ ?F\b|\d+F|フレ|guard|ガード(時|[−+±\-]|：)|on hit|ヒット[：:+−]|damage|ダメージ|px|v1\.\d/i;
  const clean = s => s.replace(/\s*[（(]v?1\.\d+\.\d+[^）)]*[）)]/g, '').replace(/\bv?1\.\d+\.\d+[:：,、]?\s*/g, '');
  const SEC = { n: ['Normals', '通常技'], a: ['Jump attacks and air moves', '空中の技'], s: ['Special moves', '必殺技'], v: ['Supers and power-up', '超必殺技・パワーアップ'], o: ['Throw and guard dash', '投げ・ガードダッシュ'] };
  const group = (tr, cmd) => tr.classList.contains('super') || /Punch ?\+ ?Kick|パンチ ?\+ ?キック|P ?\+ ?K/.test(cmd) && !/↓/.test(cmd) ? 'v'
    : /↓ ?\+ ?(Punch|P ?\+|パンチ)|^U ?\+ ?I$/.test(cmd) ? 'o' : /in air|空中/i.test(cmd) ? 'a' : /[→←]/.test(cmd) ? 's' : 'n';
  for (const card of document.querySelectorAll('article.card[data-lang]')) {
    const ja = card.dataset.lang === 'ja', li = ja ? 1 : 0; card.classList.add('tidy');
    for (const el of card.querySelectorAll('.blurb, p.note, td small, h3')) if (!el.querySelector('*')) el.textContent = clean(el.textContent);
    for (const p of card.querySelectorAll('p.note')) p.classList.add('notes');
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tidybtn';
    const label = () => { btn.textContent = card.classList.contains('full') ? (ja ? '詳しい説明を隠す' : 'Hide details') : (ja ? '詳しい説明と数値を表示' : 'Show details and frame numbers'); };
    btn.addEventListener('click', () => { card.classList.toggle('full'); label(); }); label();
    (card.querySelector('.blurb') || card.querySelector('h2')).after(btn);
    for (const body of card.querySelectorAll('.scroll:not(.combo) tbody')) {
      const rows = [...body.children].filter(tr => tr.children.length >= 2);
      if (!rows.length || /^\d+\./.test(rows[0].children[0].textContent.trim())) continue;
      for (const tr of rows) {
        const td = tr.children[0], small = td.querySelector(':scope > small'); if (!small) continue;
        let text = clean(small.textContent).trim(); const m = text.match(HT);
        if (m) { text = text.slice(m[0].length); small.insertAdjacentHTML('beforebegin', `<span class="ht">${m[1]}${m[3] ? ' · ' + m[3] : ''}</span>`); }
        const parts = text.split(ja ? /(?<=。)/ : /(?<=[.!?])\s+(?=[A-Z"(←→↓])/).map(s => s.trim()).filter(Boolean);
        const i = parts.findIndex(s => !NUM.test(s) && s.length <= (ja ? 90 : 170));
        small.textContent = i >= 0 ? parts[i] : '';
        const rest = parts.filter((_, k) => k !== i).join(ja ? '' : ' ');
        if (rest) { const more = document.createElement('small'); more.className = 'more'; more.textContent = rest; td.appendChild(more); }
      }
      if (rows.length < 8) continue; // (the string tables are one list already)
      const by = { n: [], a: [], s: [], v: [], o: [] }; let g = 'n';
      for (const tr of rows) { if (!tr.classList.contains('sub')) g = group(tr, tr.children[tr.children.length - 1].textContent.trim()); by[g].push(tr); } // (a follow-up stays under its move)
      for (const k of Object.keys(by)) if (by[k].length) { body.insertAdjacentHTML('beforeend', `<tr class="sec"><td colspan="2">${SEC[k][li]}</td></tr>`); for (const tr of by[k]) body.appendChild(tr); }
    }
  }
})();
