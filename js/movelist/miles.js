'use strict';
// Move list: Miles, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Built from the move table in js/miles-data.js (loaded before this file): names, heights, startup (発生), recovery, guard and hit advantage.
(() => {
  const rows = SPEC_DATA.miles, JA = typeof LABEL_JA !== 'undefined' ? LABEL_JA : {};
  const HJ = { high: '上段', mid: '上段', low: '下段', overhead: '中段', ovh: '中段' }, HE = { high: 'High', mid: 'High', low: 'Low', overhead: 'Mid', ovh: 'Mid' };
  const sgn = n => n > 0 ? '+' + n : n < 0 ? '−' + (-n) : '0';
  const cmdKeys = c => { const m = c.match(/^(\(in air\) )?(.*)$/), air = !!m[1], b = m[2]; return (air ? '<span class="cmd">' : '<span class="cmd">') + (air ? '空中 ' : '') + b.replace(/Punch/g, 'U + I').replace(/Kick/g, 'J + K') + '</span>'; };
  const keyCell = c => /^[UIJK]$/.test(c) ? `<td class="keys"><kbd>${c}</kbd></td>` : `<td class="cmd">${c.replace(/\(in air\)/, 'In the air:')}</td>`;
  const keyCellJa = c => /^[UIJK]$/.test(c) ? `<td class="keys"><kbd>${c}</kbd></td>` : `<td class="cmd">${c.replace(/\(in air\)/, '空中：')}</td>`;
  const line = (r, ja) => { const h = r.hits[r.hits.length - 1], f = r.hits[0], nm = ja ? (JA[r.nm] || r.nm) : r.nm, mvOnly = f.mlMove;
    const su = typeof f.su === 'number' ? f.su : String(f.su), hk = /^\(in air\)/.test(r.c) ? 'ovh' : (h.h || f.h), hh = HE[hk], hj = HJ[hk]; /* (every air attack is a 中段: the engine's rule) */
    let info;
    if (mvOnly) info = ja ? `移動技。発生${su}F · 硬直${h.rc}F。無敵あり、攻撃判定なし。気力は消費しない（50F以内に2つ目の移動技を出すと気力10）。` : `Movement only. ${su}F · ${h.rc}F recovery. Invincible, no hit. Costs no MP (a second movement move within 50 frames costs 10 MP).`;
    else { const g = typeof h.g === 'number' ? sgn(h.g) : '—', ht = typeof h.ht === 'number' ? sgn(h.ht) : /launch/.test(h.ht || '') ? (ja ? '打ち上げ' : 'launches') : /hit:(kd|down)/.test(h.ht || '') ? (ja ? 'ダウン' : 'knockdown') : '—';
      info = ja ? `${hj || ''}。発生${su}F · ガード時${g} · ヒット時${ht}。` : `${hh || ''}. ${su}F · ${g} guarded · ${ht} on hit.`; }
    const AAL = ['Rising Heel', 'Vertical Liner'], tg = (h.h === 'ovh' ? `<span class="tg ovh">${ja ? '中段' : 'Mid'}</span>` : '') + (AAL.includes(r.nm) ? `<span class="tg aa">${ja ? '対空' : 'Anti-air'}</span>` : '') + (mvOnly ? `<span class="tg inv">${ja ? '無敵' : 'Invincible'}</span>` : '') + (r.nm === 'Charge Dash' ? `<span class="tg arm">${ja ? 'アーマー' : 'Armor'}</span>` : '');
    const X = { 'Charge Dash': ja ? '6〜36Fアーマー（1発だけ耐える。2発目で止まる）。光って見える間がアーマー。340px固定で相手をすり抜ける。' : 'Armor 6–36F: absorbs exactly ONE hit (the second stops it); it glows while the armor is up. Fixed 340 px, runs through them.',
      'Vertical Liner': ja ? '真上に240px蹴り上げ（打ち上げ・対空：空中攻撃と中段にアーマー）、その場でかかとを落とす（中段・ダウン）。' : 'Straight up 240 px on a rising kick (launcher, anti-air: armor against jump attacks and mids from above), then the heel drops in the same place (mid, knockdown).',
      'Heel Counter': ja ? 'かかと受け：4F目から構え、戻り8F。構え中に攻撃を受けると反撃の3連蹴り（ダウン）。他のキャラの← ← + Uと同じ役目（マイルの← ← + Uは壁蹴りダッシュなので、↓を押しながら← ← + U）。' : 'A parry (ready on the 4th frame, 8F to recover). If hit while it is up he answers with a 3-kick counter (knockdown). It is what ← ← + U is for the others; Miles\'s ← ← + U is the Wall Kick Dash, so it is ↓ held + ← ← + U.',
      'Back Heel Strike': ja ? '背面専用：相手が自分に背を向けているときだけ出る（発生4F・ダウン）。→ → + U（瞬身）で背後に回った直後が狙い目。相手がこちらを向いているときは、同じ入力が↓ + K（スライド足払い）になる。ガードは可能。' : 'Back attack: only comes out when the opponent is looking AWAY from him (4F start-up, knockdown) — aim for right after a → → + U Flicker Step puts you behind them. If they face him, the same keys are just ↓ + K (Slide Sweep). Guardable.',
      'Rising Heel': ja ? '対空：空中攻撃と中段にアーマー。打ち上げ。' : 'Anti-air: armor against jump attacks and mids from above. Launches.',
      'Kick and Roundhouse': ja ? '2撃目はガード中の相手を追って届く（最大130px）。' : 'The roundhouse follows a guarding opponent in (up to 130 px).',
      'Flash Jab': ja ? 'ヒットしたら スプリントバラージ（下記）が始まる。' : 'On a hit it opens the Sprint Barrage (below).',
      'Snap Knee': ja ? '膝蹴り（中段ではなく上段・胴の高さ）。' : 'A knee to the body.' }[r.nm];
    if (X) info += ' ' + X;
    if (!mvOnly && !/Heel Counter|Heel Parry/.test(r.nm) && !f.mlMove) info += ja ? ' 背面ヒット時ダメージ+30%。' : ' +30% damage on a back hit.';
    if (/Crossing Lines|Hundred Lines/.test(r.nm)) info += ja ? ' 壁から壁へジグザグに蹴り抜ける（相手が300px以内のときだけ）。' : ' A zigzag kick from wall to wall (only starts if they are within 300 px).';
    return `<tr><td>${nm}${tg}<small>${info}</small></td>${ja ? keyCellJa(r.c) : keyCell(r.c)}</tr>`; };
  const table = ja => `<div class="scroll"><table><tbody>${rows.map(r => `          ${line(r, ja)}`).join('\n')}</tbody></table></div>`;
  document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card miles" data-tab="miles" data-lang="en">
      <h2>MILES<span>Line Runner</span></h2>
      <p class="blurb">A runner who moves in straight lines. Everything starts sooner than the others' and recovers later. → → runs forward THROUGH you and stops behind you; ← ← + I is a straight vertical kick up and down, ← ← + K a crouch-charged armored run. His blows are all with the legs (the arms only swing for balance). The U moves of both are plain movement with a short invincible window and cost nothing (a second one within 50 frames costs 10 MP). He can't steer a run: its length is fixed when it starts. His body is only a streak while he runs. He has about 85% of the HP (he takes about 18% more damage). P + K is Top Pace for ten seconds: faster runs and +10% damage.</p>
      <p class="note"><b>Armor (v1.7.14).</b> Charge Dash has armor from frame 6 to the end of its active frames: it absorbs a hit (it hurts, but the move keeps going; the armor lasts 8 frames longer than the active frames, v1.7.14) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 10 guard meter, and it cannot be used with the guard meter empty or below 10. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>Sprint Barrage (v1.7.23).</b> A 10-hit route: U (Flash Jab), then U, J, I, J, K, → → + K, → → + U, U, K. The first six are a string that can be played even when GUARDED; hits 7–10 (Line Kick, Return Streak, Blink Jab, Meteor Heel) only come out if hit 6 (K, Whip Roundhouse) HIT. Every step plays its whole start-up, active and recovery (normal frame rules) before the next one starts, so a guarded string leaves gaps the opponent can interrupt. A wrong or late press ends the route. (Hit 4 blinks behind them, so a guard held the old way no longer covers hit 5.) Hit 4 blinks behind them, 5 back in front, 6 lifts them. From hit 6 they are held in the air by the route: not a juggle, no bounce is counted. The last blow knocks them down without a bounce. Total about 185 damage.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage. Every run has a fixed length that does not depend on where you stand: Straight Line 360 px, Cutting Line 320, Low Pass 300, Flicker Step lands 70 px behind them if they are within 300 px (else it stops at 300), Charge Dash 340 px, Wall Kick Dash 240 px out, air passes about 300 px. From too far away a run simply falls short. In the air, a second J right after the air J (J, J) is a quick side hop (hold a direction; otherwise away from them): twice per jump at most, no attack.</p>
      ${table(false)}
    </article>
    <article class="card miles" data-tab="miles" data-lang="ja" hidden>
      <h2>マイル<span>直線の疾走者</span></h2>
      <p class="blurb">直線だけで動く疾走者。どの技も他より出が速く、戻りが遅い。→ →は相手をすり抜けて背後で止まり、← ← + Iは真上へ蹴り上げて真下へ落とす垂直の蹴り、← ← + Kはためてからのアーマー付きダッシュ。攻撃はすべて脚（腕はバランスを取るだけ）。それぞれのUは攻撃のない移動技で、短い無敵つき、気力は消費しない（50F以内に2つ目を出すと気力10）。走り出したら曲がれない。走っている間、体は光の筋だけになる。体力は約85%（受けるダメージが約18%増）。P + Kは10秒間のトップペース：走りが速くなり、ダメージ+10%。</p>
      <p class="note"><b>スプリントバラージ（v1.7.23）。</b>10ヒットの連携：U（閃光ジャブ）→ U, J, I, J, K, → → + K, → → + U, U, K。最初の6発はガードされても最後まで出せる。7〜10発目（一直線の蹴り・折り返しの疾走・瞬間ジャブ・流星かかと）は6発目（K：鞭の回し蹴り）がヒットしたときだけ出る各段は発生・持続・戻りのフレームを最後まで再生してから次の段に移るため、ガードされた場合は相手が割り込める隙がある（違うボタンや遅い入力で終了）。4発目は背後へ、5発目は正面へ瞬間移動、6発目で相手が浮く。6発目以降、相手は連携に空中で保持される：ジャグルにもバウンドにも数えない。最後の一撃はバウンドなしでダウン。合計ダメージは約185。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを10消費し、ガードゲージが空（10未満）のときは出せない。Charge Dashは6フレ目から持続の終わりまでアーマー付き：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>数値。</b>発生 · ガード時 · ヒット時。走る距離は決まっています（一直線360px・切り裂く直線320px・低い疾走300px、瞬身は相手の70px後ろ（300px以内）、チャージダッシュ340px、壁蹴りダッシュは最大240px、空中は約300px）。遠すぎると届きません。 空中でJのすぐ後にもう一度J（J, J）で素早い横ステップ（方向キーの向き、無入力なら相手と反対）。1回のジャンプで最大2回、攻撃判定なし。</p>
      ${table(true)}
    </article>`);
})();
