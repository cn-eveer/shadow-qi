'use strict';
// Move list: Aldric, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card paladin" data-tab="paladin" data-lang="en">
      <h2>ALDRIC<span>Holy Paladin</span></h2>
      <p class="blurb">A towering knight in full plate, wreathed in pale blue holy light. Sword in one hand, shield on the other arm: his normals are shield jabs and heavy cuts, his techniques charge, leap and thrust across the stage, and his guard meter is the biggest in the game. His signature is the Aegis, a dome of light that protects him from every side.</p>
      <p class="note"><b>Armor (v1.7.14).</b> Rampart Charge has armor only while the blow is out (its active frames; none in the start-up or the recovery): it absorbs a hit (it hurts, but the move keeps going) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 20 guard meter, and it cannot be used with the guard meter empty or below 20. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage. Every blow is the sword or the shield itself: the blade or the shield on his arm is the hit box. Each move has its own pose and footwork (a step behind the shield, a planted cleave, a lunge, a hop) and holy light on the strike.</p>
      <p class="note"><b>Auto guard.</b> Standing still, he guards by himself (except throws). The moment he moves or attacks he can be hit like anyone else.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Shield Jab<small>High. 9F · −6 guarded · +2 on hit (+4 counter) · 13F recovery. A step in behind the shield.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Low Cut<small>Low. 9F · −14 guarded · +1 on hit (+3 counter) · 13F recovery.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Heavy Cleave<span class="tg aa">Anti-air</span><small>High. 13F · −10 guarded · +4 on hit (+7 counter) · 16F recovery. The greatsword brought down from mid.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Heavy Thrust<small>High. 13F · −14 guarded · knocks them down · 20F recovery. A lunging thrust.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Crouch Shield Jab<small>Low. 9F · −12 guarded · +1 on hit (+3 counter) · 13F recovery.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Crouch Sword Poke<small>Low. 9F · −14 guarded · +1 on hit (+3 counter) · 13F recovery.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Rising Blade<small>High. 18F · −21 guarded · launches · 28F recovery.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Shield Trip<small>Low. 13F · −16 guarded · +1 on hit (+3 counter) · 13F recovery.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Pommel / Air Knee / Air Cleave / Air Shield Drop<small>Jump attacks (half damage of the ground blows).</small></td><td class="cmd">U / J / I / K in the air</td></tr>
          <tr><td>Smiting Dive<small>Mid. The sword driven down on them from the air: knockdown, 70 damage.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Shield Drop<small>Mid. The shield dropped on them from the air: a bounce, 70 damage.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr><td>Light Wave<small>High. 14F up close (33F from 300 px away) · −5 guarded (+4 from far away) · +4 on hit (+17 from far away). A crescent of light across the stage; long hit-stun and guard-stun, so from far away he is ahead after it.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Shield Throw<small>Mid. 18F up close (33F from 300 px away) · −5 guarded (+4 from far away) · stuns. The shield flung out, spinning (it is off his arm while it flies). It goes through a crouching guard.</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>Rampart Charge<span class="tg arm">Armor</span><small>High. 19F · −7 guarded · +1 on hit (+3 counter) · 22F recovery. He lowers the shield and charges across the stage, armored.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Judgement Thrust<small>High. 24F · −24 guarded · launches · 34F recovery. A lunging thrust with a blade of light.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Crouching Slash<small>Low. 22F · −16 guarded · +1 on hit (+3 counter) · 18F recovery. He runs in low and cuts at their legs.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Crusader Leap<span class="tg ovh">Mid</span><small>Mid. 26F · −25 guarded · bounces them · 35F recovery. A heavy leap; he crashes down sword first.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Bulwark Parry<small>A shield parry ready on the 8th frame, then 14 frames of window. A blow from the front is caught and he shoves them far away, unhurt. Works even while guarding. It holds 12 frames longer against jump attacks and overheads. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Riposte Parry<small>The same quick parry, answered with a riposte (60 damage, knockdown). It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Aegis<small>A sphere of light stops everything, from the front, behind and above, for four seconds; he moves and attacks freely inside it. It uses 40% of his guard meter, and it holds only three hits before it breaks (a quarter of the damage gets through). It ends as soon as Aldric lands a hit of his own (a guarded one doesn't count). Grabs go through it. The power-up's guard refill is off while it is up. A very short cast, 8 frames (hit him then for a counter hit). Not usable while the guard meter is empty, and his empty guard meter takes 15 seconds to come back.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Floor Breaker<small>Low. 20F · −18 guarded · knocks them down · 20F recovery. He drops to one knee and drives the edge of his shield into the floor: a crack of light runs along it. Only a crouching guard stops it, and a jump clears it. It reaches about 250 px.</small></td><td class="cmd">← ← + K</td></tr>
          <tr class="super"><td>Oath of Light (power-up, 1 bar)<small>A long, unguarded gathering (56F): a hit stops it. For 10 s a halo wards him: his guard meter refills fast (about 18 a second), each guarded hit costs him half as much, his blows are 3 frames less punishable on guard, he loses a fifth less health to every blow, and all his blows do 1.25× health damage (not more guard-meter damage).</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 15–17 from any range up to ~280 px, launches (53 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in, seizes and throws: 120 damage, −40 guard meter, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush stops it.</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2: Cross of Judgement (2 bars)<small>Six cuts, the last a cross of light that knocks them down. 280 damage (the last counts double); 0.7× inside a combo (about 196). Invincible while it plays. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Sanctuary (3 bars)<small>He plants the sword, wings of light open and a dome swells: eight pulses burn everyone inside, then it bursts. About 395 damage (the last counts double); about 275 inside a combo. His guard meter refills and every pulse that lands mends him: 35% of the damage it does (about 110 HP for the whole hit, a little on a guard). Invincible while it plays. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is coming out. Guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Holy Thrust<small>Shield Jab, Shield Bash, Rising Slash, Mid Cleave, Holy Thrust. The hits land at 9F, 17F, 27F, 37F and 57F; −18 guarded in total · knockdown.</small></td><td class="cmd">U, U, U, U, K</td></tr>
          <tr><td>Bulwark Breaker<small>The shield smash, then the cleave that leaves a cross of light. 9F · −16 guarded · knockdown.</small></td><td class="cmd">U, K</td></tr>
          <tr><td>Low Cleave<small>Low. 18F · −16 guarded · launches.</small></td><td class="cmd">U, ↓ + I</td></tr>
          <tr><td>Tripping Shield<small>Low. 17F · −14 guarded · knockdown.</small></td><td class="cmd">U, ↓ + K</td></tr>
          <tr><td>Low Cut 2 / Shield Sweep<small>Low. J, J (9F · −6), then K: Shield Sweep lands at 58F; −16 guarded in total · knockdown. J, K goes to the sweep after one J (sweep at 37F, −16 guarded).</small></td><td class="cmd">J, J, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Damage.</b> The slower a move recovers when guarded, the harder it hits (normals 14–80; techniques 45–85; shots about 30–45). Supers: 395 / 280 alone, about 275 / 196 in a combo. Techniques used inside a combo do 0.5× down to 0.2×. HP is 1000.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U, ↓ + J, ↓ + I, ↓ + K cancel into any technique or a super on hit; string finishers cancel into a super.</p>
      <p class="note"><b>Juggles.</b> A launch gives a juggle: U, U, K (blade lift, sword lift, Cross of Judgement); I in a juggle is Ascension, which lifts again. At most 2 launches and 2 bounces per combo.</p>
      <button class="pill watch" data-watch="paladin">▶ Watch Aldric’s sample combos</button>
      <h3>26 samples</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>1–6. Strings and launchers<small>The five-hit string, Heaven’s Rise, Low Cleave, Bulwark Breaker, the low string, Rising Blade.</small></td><td class="cmd">see note</td></tr>
          <tr><td>7–12. Techniques and cancels<small>Judgement Thrust, Crouching Slash, Crusader Leap, Rampart Charge, Heavy Cleave into Judgement Thrust, Heavy Thrust into Crusader Leap.</small></td><td class="cmd"></td></tr>
          <tr><td>13–19. Shots, parries, Aegis, tackle<small>Light Wave, Shield Throw, Floor Breaker, Riposte Parry, Bulwark Parry, Aegis, Shield Charge.</small></td><td class="cmd"></td></tr>
          <tr><td>20–26. Power-up, supers, grab, max combos<small>Oath of Light, Cross of Judgement, Sanctuary, Heavy Thrust into Sanctuary, Grab, lift·lift·bounce, bounce·lift.</small></td><td class="cmd"></td></tr>
        </tbody>
      </table></div>
    </article>
    <article class="card paladin" data-tab="paladin" data-lang="ja" hidden>
      <h2>アルドリック<span>聖騎士</span></h2>
      <p class="blurb">淡い青の聖なる光をまとう、全身鎧の大柄な騎士。片手に剣、もう片腕に盾：通常技は盾突きと重い斬り、必殺技は画面を駆け、跳び、突き抜け、ガードゲージはゲームで一番大きい。決め手はあらゆる方向から身を守る光のドーム、イージス。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを20消費し、ガードゲージが空（20未満）のときは出せない。Rampart Chargeは攻撃が出ている間だけアーマー付き（発生中と硬直中はなし）：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。すべての攻撃は剣や盾そのものが当たり判定。技ごとに専用のポーズと足運び（盾の陰での踏み込み、踏みしめた振り下ろし、突進、跳躍）があり、命中時に聖なる光が走る。</p>
      <p class="note"><b>オートガード。</b> 静かに立っているときは自動でガードする（投げ以外）。動いたり攻撃した瞬間は普通に当たる。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>盾突き<small>上段。発生9F・ガード時−6・ヒット時+2・カウンター+4・硬直13F。盾の陰で踏み込む。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>下段斬り<small>下段。発生9F・ガード時−14・ヒット時+1・カウンター+3・硬直13F。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>大斬り<span class="tg aa">対空</span><small>上段。発生13F・ガード時−10・ヒット時+4・カウンター+7・硬直16F。大剣を頭上から振り下ろす。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>大突き<small>上段。発生13F・ガード時−14・ダウン・硬直20F。踏み込みの突き。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>しゃがみ盾突き<small>下段。発生9F・ガード時−12・ヒット時+1・カウンター+3・硬直13F。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>しゃがみ剣突き<small>下段。発生9F・ガード時−14・ヒット時+1・カウンター+3・硬直13F。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>剣上げ<small>上段。発生18F・ガード時−21・打ち上げ・硬直28F。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>盾足払い<small>下段。発生13F・ガード時−16・ヒット時+1・カウンター+3・硬直13F。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中柄打ち／空中膝／空中大斬り／空中盾落とし<small>ジャンプ攻撃（地上技の半分のダメージ）。</small></td><td class="cmd">空中でU／J／I／K</td></tr>
          <tr><td>裁きの急降下<small>中段。空中から剣を突き下ろす：ダウン、70ダメージ。</small></td><td class="cmd">空中で→→+I</td></tr>
          <tr><td>盾落とし<small>中段。空中から盾を落とす：バウンド、70ダメージ。</small></td><td class="cmd">空中で←←+K</td></tr>
          <tr><td>光波<small>上段。近くで14F（300px離れると33F）・ガード−5（遠くからは+4）・ヒット+4（遠くからは+17）。光の三日月が画面を飛ぶ。のけぞり・ガード硬直が長く、遠くから当たったあとはアルドリックが有利。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>盾投げ<small>中段。近くで18F（300px離れると33F）・ガード−5（遠くからは+4）・ヒット：気絶。盾を回転させて投げる（飛んでいる間は腕から外れる）。しゃがみガードを抜ける。</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>城壁突撃<span class="tg arm">アーマー</span><small>上段。発生19F・ガード時−7・ヒット時+1・カウンター+3・硬直22F。盾を構えて画面を駆け抜ける。アーマー付き。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>裁きの突き<small>上段。発生24F・ガード時−24・打ち上げ・硬直34F。光の刃をのばす突進突き。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>しゃがみ斬り<small>下段。発生22F・ガード時−16・ヒット時+1・カウンター+3・硬直18F。低く駆け込み足元を斬る。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>聖戦の跳躍<span class="tg ovh">中段</span><small>中段。発生26F・ガード時−25・バウンド・硬直35F。重い跳躍から剣ごと落下する。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>盾受け流し<small>8フレ目から受付14フレの盾の構え。正面の攻撃を受けると遠くへ突き放す（ダメージなし）。ガード中にも出せる。空中攻撃と中段には12フレーム長く効く。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>リポスト受け流し<small>同じ素早い受け流しから、リポストで反撃（60ダメージ・ダウン）。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>イージス<small>光の球が正面・背後・上からのすべての攻撃を4秒間止め、その中で自由に動き攻撃できる。ガードゲージの4割を使い、3回攻撃を受けると壊れ、アルドリック自身の攻撃がヒットしても（ガードされた場合は除く）消える（ダメージの4分の1は通る）。つかみは通る。パワーアップ中のガード回復はイージス中は止まる。発動は8Fと短い（その間に攻撃されるとカウンター）。ガードゲージが0のあいだは出せず、0になると回復まで15秒かかる。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>床割り盾<small>下段。発生20F・ガード時−18・ダウン・硬直20F。片膝をつき、盾のふちを床へ突き立てる。光のひびが床を走る。しゃがみガードでしか防げず、ジャンプで避けられる。届くのは約250px。</small></td><td class="cmd">← ← + K</td></tr>
          <tr class="super"><td>光の誓い（パワーアップ・1ゲージ）<small>56フレームの長い溜め（ガード不可、攻撃を受けると中断）。10秒間、光の輪が身を守る：ガードゲージが素早く回復（毎秒約18）し、ガードの消耗は半分、技はガードされても3フレーム軽くなり、受けるダメージが2割減り、全ての攻撃が1.25倍のダメージ（ガードゲージへのダメージは変わらない）。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ53）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ<small>ガード不能。駆け寄って掴み、投げる：120ダメージ、ガードゲージ−40・ダウン。上段：しゃがみやジャンプで避けられ、走り込む途中で一撃を当てれば止められる。</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2超必殺技：裁きの十字（2ゲージ）<small>六連斬り、最後は光の十字で倒す。280ダメージ（最後は2倍）、コンボ中は0.7倍（約196）。演出中は無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3超必殺技：聖域（3ゲージ）<small>剣を突き立てると光の翼が開き、ドームが広がる。8回の波動が中の相手を焼き、最後に爆裂。約395ダメージ（最後は2倍）、コンボ中は約275。ガードゲージが回復し、当たった波動ごとに与えたダメージの35%だけ体力が戻る（全段ヒットで約110、ガードされても少し）。演出中は無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + パンチ + キック</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の技が出ている間に次のボタンを押す。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>聖なる突き<small>盾突き、盾殴り、昇り斬り、振り下ろし大斬り、聖なる突き。ヒットは9F・17F・27F・37F・57F。全体でガード−18・ダウン。</small></td><td class="cmd">U, U, U, U, K</td></tr>
          <tr><td>城壁崩し<small>盾で砕き、光の十字を残す大斬り。9F・ガード−16・ダウン。</small></td><td class="cmd">U, K</td></tr>
          <tr><td>下段大斬り<small>下段。18F・ガード−16・打ち上げ。</small></td><td class="cmd">U, ↓ + I</td></tr>
          <tr><td>盾引っかけ<small>下段。17F・ガード−14・ダウン。</small></td><td class="cmd">U, ↓ + K</td></tr>
          <tr><td>下段斬り2／盾払い<small>下段。J、J（9F・−6）、K：盾払いは58Fでヒット、全体でガード−16・ダウン。J、KならJ1回のあと盾払い（37F・ガード−16）。</small></td><td class="cmd">J, J, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ダメージ。</b> ガードされて隙が大きい技ほど強い（通常技14〜80、必殺技45〜85、飛び道具約30〜45）。超必殺技は単発395／280、コンボ中は約275／196。コンボ中の必殺技は0.5倍から0.2倍。体力は1000。</p>
      <p class="note"><b>キャンセル。</b> U、J、I、K、↓+U、↓+J、↓+I、↓+Kはヒット時に必殺技か超必殺技へ、連携の締めは超必殺技へキャンセルできる。</p>
      <p class="note"><b>空中追撃。</b> 打ち上げ後はU、U、K（剣上げ、剣上げ、裁きの十字）。空中追撃中のIは昇天（再び打ち上げる）。打ち上げは2回、バウンドは2回まで。</p>
      <button class="pill watch" data-watch="paladin">▶ アルドリックのコンボ見本を見る</button>
      <h3>26の見本</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>1〜6. 連携と打ち上げ<small>5ヒット連携、天への昇り、下段大斬り、城壁崩し、下段連携、剣上げ。</small></td><td class="cmd">注を参照</td></tr>
          <tr><td>7〜12. 必殺技とキャンセル<small>裁きの突き、しゃがみ斬り、聖戦の跳躍、城壁突撃、大斬りから裁きの突き、大突きから聖戦の跳躍。</small></td><td class="cmd"></td></tr>
          <tr><td>13〜19. 飛び道具・受け流し・イージス・タックル<small>光波、盾投げ、床割り盾、リポスト受け流し、盾受け流し、イージス、捨て身盾突進。</small></td><td class="cmd"></td></tr>
          <tr><td>20〜26. パワーアップ・超必殺技・つかみ・最大コンボ<small>光の誓い、裁きの十字、聖域、大突きから聖域、つかみ、打ち上げ・打ち上げ・バウンド、バウンド・打ち上げ。</small></td><td class="cmd"></td></tr>
        </tbody>
      </table></div>
    </article>
`);
