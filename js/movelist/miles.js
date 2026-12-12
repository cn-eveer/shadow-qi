'use strict';
// Move list: Miles, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Built from the move table in js/miles-data.js (loaded before this file): names, heights, startup (発生), recovery, guard and hit advantage.
(() => {
  const rows = SPEC_DATA.miles, JA = typeof LABEL_JA !== 'undefined' ? LABEL_JA : {};
  const HJ = { high: '上段', mid: '中段', low: '下段', overhead: '頭上段' }, HE = { high: 'High', mid: 'Mid', low: 'Low', overhead: 'Overhead' };
  const sgn = n => n > 0 ? '+' + n : n < 0 ? '−' + (-n) : '0';
  const cmdKeys = c => { const m = c.match(/^(\(in air\) )?(.*)$/), air = !!m[1], b = m[2]; return (air ? '<span class="cmd">' : '<span class="cmd">') + (air ? '空中 ' : '') + b.replace(/Punch/g, 'U + I').replace(/Kick/g, 'J + K') + '</span>'; };
  const keyCell = c => /^[UIJK]$/.test(c) ? `<td class="keys"><kbd>${c}</kbd></td>` : `<td class="cmd">${c.replace(/\(in air\)/, 'In the air:')}</td>`;
  const keyCellJa = c => /^[UIJK]$/.test(c) ? `<td class="keys"><kbd>${c}</kbd></td>` : `<td class="cmd">${c.replace(/\(in air\)/, '空中：')}</td>`;
  const line = (r, ja) => { const h = r.hits[r.hits.length - 1], f = r.hits[0], nm = ja ? (JA[r.nm] || r.nm) : r.nm, mvOnly = f.mlMove;
    const su = typeof f.su === 'number' ? f.su : String(f.su), hh = HE[h.h || f.h], hj = HJ[h.h || f.h];
    let info;
    if (mvOnly) info = ja ? `移動技。発生${su}F · 硬直${h.rc}F。無敵あり、攻撃判定なし。` : `Movement only. ${su}F · ${h.rc}F recovery. Invincible, no hit.`;
    else { const g = typeof h.g === 'number' ? sgn(h.g) : '—', ht = typeof h.ht === 'number' ? sgn(h.ht) : /launch/.test(h.ht || '') ? (ja ? '打ち上げ' : 'launches') : /hit:(kd|down)/.test(h.ht || '') ? (ja ? 'ダウン' : 'knockdown') : '—';
      info = ja ? `${hj || ''}。発生${su}F · ガード時${g} · ヒット時${ht}。` : `${hh || ''}. ${su}F · ${g} guarded · ${ht} on hit.`; }
    return `<tr><td>${nm}<small>${info}</small></td>${ja ? keyCellJa(r.c) : keyCell(r.c)}</tr>`; };
  const table = ja => `<div class="scroll"><table><tbody>${rows.map(r => `          ${line(r, ja)}`).join('\n')}</tbody></table></div>`;
  document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card miles" data-tab="miles" data-lang="en">
      <h2>MILES<span>Line Runner</span></h2>
      <p class="blurb">A runner who moves in straight lines. Everything starts sooner than the others' and recovers later. → → runs forward THROUGH you and stops behind you; ← ← runs away, kicks off the wall (or the air) and runs back through you. The U moves of both are plain movement with a short invincible window (two close together cost 25 MP). He can't steer a run: its length is fixed when it starts. His body is only a streak while he runs. He has about 85% of the HP (he takes about 18% more damage). P + K is Top Pace for ten seconds: faster runs and +10% damage.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage. Every run has a fixed length that does not depend on where you stand: Straight Line 360 px, Cutting Line 320, Low Pass 300, Flicker Step lands 140 px behind them if they are within 300 px (else it stops at 300), the ← ← runs go out at most 240 px (or to the wall) and come back 360 px, air passes about 300 px. From too far away a run simply falls short.</p>
      ${table(false)}
    </article>
    <article class="card miles" data-tab="miles" data-lang="ja" hidden>
      <h2>マイル<span>直線の疾走者</span></h2>
      <p class="blurb">直線だけで動く疾走者。どの技も他より出が速く、戻りが遅い。→ →は相手をすり抜けて背後で止まり、← ←は後ろへ走って壁（や空中）を蹴り、相手をすり抜けて戻ってくる。それぞれのUは攻撃のない移動技で、短い無敵つき（近くで続けると気力25を消費）。走り出したら曲がれない。走っている間、体は光の筋だけになる。体力は約85%（受けるダメージが約18%増）。P + Kは10秒間のトップペース：走りが速くなり、ダメージ+10%。</p>
      <p class="note"><b>数値。</b>発生 · ガード時 · ヒット時。走る距離は決まっています（一直線360px・切り裂く直線320px・低い疾走300px、瞬身は相手の140px後ろ（300px以内）、←←は最大240px行って360px戻る、空中は約300px）。遠すぎると届きません。</p>
      ${table(true)}
    </article>`);
})();
