'use strict';
// Move list: Jesse, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card gunman" data-tab="gunman" data-lang="en">
      <h2>JESSE<span>Gunslinger</span></h2>
      <p class="blurb">A gunslinger in a wide-brimmed hat and a long duster coat, a revolver in each hand. Every attack is a gunshot: no punches, no kicks. Her shots reach about a third of the stage, and she fights from a distance, backing off, slipping aside and jumping while she shoots. Her light shots (U, J) cancel out against an opponent's light normal, and her heavy shots (I, K) against a heavy normal, when the timing is exact (clash: the slower blow recovers 3F sooner).</p>
      <p class="note"><b>Armor (v1.7.14).</b> Quick Draw has armor only while the blow is out (its active frames; none in the start-up or the recovery): it absorbs a hit (it hurts, but the move keeps going) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 20 guard meter, and it cannot be used with the guard meter empty or below 20. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>Real bullets, real frames.</b> A bullet is a projectile with a startup (the frame it leaves the gun) and a recovery; how safe a shot is on a guard or a hit is counted from when she can act again, so a slow, heavy shot is punishable and a quick, small one is safe. The numbers below are startup (F), guard and hit advantage. A shot flies at one height: a <b>high</b> passes over a crouching fighter, a <b>high</b> hits a crouching one too, a <b>low</b> must be guarded crouching.</p>
      <p class="note"><b>Longer recovery (v1.7.14).</b> Every shot (not supers, air shots or Dynamite) recovers 6F longer, so each guard number below is 6 worse than before.</p>
      <p class="note"><b>Point-blank (v1.7.16).</b> Touching range (about 105 px or less): U, I, K and the early string shots are +2 on guard and 2 more on hit than the close numbers (U +4, I +5, K +6).</p>
      <p class="note"><b>Normal shots do not stun, except the low ones (v1.7.14).</b> A bullet of a normal (U, I, K and the string shots) hurts but does not put the opponent in hit-stun: they can keep moving, and Jesse only goes through her own recovery. They are still shoved back a little: about 10 px for U and J, 28 px for I and K (36 at most). Guarded, the shove is smaller (about 4 px) and the shot keeps its guard minus. The low shots (Shin Shot J, Crouch Shot ↓J, Snap Shot ↓U, Ground Shot ↓K) DO stun and stop the opponent. Techniques (Bank Shot, Roll Shot, Sky Shot ...) and supers still stun or launch.</p>
      <p class="note"><b>No ammo, no armor.</b> The old 15 bullets and the 4-second reload are gone (an empty gun was a move with no frame data); the 3-bar meter is her resource, like the others. Her techniques have no armor any more — only the tackle does. Every technique is one hit: Fan the Hammer is three tracers but one wide hit, Make ’em Dance one shot that leaves them dancing.</p>
      <p class="note"><b>Footwork.</b> Every shot has its own pose and footwork: she steps back as she draws her Hip Shot, slides in for the Shin Shot, plants for the Twin Shot, throws herself backward on the Backflip Shot, and the Roll Shot slides along the floor and springs up firing.</p>
      <p class="note"><b>Holstered.</b> At rest her hands sit on her guns in their holsters; they come out in a flash only when she attacks.</p>
      <p class="note"><b>Theme.</b> Desert sundown · amber and dust. A drifter who never draws second. Signature: Lead Storm, a 10-hit route from a close U (see below).</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Hip Shot<small>High, 8F, 29. Close (under about 120 px): hit +2 with hit-stun, guard −6. Far: no hit-stun, hit −6, guard −11. A quick shot from the hip as she steps back. Reaches about a third of the stage. Cancels into a technique on a hit or a guard.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Shin Shot<small>Low. 8F · −14 guarded · +1 on hit (+3 counter) · 16F recovery. Slides in and shoots at their shins.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Twin Shot<small>High, 12F, 60 (two shots). Close: hit +3 with hit-stun, guard −7. Far: no hit-stun, hit −6, guard −13. Plants her feet and fires both guns; hits a crouching fighter too.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Heavy Shot<small>High, 12F, 80, knocks down. Close: hit +4 with hit-stun, guard −11. Far: no hit-stun, hit −6, guard −16. One big shot with a hard recoil.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Snap Shot<small>Low. 8F · −14 guarded · +1 on hit (+3 counter) · 16F recovery. A crouching quick draw — her fastest button.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Crouch Shot<small>Low. 8F · −14 guarded · +1 on hit (+3 counter) · 17F recovery. Slides low and shoots at the shin.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Sky Shot<span class="tg aa">Anti-air</span><small>Low. 17F · −18 guarded · knocks them down · 22F recovery. Fires at the floor in front of her: the bullet ricochets up off it (no further than her normal shots). In a combo it lifts them.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Ground Shot<small>Low. 12F · −18 guarded · +1 on hit (+3 counter) · 23F recovery. Slides in and fires flat along the floor.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air shots<small>In the air J and K shoot down at an angle; U and I are the quick ones. Half damage (15–18). The bullets fly out in front of her at a shallow angle (steep only when they are right under her) and reach about 260 px. Air K fires two shots one after the other; air I fires both at once.</small></td><td class="cmd">in the air</td></tr>
          <tr><td>Fan the Hammer<small>High. 16F · −8 guarded · +3 on hit (+5 counter) · 17F recovery. She slaps the hammer with her other hand, three tracers fanned: one wide hit. Cancels into a super on a hit.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Quick Draw<span class="tg arm">Armor</span><small>High. 15F · −11 guarded · +3 on hit (+5 counter) · 22F recovery. Her fastest technique: one lightning-fast shot as she slides in; a little safer than most.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Roll Shot<span class="tg arm">Armor</span><small>High. 20F · −12 guarded · +3 on hit (+5 counter) · 22F recovery. Slides in low along the floor (most high attacks pass over her), then springs up and fires. Armor only while the blow is out (absorbs one hit, costs guard meter).</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Jump Shot<span class="tg inv">Invincible</span><small>High. 21F · −8 guarded · +4 on hit (+7 counter) · 18F recovery. Leaps high (230) and fires down on them from the top. Invincible while she is in the air, except against anti-air blows. A button pressed while she is up there goes on into an air attack or an air technique.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Dynamite<span class="tg ovh">Mid</span><small>47F · −16 guarded · launches · 26F recovery. A lit stick lobbed at them; it explodes where it lands and blows them into the air. It lands long after the throw.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Breech Lance<small>High (body). 16F · −24 guarded · +6 on hit (+9 counter) · 34F recovery. A long lunge, both revolvers in one line, and one double blast into the belly; the recoil skids her back on her heels. As a follow-up in a combo the old Make ’em Dance comes out. Armor break: it goes straight through armor (except the Guard Dash).</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Backflip Shot<span class="tg aa">Anti-air</span><span class="tg inv">Invincible</span><small>High. 18F · −12 guarded · +1 on hit (+3 counter) · 24F recovery. Flips very high into the air (290) and shoots down on them from the top. Anti-air: it has armor against jump attacks and mids from above, so it wins against them. Invincible while she is in the air, except against other anti-air blows. A button pressed while she is up there goes on into an air attack or an air technique.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Showdown<small>A parry from the 4th frame for 22 frames: she waits with her hands on the holsters. Attack her from the front and she draws first: Draw!, 60, lifts them into a juggle. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Bank Shot<small>High, 14F, guard −21, hit +2, 57. Fires at the floor in front: the bullet bounces up into them.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Double Heavy Shot<small>High, 23F, guard −21, 85, knocks down. Both guns raised, one huge shot. Slow to come out and very slow to recover.</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>Rain of Lead (in the air)<small>In the air, both guns pointed straight down and a heavy blast fired down at them: a knockdown for 90 damage.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Ricochet Dive (in the air)<small>In the air, a flip and a shot that bounces off the floor under them: a bounce for 94 damage.</small></td><td class="cmd">← ← + K</td></tr>
          <tr class="super"><td>Lv1: Lasso Reel (1 bar)<span class="tg jmp">Jump over</span><small>An attack for one bar, in place of a power-up. Hits the body. 4 hits, 140 damage in all (a throw does 120); the last one always launches (it does not use up a lift or a bounce), so a combo can follow. 21F after the flash · −20 guarded · reaches about four tenths of the stage. Invincible until its first blow. A jump goes over it; it can be guarded standing or crouching. Inside a combo it does 80 %.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 15–17 from any range up to ~280 px, launches (71 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in like → → + U with both guns holstered, then seizes and throws: 120 damage, −40 guard meter, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush or the reach stops it. Press both punches together; it takes over a punch that has just started.</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2 Super: Bullet Hail<small>2 bars. Five shots fanned from the hip, then a heavy one that knocks them down; the tracers strike wherever they are. 280 damage in all (the last hit counts double); 0.7× inside a combo (about 196). Invincible while it plays. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3 Super: High Noon<small>3 bars. Everything stops: ten shots at their body (high: guard standing or crouching), then one great last shot that knocks them flat. About 395 damage in all (40% of health); 0.7× inside a combo (about 275). Invincible while it plays. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <button class="pill watch" data-watch="gunman">▶ Watch Jesse’s combos</button>
      <p class="note">Her juggles are aimed shots: juggle shot, twin juggle shot, finishing blast. They hold the target in the air a moment, as they always have.</p>
      <p class="note"><b>Lead Storm (10 hits).</b> Hip Shot must hit from close range (under about 120 px). Then U, U, K = Second Shot, Cross Draw, Point-Blank Blast (these four work even when guarded; guard −10 per step, −16 after the Blast). If the Blast HITS: → → + U Fan the Hammer, J Shin Shot, I Twin Shot, ← ← + K Showdown Draw (lifts them, not counted as a juggle). If the Showdown Draw HITS: ← ← + I Make 'em Dance, ↓ + K Ground Shot (knockdown). Every shot throws her arms up and slides her back; each step plays its full start-up, active and recovery (normals 10–16F start-up, techniques 16F), about +3 on hit when you stop. It replaces the old U, U, U, U, K string. <b>Other strings.</b> I from any point: Ricochet Launcher lifts them; K ends with the Hammer Fan Finale. J, J, K: low shot 2, gutter shot (a knockdown). In a juggle: juggle shot, twin juggle shot, coin shot, six-shooter finale. Jumping after them: air shot, air twin shot, air fan, diving volley.</p>
      <h3>Sample combos</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>1–5. Starters<small>↓ + I Sky Shot, ← ← + U Dynamite, ← ← + K Showdown (the counter), → → + K Jump Shot and → → + I Quick Draw into the string; each then a juggle: U, U, K.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>7–11. The shots on their own<small>Fan the Hammer, Bank Shot, Double Heavy Shot, Roll Shot, Backflip Shot.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>12–14. Cancels<small>U into Fan the Hammer; I into Bank Shot; Quick Draw into Bullet Hail (2 bars).</small></td><td class="cmd">U</td></tr>
          <tr><td>15–16. Supers<small>Bullet Hail (2 bars), High Noon (3 bars).</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>17–19. Tackle, grab<small>↓ + Punch + Kick launches, then U, U, K. The grab.走る速さは距離に関係なく一定で、最大280px。技後の硬直も短い。</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>20–22. Max combos<small>↓ + I, U, I (Coin Shot), K. ↓ + I, jump, U, → → + I: Rain of Lead. ↓ + I, jump, U, ← ← + K: Ricochet Dive bounces them, then U, U, K.</small></td><td class="cmd">↓ + I</td></tr>
        </tbody>
      </table></div>
    </article>
    <article class="card gunman" data-tab="gunman" data-lang="ja" hidden>
      <h2>ジェシー<span>ガンマン</span></h2>
      <p class="blurb">つば広の帽子にロングコート、両手にリボルバー。攻撃はすべて射撃：パンチもキックもなし。弾は画面の約3分の1まで届き、距離を取り、身をかわし、跳びながら撃つのが得意。（相殺）弱の射撃（U・J）は相手の弱攻撃と、強の射撃（I・K）は相手の強攻撃と、ぴったり重なると打ち消し合う。遅いほうは3F早く動ける。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを20消費し、ガードゲージが空（20未満）のときは出せない。Quick Drawは攻撃が出ている間だけアーマー付き（発生中と硬直中はなし）：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>硬直が長くなった（v1.7.14）。</b>全ての射撃（超必殺技・空中・ダイナマイトを除く）は硬直が6F長くなり、下の「ガード」の数字は以前より6大きく不利。</p>
      <p class="note"><b>通常技の弾は怯ませない。ただし下段は怯ませる（v1.7.14）。</b>通常技（U・I・K・連続技の弾）はヒットしてもダメージだけで、相手はそのまま動ける。ジェシーは自分の硬直だけを受ける。相手は少しだけ押し戻される：U・Jで約10px、I・Kで約28px（最大36px）。ガードされたときは押し戻しが小さく（約4px）、マイナスは今まで通り。下段の弾（J・↓J・↓U・↓K）は相手の動きを止める（怯ませる）。必殺技（バンクショット・ロールショット・スカイショットなど）と超必殺技は今まで通り怯ませる／打ち上げる。</p>
      <p class="note"><b>弾は本物、フレームも本物。</b>弾は「発生（銃から出るフレーム）」と「硬直」を持つ飛び道具。ガードされたときや当たったときの有利不利は、ジェシーが動けるようになった時点から数えるので、重い射撃は反撃され、軽い射撃は安全。下の数字は発生（F）、ガード時・ヒット時の硬直差。弾は一つの高さを飛ぶ：<b>上段</b>はしゃがみをくぐり抜け、<b>上段</b>はしゃがみにも当たり、<b>下段</b>はしゃがみガードで防ぐ。</p>
      <p class="note"><b>弾数制限なし、アーマーなし。</b>15発とリロード（4秒）は廃止（弾切れは数字のない行動だった）。他のキャラと同じく3本のゲージが資源。必殺技のアーマーもなくなった（あるのはタックルだけ）。必殺技はすべて1ヒット：ファニングは三本の光跡だが当たりは広い一つ、「踊れ」は足元の一発で踊らせる。</p>
      <p class="note"><b>足運び。</b>射撃ごとに専用のポーズと足運び：腰だめ撃ちは下がりながら抜き、すね撃ちは滑り込み、二丁撃ちは踏ん張り、バク転ショットは後ろへ跳び、ロールショットは床を滑って跳ね起きながら撃つ。</p>
      <p class="note"><b>ホルスター。</b>構えでは手をホルスターの銃に添えている。攻撃するときだけ一瞬で抜く。</p>
      <p class="note"><b>テーマ.</b> 砂漠の夕日・琥珀と砂ぼこり。決して後れを取らない流れ者。決め技：近距離のUから始まる10ヒット「リードストーム」（下記）。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>腰だめ撃ち<small>上段、発生8F、29。近距離（約120px未満）：ヒット+2でのけぞり、ガード−6。遠距離：のけぞりなし、ヒット−6、ガード−11。下がりながら腰から素早く一発。画面の約3分の1まで届く。ヒット・ガード時に必殺技へキャンセルできる。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>すね撃ち<small>下段。発生8F・ガード時−14・ヒット時+1・カウンター+3・硬直16F。滑り込んですねを撃つ。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>二丁撃ち<small>上段、発生12F、60（2発）。近距離：ヒット+3でのけぞり、ガード−7。遠距離：のけぞりなし、ヒット−6、ガード−13。足を踏ん張って両方の銃を撃つ。しゃがみにも当たる。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>ヘビーショット<small>上段、発生12F、80、ダウン。近距離：ヒット+4でのけぞり、ガード−11。遠距離：のけぞりなし、ヒット−6、ガード−16。反動の大きい一発。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>スナップショット<small>下段。発生8F・ガード時−14・ヒット時+1・カウンター+3・硬直16F。しゃがんだままの早撃ち：一番速いボタン。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>しゃがみ撃ち<small>下段。発生8F・ガード時−14・ヒット時+1・カウンター+3・硬直17F。低く滑ってすねを撃つ。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>スカイショット<span class="tg aa">対空</span><small>下段。発生17F・ガード時−18・ダウン・硬直22F。目の前の床を撃ち、跳ね上がった弾が相手を持ち上げる（通常技の弾と同じ距離まで）。追撃の起点。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>地面撃ち<small>下段。発生12F・ガード時−18・ヒット時+1・カウンター+3・硬直23F。滑り込んで床すれすれに撃つ。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中射撃<small>空中のJ・Kは斜め下へ撃つ。U・Iは素早い射撃。ダメージは半分（15〜18）。弾は前方へ浅い角度で飛び（真下の相手にだけ急角度）、射程は約260px。空中Kは2発を1発ずつ、空中Iは2発同時に撃つ。</small></td><td class="cmd">空中</td></tr>
          <tr><td>ファニング<small>上段。発生16F・ガード時−8・ヒット時+3・カウンター+5・硬直17F。もう一方の手でハンマーを叩き、三本の光跡が扇状に走るが当たりは広い一つ。ヒット時にスーパーへキャンセルできる。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>早撃ち<span class="tg arm">アーマー</span><small>上段。発生15F・ガード時−11・ヒット時+3・カウンター+5・硬直22F。一番速い必殺技：滑り込みながら稲妻の一発。反撃されにくい。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>ロールショット<span class="tg arm">アーマー</span><small>上段。発生20F・ガード時−12・ヒット時+3・カウンター+5・硬直22F。床を低く滑って（上段はほぼ頭上を通る）跳ね起きて撃つ。攻撃が出ている間だけアーマー（1発耐える。ガードゲージを使う）。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>ジャンプショット<span class="tg inv">無敵</span><small>上段。発生21F・ガード時−8・ヒット時+4・カウンター+7・硬直18F。高く（230）前へ跳んで頂点から真下に撃ち込む。空中にいる間は無敵（対空技には当たる）。空中にいる間にボタンを押すと、そのまま空中攻撃・空中技へつながる。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>ダイナマイト<span class="tg ovh">中段</span><small>中段。発生47F・ガード時−16・打ち上げ・硬直26F。火のついた棒を投げる。落ちた場所で爆発して相手を宙に吹き飛ばす。投げてから爆発まで長い置き技。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>双筒<small>上段（胴）。発生16F・ガード時−24・ヒット時+6・カウンター+9・硬直34F。大きく踏み込み、一直線に構えた二丁で腹に一発。反動でかかとが滑る。コンボの途中では従来の踊れ！が出る。対アーマー：アーマーごと当たる（ガードダッシュには効かない）。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>バク転ショット<span class="tg aa">対空</span><span class="tg inv">無敵</span><small>上段。発生18F・ガード時−12・ヒット時+1・カウンター+3・硬直24F。後ろへ高く（290）宙返りしながら撃つ。空中にいる間は無敵（ほかの対空技には当たる）。対空：空中攻撃と中段にアーマーで勝つ。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>決闘<small>4F目から22F間、ホルスターに手を添えて待つ。正面から攻撃されると先に抜く：抜き撃ち！60、打ち上げて追撃へ。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>バンクショット<small>上段、発生14F、ガード−21、ヒット+2、57。目の前の床を撃ち、跳ねた弾が相手に当たる。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>ダブルヘビーショット<small>上段、発生23F、ガード−21、85、ダウン。両方の銃を構えて巨大な一発。発生も硬直もとても遅い。</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>鉛の雨（空中）<small>空中で両方の銃を真下に向け、相手に重い一撃を撃ち込む。ダウン、90ダメージ。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>跳弾ダイブ（空中）<small>空中で宙返りして撃ち、床で跳ね返った弾が相手を打つ。バウンド、94ダメージ。</small></td><td class="cmd">← ← + K</td></tr>
          <tr class="super"><td>Lv1：投げ縄さばき（1ゲージ）<span class="tg jmp">跳び越す</span><small>1ゲージの攻撃（パワーアップの代わり）。上段（胴）。4ヒット、合計140ダメージ（投げは120）。最後の一発で必ず打ち上がり（打ち上げ・バウンドの回数に数えない）、追撃できる。暗転後21F・ガード−20・ステージの約4割先まで届く。出始めは無敵。ジャンプで跳び越せる。ガードは立ちでもしゃがみでもできる。連続技の中では8割のダメージ。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ53）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ<small>ガード不能。両方の銃をしまって→→+Uのように突進し、つかんで投げる：120ダメージ、ガードゲージ−40、ダウン。上段：しゃがみかジャンプでかわせる。アーマーなし：突進中・つかみ動作中に攻撃を当てれば止められる。両方のパンチを同時に押す。出たばかりのパンチを上書きする。</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2スーパー：弾丸の嵐<small>ゲージ2本。腰から5発を扇状に撃ち、最後の重い一発でダウン。光跡は相手がどこにいても当たる。合計280ダメージ（最後の一発は倍）、コンボ中は0.7倍（約196）。演出中は無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3スーパー：真昼の決闘<small>ゲージ3本。すべてが止まり、胴体に10発（上段：立ちでもしゃがみでもガード可）、最後に巨大な一撃で吹き飛ばす。合計約395ダメージ（体力の40%）、コンボ中は0.7倍（約275）。演出中は無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + パンチ + キック</td></tr>
        </tbody>
      </table></div>
      <button class="pill watch" data-watch="gunman">▶ ジェシーのコンボ見本を見る</button>
      <p class="note">追撃は狙い撃ち：追い撃ち、二丁追い撃ち、締めの一発。相手を少しの間空中に留める。</p>
      <p class="note"><b>連続技の距離ルール。</b> 二発目・クロスドロー・回転撃ちもU/I/Kと同じ：遠い（約120px以上）とのけぞりなし・ヒット−6、近いとのけぞりありでヒット+2、近いガードは小さい不利（−6）。ダウン・打ち上げの締めは今まで通り。ほぼ密着（約105px以内）ではガードでも+2、ヒットはさらに+2。</p>
      <p class="note"><b>リードストーム（10ヒット）。</b> 腰撃ちが近距離（約120px未満）でヒットすると始まる。続けてU、U、K＝セカンドショット、クロスドロー、ポイントブランク（ここまではガードされても出せる。ガード−10、ポイントブランクの後は−16）。ポイントブランクがヒットしたら → → + U ファン・ザ・ハンマー、J シンショット、I ツインショット、← ← + K ショーダウン・ドロー（相手を浮かせるがジャグルには数えない）。ショーダウン・ドローがヒットしたら ← ← + I 踊れ！、↓ + K グラウンドショット（ダウン）。撃つたびに腕が跳ね上がり後ろへ滑る。各段は発生・持続・戻りを最後まで再生する。旧U、U、U、U、Kは置き換え。<b>その他の連続技。</b> 途中のIで跳弾ランチャー（打ち上げ）、Kでファニング・フィナーレ。J、J、K：ロウショット2、溝撃ち（ダウン）。空中追撃：追い撃ち、二丁追い撃ち、コインショット、六連射の締め。ジャンプして追うと：空中射撃、空中二丁撃ち、空中ファン、急降下連射。</p>
      <h3>コンボ見本</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>1〜5. 起点<small>↓+Iスカイショット、←←+Uダイナマイト、←←+K決闘（カウンター）、→→+Kジャンプショットと→→+I早撃ちから連続技へ。どれも追撃はU、U、K。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>7〜11. 単発の射撃<small>ファニング、バンクショット、ダブルヘビーショット、ロールショット、バク転ショット。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>12〜14. キャンセル<small>Uからファニング、Iからバンクショット、早撃ちから弾丸の嵐（2ゲージ）。</small></td><td class="cmd">U</td></tr>
          <tr><td>15〜16. スーパー<small>弾丸の嵐（2ゲージ）、真昼の決闘（3ゲージ）。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr><td>17〜19. タックル・つかみ<small>↓+パンチ+キックで打ち上げ、U、U、K。つかみ。走る速さは距離に関係なく一定で、最大280px。技後の硬直も短い。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>20〜22. 最大コンボ<small>↓+I、U、I（コインショット）、K。↓+I、ジャンプ、U、→→+I：鉛の雨。↓+I、ジャンプ、U、←←+K：跳弾ダイブでバウンド、そしてU、U、K。</small></td><td class="cmd">↓ + I</td></tr>
        </tbody>
      </table></div>
    </article>
`);
