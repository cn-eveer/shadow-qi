'use strict';
// Move list: Tetsu, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
// Generated from the frame data page (js/spec-data.js): names, heights, startup (発生), guard and hit advantage.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card brawler" data-tab="brawler" data-lang="en">
      <h2>TETSU<span>Qi Brawler</span></h2>
      <p class="blurb">A Bajiquan qi master: every strike stamps down into a wide horse stance. Strong, plus-on-guard normals, invincible charges (Qi Drive Palm, Shoulder Charge), an invincible Cyclone Lariat in the air, and qi blasts from afar.</p>
      <p class="note"><b>24F limit (v1.7.16).</b> Nothing of Tetsu's starts up, stays active or recovers longer than 24F (only Iron Brow, the armor break, recovers in 40F). His rushes (Meteor Fist, Qi Drive Palm, Qi Scoop, Shoulder Charge, Cyclone Lariat) must connect by frame 24 or they stop short and go into recovery: Meteor Fist and the Lariat reach about 100–150 px, the Shoulder Charge and Scoop about 200 px.</p>
      <p class="note"><b>Tough charges.</b> Qi Drive Palm and Shoulder Charge are invincible to blows during their start-up; after that, and against shots at any time, they have armor for one hit (the second stops them). The Guard Dash has armor too and, during the power-up, so do I, K, ↓ + I, ↓ + K and every special (only while the blow is out: none in the start-up or the recovery, and these two are then not invincible in start-up either); lows and armor breaks go straight through that. Once guarded, the armor is gone. Throws and supers still hit. Using one of these techniques takes 20 guard meter.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage (the frame data page’s values).</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Qi Jab<small>High. 9F · −6 guarded · +2 on hit.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Quick Kick<small>High. 9F · −6 guarded · +2 on hit.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Qi Palm<small>High. 13F · −12 guarded · +3 on hit.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Axe Kick<small>Mid. 13F · −8 guarded · +4 on hit.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Low Jab<small>Low. 9F · −10 guarded · +3 on hit.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Low Kick<small>Low. 9F · −12 guarded · +3 on hit.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Rising Fist<span class="tg aa">Anti-air</span><small>High. 13F · −16 guarded · launches.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Qi Sweep<small>Low. 13F · −16 guarded · +5 on hit.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Jab<small>Mid. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Air Kick<small>Mid. 9F · +2 guarded · +10 on hit.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Air Palm<small>Mid. 12F · +5 guarded · +12 on hit. Horizontal, for air-to-air.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Axe Drop<small>Mid. 15F · +6 guarded · +14 on hit.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>Meteor Kick<small>Mid. 10F · −5 guarded · knockdown (bounces them in a combo).</small></td><td class="cmd">↓ + K in the air</td></tr>
          <tr><td>Falling Qi Hammer<small>Mid · 2 hits. 11F · −8 guarded · knockdown. Lands crouching.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Cyclone Air Kick<small>Mid · 2 hits. 15F · −5 guarded · knocks them down.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr><td>Qi Push Palm<small>Mid. 10F · −6 guarded · carries a juggled opponent 140 px forward (he flies with them). Air only.</small></td><td class="cmd">→ → + U in the air</td></tr>
          <tr><td>Rush Kick<small>Mid · 2 hits. 12F · −10 guarded · carries them 80 px with each kick (160 px).</small></td><td class="cmd">→ → + J in the air</td></tr>
          <tr><td>Wall Smash Palm<small>Mid. 14F · −14 guarded · drives them 330 px sideways. A wall in reach = <b>WALL SMASH</b> (see below); otherwise a knockdown.</small></td><td class="cmd">← ← + I in the air</td></tr>
          <tr><td>Qi Blast<small>High. 15F up close (38F from 300 px away) · travels 403 px · −5 guarded (+4 from far away) · +4 on hit (+20 from far away).</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Meteor Fist<span class="tg ovh">Mid</span><small>Mid · 2 hits. 19F up close (32F from 300 px away) · −12 guarded · +3 on hit.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Qi Drive Palm<span class="tg inv">Invincible</span><span class="tg can">Cancel</span><small>High. A downward hand chop (手刀). 17F · −19 guarded · +14 on hit. Invincible to blows during start-up, then armor (one hit; shots are always armored, never dodged). CANCEL: press ↓ before it hits or after it hit, not once it was guarded (a tap during the hit pause counts). He is free at once and guards on his own for the frames that were left; the armor runs on for the frames it would still have had.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Iron Brow<small>High (body). +4 on hit. He throws both fists behind him, lunges and drives his forehead into their belly, then sags to one knee. As a follow-up in a combo the old low Qi Scoop comes out. Armor break: it goes straight through armor (except the Guard Dash). First hit on frame 12, 40F recovery, −28 guarded.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Shoulder Charge<span class="tg inv">Invincible</span><span class="tg can">Cancel</span><small>High · 2 hits. 17F up close (22F from 200 px, 29F from 300 px away) · −19 guarded · knocks them down. Invincible to blows during start-up, then armor (one hit; shots are always armored, never dodged). CANCEL: press ↓ from the 2nd frame on — before it hits or after it hit, not once it was guarded — and the charge stops: the rest of its active and recovery frames are skipped, he can move at once, and he guards on his own for as many frames as were left (at most 60).</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Push Parry<small>A parry: ready on the 8th frame, then 15 frames of window. A caught strike is answered with 3 unblockable blows (qi palm counter, elbow counter, throw counter) that knock down. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Qi Wave<small>Mid. 16F up close (54F from 300 px away) · travels 350 px · −9 guarded (+4 from far away) · stuns. One big, slow ball.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Earth Stomp<small>Low. The shockwave runs about half the stage. 16F · −19 guarded · knockdown.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Cyclone Lariat<span class="tg aa">Anti-air</span><span class="tg inv">Invincible</span><small>Mid · 2 hits. 20F up close (34F from 200 px or more away) · −23 guarded · knocks them down. Invincible while he is in the air (frames 10–33, no damage at all); no armor (it is a mid). Anti-air: it has armor against jump attacks and mids from above, so it wins against them. Anti-air blows (Lyra's Spirit Fist, Jesse's Backflip Shot and Sky Shot ...) still hit him.</small></td><td class="cmd">← ← + K</td></tr>
          <tr class="super"><td>Lv1: Super Saiyan (1 bar)<small>Power-up. The gathering is long and unguarded (40F): a hit stops it. For 10 seconds his attacks hit ×1.25 and I, K, ↓ + I, ↓ + K and his specials have armor for one hit while the blow is out (not in the start-up or the recovery); lows, armor breaks, throws and supers go through it, and a guarded attack loses it.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 15–17 from any range up to ~280 px, launches (59 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in like → → + U, then seizes and throws: 120 damage, −40 guard meter, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush or the reach stops it. Press both punches together; it takes over a punch that has just started.</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2: Qi Barrage (2 bars)<small>8 hits. 6F · −20 guarded · knockdown (a wall splat near a wall). Invincible through startup and active frames. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: Meteor Qi Dive (air) (2 bars)<small>7 hits. 6F · −18 guarded · knockdown. Invincible through startup and active frames. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: Great Qi Cannon (3 bars)<small>15 hits. 7F · −40 guarded · launches. Invincible through startup and active frames. Also in the air (12 hits, falling to the ground). Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is still coming out (pressed after it, it’s a separate attack). On hit they always connect; guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Axe Combo<small>Axe Kick, Crescent Heel. Mid, Mid. 13F · −16 guarded · knocks them down.</small></td><td class="cmd">K, K</td></tr>
          <tr><td>Twin Jab Stamp<small>Qi Jab, Twin Qi Jab, Stamping Kick. High, High. 9F · −16 guarded · knockdown.</small></td><td class="cmd">U, U, K</td></tr>
          <tr><td>Twin Quick Kick<small>Quick Kick, Quick Kick 2. High. 9F · −6 guarded.</small></td><td class="cmd">J, J</td></tr>
          <tr><td>Quick Heel Smash<small>Quick Kick, Heel Smash. High, High. 9F · −16 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Quick Chain Kick<small>Quick Kick, Quick Kick 2, Heel Smash. High, High. 9F · −16 guarded · knockdown.</small></td><td class="cmd">J, J, K</td></tr>
          <tr><td>Twin Jab Palm<small>Qi Jab, Twin Qi Jab, Qi Palm Thrust. High, High. 9F · −16 guarded · knockdown.</small></td><td class="cmd">U, U, U</td></tr>
          <tr><td>Twin Jab Upper<small>Qi Jab, Twin Qi Jab, Rising Upper. High. 9F · −16 guarded · knocks them back, no launch.</small></td><td class="cmd">U, U, I</td></tr>
          <tr><td>Kick-Palm Burst<small>Quick Kick, Kick-Palm Burst. High. 9F · −16 guarded · knockdown.</small></td><td class="cmd">J, I</td></tr>
          <tr><td>Iron Elbow<small>Qi Palm, Iron Elbow. High, High. 13F · −16 guarded · knockdown (a WALL SMASH within 200 px of a wall).</small></td><td class="cmd">I, I</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). A hit gives you 60% of its damage in MP (them 40%); a guarded hit 8% (them 12%). Supers cost whole bars and can be cancelled into from any normal or technique that hits.</p>
      <p class="note"><b>Chip and scaling.</b> Guarded hits chip 5% (normals), 12% (techniques) or 20% (supers), never the last point. In a combo each hit does 100%, 100%, 80%, 70% … down to 10%; a light starter (U, J, ↓ + U, ↓ + J, air U, air J) 20% less; supers never below 30 / 40 / 50%.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U and ↓ + J cancel into any technique (on hit or guard) or a super (on hit). Jump attacks cancel into an air technique or the air Lv2 on hit.</p>
      <p class="note"><b>Highs and crouching.</b> High normals and strings pass over a crouching fighter; techniques and supers can’t be ducked.</p>
      <p class="note"><b>Juggles.</b> A launch sends them high and they fall at the normal pace; 8 juggle hits, then they drop out, and one bounce per combo. In a juggle the jump goes up to their height.</p>
      <p class="note"><b>Wall smash (Tetsu only).</b> Wall Smash Palm (air) or Iron Elbow (near a wall) drives them into the wall: freeze, shake, 45 damage, they stick for 8 frames, bounce back toward Tetsu in a short arc and land in a 40-frame standing hit-stun, so the combo goes on on the ground. It is not a juggle hit, a lift or a bounce (it uses none of the limits), once per combo, and it never knocks out by itself. Carry route: Rising Fist, Qi Push Palm, Rush Kick, Wall Smash Palm.</p>
      <button class="pill watch" data-watch="brawler">▶ Watch Tetsu’s sample combos</button>
    </article>
    <article class="card brawler" data-tab="brawler" data-lang="ja" hidden>
      <h2>テツ<span>気の拳士</span></h2>
      <p class="blurb">八極拳の気功使い。震脚で踏み込んで打つ。ガードされても有利な通常技、無敵の突進（気功ドライブ掌・鉄山靠・旋風ラリアット）、遠くからの気弾、飛び込みには昇拳。</p>
      <p class="note"><b>24F上限（v1.7.16）。</b>鉄の技は発生・持続・硬直のどれも24Fを超えない（対アーマーの鉄額だけは硬直40F）。突進技（流星拳・気功ドライブ掌・気の掬い・ショルダーチャージ・旋風）は24F目までに当たらなければ手前で止まって硬直に入る：流星拳と旋風は約100〜150px、ショルダーと掬いは約200pxまで。</p>
      <p class="note"><b>耐える突進。</b>気功ドライブ掌と鉄山靠は発生中だけ打撃に無敵。その後と、飛び道具・射撃に対しては1発だけ耐えるアーマー（2発目で止まる）。ガードダッシュもアーマー。パワーアップ中はI・K・↓+I・↓+Kと必殺技にもアーマーが付き（攻撃が出ている間だけ。発生中と硬直中はなし。この2つの発生の無敵もなくなる）、下段と対アーマー技はそれを貫く。ガードされるとアーマーは消える。投げと超必殺技は当たる。対象の技は出すだけでガードゲージを20使う。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時（フレームデータページの値）。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>気の突き<small>上段。9F・ガード−6・ヒット+2。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>速蹴り<small>上段。9F・ガード−6・ヒット+2。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>気掌<small>上段。13F・ガード−12・ヒット+3。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>踵落とし<small>中段。13F・ガード−8・ヒット+4。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>下段突き<small>下段。9F・ガード−10・ヒット+3。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>下段蹴り<small>下段。9F・ガード−12・ヒット+3。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>昇拳<span class="tg aa">対空</span><small>上段。13F・ガード−16・ヒット：打ち上げ。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>気払い<small>下段。13F・ガード−16・ヒット+5。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中弱パンチ<small>中段。8F・ガード+2・ヒット+10。</small></td><td class="cmd">空中で U</td></tr>
          <tr><td>空中弱キック<small>中段。9F・ガード+2・ヒット+10。</small></td><td class="cmd">空中で J</td></tr>
          <tr><td>空中掌<small>中段。12F・ガード+5・ヒット+12。 横に振る対空・空対空。</small></td><td class="cmd">空中で I</td></tr>
          <tr><td>空中踵落とし<small>中段。15F・ガード+6・ヒット+14。</small></td><td class="cmd">空中で K</td></tr>
          <tr><td>流星蹴り<small>中段。10F・ガード−5・ヒット：ダウン（コンボ中はバウンド）。</small></td><td class="cmd">空中で ↓ + K</td></tr>
          <tr><td>落気槌<small>中段・2ヒット。11F・ガード−8・ヒット：ダウン。 しゃがんで着地。</small></td><td class="cmd">空中で → → + I</td></tr>
          <tr><td>空中旋風脚<small>中段・2ヒット。15F・ガード−5・ヒット：ダウン。</small></td><td class="cmd">空中で ← ← + K</td></tr>
          <tr><td>気掌押し<small>中段。10F・ガード−6・宙に浮いた相手を前へ140px運ぶ（一緒に飛ぶ）。空中のみ。</small></td><td class="cmd">空中で → → + U</td></tr>
          <tr><td>突進蹴り<small>中段・2ヒット。12F・ガード−10・1発ごとに80px運ぶ（合計160px）。</small></td><td class="cmd">空中で → → + J</td></tr>
          <tr><td>壁砕き掌<small>中段。14F・ガード−14・横へ330px吹き飛ばす。射程内に壁があれば<b>壁砕き</b>（下記）、なければダウン。</small></td><td class="cmd">空中で ← ← + I</td></tr>
          <tr><td>気弾<small>上段。近くで15F（300px離れると38F）・飛距離403px・ガード−5（遠くからは+4）・ヒット+4（遠くからは+20）。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>流星拳<span class="tg ovh">中段</span><small>中段・2ヒット。近くで19F（300px離れると32F）・ガード−12・ヒット+3。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>気功ドライブ掌<span class="tg inv">無敵</span><span class="tg can">キャンセル可</span><small>上段。振り下ろす手刀。17F・ガード−19・ヒット+14。 発生中は打撃に無敵、その後はアーマー（1発。射撃には常にアーマー）。キャンセル：当たる前か当てた後に↓、ガードされたら不可（ヒットストップ中の一瞬の入力も有効）。すぐ動けて、残りのフレーム分だけ自動でガードする。アーマーは本来続くはずだった分だけ続く。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>鉄額<small>上段（胴）。ヒット+4。両拳を後ろへ振り、深く踏み込んで腹に頭突き。その後は片膝をつく。コンボの途中では従来の気の掬い（下段）が出る。対アーマー：アーマーごと当たる（ガードダッシュには効かない）。発生12F・硬直40F・ガード−28。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>鉄山靠<span class="tg inv">無敵</span><span class="tg can">キャンセル可</span><small>上段・2ヒット。近くで17F（200px離れると22F・300px離れると29F）・ガード−19・ヒット：ダウン。 発生中は打撃に無敵、その後はアーマー（1発。射撃には常にアーマー）。 ↓キャンセル：2フレ目以降（当てる前か当てた後。ガードされたら不可）に↓を押すと技が止まり、残りの持続・硬直は飛ばして、すぐ動ける。残りのフレーム数（最大60）のあいだ自動でガードする。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>押し受け<small>当て身。8F目から受付15F。取るとガード不能の3連撃（気掌返し・肘返し・投げ返し）でダウン。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>気功波<small>中段。近くで16F（300px離れると54F）・飛距離350px・ガード−9（遠くからは+4）・ヒット：気絶。 大きく遅い一発。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>大地踏み<small>下段。衝撃波はステージの約半分まで。16F・ガード−19・ヒット：ダウン。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>旋風ラリアット<span class="tg aa">対空</span><span class="tg inv">無敵</span><small>中段・2ヒット。近くで20F（200px以上離れると34F）・ガード−23・ヒット：ダウン。 空中にいる間は無敵（ダメージなし）。中段のためアーマーはなし。 対空：空中攻撃と中段にアーマーで勝つ。 対空技（リラの霊気の拳、ジェシーのバク転ショット・スカイショットなど）には当たる。</small></td><td class="cmd">← ← + K</td></tr>
          <tr class="super"><td>Lv1：超気（1ゲージ）<small>パワーアップ。気を溜める間は長く無防備（40F）で、攻撃を受けると止まる。10秒間、攻撃のダメージが1.25倍になり、I・K・↓+I・↓+Kと必殺技に、攻撃が出ている間だけ1発耐えるアーマーが付く（発生中と硬直中はなし）。下段・対アーマー技・投げ・超必殺技は貫き、ガードされるとアーマーは消える。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ59）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ技<small>ガード不能。→ → + U のように踏み込んで掴み、投げる：ダメージ120、ガードゲージ−40・ダウン。上段：しゃがみやジャンプで避けられる。アーマーなし：突進中や掴む前に攻撃を当てれば止められる。パンチ2つを同時押し（出たばかりのパンチは掴みに切り替わる）。</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2：気弾連打（2ゲージ）<small>8ヒット。6F・ガード−20・ヒット：ダウン（壁際なら壁張り付き）。 発生から持続まで無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv2：流星気落とし（空中）（2ゲージ）<small>7ヒット。6F・ガード−18・ヒット：ダウン。 発生から持続まで無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">空中で ← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3：大気功砲（3ゲージ）<small>15ヒット。7F・ガード−40・ヒット：打ち上げ。 発生から持続まで無敵。 空中でも出せる（12ヒット、地面へ落ちながら）。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + パンチ + キック</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の攻撃が出ている間に次のボタンを押す（後から押すと別の攻撃になる）。ヒットすれば必ずつながる。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>踵落とし連撃<small>踵落とし→三日月踵。中段・中段。13F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">K, K</td></tr>
          <tr><td>連拳踏み蹴り<small>気の突き→気の連拳→踏み蹴り。上段・上段。9F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">U, U, K</td></tr>
          <tr><td>連続速蹴り<small>速蹴り→速蹴り2。上段。9F・ガード−6。</small></td><td class="cmd">J, J</td></tr>
          <tr><td>速蹴り踵砕き<small>速蹴り→踵砕き。上段・上段。9F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>速蹴り連鎖<small>速蹴り→速蹴り2→踵砕き。上段・上段。9F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">J, J, K</td></tr>
          <tr><td>連拳掌打<small>気の突き→気の連拳→気の掌突き。上段・上段。9F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">U, U, U</td></tr>
          <tr><td>連拳昇打<small>気の突き→気の連拳→昇り打ち。上段。9F・ガード−16・ヒット：ノックバック（打ち上げなし）。</small></td><td class="cmd">U, U, I</td></tr>
          <tr><td>蹴り掌打<small>速蹴り→蹴り掌打。上段。9F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">J, I</td></tr>
          <tr><td>鉄肘<small>気掌→鉄肘。上段・上段。13F・ガード−16・ヒット：ダウン（壁まで200px以内なら壁砕き）。</small></td><td class="cmd">I, I</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b> 3本（300 MP）。ヒットでダメージの60%（相手は40%）、ガードされると8%（相手は12%）たまる。超必殺技はゲージを本数で使い、当たった通常技・必殺技からキャンセルできる。</p>
      <p class="note"><b>削りと補正。</b> ガードの削りは通常技5%・必殺技12%・超必殺技20%（最後の1は削れない）。コンボのダメージは100%・100%・80%・70%…最低10%。弱攻撃始動（U・J・↓+U・↓+J・空中U・空中J）はさらに20%減。超必殺技は30／40／50%より下がらない。</p>
      <p class="note"><b>キャンセル。</b> U・J・I・K・↓+U・↓+Jは必殺技（ヒット・ガード）か超必殺技（ヒット）へキャンセルできる。ジャンプ攻撃はヒットで空中必殺技か空中Lv2へ。</p>
      <p class="note"><b>上段としゃがみ。</b> 上段の通常技と連続技はしゃがんだ相手の上を空振りする。必殺技と超必殺技はしゃがんでもかわせない。</p>
      <p class="note"><b>空中コンボ。</b> 打ち上げは高く上がり、普通の速さで落ちる。8ヒットで落ちる。バウンドは1回。コンボ中のジャンプは相手の高さまで届く。</p>
      <p class="note"><b>壁砕き（テツ専用）。</b> 壁砕き掌（空中）か、壁際の鉄肘で相手を壁へ叩きつける。ヒットストップ・画面揺れ・45ダメージ、約8F壁に張り付き、テツの方へ跳ね返って立ちの40Fのひるみになるので、地上で連続技が続く。ジャグルのヒット数・打ち上げ・バウンドには数えない。1コンボに1回、これだけで倒れることはない。運びルート：昇拳 → 気掌押し → 突進蹴り → 壁砕き掌。</p>
      <button class="pill watch" data-watch="brawler">▶ テツのコンボ見本を見る</button>
    </article>
`);
