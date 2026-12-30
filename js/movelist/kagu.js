'use strict';
// Move list: Kagura, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
// Generated from the move table in js/new-fighters.js: names, heights, startup (発生), guard and hit advantage.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card kagu" data-tab="kagu" data-lang="en">
      <h2>KAGURA<span>Wandering Samurai</span></h2>
      <p class="blurb">A wandering swordsman of the Hitō style: a katana and fire. Every attack is the blade, and no two cuts move alike. Every cut lands two or three times (for the damage of one cut). Five hits that connect (one cut is two or three hits) light the katana by themselves: the next sword command that touches them is 7 frames better when guarded, and on hit 7 frames better with ×1.25 damage. Then the flame goes out and the count starts again. His techniques are eleven numbered forms; the supers hang lanterns of fire round the enemy and burst them. P + K is the Flame Mantle for ten seconds: the blade burns, and every blow that lands leaves them burning for 3 seconds (1 HP every 0.3 s, never lethal).</p>
      <p class="note"><b>Normals armor (v1.7.14).</b> His high and body-height normals (U, I, K) are armored through their active frames: one hit is absorbed (it costs guard meter), and the blow goes on. Low normals have none.</p>
      <p class="note"><b>Armor (v1.7.14).</b> Third Form: Layered Flames has armor in its active frames only, never in the start-up: it absorbs a hit (it hurts, but the move keeps going) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 20 guard meter, and it cannot be used with the guard meter empty or below 20. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage.</p>
      <p class="note"><b>Tuned (v1.7.16).</b> Normals push the opponent back less; techniques recover 18–22F (was 27–37F) with −6…−14 on guard (was −15…−33), start-up 16F (Ninth Form 20F); every string hit steps her forward about 40 px. A normal started with the opponent a little out of reach (about 130–250 px away) dashes her in during start-up (up to 110 px), so it still connects on the same frame.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Tip Thrust<small>High. 2 hits. 9F · −8 guarded · +2 on hit (+4 counter) · 12F recovery.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Shin Reap<small>High. 2 hits. 9F · −8 guarded · +2 on hit (+4 counter) · 12F recovery.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Kesa Cut<small>High. 3 hits. 13F · −10 guarded · +4 on hit (+7 counter) · 16F recovery.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Body Reap<small>High. 3 hits. 13F · −10 guarded · +4 on hit (+7 counter) · 16F recovery.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Low Thrust<small>Low. 2 hits. 9F · −14 guarded · +1 on hit (+3 counter) · 10F recovery.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Foot Cut<small>Low. 2 hits. 9F · −14 guarded · +1 on hit (+3 counter) · 10F recovery.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Rising Wind<span class="tg aa">Anti-air</span><small>High. 2 hits. 16F · −12 guarded · +3 on hit, launches on a counter hit · 20F recovery. Anti-air: it has armor against jump attacks and mids from above, so it wins against them.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Grass Reap<small>Low. 3 hits. 13F · −18 guarded · +1 on hit (+3 counter) · 14F recovery.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Thrust<span class="tg ovh">Mid</span><small>Mid. 2 hits. 11F · +2 guarded · +10 on hit.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Air Reap<span class="tg ovh">Mid</span><small>Mid. 2 hits. 11F · +2 guarded · +10 on hit.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Helm Splitter<span class="tg ovh">Mid</span><small>Mid. 3 hits. 11F · +5 guarded · +12 on hit.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Air Sweep<span class="tg ovh">Mid</span><small>Mid. 3 hits. 11F · +6 guarded · +14 on hit.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>First Form: Running Bonfire<small>High. 3 hits. 16F up close (the flight adds time from afar) · travels 380 px · −6 guarded · +2 on hit.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Second Form: Drawn Fire<small>High. 3 hits. 20F · −10 guarded · +8 on hit (+11 counter) · 22F recovery. Moves about 260 px.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Third Form: Layered Flames<span class="tg arm">Armor</span><small>High. 5 hits. 18F · −17 guarded · knocks them down · 25F recovery. Moves about 120 px.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Fourth Form: Creeping Fire<small>Low. 4 hits. 18F · −18 guarded · +1 on hit (+3 counter) · 20F recovery. Moves about 220 px.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Fifth Form: Fire Pillar<span class="tg aa">Anti-air</span><small>High. 5 hits. 23F · −24 guarded · launches · 34F recovery. Anti-air: it has armor against jump attacks and mids from above, so it wins against them.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Sixth Form: Lantern Return<small>A parry: ready on the 8th frame, then 15 frames of window; the counter is High · 3 hits. 37F in all if it catches nothing. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Seventh Form: Bonfire Moon<small>High. 6 hits. 15F · −8 guarded · +3 on hit (+5 counter) · 17F recovery.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Eighth Form: Chasing Ember<small>Counter. Ready on the 8th frame, dashes forward about 110 px; a blow that lands on him in the 15-frame window is answered at once with an unblockable cut, 52 damage, +12 on hit. 37F in all if it catches nothing. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Ninth Form: Leaping Spark<small>Mid. 5 hits. 19F · −20 guarded · launches · 26F recovery. Moves about 110 px.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Tenth Form: Dripping Fire<span class="tg ovh">Mid</span><small>Mid. 4 hits. 11F · −12 guarded · knockdown.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Eleventh Form: Spark Turn<span class="tg ovh">Mid</span><small>Mid. 3 hits. 15F · −9 guarded · bounces them.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr class="super"><td>Lv2: Final Form: Thousand Lanterns (2 bars)<small>13 hits. 7F · moves about 200 px · −20 guarded · knockdown. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: Final Form: Thousand Lanterns (air) (2 bars)<small>7 hits. 7F · −18 guarded · knockdown. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: Secret Art: Twelve Lanterns (3 bars)<small>15 hits. 9F · moves about 220 px · −40 guarded · launches. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Secret Art: Twelve Lanterns (air) (3 bars)<small>15 hits. 9F · −40 guarded · launches. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv1: Flame Mantle (1 bar)<small>Power-up. The gathering is long and unguarded (about 48F): a hit stops it. For 10 seconds his attacks do 1.4× damage.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 15–17 from any range up to ~280 px, launches (66 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in like → → + U, then seizes and throws: 120 damage, −40 guard meter, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush or the reach stops it. Press both punches together; it takes over a punch that has just started.</small></td><td class="cmd">U + I</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is still coming out. On hit they always connect; guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Double Reap<small>Shin Reap › Through Cut. High. 5 hits. 9F · −16 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Kesa and Return<small>Kesa Cut › Reverse Kesa. High. 6 hits. 13F · −16 guarded · knockdown. The second cut follows a guarding opponent in (up to 130 px).</small></td><td class="cmd">I, I</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). A hit gives you 60% of its damage in MP (them 40%); a guarded hit 8% (them 12%). Supers cost whole bars.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U and ↓ + J cancel into any technique (on hit or guard) or a super (on hit). Jump attacks cancel into an air technique on hit.</p>
      <p class="note"><b>Highs and crouching.</b> High normals and strings pass over a crouching fighter; techniques and supers can’t be ducked.</p>
    </article>
    <article class="card kagu" data-tab="kagu" data-lang="ja" hidden>
      <h2>カグラ<span>流浪の侍</span></h2>
      <p class="blurb">緋灯流（ひとうりゅう）の流浪の剣士。刀と炎で戦い、攻撃はすべて刀。斬撃はどれも2〜3回当たる（ダメージは一太刀ぶん）。攻撃を5ヒットさせると（斬撃1回で2〜3ヒット）刀が自動で炎に包まれる（足元の灯が3つ点灯）：次に相手に触れた刀の技は、ガードされても+7F、ヒット時も+7F・ダメージ1.25倍。使うと炎は消え、数え直しになる。必殺技は壱ノ型から拾壱ノ型まで、斬り方がすべて違う。超必殺技は相手の周りに炎の灯籠をともし、最後に咲かせる。P+Kで10秒間「焔纏い」：刃が燃え、当たった相手を3秒間炎上させる（0.3秒ごとに1ダメージ・倒しきらない）。</p>
      <p class="note"><b>通常技のアーマー（v1.7.14）。</b>上段・胴の通常技（U・I・K）は持続フレーム中アーマー付き：1発は受けて技が続く（ガードゲージを使う）。下段の通常技にはない。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを20消費し、ガードゲージが空（20未満）のときは出せない。Third Form: Layered Flamesは持続中だけアーマー付き（発生中はなし）：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。</p>
      <p class="note"><b>調整（v1.7.16）。</b> 通常技の押し戻しを弱くした。技の硬直は18〜22F（以前27〜37F）、ガード−6〜−14（以前−15〜−33）、発生は16F（玖ノ型は20F）。連携の各段で約40px前へ踏み込む。少し遠い相手（約130〜250px）に通常技を出すと、発生中に自動で踏み込んで（最大110px）同じフレームで届く。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>切先突き<small>上段。2ヒット。発生9F・ガード時−8・ヒット時+2・カウンター+4・硬直12F。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>脛薙ぎ<small>上段。2ヒット。発生9F・ガード時−8・ヒット時+2・カウンター+4・硬直12F。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>袈裟斬り<small>上段。3ヒット。発生13F・ガード時−10・ヒット時+4・カウンター+7・硬直16F。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>胴薙ぎ<small>上段。3ヒット。発生13F・ガード時−10・ヒット時+4・カウンター+7・硬直16F。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>下段突き<small>下段。2ヒット。発生9F・ガード時−14・ヒット時+1・カウンター+3・硬直10F。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>足元斬り<small>下段。2ヒット。発生9F・ガード時−14・ヒット時+1・カウンター+3・硬直10F。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>逆風<span class="tg aa">対空</span><small>上段。2ヒット。発生16F・ガード時−12・ヒット時+3・カウンターで打ち上げ・硬直20F。対空：空中攻撃と中段にアーマーで勝つ。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>草薙ぎ<small>下段。3ヒット。発生13F・ガード時−18・ヒット時+1・カウンター+3・硬直14F。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中突き<span class="tg ovh">中段</span><small>中段。2ヒット。発生8F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 U</td></tr>
          <tr><td>空中薙ぎ<span class="tg ovh">中段</span><small>中段。2ヒット。発生8F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 J</td></tr>
          <tr><td>兜割り<span class="tg ovh">中段</span><small>中段。3ヒット。発生11F · ガード時+5 · ヒット時+12。</small></td><td class="cmd">空中 I</td></tr>
          <tr><td>空中回し斬り<span class="tg ovh">中段</span><small>中段。3ヒット。発生12F · ガード時+6 · ヒット時+14。</small></td><td class="cmd">空中 K</td></tr>
          <tr><td>壱ノ型 篝火走り<small>上段。3ヒット。近くで16F（遠いと飛行分遅れる）· 射程380px · ガード時−6 · ヒット時+2。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>弐ノ型 抜き火<small>上段。3ヒット。発生20F・ガード時−10・ヒット時+8・カウンター+11・硬直22F。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>参ノ型 焔重ね<span class="tg arm">アーマー</span><small>上段。5ヒット。発生18F・ガード時−17・ダウン・硬直25F。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>肆ノ型 地這い火<small>下段。4ヒット。発生18F・ガード時−18・ヒット時+1・カウンター+3・硬直20F。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>伍ノ型 立ち火柱<span class="tg aa">対空</span><small>上段。5ヒット。発生23F・ガード時−24・打ち上げ・硬直34F。対空：空中攻撃と中段にアーマーで勝つ。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>陸ノ型 灯返し<small>返し技。8フレーム目から15フレームの受付。反撃は上段・3ヒット。何も受けなければ全体37F。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>漆ノ型 篝月<small>上段。6ヒット。発生15F・ガード時−8・ヒット時+3・カウンター+5・硬直17F。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>捌ノ型 追い火<small>返し技。8フレーム目から受付15フレーム、約110px前へ踏み込む。その間に受けた攻撃に即座に反撃、ガード不能、52ダメージ、ヒット+12。何も受けなければ全体37F。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>玖ノ型 飛び火<small>中段。5ヒット。発生19F・ガード時−20・打ち上げ・硬直26F。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>拾ノ型 火垂れ<span class="tg ovh">中段</span><small>中段。4ヒット。発生11F · ガード時−12 · ダウン。</small></td><td class="cmd">空中 → → + I</td></tr>
          <tr><td>拾壱ノ型 火の粉返し<span class="tg ovh">中段</span><small>中段。3ヒット。発生15F · ガード時−9 · バウンド。</small></td><td class="cmd">空中 ← ← + K</td></tr>
          <tr class="super"><td>Lv2: 終ノ型 千灯万華（2ゲージ）<small>13ヒット。発生7F · 約200px進む · ガード時−20 · ダウン。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv2: 終ノ型 千灯万華（空中）（2ゲージ）<small>7ヒット。発生7F · ガード時−18 · ダウン。 Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">空中 ← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: 奥義 十二灯・緋天巡り（3ゲージ）<small>15ヒット。発生9F · 約220px進む · ガード時−40 · 打ち上げ。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: 奥義 十二灯・緋天巡り（空中）（3ゲージ）<small>15ヒット。発生9F · ガード時−40 · 打ち上げ。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">空中 → → + パンチ+キック</td></tr>
          <tr class="super"><td>焔纏い（1ゲージ）<small>パワーアップ。ためは長く無防備（約48F）で、被弾で中断される。10秒間、攻撃力が1.4倍になる。</small></td><td class="cmd">パンチ+キック</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ66）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ技<small>ガード不能。→ → + U のように踏み込んで掴み、投げる：ダメージ120、ガードゲージ−40・ダウン。上段：しゃがみやジャンプで避けられる。アーマーなし：突進中や掴む前に攻撃を当てれば止められる。パンチ2つを同時押し（出たばかりのパンチは掴みに切り替わる）。</small></td><td class="cmd">U + I</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の攻撃が出ている間に次のボタンを押す。ヒットすれば必ずつながる。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>二段薙ぎ<small>脛薙ぎ › 抜き胴. 上段。5ヒット。発生9F · ガード時−16 · ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>袈裟・逆袈裟<small>袈裟斬り › 逆袈裟. 上段。6ヒット。発生13F · ガード時−16 · ダウン。2撃目はガード中の相手を追って届く（最大130px）。</small></td><td class="cmd">I, I</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b> 3本（300 MP）。ヒットでダメージの60%（相手は40%）、ガードされると8%（相手は12%）たまる。超必殺技は本数分を消費。</p>
      <p class="note"><b>キャンセル。</b> U・J・I・K・↓+U・↓+Jは必殺技（ヒット・ガード）か超必殺技（ヒット）へキャンセルできる。ジャンプ攻撃は空中必殺技へ。</p>
      <p class="note"><b>上段としゃがみ。</b> 上段の通常技と連続技はしゃがんだ相手の上を空振りする。必殺技と超必殺技はしゃがんでもかわせない。</p>
    </article>
`);
