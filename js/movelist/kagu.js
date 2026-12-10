'use strict';
// Move list: Kagura, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
// Generated from the move table in js/new-fighters.js: names, heights, startup (発生), guard and hit advantage.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card kagu" data-tab="kagu" data-lang="en">
      <h2>KAGURA<span>Wandering Samurai</span></h2>
      <p class="blurb">A wandering swordsman of the Hitō style: a katana and fire. Every attack is the blade, and no two cuts move alike. Every cut lands two or three times (for the damage of one cut). Seven hits that connect (one cut is two or three hits) light the katana by themselves: the next sword command that touches them is 10 frames better when guarded, and on hit 7 frames better with ×1.25 damage. Then the flame goes out and the count starts again. His techniques are eleven numbered forms; the supers hang lanterns of fire round the enemy and burst them. P + K is the Flame Mantle for ten seconds: the blade burns, and every blow that lands leaves them burning for 3 seconds (1 HP every 0.3 s, never lethal).</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Tip Thrust<small>High. 2 hits. 8F · −2 guarded · 0 on hit.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Shin Reap<small>Mid. 2 hits. 7F · −3 guarded · 0 on hit.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Kesa Cut<small>Mid. 3 hits. 11F · −10 guarded · 0 on hit.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Body Reap<small>Mid. 3 hits. 9F · −6 guarded · +1 on hit.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Low Thrust<small>Low. 2 hits. 9F · −7 guarded · +1 on hit.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Foot Cut<small>Low. 2 hits. 10F · −9 guarded · +1 on hit.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Rising Wind<span class="tg aa">Anti-air</span><small>High. 2 hits. 13F · −15 guarded · launches. Anti-air: it has armor against jump attacks and overheads, so it wins against them.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Grass Reap<small>Low. 3 hits. 9F · −15 guarded · +1 on hit.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Thrust<span class="tg ovh">Overhead</span><small>Overhead. 2 hits. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Air Reap<span class="tg ovh">Overhead</span><small>Overhead. 2 hits. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Helm Splitter<span class="tg ovh">Overhead</span><span class="tg aaa">Anti-anti-air</span><small>Overhead. 3 hits. 11F · +5 guarded · +12 on hit. Anti-anti-air: anti-air armor does not stop it, so it wins against the anti-airs.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Air Sweep<span class="tg ovh">Overhead</span><small>Overhead. 3 hits. 12F · +6 guarded · +14 on hit.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>First Form: Running Bonfire<small>Mid. 3 hits. 22F · travels 380 px · −2 guarded · +2 on hit.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Second Form: Drawn Fire<small>Mid. 3 hits. 22F · moves about 260 px · −20 guarded · knockdown.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Third Form: Layered Flames<small>Mid. 5 hits. 16F · moves about 120 px · −16 guarded · knockdown.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Fourth Form: Creeping Fire<small>Low. 4 hits. 18F · moves about 220 px · −20 guarded · knockdown.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Fifth Form: Fire Pillar<span class="tg aa">Anti-air</span><small>High. 5 hits. 14F · −28 guarded · launches. Anti-air: it has armor against jump attacks and overheads, so it wins against them.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Sixth Form: Lantern Return<small>Mid. 3 hits. 6F.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Seventh Form: Bonfire Moon<small>Mid. 6 hits. 14F · −18 guarded · knockdown.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Eighth Form: Lingering Ember<small>Mid. 3 hits. 16F · moves about 100 px · −14 guarded · knockdown.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Ninth Form: Leaping Spark<small>Mid. 5 hits. 22F · moves about 110 px · −22 guarded · launches.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Tenth Form: Dripping Fire<span class="tg ovh">Overhead</span><span class="tg aaa">Anti-anti-air</span><small>Overhead. 4 hits. 11F · −12 guarded · knockdown. Anti-anti-air: anti-air armor does not stop it, so it wins against the anti-airs.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Eleventh Form: Spark Turn<span class="tg ovh">Overhead</span><small>Overhead. 3 hits. 15F · −9 guarded · bounces them.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr class="super"><td>Lv2: Final Form: Thousand Lanterns (2 bars)<small>9 hits. 7F · moves about 200 px · −20 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: Final Form: Thousand Lanterns (air) (2 bars)<small>7 hits. 7F · −18 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: Secret Art: Twelve Lanterns (3 bars)<small>12 hits. 9F · moves about 220 px · −40 guarded · launches.</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Secret Art: Twelve Lanterns (air) (3 bars)<small>12 hits. 9F · −40 guarded · launches.</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv1: Flame Mantle (1 bar)<small>Power-up. The gathering is long and unguarded (about 48F): a hit stops it. Lasts 10 seconds.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Desperation Tackle (35% guard meter)<small>Mid. 16F · 0 guarded (not minus) · launches. Costs guard meter, not MP. Armor from its first frame to the end of its hit: it takes a blow and keeps going. Can be thrown out of any recovery (a whiffed or guarded attack, a landing, a walk or a dash), but not out of hit-stun or guard-stun. It runs up to 280 px at one steady speed, however far they are (the further, the later it comes out), with little recovery after.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in like → → + U, then seizes and throws: 150 damage, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush or the reach stops it. Press both punches together; it takes over a punch that has just started.</small></td><td class="cmd">U + I</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is still coming out. On hit they always connect; guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Thrust and Rising Cut<small>Tip Thrust › Rising Cut. High. 4 hits. 8F · −10 guarded · launches.</small></td><td class="cmd">U, I</td></tr>
          <tr><td>Double Reap<small>Shin Reap › Through Cut. Mid. 5 hits. 7F · −12 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Kesa and Return<small>Kesa Cut › Reverse Kesa. Mid. 6 hits. 11F · −12 guarded · knockdown.</small></td><td class="cmd">I, I</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). A hit gives you 60% of its damage in MP (them 40%); a guarded hit 8% (them 12%). Supers cost whole bars.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U and ↓ + J cancel into any technique (on hit or guard) or a super (on hit). Jump attacks cancel into an air technique on hit.</p>
      <p class="note"><b>Highs and crouching.</b> High normals and strings pass over a crouching fighter; techniques and supers can’t be ducked.</p>
    </article>
    <article class="card kagu" data-tab="kagu" data-lang="ja" hidden>
      <h2>カグラ<span>流浪の侍</span></h2>
      <p class="blurb">緋灯流（ひとうりゅう）の流浪の剣士。刀と炎で戦い、攻撃はすべて刀。斬撃はどれも2〜3回当たる（ダメージは一太刀ぶん）。攻撃を7ヒットさせると（斬撃1回で2〜3ヒット）刀が自動で炎に包まれる（足元の灯が3つ点灯）：次に相手に触れた刀の技は、ガードされても+10F、ヒット時は+7F・ダメージ1.25倍。使うと炎は消え、数え直しになる。必殺技は壱ノ型から拾壱ノ型まで、斬り方がすべて違う。超必殺技は相手の周りに炎の灯籠をともし、最後に咲かせる。P+Kで10秒間「焔纏い」：刃が燃え、当たった相手を3秒間炎上させる（0.3秒ごとに1ダメージ・倒しきらない）。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>切先突き<small>上段。2ヒット。発生8F · ガード時−2 · ヒット時0。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>脛薙ぎ<small>中段。2ヒット。発生7F · ガード時−3 · ヒット時0。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>袈裟斬り<small>中段。3ヒット。発生11F · ガード時−10 · ヒット時0。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>胴薙ぎ<small>中段。3ヒット。発生9F · ガード時−6 · ヒット時+1。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>下段突き<small>下段。2ヒット。発生9F · ガード時−7 · ヒット時+1。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>足元斬り<small>下段。2ヒット。発生10F · ガード時−9 · ヒット時+1。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>逆風<span class="tg aa">対空</span><small>上段。2ヒット。発生13F · ガード時−15 · 打ち上げ。 対空：空中攻撃と頭上段にアーマーで勝つ。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>草薙ぎ<small>下段。3ヒット。発生9F · ガード時−15 · ヒット時+1。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中突き<span class="tg ovh">頭上段</span><small>頭上段。2ヒット。発生8F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 U</td></tr>
          <tr><td>空中薙ぎ<span class="tg ovh">頭上段</span><small>頭上段。2ヒット。発生8F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 J</td></tr>
          <tr><td>兜割り<span class="tg ovh">頭上段</span><span class="tg aaa">対対空</span><small>頭上段。3ヒット。発生11F · ガード時+5 · ヒット時+12。 対対空：対空のアーマーに止められず、対空に勝つ。</small></td><td class="cmd">空中 I</td></tr>
          <tr><td>空中回し斬り<span class="tg ovh">頭上段</span><small>頭上段。3ヒット。発生12F · ガード時+6 · ヒット時+14。</small></td><td class="cmd">空中 K</td></tr>
          <tr><td>壱ノ型 篝火走り<small>中段。3ヒット。発生22F · 射程380px · ガード時−2 · ヒット時+2。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>弐ノ型 抜き火<small>中段。3ヒット。発生22F · 約260px進む · ガード時−20 · ダウン。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>参ノ型 焔重ね<small>中段。5ヒット。発生16F · 約120px進む · ガード時−16 · ダウン。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>肆ノ型 地這い火<small>下段。4ヒット。発生18F · 約220px進む · ガード時−20 · ダウン。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>伍ノ型 立ち火柱<span class="tg aa">対空</span><small>上段。5ヒット。発生14F · ガード時−28 · 打ち上げ。 対空：空中攻撃と頭上段にアーマーで勝つ。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>陸ノ型 灯返し<small>中段。3ヒット。発生6F。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>漆ノ型 篝月<small>中段。6ヒット。発生14F · ガード時−18 · ダウン。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>捌ノ型 残り火<small>中段。3ヒット。発生16F · 約100px進む · ガード時−14 · ダウン。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>玖ノ型 飛び火<small>中段。5ヒット。発生22F · 約110px進む · ガード時−22 · 打ち上げ。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>拾ノ型 火垂れ<span class="tg ovh">頭上段</span><span class="tg aaa">対対空</span><small>頭上段。4ヒット。発生11F · ガード時−12 · ダウン。 対対空：対空のアーマーに止められず、対空に勝つ。</small></td><td class="cmd">空中 → → + I</td></tr>
          <tr><td>拾壱ノ型 火の粉返し<span class="tg ovh">頭上段</span><small>頭上段。3ヒット。発生15F · ガード時−9 · バウンド。</small></td><td class="cmd">空中 ← ← + K</td></tr>
          <tr class="super"><td>Lv2: 終ノ型 千灯万華（2ゲージ）<small>9ヒット。発生7F · 約200px進む · ガード時−20 · ダウン。</small></td><td class="cmd">← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv2: 終ノ型 千灯万華（空中）（2ゲージ）<small>7ヒット。発生7F · ガード時−18 · ダウン。</small></td><td class="cmd">空中 ← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: 奥義 十二灯・緋天巡り（3ゲージ）<small>12ヒット。発生9F · 約220px進む · ガード時−40 · 打ち上げ。</small></td><td class="cmd">→ → + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: 奥義 十二灯・緋天巡り（空中）（3ゲージ）<small>12ヒット。発生9F · ガード時−40 · 打ち上げ。</small></td><td class="cmd">空中 → → + パンチ+キック</td></tr>
          <tr class="super"><td>焔纏い（1ゲージ）<small>パワーアップ。ためは長く無防備（約48F）で、被弾で中断される。10秒間、攻撃のたびに追加の効果。</small></td><td class="cmd">パンチ+キック</td></tr>
          <tr><td>捨て身タックル（ガードゲージ35%）<small>中段。16F・ガード0（不利なし）・ヒット：打ち上げ。MPではなくガードゲージを使う。出始めから攻撃判定の終わりまでアーマー：攻撃を受けても止まらない。どの硬直（空振り・ガードされた後・着地・歩き・ダッシュ）からでも出せる。やられ中・ガード中は出せない。走る速さは距離に関係なく一定で、最大280px。技後の硬直も短い。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ技<small>ガード不能。→ → + U のように踏み込んで掴み、投げる：ダメージ150・ダウン。上段：しゃがみやジャンプで避けられる。アーマーなし：突進中や掴む前に攻撃を当てれば止められる。パンチ2つを同時押し（出たばかりのパンチは掴みに切り替わる）。</small></td><td class="cmd">U + I</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の攻撃が出ている間に次のボタンを押す。ヒットすれば必ずつながる。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>突き・斬り上げ<small>切先突き › 斬り上げ. 上段。4ヒット。発生8F · ガード時−10 · 打ち上げ。</small></td><td class="cmd">U, I</td></tr>
          <tr><td>二段薙ぎ<small>脛薙ぎ › 抜き胴. 中段。5ヒット。発生7F · ガード時−12 · ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>袈裟・逆袈裟<small>袈裟斬り › 逆袈裟. 中段。6ヒット。発生11F · ガード時−12 · ダウン。</small></td><td class="cmd">I, I</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b> 3本（300 MP）。ヒットでダメージの60%（相手は40%）、ガードされると8%（相手は12%）たまる。超必殺技は本数分を消費。</p>
      <p class="note"><b>キャンセル。</b> U・J・I・K・↓+U・↓+Jは必殺技（ヒット・ガード）か超必殺技（ヒット）へキャンセルできる。ジャンプ攻撃は空中必殺技へ。</p>
      <p class="note"><b>上段としゃがみ。</b> 上段の通常技と連続技はしゃがんだ相手の上を空振りする。必殺技と超必殺技はしゃがんでもかわせない。</p>
    </article>
`);
