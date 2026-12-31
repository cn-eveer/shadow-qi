'use strict';
// Move list: Miles, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Built from the move table in js/miles-data.js (loaded before this file): names, heights, startup (発生), recovery, guard and hit advantage.
(() => {
  const rows = SPEC_DATA.miles, JA = typeof LABEL_JA !== 'undefined' ? LABEL_JA : {};
  const HJ = { high: '上段', mid: '上段', low: '下段', overhead: '中段', ovh: '中段' }, HE = { high: 'High', mid: 'High', low: 'Low', overhead: 'Mid', ovh: 'Mid' };
  const SU = {"U": 6, "I": 8, "J": 6, "K": 8, "↓ + U": 6, "↓ + I": 8, "↓ + J": 6, "↓ + K": 8, "→ → + I": 9, "→ → + J": 9, "→ → + K": 8, "← ← + I": 9, "← ← + K": 8}; // (measured, hit frame + 1: his attacks start in about half the frames of his table, js/owner-tune.js)
  const sgn = n => n > 0 ? '+' + n : n < 0 ? '−' + (-n) : '0';
  const cmdKeys = c => { const m = c.match(/^(\(in air\) )?(.*)$/), air = !!m[1], b = m[2]; return (air ? '<span class="cmd">' : '<span class="cmd">') + (air ? '空中 ' : '') + b.replace(/Punch/g, 'U + I').replace(/Kick/g, 'J + K') + '</span>'; };
  const keyCell = c => /^[UIJK]$/.test(c) ? `<td class="keys"><kbd>${c}</kbd></td>` : `<td class="cmd">${c.replace(/\(in air\)/, 'In the air:')}</td>`;
  const keyCellJa = c => /^[UIJK]$/.test(c) ? `<td class="keys"><kbd>${c}</kbd></td>` : `<td class="cmd">${c.replace(/\(in air\)/, '空中：')}</td>`;
  const LV1T = ['An attack for one bar, in place of a power-up. Hits the body. 4 hits, 140 damage in all (a throw does 120); the last one always launches (it does not use up a lift or a bounce), so a combo can follow. 21F after the flash · −20 guarded · reaches about four tenths of the stage. Invincible until its first blow. A jump goes over it; it can be guarded standing or crouching. Inside a combo it does 80 %.', '1ゲージの攻撃（パワーアップの代わり）。上段（胴）。4ヒット、合計140ダメージ（投げは120）。最後の一発で必ず打ち上がり（打ち上げ・バウンドの回数に数えない）、追撃できる。暗転後21F・ガード−20・ステージの約4割先まで届く。出始めは無敵。ジャンプで跳び越せる。ガードは立ちでもしゃがみでもできる。連続技の中では8割のダメージ。'];
  const FFM = { // (the opener's numbers: written from tools/qa/final-frames.json)
    "Flash Jab": ["6F · −6 guarded · +2 on hit (+4 counter) · 10F recovery.", "発生6F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。"],
    "Sprint Hook": ["8F · −8 guarded · +4 on hit (+7 counter) · 14F recovery.", "発生8F・ガード時−8・ヒット時+4・カウンター+7・硬直14F。"],
    "Snap Knee": ["6F · −6 guarded · +2 on hit (+4 counter) · 10F recovery.", "発生6F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。"],
    "Flash Roundhouse": ["8F · −8 guarded · +4 on hit (+7 counter) · 14F recovery.", "発生8F・ガード時−8・ヒット時+4・カウンター+7・硬直14F。"],
    "Low Shin Kick": ["6F · −12 guarded · +1 on hit (+3 counter) · 10F recovery.", "発生6F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。"],
    "Rising Heel": ["11F · −22 guarded · launches · 32F recovery.", "発生11F・ガード時−22・打ち上げ・硬直32F。"],
    "Ankle Flick": ["6F · −12 guarded · +1 on hit (+3 counter) · 10F recovery.", "発生6F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。"],
    "Slide Sweep": ["8F · −16 guarded · +1 on hit (+3 counter) · 12F recovery.", "発生8F・ガード時−16・ヒット時+1・カウンター+3・硬直12F。"],
    "Cutting Line": ["11F · −26 guarded · launches · 36F recovery.", "発生11F・ガード時−26・打ち上げ・硬直36F。"],
    "Low Pass": ["13F · −22 guarded · +1 on hit (+3 counter) · 28F recovery.", "発生13F・ガード時−22・ヒット時+1・カウンター+3・硬直28F。"],
    "Straight Line": ["13F · −26 guarded · +4 on hit (+7 counter) · 36F recovery.", "発生13F・ガード時−26・ヒット時+4・カウンター+7・硬直36F。"],
    "Vertical Liner": ["13F · −22 guarded · bounces them · 30F recovery.", "発生13F・ガード時−22・バウンド・硬直30F。"],
    "Charge Dash": ["11F · −16 guarded · +2 on hit (+4 counter) · 22F recovery.", "発生11F・ガード時−16・ヒット時+2・カウンター+4・硬直22F。"] };
  const line = (r, ja) => { if (r.c === 'Punch + Kick') return `<tr class="super"><td>${ja ? 'Lv1：竜巻ラップ（1ゲージ）' : 'Lv1: Twister Lap (1 bar)'}<span class="tg jmp">${ja ? '跳び越す' : 'Jump over'}</span><small>${LV1T[ja ? 1 : 0]}</small></td><td class="cmd">${ja ? 'パンチ + キック' : 'Punch + Kick'}</td></tr>`;
    const h = r.hits[r.hits.length - 1], f = r.hits[0], nm = ja ? (JA[r.nm] || r.nm) : r.nm, mvOnly = f.mlMove;
    const su = mvOnly ? f.su : SU[r.c] || (/^([UIJK]),/.test(r.c) ? SU[r.c[0]] : 0) || (typeof f.su === 'number' ? f.su : String(f.su)), hk = /^\(in air\)/.test(r.c) ? 'ovh' : (h.h || f.h), hh = HE[hk], hj = HJ[hk]; /* (every air attack is a 中段: the engine's rule) */
    let info;
    if (mvOnly) info = ja ? `移動技。発生${su}F · 硬直${h.rc}F。無敵あり、攻撃判定なし。気力は消費しない（50F以内に2つ目の移動技を出すと気力10）。` : `Movement only. ${su}F · ${h.rc}F recovery. Invincible, no hit. Costs no MP (a second movement move within 50 frames costs 10 MP).`;
    else { const g = /^(Straight Line|Charge Dash)$/.test(r.nm) ? '−28' /* (js/armor-break.js) */ : { 'Rising Heel': '−16', 'Low Pass': '−22', 'Vertical Liner': '−24' }[r.nm] || ( typeof h.g === 'number' ? sgn(h.g) : '—'), ht = r.nm === 'Straight Line' ? '+4' : r.nm === 'Charge Dash' ? (ja ? 'ダウン' : 'knockdown') : typeof h.ht === 'number' ? sgn(h.ht) : /launch/.test(h.ht || '') ? (ja ? '打ち上げ' : 'launches') : /bounce/.test(h.ht || '') ? (ja ? 'バウンド' : 'bounces') : /hit:(kd|down)/.test(h.ht || '') ? (ja ? 'ダウン' : 'knockdown') : '—';
      if (FFM[r.nm] && !/^\(in air\)|,/.test(r.c)) info = (ja ? (hj ? hj + '。' : '') : (hh ? hh + '. ' : '')) + FFM[r.nm][ja ? 1 : 0]; else info = ja ? `${hj || ''}。発生${su}F · ガード時${g} · ヒット時${ht}。` : `${hh || ''}. ${su}F · ${g} guarded · ${ht} on hit.`; }
    const AAL = ['Rising Heel', 'Vertical Liner'], tg = (h.h === 'ovh' ? `<span class="tg ovh">${ja ? '中段' : 'Mid'}</span>` : '') + (AAL.includes(r.nm) ? `<span class="tg aa">${ja ? '対空' : 'Anti-air'}</span>` : '') + (mvOnly ? `<span class="tg inv">${ja ? '無敵' : 'Invincible'}</span>` : '');
    const X = { 'Charge Dash': ja ? '340px固定で相手をすり抜ける。' : 'Fixed 340 px, runs through them.',
      'Straight Line': ja ? '対アーマー：アーマーごと当たる（ガードダッシュには効かない）。' : 'Armor break: it goes straight through armor (except the Guard Dash).',
      'Vertical Liner': ja ? '真上に240px蹴り上げ（上段（胴）でよろけ・対空：空中攻撃と中段にアーマー）、当たるかガードされると相手の上へかかとを落とす（中段・バウンド）。空振りならその場に落ちる。' : 'Straight up 240 px on a rising kick (body blow, staggers; anti-air: armor against jump attacks and mids from above). If it hits or is guarded, the heel comes down on them (mid, bounces); on a miss he lands where he stood.',
      'Heel Counter': ja ? 'かかと受け：4F目から構え、戻り8F。構え中に攻撃を受けると反撃の3連蹴り（ダウン）。他のキャラの← ← + Uと同じ役目（マイルの← ← + Uは壁蹴りダッシュなので、↓を押しながら← ← + U）。' : 'A parry (ready on the 4th frame, 8F to recover). If hit while it is up he answers with a 3-kick counter (knockdown). It is what ← ← + U is for the others; Miles\'s ← ← + U is the Wall Kick Dash, so it is ↓ held + ← ← + U.',
      'Back Heel Strike': ja ? '背面専用：相手が自分に背を向けているときだけ出る（発生4F・ダウン）。→ → + U（瞬身）で背後に回った直後が狙い目。相手がこちらを向いているときは、同じ入力が↓ + K（スライド足払い）になる。ガードは可能。' : 'Back attack: only comes out when the opponent is looking AWAY from him (4F start-up, knockdown) — aim for right after a → → + U Flicker Step puts you behind them. If they face him, the same keys are just ↓ + K (Slide Sweep). Guardable.',
      'Rising Heel': ja ? '対空：空中攻撃と中段にアーマー。' : 'Anti-air: armor against jump attacks and mids from above.',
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
      <p class="blurb">A runner who moves in straight lines. Everything starts sooner than the others' and recovers later. → → runs forward THROUGH you and stops behind you; ← ← + I is a straight vertical kick up and down, ← ← + K a crouch-charged run. His blows are all with the legs (the arms only swing for balance). The U moves of both are plain movement with a short invincible window and cost nothing (a second one within 50 frames costs 10 MP). He can't steer a run: its length is fixed when it starts. His body is only a streak while he runs. He has about 85% of the HP (he takes about 18% more damage).</p>
      <p class="note"><b>Sprint Barrage (v1.7.23).</b> A 10-hit route: U (Flash Jab), then U, J, I, J, K, → → + K, → → + U, U, K. The first six are a string that can be played even when GUARDED; hits 7–10 (Line Kick, Return Streak, Blink Jab, Meteor Heel) only come out if hit 6 (K, Whip Roundhouse) HIT. Every step plays its whole start-up, active and recovery (normal frame rules) before the next one starts, so a guarded string leaves gaps the opponent can interrupt. A wrong or late press ends the route. (Hit 4 blinks behind them, so a guard held the old way no longer covers hit 5.) Hit 4 blinks behind them, 5 back in front, 6 lifts them. From hit 6 they are held in the air by the route: not a juggle, no bounce is counted. The last blow knocks them down without a bounce. Total about 185 damage.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage. Every run has a fixed length that does not depend on where you stand: Straight Line 360 px, Cutting Line 320, Low Pass 300, Flicker Step lands 70 px behind them if they are within 300 px (else it stops at 300), Charge Dash 340 px, Wall Kick Dash 240 px out, air passes about 300 px. From too far away a run simply falls short. In the air, a second J right after the air J (J, J) is a quick side hop (hold a direction; otherwise away from them): twice per jump at most, no attack. An air special that misses or is guarded ends the jump: he falls and needs 15F after landing. One that hits goes on into another (three attacks per jump, never the same one twice).</p>
      ${table(false)}
      <h3>U-Turn: after a run special lands, press U, I, J or K</h3>
      <p class="note"><b>U-Turn.</b> Works after Cutting Line, Low Pass, Vertical Liner and Charge Dash (after the armor break Straight Line only inside a combo). It is a combo after the two that lift or bounce them (Cutting Line, Vertical Liner); after Low Pass and Charge Dash they can still guard it. Press it any time after the special touches them: it comes out the moment his recovery ends. Two per special on a hit, never the same button twice; only one if the special was guarded; none on a miss. It reaches about 320 px.</p>
      <div class="scroll"><table><tbody><tr><td>Slingshot Knee<small>HIGH (body). Springs back in with a knee. Lifts them. 6F · −16 guarded · launches.</small></td><td class="keys"><kbd>U</kbd></td></tr><tr><td>Hairpin Heel<small>Mid. Flips over and drops a heel. Bounces them. 6F · −16 guarded · bounces. A crouching guard fails.</small></td><td class="keys"><kbd>I</kbd></td></tr><tr><td>Skid Trip<small>Low. Slides back under their feet. Small lift. 6F · −16 guarded · launches. A standing guard fails.</small></td><td class="keys"><kbd>J</kbd></td></tr><tr><td>Return Lap<small>High. Runs straight back through them. Bounces them, and he ends on the other side. 6F · −16 guarded · bounces.</small></td><td class="keys"><kbd>K</kbd></td></tr></tbody></table></div>
    </article>
    <article class="card miles" data-tab="miles" data-lang="ja" hidden>
      <h2>マイル<span>直線の疾走者</span></h2>
      <p class="blurb">直線だけで動く疾走者。どの技も他より出が速く、戻りが遅い。→ →は相手をすり抜けて背後で止まり、← ← + Iは真上へ蹴り上げて真下へ落とす垂直の蹴り、← ← + Kはためてからのダッシュ。攻撃はすべて脚（腕はバランスを取るだけ）。それぞれのUは攻撃のない移動技で、短い無敵つき、気力は消費しない（50F以内に2つ目を出すと気力10）。走り出したら曲がれない。走っている間、体は光の筋だけになる。体力は約85%（受けるダメージが約18%増）。</p>
      <p class="note"><b>スプリントバラージ（v1.7.23）。</b>10ヒットの連携：U（閃光ジャブ）→ U, J, I, J, K, → → + K, → → + U, U, K。最初の6発はガードされても最後まで出せる。7〜10発目（一直線の蹴り・折り返しの疾走・瞬間ジャブ・流星かかと）は6発目（K：鞭の回し蹴り）がヒットしたときだけ出る各段は発生・持続・戻りのフレームを最後まで再生してから次の段に移るため、ガードされた場合は相手が割り込める隙がある（違うボタンや遅い入力で終了）。4発目は背後へ、5発目は正面へ瞬間移動、6発目で相手が浮く。6発目以降、相手は連携に空中で保持される：ジャグルにもバウンドにも数えない。最後の一撃はバウンドなしでダウン。合計ダメージは約185。</p>
      <p class="note"><b>数値。</b>発生 · ガード時 · ヒット時。走る距離は決まっています（一直線360px・切り裂く直線320px・低い疾走300px、瞬身は相手の70px後ろ（300px以内）、チャージダッシュ340px、壁蹴りダッシュは最大240px、空中は約300px）。遠すぎると届きません。 空中でJのすぐ後にもう一度J（J, J）で素早い横ステップ（方向キーの向き、無入力なら相手と反対）。1回のジャンプで最大2回、攻撃判定なし。 空中の必殺技が空振り・ガードされると、そのジャンプでは次を出せず、着地後に15Fの硬直。当たれば別の必殺技へ続けられる（1回のジャンプで攻撃は3つまで、同じ技は1度だけ）。</p>
      ${table(true)}
      <h3>Uターン：走る技が当たったあと U・I・J・K（ガードされても1回）</h3>
      <p class="note"><b>Uターン。</b> 切り裂く直線・低い疾走・垂直の直線・チャージダッシュが当たると出せる（対アーマーの一直線はコンボ中だけ）。連続技になるのは相手が浮く・弾む切り裂く直線と垂直の直線。低い疾走とチャージダッシュのあとはガードされることもある。ボタンは技の途中で押しておけば、戻りが終わった瞬間に出る。ヒット時は2回まで（同じボタンは1回）。ガードされたときは1回だけ。空振りでは出ない。届くのは約320pxまで。</p>
      <div class="scroll"><table><tbody><tr><td>弾き返り膝<small>上段（胴）。膝から跳ね返って戻る。相手が浮く。発生6F · ガード時−16 · 打ち上げ。</small></td><td class="keys"><kbd>U</kbd></td></tr><tr><td>折り返しかかと<small>中段。宙返りしてかかとを落とす。相手がバウンドする。発生6F · ガード時−16 · バウンド。しゃがみガードを崩す。</small></td><td class="keys"><kbd>I</kbd></td></tr><tr><td>滑り返し<small>下段。滑って戻り足元を払う。相手が小さく浮く。発生6F · ガード時−16 · 打ち上げ。立ちガードを崩す。</small></td><td class="keys"><kbd>J</kbd></td></tr><tr><td>往復ラップ<small>上段。もう一度駆け抜けて反対側へ。相手がバウンドする。発生6F · ガード時−16 · バウンド。</small></td><td class="keys"><kbd>K</kbd></td></tr></tbody></table></div>
    </article>`);
})();
