'use strict';
// Move list: Kappa, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card kappa" data-tab="kappa" data-lang="en">
      <h2>KAPPA<span>Mythic Kappa</span></h2>
      <p class="blurb">A small, round, very cute kappa with a turtle shell and a dish of water on his head, and a wild animal at heart: he crouches low, claws and snaps with his beak, dives along the floor on his belly and calls the water to fight for him. His claws are short, so he darts in; his shell and the water cover the rest. He never kicks and he has no throws of his own: the grab is the only one.</p>
      <p class="note"><b>Armor (v1.7.14).</b> Pounce has armor only while the blow is out (its active frames; none in the start-up or the recovery): it absorbs a hit (it hurts, but the move keeps going) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 20 guard meter, and it cannot be used with the guard meter empty or below 20. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on low moves (Pounce is the one mid that has it); grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>Height.</b> Kappa stands about as tall as Mei and Mirai: High (head) blows and head-height shots hit while standing. Crouch to let them pass over.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage. Every blow has a pose, a footwork and water of its own (a skitter in behind a claw, a belly dive along the floor, a geyser under them, a shell slammed forward). The hit box is the claw, the beak or the shell as the table says: his reach is short.</p>
      <p class="note"><b>Theme.</b> River spirit · teal and water blue. Signatures: the Whirlpool Spin that ends the five-hit string, the Geyser, and the High Tide that floods the whole stage.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Claw Jab<small>High. 9F · −6 guarded · +2 on hit (+4 counter) · 10F recovery. A skitter in, the claw jabbed out at head height.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Ankle Claw<small>Low. 9F · −12 guarded · +1 on hit (+3 counter) · 10F recovery. Crouched, the claw raked along their ankles.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Rending Claws<small>High. 13F · −8 guarded · +4 on hit (+7 counter) · 14F recovery. Both claws over his head, then crossed down in an X.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Beak Snap<span class="tg aa">Anti-air</span><small>High. 13F · −12 guarded · knocks them down · 18F recovery. The head drawn back, then the beak snapping out in a lunge. Anti-air: it has armor against jump attacks and mids from above, so it wins against them.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Creek Jab<small>Low. 9F · −12 guarded · +1 on hit (+3 counter) · 10F recovery. A quick claw out of the crouch.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Belly Dive<small>Low. 9F · −12 guarded · +1 on hit (+3 counter) · 10F recovery. He dives in head first and slides along the floor, flat and low.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Surfacing Rake<small>Low. 17F · −18 guarded · knocks them down · 17F recovery. The claws brought up from the floor with a splash.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Shell Sweep<small>Low. 13F · −16 guarded · +1 on hit (+3 counter) · 12F recovery. The shell and tail swept along the floor.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Rake / Air Claw Drop / Air Rending Claws / Water Drop<small>Jump attacks (half damage of the ground blows).</small></td><td class="cmd">U / J / I / K in the air</td></tr>
          <tr><td>Claw Plunge<small>Mid. Claws first, straight down on them from the air: knockdown, 70 damage.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Shell Drop<small>Mid. The shell dropped on them from the air: a bounce, 70 damage. It always bounces, even deep in a combo.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr><td>Dish Throw<small>High. 15F up close (34F from 300 px away) · −5 guarded (+4 from far away) · +4 on hit (+21 from far away). The dish on his head flies out spinning and comes back (he’s bald until it does). One hit; from far away he is ahead after it, so a U follows.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Water Bubble<small>Mid. 22F to throw; a lobbed bubble that bursts on them about 50 frames later and leaves them dizzy and dripping (56F of stun on a hit). It lands long after he has recovered, so it has no guard number: it is a trap.</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>Claw Frenzy<small>High. 16F · −9 guarded · +3 on hit (+5 counter) · 17F recovery.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Shell Gate<small>High (body). 17F · −26 guarded · knocks them down · 36F recovery. He turns his back, hops in and slams the shell into them, one eye over his shoulder; then he tips over, holding his dish. As a follow-up in a combo the old Water Cannon comes out. Armor break: it goes straight through armor (except the Guard Dash).</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Belly Slide<small>Low. 15F · −16 guarded · +2 on hit (+4 counter) · 15F recovery. He drops flat and slides in along the floor.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Pounce<span class="tg ovh">Mid</span><span class="tg arm">Armor</span><small>Mid. 20F · −24 guarded · bounces them · 32F recovery. A leap like a wild animal, claws first. Armor only while the blow is out (absorbs one hit; the one mid with armor, by design).</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Shell Parry<small>A parry ready on the 8th frame, then 14 frames of window: he curls into the shell. A blow from the front is caught and the shell bumps them away (50 damage, knockdown). It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Shell Spin Dash<small>Low. 18F · −18 guarded · knocks them down · 18F recovery. He goes back into his shell, spinning upright like a top, then dashes in low. Do ← ← + I again while he is spinning (before the blow) for another spin dash — twice in a row at most. Press ↓ while it is going, before the blow comes out, to cancel it: he still spins back and goes forward, but nothing strikes, and he is back in neutral a moment later. Buttons pressed during it do nothing.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Shell Guard<small>Turns his back and pulls into his shell: blows bounce off, projectiles fly straight back at whoever threw them, and spells break on it. If something hit the shell, he spins out of it: one hit, 56 damage, knockdown. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Geyser<small>Low. 20F · −18 guarded · knocks them down · 19F recovery. A ring marks where they stand on the 6th frame; the water bursts up there 18 frames later. Step out of it, or jump.</small></td><td class="cmd">← ← + K</td></tr>
          <tr class="super"><td>High Tide (power-up, 1 bar)<small>A long, unguarded gathering (56F): a hit stops it. For 10 s the stage floods: he swims fast (1.5×) and can swim up and down, his guard meter fills quickly, and all his blows do 1.33× health damage (not more guard-meter damage). Whoever he fights wades: they walk and jump slower and are slow to start an attack. When he attacks from far away he swims in first, at a steady pace, and the blow comes out once he is near. His blows poison: 3 HP every half second while the tide lasts, never the last HP. His dashes run twice as fast during the tide. The tide goes out when it ends.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 15–17 from any range up to ~280 px, launches (53 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in, seizes and throws: 120 damage, −40 guard meter, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush stops it.</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2: Rapids Rake (2 bars)<small>He rushes in and rakes them five times with both claws, the last a whirlpool that knocks them down. 280 damage (the last counts double); 0.7× inside a combo (about 196). Invincible while it plays. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Torrent Fury (3 bars)<small>He rushes in and rakes them twelve times, faster and harder with every rake (10 damage rising to 41), then a whirlpool slam knocks them down. About 395 damage (the last counts double); about 275 inside a combo. Invincible while it plays. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is coming out. The next jab comes only after the one before it has recovered. Guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Whirlpool Spin<small>Claw Jab, Backhand Claw, Beak Peck (a high), Tail Sweep (a low: guard it crouching), Whirlpool Spin. The hits land at 9F, 27F, 49F, 74F and 94F; −18 guarded in total · knockdown.</small></td><td class="cmd">U, U, U, U, K</td></tr>
          <tr><td>Shell Slam<small>The shell thrown into them. 9F · −13 guarded · knockdown.</small></td><td class="cmd">U, K</td></tr>
          <tr><td>Undertow Rake<small>Low. 19F · −16 guarded · launches.</small></td><td class="cmd">U, ↓ + I</td></tr>
          <tr><td>Tail Trip<small>Low. 19F · −14 guarded · knockdown.</small></td><td class="cmd">U, ↓ + K</td></tr>
          <tr><td>Ankle Claw 2 / Belly Trip<small>Low. J, J (9F · −6), then K: Belly Trip lands at 60F; −16 guarded in total · knockdown. J, K goes to the trip after one J (trip at 35F, −16 guarded).</small></td><td class="cmd">J, J, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Damage.</b> The slower a move recovers when guarded, the harder it hits (normals 14–80; techniques 45–85; shots about 30–45). Supers: 395 / 280 alone, about 275 / 196 in a combo. Techniques used inside a combo do 0.5× down to 0.2×. HP is 1000.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U, ↓ + J, ↓ + I, ↓ + K cancel into any technique or a super on hit; string finishers cancel into a super.</p>
      <p class="note"><b>Juggles.</b> A launch gives a juggle: U, U, K (rake lift, beak peck, shell cannonball); I in a juggle is the Geyser Hop, which lifts again. In the air the claws can go on into the Claw Plunge or the Shell Drop. At most 2 launches and 2 bounces per combo.</p>
      <button class="pill watch" data-watch="kappa">▶ Watch Kappa’s sample combos</button>
      <h3>28 samples</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>1–6. Strings and launchers<small>The five-hit string, Rising Geyser, Undertow Rake, Shell Slam, the low string, Surfacing Rake.</small></td><td class="cmd">see note</td></tr>
          <tr><td>7–13. Techniques and cancels<small>Belly Slide, Pounce, Claw Frenzy, Water Cannon, Geyser, Beak Snap into Pounce, Rending Claws into Geyser.</small></td><td class="cmd"></td></tr>
          <tr><td>14–19. Shots, parries, tackle<small>Dish Throw, Water Bubble, Shell Parry, Shell Spin Dash, Shell Guard, Shell Charge.</small></td><td class="cmd"></td></tr>
          <tr><td>20–28. Power-up, supers, grab, max combos, air techniques<small>High Tide, Rapids Rake, Torrent Fury, Belly Slide into Torrent Fury, Grab, lift·lift·bounce, bounce·lift, Claw Plunge, Shell Drop.</small></td><td class="cmd"></td></tr>
        </tbody>
      </table></div>
    </article>
    <article class="card kappa" data-tab="kappa" data-lang="ja" hidden>
      <h2>カッパ<span>幻獣カッパ</span></h2>
      <p class="blurb">亀の甲羅と頭に水の皿を載せた、小さくて丸くてとても可愛いカッパ。心は野生の獣：低く身を沈め、爪で引っ掻き、くちばしで噛みつき、腹ばいで床を滑り、水を呼んで戦う。爪は短いので素早く踏み込み、甲羅と水がそれを補う。蹴りはなく、独自の投げ技もない：つかみは共通のものだけ。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを20消費し、ガードゲージが空（20未満）のときは出せない。飛びかかりは攻撃が出ている間だけアーマー付き（発生中と硬直中はなし）：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、下段の技にはない（中段では飛びかかりだけ）。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>背丈。</b>カッパはメイ・ミライと同じくらいの背の高さ。立っていると上段（頭）の攻撃や射撃が当たる。しゃがめば頭上を通る。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。すべての攻撃に専用のポーズと足運びと水の演出がある（爪の陰での小走り、床を滑る腹ばいダイブ、足元から噴く間欠泉、甲羅の叩きつけ）。当たり判定は表のとおりの爪・くちばし・甲羅で、リーチは短い。</p>
      <p class="note"><b>テーマ。</b> 川の精霊・ティールと水色。決め手：5ヒット連携を締める渦潮スピン、間欠泉、そしてステージ全体を水没させる満ち潮。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>爪突き<small>上段。発生9F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。小走りで踏み込み、頭の高さに爪を突き出す。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>足元爪<small>下段。発生9F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。しゃがんで足首を爪でかく。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>引き裂き爪<small>上段。発生13F・ガード時−8・ヒット時+4・カウンター+7・硬直14F。両の爪を頭上に振りかぶり、X字に振り下ろす。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>くちばし噛みつき<span class="tg aa">対空</span><small>上段。発生13F・ガード時−12・ダウン・硬直18F。頭を引き、踏み込んでくちばしで噛みつく。対空：空中攻撃と中段にアーマーで勝つ。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>小川の爪突き<small>下段。発生9F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。しゃがんだまま素早く爪を突き出す。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>腹ばいダイブ<small>下段。発生9F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。頭から飛び込み、平たく低く床を滑る。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>浮上かき<small>下段。発生17F・ガード時−18・ダウン・硬直17F。水しぶきとともに床から爪を振り上げる。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>甲羅払い<small>下段。発生13F・ガード時−16・ヒット時+1・カウンター+3・硬直12F。甲羅と尾で床をなぎ払う。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中かき／空中爪落とし／空中引き裂き爪／水滴<small>ジャンプ攻撃（地上技の半分のダメージ）。</small></td><td class="cmd">空中でU / J / I / K</td></tr>
          <tr><td>爪の急降下<small>中段。空中から爪を先に真下の相手へ：ダウン、70ダメージ。</small></td><td class="cmd">空中で→ → + I</td></tr>
          <tr><td>甲羅落とし<small>中段。空中から甲羅を叩きつける：バウンド、70ダメージ。コンボ中でも必ずバウンドする。コンボ中でも必ずバウンドする。</small></td><td class="cmd">空中で← ← + K</td></tr>
          <tr><td>皿投げ<small>上段。近くで15F（300px離れると34F）・ガード−5（遠くからは+4）・ヒット+4（遠くからは+21）。頭の皿が回転しながら飛んで戻ってくる（戻るまでは皿なし）。ヒットは1回。遠くから当たるとこちらが有利なのでUが続く。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>水玉<small>中段。投げるまで22F。放物線を描く水泡が約50フレーム後に弾け、相手を濡らして目を回す（ヒット時56Fの気絶）。着弾はカッパが動けるようになったずっと後なのでガード硬直差はなし：罠として使う。</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>狂乱の爪<small>上段。発生16F・ガード時−9・ヒット時+3・カウンター+5・硬直17F。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>甲門<small>上段（胴）。発生17F・ガード時−26・ダウン・硬直36F。背中を向けて跳び込み、肩越しに見ながら甲羅をぶつける。その後は皿を押さえて尻もち。コンボの途中では従来の水鉄砲が出る。対アーマー：アーマーごと当たる（ガードダッシュには効かない）。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>腹ばいスライド<small>下段。発生15F・ガード時−16・ヒット時+2・カウンター+4・硬直15F。平たく伏せて床を滑り込む。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>飛びかかり<span class="tg ovh">中段</span><span class="tg arm">アーマー</span><small>中段。発生20F・ガード時−24・バウンド・硬直32F。野獣のように爪を先に飛びかかる。攻撃が出ている間だけアーマー（1発耐える。中段で唯一アーマーがある技）。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>甲羅受け流し<small>8フレ目から受付14フレの受け流し：甲羅に丸まる。正面の攻撃を受けると甲羅で突き飛ばす（50ダメージ・ダウン）。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>甲羅スピンダッシュ<small>下段。発生18F・ガード時−18・ダウン・硬直18F。甲羅に入って、立ったまま独楽のように回りながら後ろへ下がり、低く突っ込む。回っている間（攻撃が出る前）に←←+Iをもう一度入れるとスピンダッシュをやり直せる（連続2回まで）。出ている間（攻撃が出る前）に↓を押すとキャンセル：回って前に進むが攻撃は出ず、すぐに立ち状態に戻る。途中でボタンを押しても何も起きない。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>甲羅ガード<small>背を向けて甲羅に引っ込む：攻撃は弾かれ、飛び道具は撃った相手へそのまま跳ね返り、魔法は砕ける。甲羅に何か当たると回転して飛び出す：1ヒット、56ダメージ、ダウン。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>間欠泉<small>下段。発生20F・ガード時−18・ダウン・硬直19F。6フレ目に相手の足元に輪が現れ、18フレーム後にそこへ水が噴き上がる。動くかジャンプでかわせる。</small></td><td class="cmd">← ← + K</td></tr>
          <tr class="super"><td>満ち潮（パワーアップ・1ゲージ）<small>56フレームの長い溜め（ガード不可、攻撃を受けると中断）。10秒間ステージが水没する：カッパは速く泳ぎ（1.5倍）、上下にも泳げ、ガードゲージが素早く回復し、全ての攻撃が1.33倍のダメージ（ガードゲージへのダメージは変わらない）。相手は水に足を取られ、歩きもジャンプも遅くなり、攻撃の出も遅くなる。遠くから攻撃すると、まず一定の速さで泳いで近づき、近づいたところで技が出る。攻撃は毒を与える：潮が続く間0.5秒ごとに3ダメージ、HPは1より減らない。潮の間、ダッシュ技は2倍の速さになる。終わると潮が引く。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ53）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ<small>ガード不能。駆け寄って掴み、投げる：120ダメージ、ガードゲージ−40・ダウン。上段：しゃがみやジャンプで避けられ、走り込む途中で一撃を当てれば止められる。</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2超必殺技：急流の爪（2ゲージ）<small>駆け寄って両の爪で5連撃、最後は渦潮で倒す。280ダメージ（最後は2倍）、コンボ中は0.7倍（約196）。演出中は無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3超必殺技：激流の乱舞（3ゲージ）<small>突進して12回爪で切り裂く。だんだん速く、重くなり（10ダメージから41まで）、最後は渦潮の叩きつけでダウン。約395ダメージ（最後は2倍）、コンボ中は約275。演出中は無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + パンチ + キック</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の技が出ている間に次のボタンを押す。次のジャブは前のジャブの硬直が終わってから出る。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>渦潮スピン<small>爪突き、裏爪、くちばし突き（上段）、尾払い（下段：しゃがみガード）、渦潮スピン。ヒットは9F・27F・49F・74F・94F。全体でガード−18・ダウン。</small></td><td class="cmd">U, U, U, U, K</td></tr>
          <tr><td>甲羅叩き<small>甲羅をぶつける。9F・ガード−13・ダウン。</small></td><td class="cmd">U, K</td></tr>
          <tr><td>底流の爪<small>下段。19F・ガード−16・打ち上げ。</small></td><td class="cmd">U, ↓ + I</td></tr>
          <tr><td>尾足払い<small>下段。19F・ガード−14・ダウン。</small></td><td class="cmd">U, ↓ + K</td></tr>
          <tr><td>足元爪2／腹足払い<small>下段。J、J（9F・−6）、K：腹足払いは60Fでヒット、全体でガード−16・ダウン。J、KならJ1回のあと足払い（35F・ガード−16）。</small></td><td class="cmd">J, J, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ダメージ。</b> ガードされて隙が大きい技ほど強い（通常技14〜80、必殺技45〜85、飛び道具約30〜45）。超必殺技は単発395／280、コンボ中は約275／196。コンボ中の必殺技は0.5倍から0.2倍。体力は1000。</p>
      <p class="note"><b>キャンセル。</b> U、J、I、K、↓+U、↓+J、↓+I、↓+Kはヒット時に必殺技か超必殺技へ、連携の締めは超必殺技へキャンセルできる。</p>
      <p class="note"><b>空中追撃。</b> 打ち上げ後はU、U、K（爪の掬い上げ、くちばしつつき、甲羅砲弾）。空中追撃中のIは間欠泉ホップ（再び打ち上げる）。空中では爪から爪の急降下や甲羅落としへつなげられる。打ち上げは2回、バウンドは2回まで。</p>
      <button class="pill watch" data-watch="kappa">▶ カッパのコンボ見本を見る</button>
      <h3>28の見本</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>1〜6. 連携と打ち上げ<small>5ヒット連携、昇る間欠泉、底流の爪、甲羅叩き、下段連携、浮上かき。</small></td><td class="cmd">注を参照</td></tr>
          <tr><td>7〜13. 必殺技とキャンセル<small>腹ばいスライド、飛びかかり、狂乱の爪、水鉄砲、間欠泉、くちばし噛みつきから飛びかかり、引き裂き爪から間欠泉。</small></td><td class="cmd"></td></tr>
          <tr><td>14〜19. 飛び道具・受け流し・タックル<small>皿投げ、水玉、甲羅受け流し、甲羅スピンダッシュ、甲羅ガード、甲羅突進。</small></td><td class="cmd"></td></tr>
          <tr><td>20〜28. パワーアップ・超必殺技・つかみ・最大コンボ・空中技<small>満ち潮、急流の爪、激流の乱舞、腹ばいスライドから激流の乱舞、つかみ、打ち上げ・打ち上げ・バウンド、バウンド・打ち上げ、爪の急降下、甲羅落とし。</small></td><td class="cmd"></td></tr>
        </tbody>
      </table></div>
    </article>
`);
