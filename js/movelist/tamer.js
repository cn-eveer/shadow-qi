'use strict';
// Move list: Uru, in English and then Japanese (generated from the move table in js/tamer-data.js).
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card tamer" data-tab="tamer" data-lang="en">
      <h2>URU<span>Beast Tamer</span></h2>
      <p class="blurb">An Ice Age boy with a stone-tipped spear who fights on foot (v1.7.19). His friends are not on screen until he calls them: each appears from behind him on the move's first frame and leaves after its recovery. Don (I, ↓ + I, → → + U, ← ← + U / J, ↓ + P + K) comes in rearing up and Uru rides him for that move (and through his supers); Garu (K, ↓ + K, → → + J / K) bounds in; Sora (→ → + I, ← ← + I / K, air dives) circles and climbs, then dives. → → + I, → → + J and ← ← + J start with the same 6-frame call, so the opponent cannot tell an overhead, a low or a throw apart (崩し).</p>
      <p class="note"><b>Armor (v1.7.14).</b> Don: Stampede Carry has armor only while the blow is out (its active frames; none in the start-up or the recovery): it absorbs a hit (it hurts, but the move keeps going) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 20 guard meter, and it cannot be used with the guard meter empty or below 20. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Short Thrust<small>High. 1 hit. 9F · −8 guarded · +2 on hit (+4 counter) · 12F recovery.</small></td><td class="cmd">U</td></tr>
          <tr><td>Butt Jab<small>High. 1 hit. 9F · −6 guarded · +2 on hit (+4 counter) · 10F recovery.</small></td><td class="cmd">J</td></tr>
          <tr><td>Don: Tusk Thrust<small>High. 1 hit. 13F · −8 guarded · +4 on hit (+7 counter) · 14F recovery.</small></td><td class="cmd">I</td></tr>
          <tr><td>Garu: Claw Swipe<small>High. 1 hit. 13F · −10 guarded · +4 on hit (+7 counter) · 16F recovery.</small></td><td class="cmd">K</td></tr>
          <tr><td>Low Thrust<small>Low. 1 hit. 9F · −12 guarded · +1 on hit (+3 counter) · 10F recovery.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Shin Jab<small>Low. 1 hit. 9F · −12 guarded · +1 on hit (+3 counter) · 10F recovery.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Don: Tusk Uppercut<small>High. 1 hit. 17F · −19 guarded · launches · 26F recovery.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Garu: Low Bite<small>Low. 1 hit. 13F · −18 guarded · +1 on hit (+3 counter) · 14F recovery.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Thrust<small>High. 1 hit. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">(air) U</td></tr>
          <tr><td>Air Butt<small>Mid. 1 hit. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">(air) J</td></tr>
          <tr><td>Plunging Thrust<small>Mid. 1 hit. 11F · +5 guarded · +12 on hit.</small></td><td class="cmd">(air) I</td></tr>
          <tr><td>Air Sweep<small>Mid. 1 hit. 12F · +6 guarded · +14 on hit.</small></td><td class="cmd">(air) K</td></tr>
          <tr><td>Butt and Claw<small>High. 2 hits. 9F · −16 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Don: Double Gore<small>High. 2 hits. 13F · −16 guarded · knockdown. The second gore follows a guarding opponent in (up to 130 px).</small></td><td class="cmd">I, I</td></tr>
          <tr><td>Spear Throw<small>High. 1 hit. 21F · −7 guarded · +2 on hit.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Don: Stampede Carry<span class="tg arm">Armor</span><small>High (body). 22F · −19 guarded · knocks them down · 27F recovery. Carries them up to 300 px; a wall in that reach = wall splat (they bounce off it and stand stunned: follow up).</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Sora: Orbit Dive<small>Mid (overhead). 21F · −22 guarded · bounces them · 31F recovery. Starts with the 崩し call.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Garu: Bounding Bite<small>Low. 18F · −18 guarded · knocks them down · 19F recovery. Starts with the 崩し call.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Garu: Wall Pounce<small>High (body). 16F · −25 guarded · knocks them down · 36F recovery. Inside a combo it launches, and near a wall Garu bounces them off it. Armor break: it goes straight through armor (except the Guard Dash).</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Don: Wall Counter<small>A parry ready on the 8th frame, then 15 frames of window; the counter is 4 hits. 37F in all if it catches nothing. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Sora: Sky Talon<span class="tg aa">Anti-air</span><small>High (head): a crouch ducks it. 2 hits. 17F · −20 guarded · launches · 28F recovery. Sora rises from behind and strikes up and forward; armor against jump attacks and overheads.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Don: Trunk Seize<small>Throw (cannot be guarded; crouch or jump it). 21F · reaches about 200 px · knockdown. Starts with the 崩し call. Don wraps them in his trunk, lifts them high and throws them away.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Sora: Eagle Drop<small>Mid. 5 hits. 16F · −8 guarded · +3 on hit (+5 counter) · 17F recovery.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Hawk Dive<small>Mid. 2 hits. 11F · -12 guarded · spikes them down: bounce.</small></td><td class="cmd">(air) → → + I</td></tr>
          <tr><td>Spin Thrust<small>Mid. 2 hits. 15F · -9 guarded · bounce.</small></td><td class="cmd">(air) ← ← + K</td></tr>
          <tr class="super"><td>Lv1: Bent Spear Vault (1 bar)<span class="tg jmp">Jump over</span><small>An attack for one bar, in place of a power-up. Hits the body. 4 hits, 140 damage in all (a throw does 120); the last one always launches (it does not use up a lift or a bounce), so a combo can follow. 21F after the flash · −20 guarded · reaches about four tenths of the stage. Invincible until its first blow. A jump goes over it; it can be guarded standing or crouching. Inside a combo it does 80 %.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr class="super"><td>Lv2 Super: Glacier Hunt<small>16 hits. 12F · -20 guarded · knockdown. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2 Super: Glacier Hunt (air)<small>12 hits. 9F · -18 guarded · knockdown. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3 Super: Wrath of the Earth<small>20 hits. 12F · -40 guarded · launches. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3 Super: Wrath of the Earth (air)<small>112 hits. 9F · -40 guarded · launches. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 15–17 from any range up to ~280 px, launches (66 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). Supers cost whole bars.</p>
    </article>
    <article class="card tamer" data-tab="tamer" data-lang="ja">
      <h2>ウル<span>獣使いの少年</span></h2>
      <p class="blurb">石の穂先の槍で戦う氷河期の少年（v1.7.19から徒歩で戦う）。仲間は呼ぶまで画面にいない：技の最初のフレームにウルの後ろから現れ、硬直が終わると帰る。ドン（I、↓＋I、→→＋U、←←＋U／J、↓＋P＋K）は前足を高く上げて現れ、その技の間だけ（超必殺技は最後まで）ウルが乗る。ガル（K、↓＋K、→→＋J／K）は跳ねながら駆け込む。ソラ（→→＋I、←←＋I／K、空中の急降下）はウルの周りを回って高く上がってから急降下。→→＋I・→→＋J・←←＋Jは同じ6Fの呼び声から始まるので、中段・下段・投げの見分けがつかない（崩し）。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを20消費し、ガードゲージが空（20未満）のときは出せない。ドン：怒涛の運びは攻撃が出ている間だけアーマー付き（発生中と硬直中はなし）：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>数値。</b>発生 · ガード時 · ヒット時。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>短突き<small>上段。1ヒット。発生9F・ガード時−8・ヒット時+2・カウンター+4・硬直12F。</small></td><td class="cmd">U</td></tr>
          <tr><td>石突き打ち<small>上段。1ヒット。発生9F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。</small></td><td class="cmd">J</td></tr>
          <tr><td>ドン：牙の突き<small>上段。1ヒット。発生13F・ガード時−8・ヒット時+4・カウンター+7・硬直14F。</small></td><td class="cmd">I</td></tr>
          <tr><td>ガル：爪の一撃<small>上段。1ヒット。発生13F・ガード時−10・ヒット時+4・カウンター+7・硬直16F。</small></td><td class="cmd">K</td></tr>
          <tr><td>下段突き<small>下段。1ヒット。発生9F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>すね突き<small>下段。1ヒット。発生9F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>ドン：牙の突き上げ<small>上段。1ヒット。発生17F・ガード時−19・打ち上げ・硬直26F。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>ガル：足元への噛みつき<small>下段。1ヒット。発生13F・ガード時−18・ヒット時+1・カウンター+3・硬直14F。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中突き<small>上段。1ヒット。発生8F · ガード時+2 · +10（ヒット時）。</small></td><td class="cmd">U（空中）</td></tr>
          <tr><td>空中石突き<small>中段。1ヒット。発生8F · ガード時+2 · +10（ヒット時）。</small></td><td class="cmd">J（空中）</td></tr>
          <tr><td>落とし突き<small>中段。1ヒット。発生11F · ガード時+5 · +12（ヒット時）。</small></td><td class="cmd">I（空中）</td></tr>
          <tr><td>空中払い<small>中段。1ヒット。発生12F · ガード時+6 · +14（ヒット時）。</small></td><td class="cmd">K（空中）</td></tr>
          <tr><td>石突きと爪<small>上段。2ヒット。発生9F · ガード時−16 · ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>ドン：二連串刺し<small>上段。2ヒット。発生13F · ガード時−16 · ダウン。2撃目はガード中の相手を追って届く（最大130px）。</small></td><td class="cmd">I, I</td></tr>
          <tr><td>投げ槍<small>上段。1ヒット。発生21F · ガード時−7 · +2（ヒット時）。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>ドン：怒涛の運び<span class="tg arm">アーマー</span><small>上段（胴）。発生22F・ガード時−19・ダウン・硬直27F。相手を最大300px運ぶ。その間に壁があれば壁やられ（跳ね返ってのけぞる：追撃できる）。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>ソラ：旋回急降下<small>中段。発生21F・ガード時−22・バウンド・硬直31F。崩しの呼び声から始まる。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>ガル：跳ね噛み<small>下段。発生18F・ガード時−18・ダウン・硬直19F。崩しの呼び声から始まる。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>ガル：壁際の飛びかかり<small>上段（胴）。発生16F・ガード時−25・ダウン・硬直36F。コンボ中は打ち上げ、壁際では壁で跳ね返す。対アーマー：アーマーごと当たる（ガードダッシュには効かない）。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>ドン：壁の返し<small>当て身。8F目から受付15F。返しは4ヒット。何も取れなければ全体で37F。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>ソラ：天空の爪<span class="tg aa">対空</span><small>上段（頭）：しゃがみでかわせる。2ヒット。発生17F・ガード時−20・打ち上げ・硬直28F。ソラが後ろから舞い上がり、斜め上へ爪を振る。ジャンプ攻撃・中段にアーマー。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>ドン：鼻つかみ<small>投げ（ガード不可。しゃがみかジャンプで避けられる）。発生21F · 届くのは約200px · ダウン。崩しの呼び声から始まる。ドンが鼻で巻き取り、高く持ち上げて投げ飛ばす。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>ソラ：大鷲の急落下<small>中段。5ヒット。発生16F・ガード時−8・ヒット時+3・カウンター+5・硬直17F。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>鷲の急降下<small>中段。2ヒット。発生11F · ガード時-12 · 叩き落としてバウンド。</small></td><td class="cmd">→ → + I（空中）</td></tr>
          <tr><td>回転突き<small>中段。2ヒット。発生15F · ガード時-9 · バウンド。</small></td><td class="cmd">← ← + K（空中）</td></tr>
          <tr class="super"><td>Lv1：棒高跳び（1ゲージ）<span class="tg jmp">跳び越す</span><small>1ゲージの攻撃（パワーアップの代わり）。上段（胴）。4ヒット、合計140ダメージ（投げは120）。最後の一発で必ず打ち上がり（打ち上げ・バウンドの回数に数えない）、追撃できる。暗転後21F・ガード−20・ステージの約4割先まで届く。出始めは無敵。ジャンプで跳び越せる。ガードは立ちでもしゃがみでもできる。連続技の中では8割のダメージ。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr class="super"><td>Lv2超必殺技：氷河の狩り<small>16ヒット。発生12F · ガード時-20 · ダウン。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2超必殺技：氷河の狩り（空中）<small>8ヒット。発生9F · ガード時-18 · ダウン。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + Punch + Kick（空中）</td></tr>
          <tr class="super"><td>Lv3超必殺技：大地の怒り<small>20ヒット。発生12F · ガード時-40 · 打ち上げ。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3超必殺技：大地の怒り（空中）<small>18ヒット。発生9F · ガード時-40 · 打ち上げ。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + Punch + Kick（空中）</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ66）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b>3本（300MP）。超必殺は1本単位で消費する。</p>
    </article>
`);
