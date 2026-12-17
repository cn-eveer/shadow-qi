'use strict';
// Move list: Uru, in English and then Japanese (generated from the move table in js/tamer-data.js).
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card tamer" data-tab="tamer" data-lang="en">
      <h2>URU<span>Beast Tamer</span></h2>
      <p class="blurb">An Ice Age boy who rides Don the mammoth, with a stone-tipped spear. U and J are the boy's own thrusts; I is Don (tusks), K is Garu the sabre-toothed tiger (claws); every blow in the air is helped by Sora the eagle. The technique commands call the friends: Don answers ← ← + U / I / J and → → + U, Garu → → + J / K, Sora → → + I, ← ← + K and the air dives. He has no extra health. He cannot guard lows, but a low only does its damage: it never stuns, launches or knocks him down (supers excepted). Every hit from a jumping or airborne attacker bounces him up off the floor. Herd Bond (P + K) makes his blows hit harder for 10 seconds.</p>
      <p class="note"><b>Armor (v1.7.14).</b> Don: Mammoth Charge has armor from frame 6 to the end of its active frames: it absorbs a hit (it hurts, but the move keeps going; the armor lasts 8 frames longer than the active frames, v1.7.14) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 10 guard meter, and it cannot be used with the guard meter empty or below 10. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Short Thrust<small>High. 1 hit. 11F · −6 guarded · 0 on hit.</small></td><td class="cmd">U</td></tr>
          <tr><td>Butt Jab<small>High. 1 hit. 11F · −6 guarded · 0 on hit.</small></td><td class="cmd">J</td></tr>
          <tr><td>Don: Tusk Thrust<small>High. 1 hit. 11F · -10 guarded · 0 on hit.</small></td><td class="cmd">I</td></tr>
          <tr><td>Garu: Claw Swipe<small>High. 1 hit. 11F · -6 guarded · +1 on hit.</small></td><td class="cmd">K</td></tr>
          <tr><td>Low Thrust<small>Low. 1 hit. 11F · -7 guarded · +1 on hit.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Shin Jab<small>Low. 1 hit. 11F · -9 guarded · +1 on hit.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Don: Tusk Uppercut<small>High. 1 hit. 13F · -15 guarded · launches.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Garu: Low Bite<small>Low. 1 hit. 11F · -15 guarded · +1 on hit.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Thrust<small>High. 1 hit. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">(air) U</td></tr>
          <tr><td>Air Butt<small>Mid. 1 hit. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">(air) J</td></tr>
          <tr><td>Plunging Thrust<small>Mid. 1 hit. 11F · +5 guarded · +12 on hit.</small></td><td class="cmd">(air) I</td></tr>
          <tr><td>Air Sweep<small>Mid. 1 hit. 12F · +6 guarded · +14 on hit.</small></td><td class="cmd">(air) K</td></tr>
          <tr><td>Thrust and Gore<small>High. 2 hits. 8F · −16 guarded · launches.</small></td><td class="cmd">U, I</td></tr>
          <tr><td>Butt and Claw<small>High. 2 hits. 7F · −16 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Don: Double Gore<small>High. 2 hits. 11F · −16 guarded · knockdown. The second gore follows a guarding opponent in (up to 130 px).</small></td><td class="cmd">I, I</td></tr>
          <tr><td>Spear Throw<small>High. 1 hit. 21F · −7 guarded · +2 on hit.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Don: Mammoth Charge<span class="tg arm">Armor</span><small>High. 3 hits. 20F · −15 guarded · 0 on hit.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Sora: Eagle Strike<small>High. 5 hits. 22F · −21 guarded · knockdown.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Garu: Low Dash Bite<small>Low. 4 hits. 17F · −11 guarded · +1 on hit.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Garu: Sabre Pounce<small>High. 5 hits. 26F · −33 guarded · launches.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Don: Wall Counter<small>A parry from the 6th frame for 24 frames (6F start-up); the counter is 4 hits. 59F in all if it catches nothing.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Sora: Sky Talon<span class="tg aa">Anti-air</span><small>High (head): a crouch ducks it. 2 hits. 17F · −23 guarded · launches · 56F if it misses. Sora rises from behind and strikes up and forward; armor against jump attacks and overheads.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Don: Stomp<small>High. 3 hits. 17F · −19 guarded · knockdown.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Sora: Eagle Drop<small>Mid. 5 hits. 22F · −27 guarded · launches.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Hawk Dive<small>Mid. 2 hits. 11F · -12 guarded · knockdown.</small></td><td class="cmd">(air) → → + I</td></tr>
          <tr><td>Spin Thrust<small>Mid. 2 hits. 15F · -9 guarded · bounce.</small></td><td class="cmd">(air) ← ← + K</td></tr>
          <tr class="super"><td>Herd Bond (power-up)<small>1 hit. 10F · -24 guarded · knockdown.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr class="super"><td>Lv2 Super: Glacier Hunt<small>16 hits. 12F · -20 guarded · knockdown. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2 Super: Glacier Hunt (air)<small>12 hits. 9F · -18 guarded · knockdown. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3 Super: Wrath of the Earth<small>20 hits. 12F · -40 guarded · launches. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3 Super: Wrath of the Earth (air)<small>112 hits. 9F · -40 guarded · launches. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (1/3 guard meter)<small>Mid. Costs a third of the guard meter, not MP. Armored from the first frame to the end of the blow (absorbs one hit, not invincible); it hits on about frame 15–17 from any range up to ~280 px, launches (66 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be thrown out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). Supers cost whole bars.</p>
    </article>
    <article class="card tamer" data-tab="tamer" data-lang="ja">
      <h2>ウル<span>獣使いの少年</span></h2>
      <p class="blurb">マンモスのドンに乗り、石の穂先の槍を持つ氷河期の少年。UとJは少年自身の突き、Iはドン（牙）、Kは剣歯虎ガル（爪）、空中の攻撃はすべて大鷲ソラが手伝う。技のコマンドで友だちを呼ぶ：ドンは←←＋U／I／Jと→→＋U、ガルは→→＋J／K、ソラは→→＋I、←←＋Kと空中の急降下。追加体力はなし。下段はガードできないが、ダメージだけでのけぞり・浮き・ダウンにはならない（超必殺技は除く）。空中からの攻撃が当たると必ずバウンドする。群れの絆（P＋K）で10秒間、攻撃が強くなる。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを10消費し、ガードゲージが空（10未満）のときは出せない。Don: Mammoth Chargeは6フレ目から持続の終わりまでアーマー付き：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>数値。</b>発生 · ガード時 · ヒット時。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>短突き<small>上段。1ヒット。発生8F · ガード時−6 · 0（ヒット時）。</small></td><td class="cmd">U</td></tr>
          <tr><td>石突き打ち<small>上段。1ヒット。発生7F · ガード時−6 · 0（ヒット時）。</small></td><td class="cmd">J</td></tr>
          <tr><td>ドン：牙の突き<small>上段。1ヒット。発生11F · ガード時-10 · 0（ヒット時）。</small></td><td class="cmd">I</td></tr>
          <tr><td>ガル：爪の一撃<small>上段。1ヒット。発生9F · ガード時-6 · +1（ヒット時）。</small></td><td class="cmd">K</td></tr>
          <tr><td>下段突き<small>下段。1ヒット。発生11F · ガード時-7 · +1（ヒット時）。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>すね突き<small>下段。1ヒット。発生10F · ガード時-9 · +1（ヒット時）。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>ドン：牙の突き上げ<small>上段。1ヒット。発生13F · ガード時-15 · 打ち上げ。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>ガル：足元への噛みつき<small>下段。1ヒット。発生9F · ガード時-15 · +1（ヒット時）。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中突き<small>上段。1ヒット。発生8F · ガード時+2 · +10（ヒット時）。</small></td><td class="cmd">U（空中）</td></tr>
          <tr><td>空中石突き<small>中段。1ヒット。発生8F · ガード時+2 · +10（ヒット時）。</small></td><td class="cmd">J（空中）</td></tr>
          <tr><td>落とし突き<small>中段。1ヒット。発生11F · ガード時+5 · +12（ヒット時）。</small></td><td class="cmd">I（空中）</td></tr>
          <tr><td>空中払い<small>中段。1ヒット。発生12F · ガード時+6 · +14（ヒット時）。</small></td><td class="cmd">K（空中）</td></tr>
          <tr><td>突きと串刺し<small>上段。2ヒット。発生8F · ガード時−16 · 打ち上げ。</small></td><td class="cmd">U, I</td></tr>
          <tr><td>石突きと爪<small>上段。2ヒット。発生7F · ガード時−16 · ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>ドン：二連串刺し<small>上段。2ヒット。発生11F · ガード時−16 · ダウン。2撃目はガード中の相手を追って届く（最大130px）。</small></td><td class="cmd">I, I</td></tr>
          <tr><td>投げ槍<small>上段。1ヒット。発生21F · ガード時−7 · +2（ヒット時）。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>ドン：マンモスの突進<span class="tg arm">アーマー</span><small>上段。3ヒット。発生20F · ガード時−15 · 0（ヒット時）。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>ソラ：大鷲の襲撃<small>上段。5ヒット。発生22F · ガード時−21 · ダウン。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>ガル：低い突進噛み<small>下段。4ヒット。発生16F · ガード時−11 · +1（ヒット時）。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>ガル：剣歯虎の飛びかかり<small>上段。5ヒット。発生26F · ガード時−33 · 打ち上げ。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>ドン：壁の返し<small>6F目から24F間の当て身（発生6F）。返しは4ヒット。何も取れなければ全体で59F。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>ソラ：天空の爪<span class="tg aa">対空</span><small>上段（頭）：しゃがみでかわせる。2ヒット。発生14F · ガード時−23 · 打ち上げ · 空振り56F。ソラが後ろから舞い上がり、斜め上へ爪を振る。ジャンプ攻撃・中段にアーマー。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>ドン：踏みつけ<small>上段。3ヒット。発生25F · ガード時−19 · ダウン。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>ソラ：大鷲の急落下<small>中段。5ヒット。発生22F · ガード時−27 · 打ち上げ。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>鷲の急降下<small>中段。2ヒット。発生11F · ガード時-12 · ダウン。</small></td><td class="cmd">→ → + I（空中）</td></tr>
          <tr><td>回転突き<small>中段。2ヒット。発生15F · ガード時-9 · バウンド。</small></td><td class="cmd">← ← + K（空中）</td></tr>
          <tr class="super"><td>群れの絆<small>1ヒット。発生10F · ガード時-24 · ダウン。</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr class="super"><td>Lv2超必殺技：氷河の狩り<small>16ヒット。発生12F · ガード時-20 · ダウン。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2超必殺技：氷河の狩り（空中）<small>8ヒット。発生9F · ガード時-18 · ダウン。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + Punch + Kick（空中）</td></tr>
          <tr class="super"><td>Lv3超必殺技：大地の怒り<small>20ヒット。発生12F · ガード時-40 · 打ち上げ。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3超必殺技：大地の怒り（空中）<small>18ヒット。発生9F · ガード時-40 · 打ち上げ。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + Punch + Kick（空中）</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ1/3）<small>中段。MPではなくガードゲージの1/3を使う。最初の1フレームから技の終わりまでアーマー（1発耐える・無敵ではない）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ66）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b>3本（300MP）。超必殺は1本単位で消費する。</p>
    </article>
`);
