'use strict';
// Move list: Kagura, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
// Generated from the move table in js/new-fighters.js: names, heights, startup (発生), guard and hit advantage.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card kagu" data-tab="kagu" data-lang="en">
      <h2>KAGURA<span>Wandering Samurai</span></h2>
      <p class="blurb">A wandering swordsman of the Hitō style: a katana and fire. Every attack is the blade, and no two cuts move alike. His techniques are eleven numbered forms; the supers hang lanterns of fire round the enemy and burst them. P + K is the Flame Mantle for ten seconds: the blade burns, and every blow that lands leaves them burning for 3 seconds (1 HP every 0.3 s, never lethal).</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Tip Thrust<small>High. 8F · 0 guarded · +2 on hit.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Shin Reap<small>Mid. 7F · −1 guarded · +2 on hit.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Kesa Cut<small>Mid. 11F · −7 guarded · +3 on hit.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Body Reap<small>Mid. 9F · −3 guarded · +4 on hit.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Low Thrust<small>Low. 9F · −5 guarded · +3 on hit.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Foot Cut<small>Low. 10F · −7 guarded · +3 on hit.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Rising Wind<small>High. 13F · −11 guarded · launches.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Grass Reap<small>Low. 9F · −11 guarded · +5 on hit.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Thrust<small>Mid. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Air Reap<small>Mid. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Helm Splitter<small>Mid. 11F · +5 guarded · +12 on hit.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Air Sweep<small>Mid. 12F · +6 guarded · +14 on hit.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>First Form: Running Bonfire<small>Mid. 22F · travels 380 px · +2 guarded · +6 on hit.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Second Form: Drawn Fire<small>Mid. 22F · moves about 260 px · −14 guarded · knockdown.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Third Form: Layered Flames<small>Mid. 2 hits. 16F · moves about 120 px · −12 guarded · knockdown.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Fourth Form: Creeping Fire<small>Low. 18F · moves about 220 px · −14 guarded · knockdown.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Fifth Form: Fire Pillar<small>High. 14F · −22 guarded · launches.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Sixth Form: Lantern Return<small>Mid. 6F.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Seventh Form: Bonfire Moon<small>Mid. 2 hits. 14F · −14 guarded · knockdown.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Eighth Form: Lingering Ember<small>Mid. 16F · moves about 100 px · −10 guarded · knockdown.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Ninth Form: Leaping Spark<small>Mid. 2 hits. 22F · moves about 110 px · −16 guarded · launches.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Tenth Form: Dripping Fire<small>Mid. 2 hits. 11F · −8 guarded · knockdown.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Eleventh Form: Spark Turn<small>Mid. 2 hits. 15F · −5 guarded · bounces them.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr class="super"><td>Lv2: Final Form: Thousand Lanterns (2 bars)<small>5 hits. 7F · moves about 200 px · −20 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: Final Form: Thousand Lanterns (air) (2 bars)<small>4 hits. 7F · −18 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: Secret Art: Twelve Lanterns (3 bars)<small>12 hits. 9F · moves about 220 px · −40 guarded · launches.</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Secret Art: Twelve Lanterns (air) (3 bars)<small>12 hits. 9F · −40 guarded · launches.</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv1: Flame Mantle (1 bar)<small>Power-up. The gathering is long and unguarded (about 48F): a hit stops it. Lasts 10 seconds.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Hilt Ram — the Desperation Tackle (35% guard meter)<small>Mid. 16F · 0 guarded (not minus) · launches. Costs guard meter, not MP. Armor from its first frame to the end of its hit: it takes a blow and keeps going. Can be thrown out of any recovery (a whiffed or guarded attack, a landing, a walk or a dash), but not out of hit-stun or guard-stun. It runs up to 280 px at one steady speed, however far they are (the further, the later it comes out), with little recovery after.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is still coming out. On hit they always connect; guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Thrust and Rising Cut<small>Tip Thrust › Rising Cut. High. 2 hits. 8F · −10 guarded · launches.</small></td><td class="cmd">U, I</td></tr>
          <tr><td>Double Reap<small>Shin Reap › Through Cut. Mid. 2 hits. 7F · −12 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Kesa and Return<small>Kesa Cut › Reverse Kesa. Mid. 2 hits. 11F · −12 guarded · knockdown.</small></td><td class="cmd">I, I</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). A hit gives you 60% of its damage in MP (them 40%); a guarded hit 8% (them 12%). Supers cost whole bars.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U and ↓ + J cancel into any technique (on hit or guard) or a super (on hit). Jump attacks cancel into an air technique on hit.</p>
      <p class="note"><b>Highs and crouching.</b> High normals and strings pass over a crouching fighter; techniques and supers can’t be ducked.</p>
    </article>
    <article class="card kagu" data-tab="kagu" data-lang="ja" hidden>
      <h2>カグラ<span>流浪の侍</span></h2>
      <p class="blurb">緋灯流（ひとうりゅう）の流浪の剣士。刀と炎で戦い、攻撃はすべて刀。必殺技は壱ノ型から拾壱ノ型まで、斬り方がすべて違う。超必殺技は相手の周りに炎の灯籠をともし、最後に咲かせる。P+Kで10秒間「焔纏い」：刃が燃え、当たった相手を3秒間炎上させる（0.3秒ごとに1ダメージ・倒しきらない）。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>切先突き<small>上段。発生8F · ガード時0 · ヒット時+2。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>脛薙ぎ<small>中段。発生7F · ガード時−1 · ヒット時+2。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>袈裟斬り<small>中段。発生11F · ガード時−7 · ヒット時+3。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>胴薙ぎ<small>中段。発生9F · ガード時−3 · ヒット時+4。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>下段突き<small>下段。発生9F · ガード時−5 · ヒット時+3。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>足元斬り<small>下段。発生10F · ガード時−7 · ヒット時+3。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>逆風<small>上段。発生13F · ガード時−11 · 打ち上げ。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>草薙ぎ<small>下段。発生9F · ガード時−11 · ヒット時+5。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中突き<small>中段。発生8F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 U</td></tr>
          <tr><td>空中薙ぎ<small>中段。発生8F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 J</td></tr>
          <tr><td>兜割り<small>中段。発生11F · ガード時+5 · ヒット時+12。</small></td><td class="cmd">空中 I</td></tr>
          <tr><td>空中回し斬り<small>中段。発生12F · ガード時+6 · ヒット時+14。</small></td><td class="cmd">空中 K</td></tr>
          <tr><td>壱ノ型 篝火走り<small>中段。発生22F · 射程380px · ガード時+2 · ヒット時+6。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>弐ノ型 抜き火<small>中段。発生22F · 約260px進む · ガード時−14 · ダウン。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>参ノ型 焔重ね<small>中段。2ヒット。発生16F · 約120px進む · ガード時−12 · ダウン。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>肆ノ型 地這い火<small>下段。発生18F · 約220px進む · ガード時−14 · ダウン。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>伍ノ型 立ち火柱<small>上段。発生14F · ガード時−22 · 打ち上げ。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>陸ノ型 灯返し<small>中段。発生6F。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>漆ノ型 篝月<small>中段。2ヒット。発生14F · ガード時−14 · ダウン。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>捌ノ型 残り火<small>中段。発生16F · 約100px進む · ガード時−10 · ダウン。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>玖ノ型 飛び火<small>中段。2ヒット。発生22F · 約110px進む · ガード時−16 · 打ち上げ。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>拾ノ型 火垂れ<small>中段。2ヒット。発生11F · ガード時−8 · ダウン。</small></td><td class="cmd">空中 → → + I</td></tr>
          <tr><td>拾壱ノ型 火の粉返し<small>中段。2ヒット。発生15F · ガード時−5 · バウンド。</small></td><td class="cmd">空中 ← ← + K</td></tr>
          <tr class="super"><td>Lv2: 終ノ型 千灯万華（2ゲージ）<small>5ヒット。発生7F · 約200px進む · ガード時−20 · ダウン。</small></td><td class="cmd">← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv2: 終ノ型 千灯万華（空中）（2ゲージ）<small>4ヒット。発生7F · ガード時−18 · ダウン。</small></td><td class="cmd">空中 ← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: 奥義 十二灯・緋天巡り（3ゲージ）<small>12ヒット。発生9F · 約220px進む · ガード時−40 · 打ち上げ。</small></td><td class="cmd">→ → + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: 奥義 十二灯・緋天巡り（空中）（3ゲージ）<small>12ヒット。発生9F · ガード時−40 · 打ち上げ。</small></td><td class="cmd">空中 → → + パンチ+キック</td></tr>
          <tr class="super"><td>焔纏い（1ゲージ）<small>パワーアップ。ためは長く無防備（約48F）で、被弾で中断される。10秒間、攻撃のたびに追加の効果。</small></td><td class="cmd">パンチ+キック</td></tr>
          <tr><td>柄当て（捨て身タックル・ガードゲージ35%）<small>中段。16F・ガード0（不利なし）・ヒット：打ち上げ。MPではなくガードゲージを使う。出始めから攻撃判定の終わりまでアーマー：攻撃を受けても止まらない。どの硬直（空振り・ガードされた後・着地・歩き・ダッシュ）からでも出せる。やられ中・ガード中は出せない。走る速さは距離に関係なく一定で、最大280px。技後の硬直も短い。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の攻撃が出ている間に次のボタンを押す。ヒットすれば必ずつながる。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>突き・斬り上げ<small>切先突き › 斬り上げ. 上段。2ヒット。発生8F · ガード時−10 · 打ち上げ。</small></td><td class="cmd">U, I</td></tr>
          <tr><td>二段薙ぎ<small>脛薙ぎ › 抜き胴. 中段。2ヒット。発生7F · ガード時−12 · ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>袈裟・逆袈裟<small>袈裟斬り › 逆袈裟. 中段。2ヒット。発生11F · ガード時−12 · ダウン。</small></td><td class="cmd">I, I</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b> 3本（300 MP）。ヒットでダメージの60%（相手は40%）、ガードされると8%（相手は12%）たまる。超必殺技は本数分を消費。</p>
      <p class="note"><b>キャンセル。</b> U・J・I・K・↓+U・↓+Jは必殺技（ヒット・ガード）か超必殺技（ヒット）へキャンセルできる。ジャンプ攻撃は空中必殺技へ。</p>
      <p class="note"><b>上段としゃがみ。</b> 上段の通常技と連続技はしゃがんだ相手の上を空振りする。必殺技と超必殺技はしゃがんでもかわせない。</p>
    </article>
`);
