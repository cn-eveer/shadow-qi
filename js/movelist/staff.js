'use strict';
// Move list: Mei, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
// Generated from the frame data page (js/spec-data.js): names, heights, startup (発生), guard and hit advantage.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card staff" data-tab="staff" data-lang="en">
      <h2>MEI<span>Staff Fighter</span></h2>
      <p class="blurb">A kung fu staff fighter who keeps you at the staff’s tip: Long Staff Thrust (I) and Windmill Swing (K) reach far but are slow, her short tools (U, J, ↓ + J) are quick, and Rising Staff and Cloud Rising Upper stop jump-ins.</p>
      <p class="note"><b>Armor (v1.7.14).</b> Long Staff Lunge has armor from frame 6 to the end of its active frames: it absorbs a hit (it hurts, but the move keeps going; the armor lasts 8 frames longer than the active frames, v1.7.14) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 20 guard meter, and it cannot be used with the guard meter empty or below 20. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage (the frame data page’s values).</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Staff Tap<small>High. 12F · −6 guarded · +2 on hit.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Butt Strike<small>High. 12F · −6 guarded · +2 on hit.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Long Staff Thrust<small>High. 15F · −12 guarded · +3 on hit. The longest reach on the ground.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Windmill Swing<small>High. 15F · −8 guarded · +4 on hit.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Low Tap<small>Low. 12F · −10 guarded · +3 on hit.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Low Sweep<small>Low. 14F · −10 guarded · knockdown.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Rising Staff<small>High. 15F · −16 guarded · launches. Anti-air. Invincible 1–13F.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Long Low Sweep<small>Low. 25F · −24 guarded · knockdown, −7 on hit. Reaches about 40 px further than ↓ + J.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Tap<small>Mid. 10F · +2 guarded · +10 on hit.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Air Butt Strike<small>Mid. 11F · +2 guarded · +10 on hit.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Air Long Thrust<small>Mid. 15F · +5 guarded · +12 on hit. Horizontal, for air-to-air.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Air Staff Drop<small>Mid. 18F · +6 guarded · +14 on hit.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>Cloud Dive<small>Mid. 12F · −5 guarded · knockdown (bounces them in a combo).</small></td><td class="cmd">↓ + K in the air</td></tr>
          <tr><td>Staff Vault Smash<small>Mid · 2 hits. 13F · −8 guarded · knockdown. Lands crouching.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Cloud Hop Strike<small>Mid · 2 hits. 16F · −5 guarded · knocks them down.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr><td>Staff Boomerang<small>High. 10F up close (23F from 300 px away) · travels 380 px · −15 guarded (−33 from far away) · +6 on hit.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Staff Whirlwind<small>High. 18F up close (32F from 300 px away) · travels 380 px · −15 guarded · 70. It starts a juggle only on someone in the air; on one standing on the floor it is a plain hit. Like the Boomerang, but thrown from low: the spinning staff curves up like an uppercut, and what it catches is launched for a juggle. One hit, going out.</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>Cloud Rush<small>Low · 2 hits. 18F · −40 guarded · +3 on hit. She springs up after a guarded blow, and that is why the minus is so large. Counted from the moment she can act again in the air (14F after the spring) it is −12.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Long Staff Lunge<span class="tg arm">Armor</span><small>High. 17F · −41 guarded · knockdown (a wall splat near a wall). She springs up after the blow, hit or guarded; guarded, that makes the minus very large. Counted from the moment she can act again in the air (14F after the spring) it is −13.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Pole Spin Kick<small>Low. 17F · −8 guarded.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Cyclone Cartwheel<span class="tg ovh">Mid</span><small>Mid · 3 hits (cartwheel kick, staff, staff). 23F · −19 guarded · launches (leads into air combos). A ground dash, no spring-up afterwards (1.7.16).</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Whirling Guard<small>A parry from the 4th frame for 29 frames. A caught strike is answered with one unblockable throw, Cloud Toss (the staff hooks the arm and slams them down; the damage of the old 3 blows together), knockdown. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Cloud Somersault<span class="tg ovh">Mid</span><span class="tg inv">Invincible</span><small>Mid. 34F · −15 guarded · knockdown. Invincible while he is in the air (no damage at all) — except against anti-air blows (Lyra's Spirit Fist, Jesse's Backflip Shot and Sky Shot, and the other anti-airs), which still hit.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Back Vault Smash<span class="tg aa">Anti-air</span><small>Low. 18F · −21 guarded · launches. She vaults back, lands crouched and sweeps the staff low along the floor. Anti-air: it has armor against jump attacks and mids from above, so it wins against them.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Cloud Rising Upper<span class="tg aa">Anti-air</span><small>High · 2 hits. 20F · −19 guarded · knocks them down. Anti-air. Invincible 4–16F. A long hop back (about 100 px), then a fast dash in (about 300 px) to the rising upper. Press ↓ while she is hopping back to cancel it: no strike, and she is back in neutral a moment later.</small></td><td class="cmd">← ← + K</td></tr>
          <tr class="super"><td>Lv1: Golden Cloud (1 bar)<small>Power-up. The gathering is long and unguarded (40F): a hit stops it. For 10 seconds her staff reaches about 50px further on every strike and her attacks do 1.4× damage.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 15–17 from any range up to ~280 px, launches (66 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in like → → + U, then seizes and throws: 120 damage, −40 guard meter, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush or the reach stops it. Press both punches together; it takes over a punch that has just started.</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2: Staff Storm (2 bars)<small>8 hits. 7F · −20 guarded · knockdown (a wall splat near a wall). Invincible through startup and active frames. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: Cloud Meteor Dive (air) (2 bars)<small>7 hits. 7F · −18 guarded · knockdown. Invincible through startup and active frames. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: Cloud Dragon Barrage (3 bars)<small>15 hits: six dragon thrusts, five cloud whirls, then the Rising Dragon that launches. 10F · −40 guarded · launches. Invincible through startup and active frames. Also in the air (12 hits, falling to the ground). Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is still coming out (pressed after it, it’s a separate attack). On hit they always connect; guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Staff Flurry<small>Staff Tap, Staff Tap 2, Pole Drive. High, High. 12F · −16 guarded · knockdown.</small></td><td class="cmd">U, U, U</td></tr>
          <tr><td>Staff Cloud Lift<small>Staff Tap, Staff Tap 2, Rising Staff Finish. High. 12F · −16 guarded · knocks them back, no launch.</small></td><td class="cmd">U, U, I</td></tr>
          <tr><td>Staff Ram Chain<small>Staff Tap, Staff Tap 2, Butt Drive. High, High. 12F · −16 guarded · knockdown.</small></td><td class="cmd">U, U, K</td></tr>
          <tr><td>Twin Butt Strike<small>Butt Strike, Butt Strike 2. High. 12F · −6 guarded.</small></td><td class="cmd">J, J</td></tr>
          <tr><td>Butt Smash<small>Butt Strike, Butt Smash. High, High. 12F · −16 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Butt Chain Smash<small>Butt Strike, Butt Strike 2, Butt Smash. High, High. 12F · −16 guarded · knockdown.</small></td><td class="cmd">J, J, K</td></tr>
          <tr><td>Triple Dragon Thrust<small>Long Staff Thrust, Dragon Thrust 2, Dragon Thrust 3. High. 15F · −16 guarded · +4 on hit. Three thrusts, each a little further out (1.7.16).</small></td><td class="cmd">I, I, I</td></tr>
          <tr><td>Double Swing<small>Windmill Swing, Back Swing (mid). High, High. 15F · −16 guarded · knocks them down. Ends with a mid: guard standing.</small></td><td class="cmd">K, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). A hit gives you 60% of its damage in MP (them 40%); a guarded hit 8% (them 12%). Supers cost whole bars and can be cancelled into from any normal or technique that hits.</p>
      <p class="note"><b>Chip and scaling.</b> Guarded hits chip 5% (normals), 12% (techniques) or 20% (supers), never the last point. In a combo each hit does 100%, 100%, 80%, 70% … down to 10%; a light starter (U, J, ↓ + U, ↓ + J, air U, air J) 20% less; supers never below 30 / 40 / 50%.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U and ↓ + J cancel into any technique (on hit or guard) or a super (on hit). Jump attacks cancel into an air technique or the air Lv2 on hit.</p>
      <p class="note"><b>Highs and crouching.</b> High normals and strings pass over a crouching fighter; techniques and supers can’t be ducked.</p>
      <p class="note"><b>Juggles.</b> A launch sends them high and they fall at the normal pace; 8 juggle hits, then they drop out, and one bounce per combo. In a juggle the jump goes up to their height.</p>
      <button class="pill watch" data-watch="staff">▶ Watch Mei’s sample combos</button>
    </article>
    <article class="card staff" data-tab="staff" data-lang="ja" hidden>
      <h2>メイ<span>棍使い</span></h2>
      <p class="blurb">相手を棍の先に置いて戦うカンフー棍術使い。長棍突き（I）と風車旋回（K）は遠くまで届くが遅い。近距離の小技（U・J・↓+J）は速く、昇り棍と雲昇棍で飛び込みを落とす。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを20消費し、ガードゲージが空（20未満）のときは出せない。Long Staff Lungeは6フレ目から持続の終わりまでアーマー付き：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時（フレームデータページの値）。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>杖突き<small>上段。12F・ガード−6・ヒット+2。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>石突き<small>上段。12F・ガード−6・ヒット+2。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>長棍突き<small>上段。15F・ガード−12・ヒット+3。 地上で最長のリーチ。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>風車旋回<small>上段。15F・ガード−8・ヒット+4。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>下段突き<small>下段。12F・ガード−10・ヒット+3。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>足払い<small>下段。14F・ガード−10・ヒット：ダウン。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>昇り棍<small>上段。15F・ガード−16・ヒット：打ち上げ。 対空。 1〜13F無敵。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>長足払い<small>下段。25F・ガード−24・ヒット：ダウン（−7）。↓ + J より約40px遠くまで届く。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中突き<small>中段。10F・ガード+2・ヒット+10。</small></td><td class="cmd">空中で U</td></tr>
          <tr><td>空中石突き<small>中段。11F・ガード+2・ヒット+10。</small></td><td class="cmd">空中で J</td></tr>
          <tr><td>空中長棍<small>中段。15F・ガード+5・ヒット+12。 横に振る対空・空対空。</small></td><td class="cmd">空中で I</td></tr>
          <tr><td>空中叩き落とし<small>中段。18F・ガード+6・ヒット+14。</small></td><td class="cmd">空中で K</td></tr>
          <tr><td>雲急降下<small>中段。12F・ガード−5・ヒット：ダウン（コンボ中はバウンド）。</small></td><td class="cmd">空中で ↓ + K</td></tr>
          <tr><td>棒高跳び叩き<small>中段・2ヒット。13F・ガード−8・ヒット：ダウン。 しゃがんで着地。</small></td><td class="cmd">空中で → → + I</td></tr>
          <tr><td>雲跳び打ち<small>中段・2ヒット。16F・ガード−5・ヒット：ダウン。</small></td><td class="cmd">空中で ← ← + K</td></tr>
          <tr><td>棍ブーメラン<small>上段。近くで10F（300px離れると23F）・飛距離380px・ガード−15（遠くからは−33）・ヒット+6。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>旋風棍<small>上段。近くで18F（300px離れると32F）・飛距離380px・ガード−15・70。空中の相手に当たったときだけジャグルになる。地上の相手には普通のヒット。ブーメランと似ているが、低い位置から投げ、回る棍がアッパーのように上へ曲がって飛ぶ。当たると打ち上げ。ヒットは行きの1回。</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>雲走り<small>下段・2ヒット。18F・ガード−40・ヒット+3。ガードされると宙に跳び上がるので、ガード時の不利が大きい。空中で再び動けるようになる時点（跳び上がりの14F後）から数えると−12。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>長棍突進<span class="tg arm">アーマー</span><small>上段。17F・ガード−41・ヒット：ダウン（壁際なら壁張り付き）。当たっても防がれても宙に跳び上がるので、ガードされると不利が非常に大きい。空中で再び動けるようになる時点（跳び上がりの14F後）から数えると−13。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>棒回転蹴り<small>下段。17F・ガード−8。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>旋風蹴り<span class="tg ovh">中段</span><small>中段・3ヒット（側転蹴り・棍・棍）。23F・ガード−19・ヒット：打ち上げ（空中コンボへ）。地上ダッシュで、技のあとに跳ね上がらない（1.7.16）。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>旋棍受け<small>4F目から29F間の当て身。取るとガード不能の投げ「雲投げ」1発（棍で腕を絡めて叩きつける。ダメージは従来の3連撃の合計）でダウン。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>觔斗雲<span class="tg ovh">中段</span><span class="tg inv">無敵</span><small>中段。34F・ガード−15・ヒット：ダウン。 空中にいる間は無敵（ダメージなし）。ただし対空技（リラの霊気の拳、ジェシーのバク転ショット・スカイショットなど）には当たる。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>後ろ棒高跳び叩き<span class="tg aa">対空</span><small>下段。18F・ガード−21・ヒット：打ち上げ。後ろへ跳び、しゃがんで着地し、杖で足元を払う。 対空：空中攻撃と中段にアーマーで勝つ。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>雲昇棍<span class="tg aa">対空</span><small>上段・2ヒット。20F・ガード−19・ヒット：ダウン。 対空。 4〜16F無敵。長く後ろへ跳び（約100px）、そこから速く前へ踏み込んで（約300px）昇り打つ。後ろへ跳んでいる間に↓を押すとキャンセル（攻撃は出ず、すぐ立ち状態に戻る）。</small></td><td class="cmd">← ← + K</td></tr>
          <tr class="super"><td>Lv1：金雲（1ゲージ）<small>パワーアップ。気を溜める間は長く無防備（40F）で、攻撃を受けると止まる。10秒間、すべての棍の攻撃が約50px長く届き、攻撃力が1.4倍になる。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ66）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ技<small>ガード不能。→ → + U のように踏み込んで掴み、投げる：ダメージ120、ガードゲージ−40・ダウン。上段：しゃがみやジャンプで避けられる。アーマーなし：突進中や掴む前に攻撃を当てれば止められる。パンチ2つを同時押し（出たばかりのパンチは掴みに切り替わる）。</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2：棍嵐（2ゲージ）<small>8ヒット。7F・ガード−20・ヒット：ダウン（壁際なら壁張り付き）。 発生から持続まで無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv2：雲流星落とし（空中）（2ゲージ）<small>7ヒット。7F・ガード−18・ヒット：ダウン。 発生から持続まで無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">空中で ← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3：雲龍乱舞（3ゲージ）<small>15ヒット：龍突き6発 → 雲回し5発 → 打ち上げの昇り龍。10F・ガード−40・ヒット：打ち上げ。 発生から持続まで無敵。 空中でも出せる（12ヒット、地面へ落ちながら）。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + パンチ + キック</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の攻撃が出ている間に次のボタンを押す（後から押すと別の攻撃になる）。ヒットすれば必ずつながる。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>杖連打<small>杖突き→杖突き2→棍の押し込み。上段・上段。12F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">U, U, U</td></tr>
          <tr><td>雲昇り連打<small>杖突き→杖突き2→昇り棍（締め）。上段。12F・ガード−16・ヒット：ノックバック（打ち上げなし）。</small></td><td class="cmd">U, U, I</td></tr>
          <tr><td>杖突き連撃<small>杖突き→杖突き2→石突き押し。上段・上段。12F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">U, U, K</td></tr>
          <tr><td>石突き連打<small>石突き→石突き2。上段。12F・ガード−6。</small></td><td class="cmd">J, J</td></tr>
          <tr><td>石突き砕き<small>石突き→石突き砕き。上段・上段。12F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>石突き連鎖<small>石突き→石突き2→石突き砕き。上段・上段。12F・ガード−16・ヒット：ダウン。</small></td><td class="cmd">J, J, K</td></tr>
          <tr><td>三連龍突き<small>長棍突き→龍突き2→龍突き3。上段。15F・ガード−16・ヒット+4。一突きごとに少しずつ伸びる三連突き（1.7.16）。</small></td><td class="cmd">I, I, I</td></tr>
          <tr><td>二連旋回<small>風車旋回→返し打ち（上段）。上段・上段。15F・ガード−16・ヒット：ダウン。 上段で締める：立ちガード。</small></td><td class="cmd">K, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b> 3本（300 MP）。ヒットでダメージの60%（相手は40%）、ガードされると8%（相手は12%）たまる。超必殺技はゲージを本数で使い、当たった通常技・必殺技からキャンセルできる。</p>
      <p class="note"><b>削りと補正。</b> ガードの削りは通常技5%・必殺技12%・超必殺技20%（最後の1は削れない）。コンボのダメージは100%・100%・80%・70%…最低10%。弱攻撃始動（U・J・↓+U・↓+J・空中U・空中J）はさらに20%減。超必殺技は30／40／50%より下がらない。</p>
      <p class="note"><b>キャンセル。</b> U・J・I・K・↓+U・↓+Jは必殺技（ヒット・ガード）か超必殺技（ヒット）へキャンセルできる。ジャンプ攻撃はヒットで空中必殺技か空中Lv2へ。</p>
      <p class="note"><b>上段としゃがみ。</b> 上段の通常技と連続技はしゃがんだ相手の上を空振りする。必殺技と超必殺技はしゃがんでもかわせない。</p>
      <p class="note"><b>空中コンボ。</b> 打ち上げは高く上がり、普通の速さで落ちる。8ヒットで落ちる。バウンドは1回。コンボ中のジャンプは相手の高さまで届く。</p>
      <button class="pill watch" data-watch="staff">▶ メイのコンボ見本を見る</button>
    </article>
`);
