'use strict';
// Move list: Mirai, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
// Generated from the move table in js/new-fighters.js: names, heights, startup (発生), guard and hit advantage.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card mirai" data-tab="mirai" data-lang="en">
      <h2>MIRAI<span>Gadget Girl</span></h2>
      <p class="blurb">A gadget girl: spring fists and blasters in the gauntlets, jets in the boots and the pack, wind from her palms. Jets burn orange, wind is white-blue, the blaster is pink. She can steer in the air and air-dash (double-tap → → or ← ← in the air; 25 battery, once per jump). Steering drains the battery, the floor recharges it. Her gadgets land two or three times each (for the damage of one blow). Every hit that connects lights a heart over her head; at three hearts the next gadget that touches them is stronger: x1.2 damage, and 8 frames better when guarded. Then the hearts go out and the count starts again. She takes about 18% more damage (850 HP). P + K is Full Boost for ten seconds: wings of light, unlimited battery and air dashes, +10% damage.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Clockwork Punch<small>High. 2 hits. 6F · 0 guarded · +2 on hit.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Jet Heel<small>Mid. 2 hits. 5F · −1 guarded · +2 on hit.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Laser Baton<small>Mid. 2 hits. 9F · −7 guarded · +3 on hit.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Roller Kick<small>Mid. 3 hits. 7F · −3 guarded · +4 on hit.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Mini Drone<small>Low. 2 hits. 7F · −5 guarded · +3 on hit.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Ankle Snap<small>Low. 2 hits. 8F · −7 guarded · +3 on hit.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Heart Balloon<small>High. 2 hits. 11F · −11 guarded · launches.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Jet Slide<small>Low. 3 hits. 7F · −11 guarded · +5 on hit.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Baton<small>Mid. 2 hits. 6F · +2 guarded · +10 on hit.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Air Heel<small>Mid. 2 hits. 6F · +2 guarded · +10 on hit.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Jet Dive<small>Mid. 3 hits. 9F · +5 guarded · +12 on hit.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Rocket Stomp<small>Mid. 2 hits. 10F · +6 guarded · +14 on hit.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>Pocket Rocket<small>Mid. 18F · travels 400 px · +2 guarded · +6 on hit.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Heart Beam<small>Mid. 3 hits. 14F · travels 420 px · −4 guarded · knockdown.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Gatling Nail<small>Mid. 5 hits. 12F · −12 guarded · knockdown.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Rocket Kick<small>Mid. 3 hits. 14F · moves about 340 px · −12 guarded · knockdown.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Sky Lift<small>High. 3 hits. 12F · −22 guarded · launches.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Holo Shield<small>Mid. 2 hits. 6F.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Typhoon Core<small>Mid. 3 hits. 26F · travels 350 px · +6 guarded · stuns.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Reverse Thruster<small>Mid. 2 hits. 16F · moves about 140 px · −10 guarded · knockdown.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Propeller Kick<small>Mid. 5 hits. 16F · −16 guarded · launches.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Meteor Punch<small>Mid. 3 hits. 9F · −8 guarded · knockdown.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Loop Boost<small>Mid. 3 hits. 15F · −5 guarded · bounces them.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr class="super"><td>Lv2: Magical Beam (2 bars)<small>9 hits. 7F · moves about 160 px · −20 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: Magical Beam (air) (2 bars)<small>7 hits. 7F · −18 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: Gadget Full Course (3 bars)<small>12 hits. 8F · moves about 220 px · −40 guarded · launches.</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Gadget Full Course (air) (3 bars)<small>12 hits. 8F · −40 guarded · launches.</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv1: Full Boost (1 bar)<small>Power-up. The gathering is long and unguarded (about 48F): a hit stops it. Lasts 10 seconds.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Desperation Tackle (35% guard meter)<small>Mid. 16F · 0 guarded (not minus) · launches. Costs guard meter, not MP. Armor from its first frame to the end of its hit: it takes a blow and keeps going. Can be thrown out of any recovery (a whiffed or guarded attack, a landing, a walk or a dash), but not out of hit-stun or guard-stun. It runs up to 280 px at one steady speed, however far they are (the further, the later it comes out), with little recovery after.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in like → → + U, then seizes and throws: 150 damage, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush or the reach stops it. Press both punches together; it takes over a punch that has just started.</small></td><td class="cmd">U + I</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is still coming out. On hit they always connect; guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Clockwork and Updraft<small>Clockwork Punch › Updraft Burst. High. 4 hits. 6F · −10 guarded · launches.</small></td><td class="cmd">U, I</td></tr>
          <tr><td>Heel and Booster<small>Jet Heel › Booster Finish. Mid. 4 hits. 5F · −12 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Triple Clockwork<small>Clockwork Punch › Clockwork Punch 2 › Twin Blaster. High. 7 hits. 6F · −9 guarded · knockdown.</small></td><td class="cmd">U, U, U</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). A hit gives you 60% of its damage in MP (them 40%); a guarded hit 8% (them 12%). Supers cost whole bars.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U and ↓ + J cancel into any technique (on hit or guard) or a super (on hit). Jump attacks cancel into an air technique on hit.</p>
      <p class="note"><b>Highs and crouching.</b> High normals and strings pass over a crouching fighter; techniques and supers can’t be ducked.</p>
    </article>
    <article class="card mirai" data-tab="mirai" data-lang="ja" hidden>
      <h2>ミライ<span>ガジェット少女</span></h2>
      <p class="blurb">ガジェットで戦う少女。腕にはバネの拳とブラスター、ブーツと背中のパックにジェット、手のひらから風。ジェットはオレンジの炎、風は白と水色、ブラスターはピンクの光。空中で動きを操作でき、エアダッシュ（空中で→→か←←・電池25・1ジャンプに1回）もできる。動かすと電池が減り、地面で回復する。ガジェットはどれも2〜3回当たる（ダメージは一撃ぶん）。技が当たるたびに頭上のハートが点灯し、3つそろうと次に相手に触れたガジェットは強くなる（ダメージ1.2倍・ガードされても+8F）。使うとハートは消え、数え直し。体力は850相当（受けるダメージ約1.18倍）。P+Kで10秒間「フルブースト」：光の翼が出て、電池・エアダッシュ無制限、ダメージ1割増し。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>ゼンマイパンチ<small>上段。2ヒット。発生6F · ガード時0 · ヒット時+2。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>ジェットヒール<small>中段。2ヒット。発生5F · ガード時−1 · ヒット時+2。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>レーザーバトン<small>中段。2ヒット。発生9F · ガード時−7 · ヒット時+3。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>ローラーキック<small>中段。3ヒット。発生7F · ガード時−3 · ヒット時+4。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>ミニドローン<small>下段。2ヒット。発生7F · ガード時−5 · ヒット時+3。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>足元スナップ<small>下段。2ヒット。発生8F · ガード時−7 · ヒット時+3。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>ハートバルーン<small>上段。2ヒット。発生11F · ガード時−11 · 打ち上げ。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>ジェットスライド<small>下段。3ヒット。発生7F · ガード時−11 · ヒット時+5。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>エアバトン<small>中段。2ヒット。発生6F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 U</td></tr>
          <tr><td>エアヒール<small>中段。2ヒット。発生6F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 J</td></tr>
          <tr><td>ジェットダイブ<small>中段。3ヒット。発生9F · ガード時+5 · ヒット時+12。</small></td><td class="cmd">空中 I</td></tr>
          <tr><td>ロケットストンプ<small>中段。2ヒット。発生10F · ガード時+6 · ヒット時+14。</small></td><td class="cmd">空中 K</td></tr>
          <tr><td>ポケットロケット<small>中段。発生18F · 射程400px · ガード時+2 · ヒット時+6。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>ハートビーム<small>中段。3ヒット。発生14F · 射程420px · ガード時−4 · ダウン。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>ガトリング・ネイル<small>中段。5ヒット。発生12F · ガード時−12 · ダウン。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>ロケットキック<small>中段。3ヒット。発生14F · 約340px進む · ガード時−12 · ダウン。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>スカイリフト<small>上段。3ヒット。発生12F · ガード時−22 · 打ち上げ。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>ホロシールド<small>中段。2ヒット。発生6F。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>タイフーンコア<small>中段。3ヒット。発生26F · 射程350px · ガード時+6 · スタン。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>リバーススラスター<small>中段。2ヒット。発生16F · 約140px進む · ガード時−10 · ダウン。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>プロペラキック<small>中段。5ヒット。発生16F · ガード時−16 · 打ち上げ。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>メテオパンチ<small>中段。3ヒット。発生9F · ガード時−8 · ダウン。</small></td><td class="cmd">空中 → → + I</td></tr>
          <tr><td>ループブースト<small>中段。3ヒット。発生15F · ガード時−5 · バウンド。</small></td><td class="cmd">空中 ← ← + K</td></tr>
          <tr class="super"><td>Lv2: 魔法少女ビーム（2ゲージ）<small>9ヒット。発生7F · 約160px進む · ガード時−20 · ダウン。</small></td><td class="cmd">← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv2: 魔法少女ビーム（空中）（2ゲージ）<small>7ヒット。発生7F · ガード時−18 · ダウン。</small></td><td class="cmd">空中 ← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: ガジェット・フルコース（3ゲージ）<small>12ヒット。発生8F · 約220px進む · ガード時−40 · 打ち上げ。</small></td><td class="cmd">→ → + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: ガジェット・フルコース（空中）（3ゲージ）<small>12ヒット。発生8F · ガード時−40 · 打ち上げ。</small></td><td class="cmd">空中 → → + パンチ+キック</td></tr>
          <tr class="super"><td>フルブースト（1ゲージ）<small>パワーアップ。ためは長く無防備（約48F）で、被弾で中断される。10秒間、攻撃のたびに追加の効果。</small></td><td class="cmd">パンチ+キック</td></tr>
          <tr><td>捨て身タックル（ガードゲージ35%）<small>中段。16F・ガード0（不利なし）・ヒット：打ち上げ。MPではなくガードゲージを使う。出始めから攻撃判定の終わりまでアーマー：攻撃を受けても止まらない。どの硬直（空振り・ガードされた後・着地・歩き・ダッシュ）からでも出せる。やられ中・ガード中は出せない。走る速さは距離に関係なく一定で、最大280px。技後の硬直も短い。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ技<small>ガード不能。→ → + U のように踏み込んで掴み、投げる：ダメージ150・ダウン。上段：しゃがみやジャンプで避けられる。アーマーなし：突進中や掴む前に攻撃を当てれば止められる。パンチ2つを同時押し（出たばかりのパンチは掴みに切り替わる）。</small></td><td class="cmd">U + I</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の攻撃が出ている間に次のボタンを押す。ヒットすれば必ずつながる。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>ゼンマイ・アップドラフト<small>ゼンマイパンチ › アップドラフト弾. 上段。4ヒット。発生6F · ガード時−10 · 打ち上げ。</small></td><td class="cmd">U, I</td></tr>
          <tr><td>ヒール・ブースター<small>ジェットヒール › ブースターフィニッシュ. 中段。4ヒット。発生5F · ガード時−12 · ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>三連ゼンマイ<small>ゼンマイパンチ › ゼンマイパンチ二 › ツインブラスター. 上段。7ヒット。発生6F · ガード時−9 · ダウン。</small></td><td class="cmd">U, U, U</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b> 3本（300 MP）。ヒットでダメージの60%（相手は40%）、ガードされると8%（相手は12%）たまる。超必殺技は本数分を消費。</p>
      <p class="note"><b>キャンセル。</b> U・J・I・K・↓+U・↓+Jは必殺技（ヒット・ガード）か超必殺技（ヒット）へキャンセルできる。ジャンプ攻撃は空中必殺技へ。</p>
      <p class="note"><b>上段としゃがみ。</b> 上段の通常技と連続技はしゃがんだ相手の上を空振りする。必殺技と超必殺技はしゃがんでもかわせない。</p>
    </article>
`);
