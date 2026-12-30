'use strict';
// Move list: Mirai, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
// Generated from the move table in js/new-fighters.js: names, heights, startup (発生), guard and hit advantage.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card mirai" data-tab="mirai" data-lang="en">
      <h2>MIRAI<span>Gadget Girl</span></h2>
      <p class="blurb">A gadget girl: spring fists and blasters in the gauntlets, jets in the boots and the pack, wind from her palms. Jets burn orange, wind is white-blue, the blaster is pink. → → moves are rushes on her arm and leg jets; ← ← moves are gadgets. She steers in the air at all times (no air dash). Every attack she makes in the air has armor (v1.7.14, the hearts are gone): the first hit that lands on her during the blow is absorbed (it hurts, but the attack goes on) and costs guard meter; with the guard meter empty there is no armor. Her air techniques also take 20 guard meter to use. Throws and supers go through. Her air techniques leave her in the air: after one hits she can cancel into the next, up to six in one jump (eight in Full Boost). Her gadgets land two or three times each (for the damage of one blow). She takes about 18% more damage (850 HP). P + K is Full Boost for twenty seconds: wings of light, her jumps go about 1.35x as far and 1.15x as high, a heart comes back every 6.5 seconds, +10% damage.</p>
      <p class="note"><b>Armor (v1.7.14).</b> Jet Knuckle has armor from frame 6 to the end of its active frames: it absorbs a hit (it hurts, but the move keeps going; the armor lasts 8 frames longer than the active frames, v1.7.14) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 20 guard meter, and it cannot be used with the guard meter empty or below 20. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>Air.</b> Every attack made in the air is invincible, but anti-air blows and armored attacks beat it. An air technique that hits can go on into another one (each once per jump). Missed or guarded, she falls and needs 15F after landing.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Clockwork Punch<small>High. 2 hits. 9F · −6 guarded · +2 on hit.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Jet Heel<small>High. 2 hits. 9F · −6 guarded · +2 on hit.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Laser Baton<small>High. 2 hits. 13F · −7 guarded · +3 on hit.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Roller Kick<small>High. 3 hits. 13F · −6 guarded · +4 on hit.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Mini Drone<small>Low. 2 hits. 9F · −6 guarded · +3 on hit.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Ankle Snap<small>Low. 2 hits. 9F · −7 guarded · +3 on hit.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Heart Balloon<small>High. 2 hits. 13F · −16 guarded · launches.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Jet Slide<small>Low. 3 hits. 13F · −11 guarded · +5 on hit.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Baton<span class="tg ovh">Mid</span><small>Mid. 2 hits. 6F · +2 guarded · +10 on hit.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Air Heel<span class="tg ovh">Mid</span><small>Mid. 2 hits. 6F · +2 guarded · +10 on hit.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Jet Dive<span class="tg ovh">Mid</span><small>Mid. 3 hits. 9F · +5 guarded · +12 on hit.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Rocket Stomp<span class="tg ovh">Mid</span><small>Mid. 2 hits. 10F · +6 guarded · +14 on hit.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>Pocket Rocket<small>High. 18F up close (33F from 300 px away) · travels 400 px · −3 guarded · +6 on hit.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Jet Knuckle<span class="tg arm">Armor</span><small>High. 20F · rushes about 200 px on the arm jet · −16 guarded · −36 on hit. Hit or missed, she springs back up into the air and can act there again 14F later; guarded, she stays on the floor and recovers there.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Gatling Nail<small>High. 5 hits. 19F · −17 guarded · knockdown. Hit or missed, she springs back up into the air and can act there again 18F later; guarded, she stays on the floor and recovers there.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Rocket Kick<small>High. 3 hits. 18F · moves about 340 px, flat out (her hurt box is low: a high passes over) · −13 guarded · −35 on hit. Hit or missed, she springs back up into the air and can act there again 14F later; guarded, she stays on the floor and recovers there.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Jet Charge<span class="tg arm">Armor</span><small>High. 17F · a jet charge along the floor like the air → → + U (about 200 px) · launches them into the air and she rises with them (juggle) · armor from frame 4 (one hit) · 0 recovery after the last hit lands (she is free in the air to follow up) · −33 guarded: she ends up in the air with a heavy minus.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Holo Shield<small>A parry ready on the 8th frame, then 15 frames of window; the counter is High · 2 hits. 37F in all if it catches nothing. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Typhoon Core<small>High. 3 hits. 25F up close (59F from 300 px away) · travels 350 px · −9 guarded · stuns.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Drone Launcher<small>High. 2 hits. 16F up close (41F from 300 px away) · travels 380 px · −11 guarded · stuns.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Propeller Kick<small>High. 5 hits. 18F · −21 guarded · launches. Hit or missed, she springs back up into the air and can act there again 22F later; guarded, she stays on the floor and recovers there.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Air Catch<small>Grab, unblockable. 17F · rushes in like Jet Rush (about 100 px) and takes an airborne OR a grounded opponent in front, carries them up and starts a juggle · NO armor. (Replaces Meteor Punch.) Also a follow-up: → → + I or Punch + Kick right after a connected ← ← + K in the air. All her air attacks are at most −10 on guard and at least +9 on hit (launches and knockdowns excepted). Whiffs on a crouching opponent.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Loop Boost<span class="tg ovh">Mid</span><small>Mid, then high. 2 hits. 14F · she somersaults OVER them and lands behind: the heel comes from above, then she kicks back at them · −8 guarded · bounces them. Cancels into an air technique on hit.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr><td>Jet Rush<span class="tg ovh">Mid</span><small>Mid. 2 hits. 8F · a long flat rush (about 200 px) that comes down to their height on the way · −6 guarded. Cancels into an air technique on hit.</small></td><td class="cmd">→ → + U in the air</td></tr>
          <tr><td>Jet Landing Axe<span class="tg ovh">Mid</span><small>Mid (overhead). Follow-up: press K after Jet Rush hit or was guarded; she dives and strikes on the ground at once · 16F after the press.</small></td><td class="cmd">K after in-air → → + U</td></tr>
          <tr><td>Jet Landing Sweep<span class="tg low">Low</span><small>Low. Follow-up: press I after Jet Rush hit or was guarded; she dives and sweeps at once · 16F after the press.</small></td><td class="cmd">I after in-air → → + U</td></tr>
          <tr><td>Jet Heel Dive<span class="tg ovh">Mid</span><small>Mid. 2 hits. 10F · a somersault, then she steers over them and drops straight down on the heel jet · −6 guarded. On a hit she springs back up and can go on; missed or guarded she has to land first (15F).</small></td><td class="cmd">→ → + J in the air</td></tr>
          <tr><td>Jet Plunge<span class="tg ovh">Mid</span><small>Mid (overhead). 10F · she dives STRAIGHT DOWN on the jets, heels first · about 0 guarded; recovers fast (15F after landing, whiff or guard) · BOUNCES them on a hit (a juggle follow-up).</small></td><td class="cmd">→ → + K in the air</td></tr>
          <tr><td>Air Typhoon Core<small>High. 14F · she stops in the air and fires ONE whirlwind down at an angle (26 damage) · stuns.</small></td><td class="cmd">← ← + I in the air</td></tr>
          <tr><td>Reverse Jet<span class="tg ovh">Mid</span><small>Mid. 10F · the heel first, then the jets throw her about 240 px back: an escape that still hits · −2 guarded. Cancels into an air technique on hit.</small></td><td class="cmd">← ← + J in the air</td></tr>
          <tr><td>Sky Flare<span class="tg ovh">Mid</span><small>Mid. 9F · up and forward: the air anti-air · launches. Cancels into an air technique on hit.</small></td><td class="cmd">← → + U in the air</td></tr>
          <tr class="super"><td>Lv2: Magical Beam (2 bars)<small>9 hits over 120F of active frames. 7F · flies on the pack: a drone strafe, three gadget tosses, then a straight 400 px laser beam finisher · −20 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: Magical Beam (air) (2 bars)<small>11 hits over 120F of active frames. 9F · she catches them in the air, lifts them on the pack, three drones strike from around them, a meteor dive, floor impact, then a landing laser beam (400 px) </small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: Gadget Full Course (3 bars)<small>12 hits over 150F of active frames. About 13F · catches them (rush up to 220 px), rockets up 130 px with them on the pack, dives down together, two boost stomps and a Grand Cyclone launch · −40 guarded · launches.</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Gadget Full Course (air) (3 bars)<small>8 hits over 150F of active frames. 9F · lunges at them, flies through a gate and drops out of a second one above them, supersonic dive to the floor, three dive rushes and a Grand Cyclone launch · −40 guarded · launches.</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv1: Rocket Mallet (1 bar)<span class="tg jmp">Jump over</span><small>An attack for one bar, in place of a power-up. Hits the body. 4 hits, 140 damage in all (a throw does 120); the last one launches, so a combo can follow. 21F after the flash · −20 guarded · reaches about four tenths of the stage. Invincible until its first blow. A jump goes over it; it can be guarded standing or crouching. Inside a combo it does 80 %.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 15–17 from any range up to ~280 px, launches (72 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in like → → + U, then seizes and throws: 120 damage, −40 guard meter, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush or the reach stops it. Press both punches together; it takes over a punch that has just started.</small></td><td class="cmd">U + I</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is still coming out. On hit they always connect; guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Heel and Booster<small>Jet Heel › Booster Finish. High. 4 hits. 9F · −16 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Triple Clockwork<small>Clockwork Punch › Clockwork Punch 2 › Twin Blaster. High. 7 hits. 9F · −16 guarded · knockdown.</small></td><td class="cmd">U, U, U</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). A hit gives you 60% of its damage in MP (them 40%); a guarded hit 8% (them 12%). Supers cost whole bars.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U and ↓ + J cancel into any technique (on hit or guard) or a super (on hit). Jump attacks cancel into an air technique on hit.</p>
      <p class="note"><b>Highs and crouching.</b> High normals and strings pass over a crouching fighter; techniques and supers can’t be ducked.</p>
    </article>
    <article class="card mirai" data-tab="mirai" data-lang="ja" hidden>
      <h2>ミライ<span>ガジェット少女</span></h2>
      <p class="blurb">ガジェットで戦う少女。腕にはバネの拳とブラスター、ブーツと背中のパックにジェット、手のひらから風。ジェットはオレンジの炎、風は白と水色、ブラスターはピンクの光。→→の技は腕や脚のジェットで突っ込む技、←←の技はガジェットを使う技。空中ではいつでも動きを操作できる（エアダッシュはなし）。空中で出す攻撃はすべてアーマー付き（v1.7.14・ハートは廃止）：攻撃中に受けた最初の1発は耐えて攻撃が続き、ガードゲージを使う。ガードゲージが空だとアーマーなし。空中技はガードゲージを20使う。投げと超必殺技は貫通する。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを20消費し、ガードゲージが空（20未満）のときは出せない。Jet Knuckleは6フレ目から持続の終わりまでアーマー付き：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>空中。</b>空中で出す攻撃はすべて無敵。ただし対空技とアーマー技には負ける。空中の必殺技はヒットすると別の空中技へ続けられる（同じ技は1回のジャンプで1度）。空振り・ガード時は落下し、着地後15F動けない。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>ゼンマイパンチ<small>上段。2ヒット。発生9F · ガード時−6 · ヒット時+2。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>ジェットヒール<small>上段。2ヒット。発生9F · ガード時−6 · ヒット時+2。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>レーザーバトン<small>上段。2ヒット。発生13F · ガード時−7 · ヒット時+3。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>ローラーキック<small>上段。3ヒット。発生13F · ガード時−6 · ヒット時+4。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>ミニドローン<small>下段。2ヒット。発生9F · ガード時−6 · ヒット時+3。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>足元スナップ<small>下段。2ヒット。発生9F · ガード時−7 · ヒット時+3。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>ハートバルーン<small>上段。2ヒット。発生13F · ガード時−16 · 打ち上げ。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>ジェットスライド<small>下段。3ヒット。発生13F · ガード時−11 · ヒット時+5。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>エアバトン<span class="tg ovh">中段</span><small>中段。2ヒット。発生6F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 U</td></tr>
          <tr><td>エアヒール<span class="tg ovh">中段</span><small>中段。2ヒット。発生6F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 J</td></tr>
          <tr><td>ジェットダイブ<span class="tg ovh">中段</span><small>中段。3ヒット。発生9F · ガード時+5 · ヒット時+12。</small></td><td class="cmd">空中 I</td></tr>
          <tr><td>ロケットストンプ<span class="tg ovh">中段</span><small>中段。2ヒット。発生10F · ガード時+6 · ヒット時+14。</small></td><td class="cmd">空中 K</td></tr>
          <tr><td>ポケットロケット<small>上段。近くで18F（300px離れると33F）· 射程400px · ガード時−3 · ヒット時+6。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>ジェットナックル<span class="tg arm">アーマー</span><small>上段。発生20F · 腕のジェットで約200px突進 · ガード時−16 · ヒット−36。 ヒットか空振りなら空中に跳び上がり、14F後に再び動ける。ガードされると跳ばずに床で硬直する。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>ガトリング・ネイル<small>上段。5ヒット。発生19F · ガード時−17 · ダウン。 ヒットか空振りなら空中に跳び上がり、18F後に再び動ける。ガードされると跳ばずに床で硬直する。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>ロケットキック<small>上段。3ヒット。発生18F · 低い姿勢で約340px進む（上段は上を通過） · ガード時−13 · ヒット−35。 ヒットか空振りなら空中に跳び上がり、14F後に再び動ける。ガードされると跳ばずに床で硬直する。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>ジェットチャージ<span class="tg arm">アーマー</span><small>上段。発生17F · 空中→ → + Uのように床沿いに突進（約200px） · 打ち上げて相手と一緒に空へ上がる（ジャグル） · 4F目からアーマー（1発） · ヒット後は硬直0（空中で追撃できる） · ガード時−33：空中に出て大きな隙。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>ホロシールド<small>当て身。8F目から受付15F。返しは上段・2ヒット。何も取れなければ全体で37F。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>タイフーンコア<small>上段。3ヒット。近くで25F（300px離れると59F）· 射程350px · ガード時−9 · スタン。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>ドローン射出<small>上段。2ヒット。近くで16F（300px離れると41F）· 射程380px · ガード時−11 · スタン。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>プロペラキック<small>上段。5ヒット。発生18F · ガード時−21 · 打ち上げ。 ヒットか空振りなら空中に跳び上がり、22F後に再び動ける。ガードされると跳ばずに床で硬直する。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>エアキャッチ<small>投げ（ガード不能）。発生17F · ジェットラッシュのように突進し、前方の空中・地上の相手をつかんで空へ運び、ジャグルを始める · アーマーなし。（メテオパンチの代わり）空中←←+Kがヒットした直後のパンチ+キックでも出せる（→ → + Iでも可）。空中攻撃は全てガード時−10より軽く、ヒット時+9以上（ダウン・打ち上げは除く）。</small></td><td class="cmd">空中で→ → + I</td></tr>
          <tr><td>ループブースト<span class="tg ovh">中段</span><small>中段→上段。2ヒット。発生14F · 相手の頭上を宙返りで越えて背後に着地する。上からかかと、そのあと振り向いて背中へ蹴る · ガード時−8 · 相手が跳ねる。ヒットすれば空中技へキャンセル可。</small></td><td class="cmd">空中 ← ← + K</td></tr>
          <tr><td>ジェットラッシュ<span class="tg ovh">中段</span><small>中段。2ヒット。発生8F · 約200px飛ぶ長い水平の突進。飛びながら相手の高さまで降りてくる · ガード時−6。ヒットすれば空中技へキャンセル可。</small></td><td class="cmd">空中 → → + U</td></tr>
          <tr><td>ジェットランディングアックス<span class="tg ovh">中段</span><small>中段。追撃：ジェットラッシュがヒット/ガードされた後にK。すぐ急降下して地上で打つ · 入力後16F。</small></td><td class="cmd">空中→ → + Uの後にK</td></tr>
          <tr><td>ジェットランディングスイープ<span class="tg low">下段</span><small>下段。追撃：ジェットラッシュがヒット/ガードされた後にI。すぐ急降下して足元を払う · 入力後16F。</small></td><td class="cmd">空中→ → + Uの後にI</td></tr>
          <tr><td>ジェットヒールダイブ<span class="tg ovh">中段</span><small>中段。2ヒット。発生10F · 宙返りのあと、相手の上へ寄ってからかかとのジェットで真下に急降下 · ガード時−6。ヒットすると跳ね返って空中技を続けられる。空振り・ガード時は着地が必要（着地硬直15F）。</small></td><td class="cmd">空中 → → + J</td></tr>
          <tr><td>ジェットプランジ<span class="tg ovh">中段</span><small>中段。発生10F · ジェットで真下へ急降下（かかと落とし） · ガード時ほぼ0・着地後15Fで動ける（空振り・ガード共通） · ヒットで相手をバウンドさせる（追撃可）。</small></td><td class="cmd">空中→ → + K</td></tr>
          <tr><td>空中タイフーンコア<small>上段。発生14F · 空中でぴたりと止まり、風の渦を1つ、斜め下へ撃つ（26ダメージ） · 気絶。</small></td><td class="cmd">空中 ← ← + I</td></tr>
          <tr><td>リバースジェット<span class="tg ovh">中段</span><small>中段。発生10F · 先にかかとで蹴り、そのあとジェットで約240px後ろへ飛ぶ。逃げながら当てる技 · ガード時−2。ヒットすれば空中技へキャンセル可。</small></td><td class="cmd">空中 ← ← + J</td></tr>
          <tr><td>スカイフレア<span class="tg ovh">中段</span><small>中段。発生9F · 前上方への空中対空 · 打ち上げ。ヒットすれば空中技へキャンセル可。</small></td><td class="cmd">空中 ← → + U</td></tr>
          <tr class="super"><td>Lv2: 魔法少女ビーム（2ゲージ）<small>9ヒット・持続120F。発生7F · ジェットで浮いて、ドローン掃射・ガジェット投げ3回、最後は真っすぐ400pxのレーザービーム · ガード時−20 · ダウン。</small></td><td class="cmd">← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv2: 魔法少女ビーム（空中）（2ゲージ）<small>11ヒット・持続120F。発生9F · 空中で相手をキャッチして持ち上げ、ドローン3機が周囲から攻撃、隕石ダイブ、着地インパクト、最後に床でレーザービーム </small></td><td class="cmd">空中 ← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: ガジェット・フルコース（3ゲージ）<small>12ヒット・持続150F。発生約13F · 相手をキャッチ（最大220px突進）、背中のロケットで相手ごと130px上昇、一緒に急降下、ブースト踏み2回、最後は大竜巻で打ち上げ · ガード時−40 · 打ち上げ。</small></td><td class="cmd">→ → + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: ガジェット・フルコース（空中）（3ゲージ）<small>8ヒット・持続150F。発生9F · 相手へ突っ込み、ゲートをくぐって頭上の別のゲートから出現、音速で床まで急降下、ダイブラッシュ3回、最後は大竜巻で打ち上げ · ガード時−40 · 打ち上げ。</small></td><td class="cmd">空中 → → + パンチ+キック</td></tr>
          <tr class="super"><td>Lv1：噴射ハンマー（1ゲージ）<span class="tg jmp">跳び越す</span><small>1ゲージの攻撃（パワーアップの代わり）。上段（胴）。4ヒット、合計140ダメージ（投げは120）。最後の一発で打ち上がり、追撃できる。暗転後21F・ガード−20・ステージの約4割先まで届く。出始めは無敵。ジャンプで跳び越せる。ガードは立ちでもしゃがみでもできる。連続技の中では8割のダメージ。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ72）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ技<small>ガード不能。→ → + U のように踏み込んで掴み、投げる：ダメージ120、ガードゲージ−40・ダウン。上段：しゃがみやジャンプで避けられる。アーマーなし：突進中や掴む前に攻撃を当てれば止められる。パンチ2つを同時押し（出たばかりのパンチは掴みに切り替わる）。</small></td><td class="cmd">U + I</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の攻撃が出ている間に次のボタンを押す。ヒットすれば必ずつながる。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>ヒール・ブースター<small>ジェットヒール › ブースターフィニッシュ. 上段。4ヒット。発生9F · ガード時−16 · ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>三連ゼンマイ<small>ゼンマイパンチ › ゼンマイパンチ二 › ツインブラスター. 上段。7ヒット。発生9F · ガード時−16 · ダウン。</small></td><td class="cmd">U, U, U</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b> 3本（300 MP）。ヒットでダメージの60%（相手は40%）、ガードされると8%（相手は12%）たまる。超必殺技は本数分を消費。</p>
      <p class="note"><b>キャンセル。</b> U・J・I・K・↓+U・↓+Jは必殺技（ヒット・ガード）か超必殺技（ヒット）へキャンセルできる。ジャンプ攻撃は空中必殺技へ。</p>
      <p class="note"><b>上段としゃがみ。</b> 上段の通常技と連続技はしゃがんだ相手の上を空振りする。必殺技と超必殺技はしゃがんでもかわせない。</p>
    </article>
`);
