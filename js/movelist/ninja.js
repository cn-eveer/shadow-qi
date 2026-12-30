'use strict';
// Move list: Kuro, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
// Generated from the frame data page (js/spec-data.js): names, heights, startup (発生), guard and hit advantage.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card ninja" data-tab="ninja" data-lang="en">
      <h2>KURO<span>Shadow Ninja</span></h2>
      <p class="blurb">A close-range ninja whose moves are the twelve zodiac animals: short, fast normals, strings that end in a knockdown, launch or cross-up, dashing techniques that cover the stage, and a parry.</p>
      <p class="note"><b>Armor (v1.7.14).</b> Boar Tusk Tempest has armor from frame 6 to the end of its active frames: it absorbs a hit (it hurts, but the move keeps going; the armor lasts 8 frames longer than the active frames, v1.7.14) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 20 guard meter, and it cannot be used with the guard meter empty or below 20. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage (the frame data page’s values).</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Rat Jab<small>High. 9F · −6 guarded · +2 on hit.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Boar Stomp Kick<small>High. 9F · −6 guarded · +2 on hit.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Tiger Claw Slash<small>High. 13F · −12 guarded · +3 on hit.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Horse Hoof Kick<small>High. 13F · −8 guarded · +4 on hit.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Snake Fang Jab<small>Low. 9F · −10 guarded · +3 on hit.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Dog Nip Kick<small>Low. 9F · −12 guarded · +3 on hit.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Ox Horn Uppercut<small>High. 13F · −16 guarded · launches.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Snake Tail Sweep<small>Low. 13F · −16 guarded · +5 on hit.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Monkey Fist<small>Mid. 9F · +2 guarded · +10 on hit.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Rabbit Flying Kick<small>Mid. 9F · +2 guarded · +10 on hit.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Bird Talon Slash<small>Mid. 10F · +5 guarded · +12 on hit. Horizontal, for air-to-air.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Horse Hoof Drop<small>Mid. 10F · +6 guarded · +14 on hit.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>Horse Hoof Dive<small>Mid. 10F · about −18 guarded (it depends on how high you are) · knockdown (bounces them in a combo).</small></td><td class="cmd">↓ + K in the air</td></tr>
          <tr><td>Monkey Stoop Slash<small>Vanishes, then reappears 60 px in front of them (never more than 176 px from where he jumped) and slashes down. Mid. 9F · about −15 guarded · knockdown.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Bird Wheel Kick<small>Mid. 15F · about −23 guarded · knocks them down.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr><td>Rat Kunai Rain<small>Five kunai thrown 4F apart (a fixed lane: 260 px forward, 110 px down; he hangs where he threw from). High: guarded standing or crouching. 12F · −12 guarded · the kunai pin them in the air (about 60 px up) until the fifth bursts and bounces them. 10 per kunai, 30 for the burst.</small></td><td class="cmd">→ → + U in the air</td></tr>
          <tr><td>Rabbit Triangle Kick<small>A rebound kick (High, 10F, reach 28–100 px after a fixed 50 px lunge), then, only if it hit, a fixed back-flip (100 px back) and dive (Mid, 13F later, 80 px past the kick's spot). −18 guarded · the dive bounces them. If the kick misses nothing follows and he lands with lag (18F).</small></td><td class="cmd">→ → + J in the air</td></tr>
          <tr><td>Horse Back Kick<small>High. 14F · fixed lunge ~40 px, reach 30–110 px · −16 guarded · hard knockdown, they slide far. 60 damage; 20F recovery.</small></td><td class="cmd">→ → + K in the air</td></tr>
          <tr><td>Sheep Clone Assault<small>Three blows from clones: front (High, 12F), behind (High, 10F later), above (Mid, 10F later). The guard direction switches by itself. −20 guarded · the last blow bounces them. The clones stand at fixed spots ahead of him (20–100 px, 40–150 px, 50–140 px), wherever the opponent is.</small></td><td class="cmd">← ← + U in the air</td></tr>
          <tr><td>Tiger Claw Descent<small>Three Mid claws coming down a fixed dive (105 px forward, 90 px down, reach 20–95 px): 11F, then 10F and 10F later. −22 guarded · knockdown. If the first claw misses nothing follows (24F landing lag).</small></td><td class="cmd">← ← + I in the air</td></tr>
          <tr><td>Boar Tusk Tempest<span class="tg arm">Armor</span><small>High. 14F up close (28F from 300 px away) · travels 403 px · 0 guarded · +4 on hit. Once the crescent has hit or been guarded, a forward double-tap runs him in about 110 px (once per use, never on a whiff).</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Snake Rising Fang<small>Low. 24F up close (down to 18F from 260 px away) · −12 guarded · +3 on hit (a plain hit: no launch). The dash runs at 14 px/F, up to two front dashes (176 px).</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Dog Cross Fang<span class="tg arm">Armor</span><small>High. 18F · −17 to −19 guarded · +6 on hit. A sword dash that runs THROUGH them: he ends behind them and turns round, so the follow-up (I) cuts from the other side. The dash runs at 14 px/F up to two front dashes (176 px) and stops once he is past them. Armor from the run until the first half of the active frames is over (absorbs one hit).</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Ox Stampede Kick<span class="tg arm">Armor</span><small>High. 17F · −14 guarded · +4 on hit. The dash runs at 14 px/F, up to two front dashes (176 px). Armor from the run until the first half of the active frames is over (absorbs one hit).</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Dragon Drop Kick<span class="tg arm">Armor</span><span class="tg inv">Invincible</span><small>ARMORED during the run-in (until he reappears above them, absorbs one hit), INVINCIBLE only while he is in the air. Mid. 24F · −21 guarded (−12 when you input it from 300 px or more away) · knocks them down. He first runs like Ox Stampede (14 px/F, one front dash of 88 px), then vanishes and drops in from the air; the whole move reaches at most two front dashes (176 px). Invincible while he is in the air (no damage at all) — except against anti-air blows (Lyra's Spirit Fist, Jesse's Backflip Shot and Sky Shot, and the other anti-airs), which still hit.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Sheep Wool Decoy<small>Costs no guard meter. A parry from the 4th frame for 29 frames. A caught strike (not a projectile) swaps Kuro to behind the attacker, who is answered with an unblockable blow (ram toss, 30) that knocks down. He then dashes in after the downed attacker (stops about 80 px away). Press U during the parry and the counter becomes Rat Barrage instead: five unblockable thrusts (High, 14 each, 6F after the swap, then 8F apart) into the attacker&#39;s back; no knockdown, +4 on hit at the end. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Tiger Thunder Ball<small>Mid. 17F up close (49F from 300 px away) · travels 350 px · −11 guarded (+4 from far away) · stuns. After the throw he runs about 120 px after them (stops 150 px away; cannot be cancelled).</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Rat Feint Sweep<span class="tg arm">Armor</span><small>ARMORED during the dash (absorbs one hit), not invincible. A vanishing dash (14 px/F, up to two front dashes (176 px), stops 80 px short of them) that looks like Rising Fang and does nothing by itself. The 6F crouch before the dash is a visible stance; the dash ends as soon as he arrives (no waiting out the full run), so the blow comes much sooner: low sweep hits about 17F (close) to 25F (far) after the input, was 30F. After the stop press K for a mid heel (10F later, −19 guarded, knockdown); J, or no button, gives the low sweep (hits 5F later, −19 guarded, knockdown): guard low against J, high against K. The blow itself slides him about 45 px further than the dash.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Rabbit Moon Leap<span class="tg aa">Anti-air</span><span class="tg inv">Invincible</span><small>High. 30F · −19 guarded · knocks them down · 55F if it misses. Against a grounded opponent he vanishes and leaps over them; against a jumper he vanishes and comes back out ABOVE them, then drops on them. Armor against jump attacks and mids from above. Invincible while he is in the air (no damage at all) — except against anti-air blows (Lyra's Spirit Fist, Jesse's Backflip Shot and Sky Shot, and the other anti-airs), which still hit.</small></td><td class="cmd">← ← + K</td></tr>
          <tr class="super"><td>Lv1: Black Horse Gate (1 bar)<span class="tg jmp">Jump over</span><small>An attack for one bar, in place of a power-up. Hits the body. 4 hits, 140 damage in all (a throw does 120); the last one launches, so a combo can follow. 21F after the flash · −20 guarded · reaches about four tenths of the stage. Invincible until its first blow. A jump goes over it; it can be guarded standing or crouching. Inside a combo it does 80 %.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 15–17 from any range up to ~280 px, launches (66 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in like → → + U, then seizes and throws: 120 damage, −40 guard meter, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush or the reach stops it. Press both punches together; it takes over a punch that has just started.</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2: Monkey-Rabbit-Tiger Vanish Barrage (2 bars)<small>8 hits (monkey, rabbit, tiger). 19F (13F in a combo) · −20 guarded · knockdown (a wall splat near a wall). Invincible through startup and active frames. On a hit he vanishes to their far side after the 2nd hit and is back in front for the finisher; when it ends he is on the far side of them, facing them. Against a guard he stays in front. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: Rabbit-Snake-Mouse Dive (air) (2 bars)<small>7 hits. 19F (13F in a combo) · −18 guarded · knockdown. Invincible through startup and active frames. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: Twelve Beasts Barrage (3 bars)<small>15 hits. When it lands he ends on the far side of them, facing them. 25F (8F in a combo) · −40 guarded · launches. Invincible through startup and active frames. Ground only. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is still coming out (pressed after it, it’s a separate attack). On hit they always connect; guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Rat Flurry<small>Rat Jab, Rat Jab 2, Rat Thrust. High. 9F · −16 guarded · knockdown.</small></td><td class="cmd">U, U, U</td></tr>
          <tr><td>Snake Coil Chain<small>Rat Jab, Rat Jab 2, Snake Coil Sweep. High, Low. 9F · −16 guarded (low) · knockdown.</small></td><td class="cmd">U, U, K</td></tr>
          <tr><td>Boar Twin Kick<small>Boar Stomp Kick, Boar Stomp Kick 2. High. 9F · −6 guarded · +2 on hit.</small></td><td class="cmd">J, J</td></tr>
          <tr><td>Boar Heel Drop<small>Boar Stomp Kick, Rat Rear Kick. High, High. 9F · −16 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Boar Chain Kick<small>Boar Stomp Kick, Boar Stomp Kick 2, Rat Rear Kick. High, High. 9F · −16 guarded · knockdown.</small></td><td class="cmd">J, J, K</td></tr>
          <tr><td>Rat Rising Tusk<small>Rat Jab, Rat Jab 2, Rising Tusk. High. 9F · −16 guarded · knocks them back, no launch.</small></td><td class="cmd">U, U, I</td></tr>
          <tr><td>Horse Gallop Pass<small>Horse Gallop Slash, Horse Pass (cut lands from behind). High. 13F · −16 guarded · +3 on hit. Crosses up: guard the other way.</small></td><td class="cmd">I, I</td></tr>
          <tr><td>Sheep Somersault<small>Horse Hoof Kick, Sheep Somersault Heel (somersault). High, High. 13F · −16 guarded · knocks them down. Ends with a mid: guard standing. The somersault follows a guarding opponent in (up to 130 px).</small></td><td class="cmd">K, K</td></tr>
          <tr><td>Boar Stomp Kick<small>Ox Stampede Kick, Boar Stomp Kick. High, High. 11F · −6 guarded · +2 on hit. The follow-up starts in 6–7F and can be pressed during the first move, and comes out once its full active frames and recovery are over.</small></td><td class="cmd">→ → + J, J</td></tr>
          <tr><td>Snake Strike<small>Ox Stampede Kick, Snake Strike. High, Low. 10F · −6 guarded · +2 on hit. The follow-up is a low: after guarding the kick standing, crouch for it. The follow-up starts in 6–7F and can be pressed during the first move, and comes out once its full active frames and recovery are over.</small></td><td class="cmd">→ → + J, U</td></tr>
          <tr><td>Dog Bite Cut<small>Ox Stampede Kick, Dog Bite Cut. High, High. 10F · −10 guarded · +3 on hit. The follow-up starts in 6–7F and can be pressed during the first move, and comes out once its full active frames and recovery are over.</small></td><td class="cmd">→ → + J, I</td></tr>
          <tr><td>Rat Dash Kick<small>Dragon Drop Kick, Rat Dash Kick. High. 29F · −6 guarded · knockdown. The follow-up starts in 6–7F and can be pressed during the first move, and comes out once its full active frames and recovery are over.</small></td><td class="cmd">→ → + K, J</td></tr>
          <tr><td>Ox Push<small>Dragon Drop Kick, Ox Push. High. 29F · −12 guarded · knockdown. The follow-up starts in 6–7F and can be pressed during the first move, and comes out once its full active frames and recovery are over.</small></td><td class="cmd">→ → + K, K</td></tr>
          <tr><td>Dog Cross Cut<small>Dog Cross Fang, Dog Cross Cut. High. 18F · −10 guarded · +3 on hit.</small></td><td class="cmd">→ → + I, I</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). A hit gives you 60% of its damage in MP (them 40%); a guarded hit 8% (them 12%). Supers cost whole bars and can be cancelled into from any normal or technique that hits.</p>
      <p class="note"><b>Chip and scaling.</b> Guarded hits chip 5% (normals), 12% (techniques) or 20% (supers), never the last point. In a combo each hit does 100%, 100%, 80%, 70% … down to 10%; a light starter (U, J, ↓ + U, ↓ + J, air U, air J) 20% less; supers never below 30 / 40 / 50%.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U and ↓ + J cancel into any technique (on hit or guard) or a super (on hit). Jump attacks cancel into an air technique or the air Lv2 on hit.</p>
      <p class="note"><b>Highs and crouching.</b> High normals and strings pass over a crouching fighter; techniques and supers can’t be ducked.</p>
      <p class="note"><b>Juggles.</b> A launch sends them high and they fall at the normal pace; 8 juggle hits, then they drop out, and one bounce per combo. In a juggle the jump goes up to their height.</p>
      <button class="pill watch" data-watch="ninja">▶ Watch Kuro’s sample combos</button>
    </article>
    <article class="card ninja" data-tab="ninja" data-lang="ja" hidden>
      <h2>クロ<span>影の忍者</span></h2>
      <p class="blurb">十二支の動物を技にした接近戦の忍者。短く速い通常技、ダウン・打ち上げ・めくりで締める連続技、画面を駆ける必殺技、そして当て身。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを20消費し、ガードゲージが空（20未満）のときは出せない。Boar Tusk Tempestは6フレ目から持続の終わりまでアーマー付き：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時（フレームデータページの値）。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>鼠の突き<small>上段。9F・ガード−6・ヒット+2。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>猪踏み蹴り<small>上段。9F・ガード−6・ヒット+2。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>虎爪斬り<small>上段。13F・ガード−12・ヒット+3。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>馬蹄蹴り<small>上段。13F・ガード−8・ヒット+4。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>蛇牙突き<small>下段。9F・ガード−10・ヒット+3。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>犬噛み蹴り<small>下段。9F・ガード−12・ヒット+3。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>牛角昇打<small>上段。13F・ガード−16・ヒット：打ち上げ。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>蛇尾払い<small>下段。13F・ガード−16・ヒット+5。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>猿拳<small>中段。9F・ガード+2・ヒット+10。</small></td><td class="cmd">空中で U</td></tr>
          <tr><td>兎飛び蹴り<small>中段。9F・ガード+2・ヒット+10。</small></td><td class="cmd">空中で J</td></tr>
          <tr><td>鳥爪斬り<small>中段。10F・ガード+5・ヒット+12。 横に振る対空・空対空。</small></td><td class="cmd">空中で I</td></tr>
          <tr><td>馬蹄落とし<small>中段。10F・ガード+6・ヒット+14。</small></td><td class="cmd">空中で K</td></tr>
          <tr><td>馬蹄急降下<small>中段。10F・ガード約−18（高さで変わる）・ヒット：ダウン（コンボ中はバウンド）。</small></td><td class="cmd">空中で ↓ + K</td></tr>
          <tr><td>猿落斬<small>消えて、相手の60px手前に現れて斬り下ろす（跳んだ場所から最大176px）。中段。9F・ガード約−15・ヒット：ダウン。</small></td><td class="cmd">空中で → → + I</td></tr>
          <tr><td>鳥輪蹴り<small>中段。15F・ガード約−23・ヒット：ダウン。</small></td><td class="cmd">空中で ← ← + K</td></tr>
          <tr><td>鼠・苦無乱れ撃ち<small>苦無を4F間隔で5本（決まった軌道：前へ260px・下へ110px、跳んだ場所で止まったまま投げる）。上段（胴）：立ちでもしゃがみでもガード可。12F・ガード−12・当たった相手は空中に固定され、5本目が爆ぜてバウンド。1本10、爆発30。</small></td><td class="cmd">空中で → → + U</td></tr>
          <tr><td>兎・三角蹴り<small>壁蹴りの一撃目（上段（胴）・10F・固定50pxの踏み込み、射程28〜100px）→ 当たった時だけ後方宙返り（100px後ろ）から急降下（中段・13F後・蹴った場所の80px先）。ガード−18・急降下でバウンド。一撃目が外れたら続かず、着地で18F隙。</small></td><td class="cmd">空中で → → + J</td></tr>
          <tr><td>馬・後ろ蹴り<small>上段（胴）。14F・固定40pxの踏み込み、射程30〜110px・ガード−16・ヒット：ダウン（大きく滑る）。ダメージ60・硬直20F。</small></td><td class="cmd">空中で → → + K</td></tr>
          <tr><td>羊・影分身連携<small>分身の3連撃：正面（上段（胴）・12F）→ 背後（上段（胴）・10F後）→ 頭上（中段・10F後）。ガードの向きは自動で切り替わる。ガード−20・最後の一撃でバウンド。分身は相手の位置に関係なく、彼の前方の決まった位置（20〜100px・40〜150px・50〜140px）に出る。</small></td><td class="cmd">空中で ← ← + U</td></tr>
          <tr><td>虎・爪降ろし<small>中段の爪3連（前へ105px・下へ90pxの決まった降下、射程20〜95px）：11F、さらに10F、10F。ガード−22・ヒット：ダウン。一撃目が外れたら続かず、着地で24F隙。</small></td><td class="cmd">空中で ← ← + I</td></tr>
          <tr><td>猪牙嵐<span class="tg arm">アーマー</span><small>上段。近くで14F（300px離れると28F）・飛距離403px・ガード0・ヒット+4。三日月が当たる／ガードされた後、前へ2回入力で約110px踏み込める（1回だけ・空振りでは不可）。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>蛇昇牙<small>下段。近くでは24F（260px以上離れると18F）・ガード−12・ヒット+3（ただの一撃：打ち上げなし）。ダッシュは毎フレーム14px、最大約176px（前ダッシュ2回分）。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>犬の十字牙<span class="tg arm">アーマー</span><small>上段。18F・ガード−19〜−19・ヒット+6。刀で相手を駆け抜けて背後に出る（振り向く）ので、続けて I で反対側から斬れる。毎フレーム14pxで最大約176px（前ダッシュ2回分）走る。 アーマー：走り出しから持続の前半が終わるまで（1発耐える）。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>牛突蹴り<span class="tg arm">アーマー</span><small>上段。17F・ガード−14・ヒット+4。ダッシュは毎フレーム14px、最大約176px（前ダッシュ2回分）。 アーマー：走り出しから持続の前半が終わるまで（1発耐える）。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>龍落とし<span class="tg arm">アーマー</span><span class="tg inv">無敵</span><small>走り込み中はアーマー（相手の上に現れるまで・1発耐える）、無敵になるのは空中にいる間だけ。中段。28F・ガード−21（300px以上離れて入力すると−12）・ヒット：ダウン。まず牛突蹴りと同じように走り（毎フレーム14px・前ダッシュ1回分の88px）、消えて空中に現れて落ちる。全体で前ダッシュ2回分（約176px）まで。 空中にいる間は無敵（ダメージなし）。ただし対空技（リラの霊気の拳、ジェシーのバク転ショット・スカイショットなど）には当たる。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>羊毛の身代わり<small>ガードゲージは使わない。4F目から29F間の当て身。飛び道具以外を取ると相手の背後へ入れ替わり、ガード不能の一撃（羊投げ・30）でダウン。その後、倒れた相手へ約80px手前まで踏み込む。受け止めの間にUを押すと、カウンターが鼠・5連に変わる：相手の背後から5連突き（ガード不能・上段・1発14・入れ替え後6F、以降8F間隔）。ダウンはせず、最後でヒット+4。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>虎雷球<small>中段。近くで17F（300px離れると49F）・飛距離350px・ガード−11（遠くからは+4）・ヒット：気絶。投げた後、相手を約120px追って走る（150px手前で止まる・キャンセル不可）。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>鼠の見せ足払い<span class="tg arm">アーマー</span><small>走っている間はアーマー（1発耐える・無敵ではない）。消えて走る（毎フレーム14px・最大約176px・相手の80px手前で止まる）。昇り牙に似た動きで、それだけでは当たらない。走り出す前に6Fのしゃがみの構えが見える。相手の前に着いたらすぐ止まるので、技は大きく早くなった：下段の足払いが入力から約17F（近い）〜25F（遠い）で当たる（以前は30F）。止まった後に K で中段の踵（10F後・ガード−19・ダウン）。J かボタンなしなら下段の足払い（5F後・ガード−19・ダウン）。J にはしゃがみ、K には立ちガード。足払い自体で、走った分からさらに約45px前に出る。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>兎の月跳び<span class="tg aa">対空</span><span class="tg inv">無敵</span><small>上段。30F・ガード−19・ヒット：ダウン・空振り55F。地上の相手には消えて飛び越え、ジャンプ中の相手には消えて頭上に現れて落ちてくる。空中攻撃と中段にアーマーで勝つ。 空中にいる間は無敵（ダメージなし）。ただし対空技（リラの霊気の拳、ジェシーのバク転ショット・スカイショットなど）には当たる。</small></td><td class="cmd">← ← + K</td></tr>
          <tr class="super"><td>Lv1：墨馬の門（1ゲージ）<span class="tg jmp">跳び越す</span><small>1ゲージの攻撃（パワーアップの代わり）。上段（胴）。4ヒット、合計140ダメージ（投げは120）。最後の一発で打ち上がり、追撃できる。暗転後21F・ガード−20・ステージの約4割先まで届く。出始めは無敵。ジャンプで跳び越せる。ガードは立ちでもしゃがみでもできる。連続技の中では8割のダメージ。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ66）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ技<small>ガード不能。→ → + U のように踏み込んで掴み、投げる：ダメージ120、ガードゲージ−40・ダウン。上段：しゃがみやジャンプで避けられる。アーマーなし：突進中や掴む前に攻撃を当てれば止められる。パンチ2つを同時押し（出たばかりのパンチは掴みに切り替わる）。</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2：猿兎虎消影連撃（2ゲージ）<small>8ヒット（猿・兎・虎）。当たった時は2発目のあと相手の反対側へ消え、締めで正面に戻る。終わると相手の背後で振り向く。ガードされた時は正面のまま。19F（コンボ中は13F）・ガード−20・ヒット：ダウン（壁際なら壁張り付き）。 発生から持続まで無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv2：兎蛇鼠落とし（空中）（2ゲージ）<small>7ヒット。19F（コンボ中は13F）・ガード−18・ヒット：ダウン。 発生から持続まで無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">空中で ← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3：十二支乱舞（3ゲージ）<small>15ヒット。当たると相手の背後に出て振り向く。25F（コンボ中は8F）・ガード−40・ヒット：打ち上げ。 発生から持続まで無敵。 地上のみ。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + パンチ + キック</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の攻撃が出ている間に次のボタンを押す（後から押すと別の攻撃になる）。ヒットすれば必ずつながる。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>鼠連撃<small>鼠の突き→鼠の突き2→鼠の貫き。上段。9F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">U, U, U</td></tr>
          <tr><td>蛇巻き<small>鼠の突き→鼠の突き2→蛇巻き払い。上段・下段。9F・ガード−16（下段ガード）・ヒット：ダウン。</small></td><td class="cmd">U, U, K</td></tr>
          <tr><td>猪の連蹴り<small>猪踏み蹴り→猪踏み蹴り2。上段。9F・ガード−6・ヒット+2。</small></td><td class="cmd">J, J</td></tr>
          <tr><td>猪の踵落とし<small>猪踏み蹴り→鼠の後ろ蹴り。上段・上段。9F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>猪の連鎖蹴り<small>猪踏み蹴り→猪踏み蹴り2→鼠の後ろ蹴り。上段・上段。9F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">J, J, K</td></tr>
          <tr><td>子の昇り牙<small>鼠の突き→鼠の突き2→昇り牙。上段。9F・ガード−16・ヒット：ノックバック（打ち上げなし）。</small></td><td class="cmd">U, U, I</td></tr>
          <tr><td>馬駆け抜け<small>馬駆け斬り→馬抜け（背後から斬る）。上段。13F・ガード−16・ヒット+3。 めくり：逆にガード。</small></td><td class="cmd">I, I</td></tr>
          <tr><td>羊返し<small>馬蹄蹴り→山羊返しの踵（宙返り）。上段・上段。13F・ガード−16・ヒット：ダウン。 上段で締める：立ちガード。宙返りはガード中の相手を追って届く（最大130px）。</small></td><td class="cmd">K, K</td></tr>
          <tr><td>猪踏み蹴り<small>牛突蹴り→猪踏み蹴り。上段・上段。11F・ガード−6・ヒット+2。ふたつ目は発生6〜7F。1発目の途中で押してもよいが、出るのは1発目の持続と硬直が全部終わってから。</small></td><td class="cmd">→ → + J, J</td></tr>
          <tr><td>蛇の一撃<small>牛突蹴り→蛇の一撃。上段・下段。10F・ガード−6・ヒット+2。2発目は下段：牛突蹴りを立ってガードしたら、しゃがんで受ける。ふたつ目は発生6〜7F。1発目の途中で押してもよいが、出るのは1発目の持続と硬直が全部終わってから。</small></td><td class="cmd">→ → + J, U</td></tr>
          <tr><td>犬噛み斬り<small>牛突蹴り→犬噛み斬り。上段・上段。10F・ガード−10・ヒット+3。ふたつ目は発生6〜7F。1発目の途中で押してもよいが、出るのは1発目の持続と硬直が全部終わってから。</small></td><td class="cmd">→ → + J, I</td></tr>
          <tr><td>鼠走り蹴り<small>龍落とし→鼠走り蹴り。上段。29F・ガード−6・ヒット：ダウン。ふたつ目は発生6〜7F。1発目の途中で押してもよいが、出るのは1発目の持続と硬直が全部終わってから。</small></td><td class="cmd">→ → + K, J</td></tr>
          <tr><td>牛押し<small>龍落とし→牛押し。上段。29F・ガード−12・ヒット：ダウン。ふたつ目は発生6〜7F。1発目の途中で押してもよいが、出るのは1発目の持続と硬直が全部終わってから。</small></td><td class="cmd">→ → + K, K</td></tr>
          <tr><td>犬抜け斬り（背後から斬る）<small>犬の十字牙→犬抜け斬り（背後から斬る）。上段。18F・ガード−10・ヒット+3。</small></td><td class="cmd">→ → + I, I</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b> 3本（300 MP）。ヒットでダメージの60%（相手は40%）、ガードされると8%（相手は12%）たまる。超必殺技はゲージを本数で使い、当たった通常技・必殺技からキャンセルできる。</p>
      <p class="note"><b>削りと補正。</b> ガードの削りは通常技5%・必殺技12%・超必殺技20%（最後の1は削れない）。コンボのダメージは100%・100%・80%・70%…最低10%。弱攻撃始動（U・J・↓+U・↓+J・空中U・空中J）はさらに20%減。超必殺技は30／40／50%より下がらない。</p>
      <p class="note"><b>キャンセル。</b> U・J・I・K・↓+U・↓+Jは必殺技（ヒット・ガード）か超必殺技（ヒット）へキャンセルできる。ジャンプ攻撃はヒットで空中必殺技か空中Lv2へ。</p>
      <p class="note"><b>上段としゃがみ。</b> 上段の通常技と連続技はしゃがんだ相手の上を空振りする。必殺技と超必殺技はしゃがんでもかわせない。</p>
      <p class="note"><b>空中コンボ。</b> 打ち上げは高く上がり、普通の速さで落ちる。8ヒットで落ちる。バウンドは1回。コンボ中のジャンプは相手の高さまで届く。</p>
      <button class="pill watch" data-watch="ninja">▶ クロのコンボ見本を見る</button>
    </article>
`);
