'use strict';
// Move list: Mirai, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
// Generated from the move table in js/new-fighters.js: names, heights, startup (発生), guard and hit advantage.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card mirai" data-tab="mirai" data-lang="en">
      <h2>MIRAI<span>Gadget Girl</span></h2>
      <p class="blurb">A gadget girl: spring fists and blasters in the gauntlets, jets in the boots and the pack, wind from her palms. Jets burn orange, wind is white-blue, the blaster is pink. → → moves are rushes on her arm and leg jets; ← ← moves are gadgets. She steers in the air at all times (no air dash). Three hearts sit under her life bar: while she is attacking in the air, a heart takes the next blow that would hit her (an anti-air, a shot) and her attack goes on. Throws and supers go through; one heart covers 12 frames. A heart comes back every 6.5 seconds, but only while she is not being attacked (a hit or a guard stops the clock for one second). Her air techniques leave her in the air: after one hits she can cancel into the next, up to six in one jump (eight in Full Boost). Her gadgets land two or three times each (for the damage of one blow). She takes about 18% more damage (850 HP). P + K is Full Boost for twenty seconds: wings of light, her jumps go about 1.35x as far and 1.15x as high, a heart comes back every 3.5 seconds, +10% damage.</p>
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
          <tr><td>Air Baton<span class="tg ovh">Overhead</span><small>Overhead. 2 hits. 6F · +2 guarded · +10 on hit.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Air Heel<span class="tg ovh">Overhead</span><small>Overhead. 2 hits. 6F · +2 guarded · +10 on hit.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Jet Dive<span class="tg ovh">Overhead</span><small>Overhead. 3 hits. 9F · +5 guarded · +12 on hit.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Rocket Stomp<span class="tg ovh">Overhead</span><small>Overhead. 2 hits. 10F · +6 guarded · +14 on hit.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>Pocket Rocket<small>Mid. 18F · travels 400 px · +2 guarded · +6 on hit.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Jet Knuckle<small>Mid. 14F · rushes about 200 px on the arm jet · −6 guarded · knockdown. Hit, guarded or missed, she springs back up into the air.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Gatling Nail<small>Mid. 5 hits. 12F · −12 guarded · knockdown. Hit, guarded or missed, she springs back up into the air.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Rocket Kick<small>Mid. 3 hits. 14F · moves about 340 px, flat out (her hurt box is low: a high passes over) · −12 guarded · knockdown. Hit, guarded or missed, she springs back up into the air.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Sky Lift<span class="tg aa">Anti-air</span><small>High. 3 hits. 12F · −22 guarded · launches. Anti-air: it has armor against jump attacks and overheads, so it wins against them.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Holo Shield<small>Mid. 2 hits. 6F.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Typhoon Core<small>Mid. 3 hits. 26F · travels 350 px · +6 guarded · stuns.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Drone Launcher<small>Mid. 2 hits. 16F · travels 380 px · −6 guarded · stuns.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Propeller Kick<small>Mid. 5 hits. 16F · −16 guarded · launches. Hit, guarded or missed, she springs back up into the air.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Meteor Punch<span class="tg ovh">Overhead</span><span class="tg aaa">Anti-anti-air</span><small>Overhead. 3 hits. 9F · she drops STRAIGHT DOWN on a fist: the heavy slam, unlike the flat Jet Rush · −8 guarded · knockdown. Hit, guarded or missed, she springs back up into the air. Cancels into an air technique on hit. Anti-anti-air: anti-air armor does not stop it, so it wins against the anti-airs.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Loop Boost<span class="tg ovh">Overhead</span><small>Overhead, then mid. 2 hits. 14F · she somersaults OVER them and lands behind: the heel comes from above, then she kicks back at them · −8 guarded · bounces them. Cancels into an air technique on hit.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr><td>Jet Rush<span class="tg ovh">Overhead</span><small>Overhead. 2 hits. 8F · a long flat rush (about 200 px) that comes down to their height on the way · −6 guarded. Cancels into an air technique on hit.</small></td><td class="cmd">→ → + U in the air</td></tr>
          <tr><td>Jet Heel Dive<span class="tg ovh">Overhead</span><span class="tg aaa">Anti-anti-air</span><small>Overhead. 2 hits. 10F · a somersault, then she steers over them and drops straight down on the heel jet · −6 guarded. Hit, guarded or missed, she springs back up. Cancels into an air technique on hit. Anti-anti-air: anti-air armor does not stop it, so it wins against the anti-airs.</small></td><td class="cmd">→ → + J in the air</td></tr>
          <tr><td>Air Sky Lift<span class="tg ovh">Overhead</span><span class="tg aa">Anti-air</span><small>Overhead. 11F · she climbs about 100 px straight up on the jets, kicking: for carrying a launched or airborne opponent higher · −16 guarded · launches. Cancels into an air technique on hit. Anti-air: it has armor against jump attacks and overheads, so it wins against them.</small></td><td class="cmd">→ → + K in the air</td></tr>
          <tr><td>Air Typhoon Core<small>Mid. 14F · she stops in the air and fires ONE whirlwind down at an angle (26 damage) · stuns.</small></td><td class="cmd">← ← + I in the air</td></tr>
          <tr><td>Reverse Jet<span class="tg ovh">Overhead</span><small>Overhead. 10F · the heel first, then the jets throw her about 240 px back: an escape that still hits · −2 guarded. Cancels into an air technique on hit.</small></td><td class="cmd">← ← + J in the air</td></tr>
          <tr><td>Sky Flare<span class="tg ovh">Overhead</span><span class="tg aa">Anti-air</span><small>Overhead. 9F · up and forward: the air anti-air · launches. Cancels into an air technique on hit. Anti-air: it has armor against jump attacks and overheads, so it wins against them.</small></td><td class="cmd">← → + U in the air</td></tr>
          <tr class="super"><td>Lv2: Magical Beam (2 bars)<small>9 hits. 7F · moves about 160 px · −20 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: Magical Beam (air) (2 bars)<small>7 hits. 7F · −18 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: Gadget Full Course (3 bars)<small>12 hits. 8F · moves about 220 px · −40 guarded · launches.</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Gadget Full Course (air) (3 bars)<small>12 hits. 8F · −40 guarded · launches.</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv1: Full Boost (1 bar)<small>Power-up. The gathering is long and unguarded (about 48F): a hit stops it. Lasts 20 seconds: longer, higher jumps, hearts back every 3.5 seconds, +10% damage.</small></td><td class="cmd">Punch + Kick</td></tr>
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
      <p class="blurb">ガジェットで戦う少女。腕にはバネの拳とブラスター、ブーツと背中のパックにジェット、手のひらから風。ジェットはオレンジの炎、風は白と水色、ブラスターはピンクの光。→→の技は腕や脚のジェットで突っ込む技、←←の技はガジェットを使う技。空中ではいつでも動きを操作できる（エアダッシュはなし）。体力バーの下に3つのハートがあり、空中で攻撃している最中に受けた攻撃（対空・飛び道具）をハート1つで1回無効にして、攻撃を続ける。投げと超必殺技は貫通し、ハート1つで12フレームぶんをかばう。ハートは6.5秒で1つ回復するが、攻撃を受けていないあいだだけ（被弾・ガードの後は1秒止まる）。空中技は終わっても空中に残り、ヒットすれば次の空中技へキャンセルできる（1回のジャンプで6回まで、フルブースト中は8回）。ガジェットはどれも2〜3回当たる（ダメージは一撃ぶん）。体力は850相当（受けるダメージ約1.18倍）。P+Kで20秒間「フルブースト」：光の翼が出て、ジャンプが約1.35倍遠く・約1.15倍高くなり、ハートが3.5秒で1つ回復し、ダメージ+10%。</p>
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
          <tr><td>エアバトン<span class="tg ovh">頭上段</span><small>頭上段。2ヒット。発生6F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 U</td></tr>
          <tr><td>エアヒール<span class="tg ovh">頭上段</span><small>頭上段。2ヒット。発生6F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 J</td></tr>
          <tr><td>ジェットダイブ<span class="tg ovh">頭上段</span><small>頭上段。3ヒット。発生9F · ガード時+5 · ヒット時+12。</small></td><td class="cmd">空中 I</td></tr>
          <tr><td>ロケットストンプ<span class="tg ovh">頭上段</span><small>頭上段。2ヒット。発生10F · ガード時+6 · ヒット時+14。</small></td><td class="cmd">空中 K</td></tr>
          <tr><td>ポケットロケット<small>中段。発生18F · 射程400px · ガード時+2 · ヒット時+6。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>ジェットナックル<small>中段。発生14F · 腕のジェットで約200px突進 · ガード時−6 · ダウン。 ヒット・ガード・空振りのどれでも空中に跳び上がる。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>ガトリング・ネイル<small>中段。5ヒット。発生12F · ガード時−12 · ダウン。 ヒット・ガード・空振りのどれでも空中に跳び上がる。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>ロケットキック<small>中段。3ヒット。発生14F · 低い姿勢で約340px進む（上段は上を通過） · ガード時−12 · ダウン。 ヒット・ガード・空振りのどれでも空中に跳び上がる。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>スカイリフト<span class="tg aa">対空</span><small>上段。3ヒット。発生12F · ガード時−22 · 打ち上げ。 対空：空中攻撃と頭上段にアーマーで勝つ。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>ホロシールド<small>中段。2ヒット。発生6F。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>タイフーンコア<small>中段。3ヒット。発生26F · 射程350px · ガード時+6 · スタン。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>ドローン射出<small>中段。2ヒット。発生16F · 射程380px · ガード時−6 · スタン。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>プロペラキック<small>中段。5ヒット。発生16F · ガード時−16 · 打ち上げ。 ヒット・ガード・空振りのどれでも空中に跳び上がる。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>メテオパンチ<span class="tg ovh">頭上段</span><span class="tg aaa">対対空</span><small>頭上段。3ヒット。発生9F · 真下へ拳で叩きつける重い一撃（横に進むジェットラッシュとは別物） · ガード時−8 · ダウン。ヒットかガードで空中に跳ね返る。ヒットすれば空中技へキャンセル可。 対対空：対空のアーマーに止められず、対空に勝つ。</small></td><td class="cmd">空中 → → + I</td></tr>
          <tr><td>ループブースト<span class="tg ovh">頭上段</span><small>上段→中段。2ヒット。発生14F · 相手の頭上を宙返りで越えて背後に着地する。上からかかと、そのあと振り向いて背中へ蹴る · ガード時−8 · 相手が跳ねる。ヒットすれば空中技へキャンセル可。</small></td><td class="cmd">空中 ← ← + K</td></tr>
          <tr><td>ジェットラッシュ<span class="tg ovh">頭上段</span><small>頭上段。2ヒット。発生8F · 約200px飛ぶ長い水平の突進。飛びながら相手の高さまで降りてくる · ガード時−6。ヒットすれば空中技へキャンセル可。</small></td><td class="cmd">空中 → → + U</td></tr>
          <tr><td>ジェットヒールダイブ<span class="tg ovh">頭上段</span><span class="tg aaa">対対空</span><small>頭上段。2ヒット。発生10F · 宙返りのあと、相手の上へ寄ってからかかとのジェットで真下に急降下 · ガード時−6。ヒット・ガード・空振りのどれでも空中に跳ね返る。ヒットすれば空中技へキャンセル可。 対対空：対空のアーマーに止められず、対空に勝つ。</small></td><td class="cmd">空中 → → + J</td></tr>
          <tr><td>空中スカイリフト<span class="tg ovh">頭上段</span><span class="tg aa">対空</span><small>頭上段。発生11F · ジェットで約100px真上へ昇りながら蹴り上げる。打ち上げた相手・空中の相手をさらに高く運ぶ用 · ガード時−16 · 打ち上げ。ヒットすれば空中技へキャンセル可。 対空：空中攻撃と頭上段にアーマーで勝つ。</small></td><td class="cmd">空中 → → + K</td></tr>
          <tr><td>空中タイフーンコア<small>中段。発生14F · 空中でぴたりと止まり、風の渦を1つ、斜め下へ撃つ（26ダメージ） · 気絶。</small></td><td class="cmd">空中 ← ← + I</td></tr>
          <tr><td>リバースジェット<span class="tg ovh">頭上段</span><small>頭上段。発生10F · 先にかかとで蹴り、そのあとジェットで約240px後ろへ飛ぶ。逃げながら当てる技 · ガード時−2。ヒットすれば空中技へキャンセル可。</small></td><td class="cmd">空中 ← ← + J</td></tr>
          <tr><td>スカイフレア<span class="tg ovh">頭上段</span><span class="tg aa">対空</span><small>頭上段。発生9F · 前上方への空中対空 · 打ち上げ。ヒットすれば空中技へキャンセル可。 対空：空中攻撃と頭上段にアーマーで勝つ。</small></td><td class="cmd">空中 ← → + U</td></tr>
          <tr class="super"><td>Lv2: 魔法少女ビーム（2ゲージ）<small>9ヒット。発生7F · 約160px進む · ガード時−20 · ダウン。</small></td><td class="cmd">← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv2: 魔法少女ビーム（空中）（2ゲージ）<small>7ヒット。発生7F · ガード時−18 · ダウン。</small></td><td class="cmd">空中 ← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: ガジェット・フルコース（3ゲージ）<small>12ヒット。発生8F · 約220px進む · ガード時−40 · 打ち上げ。</small></td><td class="cmd">→ → + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: ガジェット・フルコース（空中）（3ゲージ）<small>12ヒット。発生8F · ガード時−40 · 打ち上げ。</small></td><td class="cmd">空中 → → + パンチ+キック</td></tr>
          <tr class="super"><td>フルブースト（1ゲージ）<small>パワーアップ。ためは長く無防備（約48F）で、被弾で中断される。20秒間：ジャンプが遠く・高くなり、ハートが3.5秒で1つ回復し、ダメージ+10%。</small></td><td class="cmd">パンチ+キック</td></tr>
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
