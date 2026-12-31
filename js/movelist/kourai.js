'use strict';
// Move list: Kourai, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html. The numbers are those of the table KO in js/kourai-data.js (start-up = hit frame + 1).
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card kourai" data-tab="kourai" data-lang="en">
      <h2>LEO<span>The Dragon Emperor</span></h2>
      <p class="blurb">A big man in a long coat who commands a golden thunder dragon. It strikes out of magic circles.</p>
      <p class="note"><b>Who attacks.</b> U and J are his own fists and boots. I and K are the dragon, out of a circle.</p>
      <p class="note"><b>The sign in the circle tells you how to guard.</b> Horn = head: crouch and it misses. Diamond = body: guard standing or crouching. Teeth = low: guard crouching. Hanging claws = from above: guard standing.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Straight Fist<small>High (head). 11F · −6 guarded · +2 on hit (+4 counter) · 10F recovery. His own fist. A crouch ducks it.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Shin Cutter<small>Low. 11F · −12 guarded · +1 on hit (+3 counter) · 10F recovery. His own leg.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Dragon Jaws<small>High (body). 15F · −10 guarded · +4 on hit (+7 counter) · 16F recovery. The dragon. Reaches 225 px.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Falling Claw<span class="tg ovh">Mid</span><small>Mid. 17F · −10 guarded · +4 on hit (+7 counter) · 16F recovery. The dragon. Beats a crouching guard. Reaches 176 px.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Crouching Fist<small>Low. 11F · −12 guarded · +1 on hit (+3 counter) · 10F recovery. His own fist.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Floor Leg Sweep<small>Low. 13F · −12 guarded · +1 on hit (+3 counter) · 10F recovery. His own leg.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Rising Horn<span class="tg aa">Anti-air</span><small>High (head). 20F · −21 guarded · launches · 30F recovery. The dragon. Anti-air: it has armor against attacks from the air. The start of most of his combos.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Floor Tail<small>Low. 17F · −18 guarded · +1 on hit (+3 counter) · 14F recovery. The dragon. Reaches 220 px.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Fist<span class="tg ovh">Mid</span><small>Mid. 14F · −6 guarded · +3 on hit. His own fist.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Air Boot<span class="tg ovh">Mid</span><small>Mid. 14F · −6 guarded · +3 on hit. His own leg.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Air Jaws<span class="tg ovh">Mid</span><small>Mid. 15F · −8 guarded · +4 on hit. The dragon. Reaches 190 px.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Air Claw<span class="tg ovh">Mid</span><small>Mid. 16F · −10 guarded · +5 on hit. The dragon. The strongest jump attack he has.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>Storm Knuckles<span class="tg arm">Armor</span><small>High (body). 21F · −19 guarded · knockdown · 28F recovery. His own fists. 3 hits. No juggle. Armor while the blow is out: it absorbs one hit. Runs up to 138 px.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Thunder Boot<small>High (body). 17F · −8 guarded · +3 on hit (+5 counter) · 16F recovery. His own leg. Runs up to 74 px.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Thunder Dragon Cannon<small>High (body). 27F · −9 guarded · +5 on hit (+8 counter) · 24F recovery. The dragon. Reaches 340 px, as far as Dragon Leap.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Skyfall Tail<span class="tg ovh">Mid</span><small>Mid. 24F · −23 guarded · bounces them · 33F recovery. The dragon. Beats a crouching guard. Hits 96 to 246 px in front of him.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Unbroken Guard<small>A parry: ready on the 8th frame, then 15 frames of window. 37F in all if it catches nothing. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks. Only throws and the Guard Dash beat it. A success gives 30 MP. He strikes back for 60.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Far Jaws<small>Low. 27F · −20 guarded · knocks them down · 25F recovery. The dragon. It always comes up on the same spot, 256 to 346 px away: closer than that it misses.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Dragon Leap<span class="tg ovh">Mid</span><small>Mid. 33F · −17 guarded · knocks them down · 24F recovery. He rides the dragon, so it is slow: use it to jump over lows and dashes. Travels up to 200 px.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Emperor Roar<small>High (body). 18F · −25 guarded · knocks them down · 35F recovery. The dragon. Beats armor: it hits right through it (not the Guard Dash). Close range only: 150 px. It misses anyone who is jumping. In a combo it takes its 16F version.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Dragon Dive<span class="tg ovh">Mid</span><small>Mid. 23F · −18 guarded · knockdown. He rides the dragon. Travels up to 170 px forward.</small></td><td class="cmd">← ← + J in the air</td></tr>
          <tr><td>Thunder Heel<span class="tg ovh">Mid</span><small>Mid. 19F · −18 guarded · bounces them. His own leg. Dives up to 96 px forward.</small></td><td class="cmd">→ → + J in the air</td></tr>
          <tr><td>Thunderbolt Dive<span class="tg ovh">Mid</span><small>Mid. 19F · −18 guarded · bounces them. The dragon. Reaches 226 px.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Dragon Toss<span class="tg ovh">Mid</span><small>Mid. 19F · −18 guarded · launches. The dragon bites, then throws them up. 2 hits.</small></td><td class="cmd">→ → + K in the air</td></tr>
          <tr class="super"><td>Lv2: Four Seals (2 bars)<small>9 hits. 280 damage in all. 18F · −24 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: Seals in the Sky (air) (2 bars)<small>8 hits. 280 damage in all. 16F · −20 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: The Thunder Dragon Descends (3 bars)<small>10 hits. 390 damage in all. 20F · −40 guarded · knockdown.</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Sky Thunder Dragon (air) (3 bars)<small>10 hits. 390 damage in all. 18F · −40 guarded · knockdown.</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv1: Thunder Dragon Ascension (1 bar)<span class="tg jmp">Jump over</span><small>An attack for one bar, in place of a power-up. Hits the body. 4 hits, 140 damage in all (a throw does 120); the last one always launches (it does not use up a lift or a bounce), so a combo can follow. 23F after the flash · −20 guarded · reaches about four tenths of the stage. Invincible until its first blow. A jump goes over it; it can be guarded standing or crouching. Inside a combo it does 80 %.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 15–17 from any range up to ~280 px, launches (56 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in like → → + U, then seizes and throws: 120 damage, −40 guard meter, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush or the reach stops it. Press both punches together; it takes over a punch that has just started.</small></td><td class="cmd">U + I</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Each blow plays to its end before the next comes out. Guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Fist and Elbow<small>Straight Fist › Heavy Elbow. High (head). 2 hits. 11F · −8 guarded · +3 on hit.</small></td><td class="cmd">U, U</td></tr>
          <tr><td>Fists into Jaws<small>Straight Fist › Heavy Elbow › Closing Jaws. High (head). 3 hits. 11F · −16 guarded · launches.</small></td><td class="cmd">U, U, I</td></tr>
          <tr><td>Shin and Knee<small>Shin Cutter › Step Knee. Low. 2 hits. 11F · −10 guarded · +3 on hit.</small></td><td class="cmd">J, J</td></tr>
          <tr><td>Kicks into Claw<small>Shin Cutter › Step Knee › Crushing Claw. Low. 3 hits. 11F · −16 guarded · bounces them.</small></td><td class="cmd">J, J, K</td></tr>
          <tr><td>Jaws and Claw<small>Dragon Jaws › Jaws and Claw. High (body). 2 hits. 15F · −16 guarded · knockdown.</small></td><td class="cmd">I, K</td></tr>
          <tr><td>Thunder Procession (10 hits)<small>Starts when Straight Fist hits or is guarded. Press the buttons in this order, each one as the move before it ends. The first four also come out on guard (−10, −16 after the fourth); from the fifth on, the blow before it must have hit.</small></td><td class="cmd">U, J, U, I, K, → → + J, U, I, K, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Cancels.</b> U, J, ↓ + U and ↓ + J cancel into any technique or super on a hit; I, K and ↓ + I into a super. Guarded, every one of them plays its whole recovery.</p>
    </article>
    <article class="card kourai" data-tab="kourai" data-lang="ja" hidden>
      <h2>レオ<span>竜皇</span></h2>
      <p class="blurb">黄金の雷竜を従える、ロングコートの大男。魔法陣から竜を呼び出して戦う。</p>
      <p class="note"><b>だれが攻撃するか。</b>UとJは自分の拳と蹴り。IとKは竜（魔法陣から出る）。</p>
      <p class="note"><b>魔法陣の印で、ガードのしかたがわかる。</b>角＝頭（しゃがめば当たらない）、ひし形＝胴（どちらでもガードできる）、牙＝下段（しゃがんでガード）、垂れた爪＝中段（立ってガード）。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>正拳<small>上段（頭）。発生11F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。自分の拳。しゃがみでかわせる。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>脛蹴り<small>下段。発生11F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。自分の蹴り。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>竜顎<small>上段（胴）。発生15F・ガード時−10・ヒット時+4・カウンター+7・硬直16F。竜の攻撃。約225px届く。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>落爪<span class="tg ovh">中段</span><small>中段。発生17F・ガード時−10・ヒット時+4・カウンター+7・硬直16F。竜の攻撃。しゃがみガードを崩す。約176px届く。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>屈み拳<small>下段。発生11F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。自分の拳。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>足払い<small>下段。発生13F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。自分の蹴り。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>昇角<span class="tg aa">対空</span><small>上段（頭）。発生20F・ガード時−21・打ち上げ・硬直30F。竜の攻撃。対空：空中からの攻撃にアーマーで勝つ。コンボの入り口。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>地尾<small>下段。発生17F・ガード時−18・ヒット時+1・カウンター+3・硬直14F。竜の攻撃。約220px届く。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中拳<span class="tg ovh">中段</span><small>中段。発生14F · ガード時−6 · ヒット時+3。自分の拳。</small></td><td class="cmd">空中 U</td></tr>
          <tr><td>空中蹴り<span class="tg ovh">中段</span><small>中段。発生14F · ガード時−6 · ヒット時+3。自分の蹴り。</small></td><td class="cmd">空中 J</td></tr>
          <tr><td>空顎<span class="tg ovh">中段</span><small>中段。発生15F · ガード時−8 · ヒット時+4。竜の攻撃。約190px届く。</small></td><td class="cmd">空中 I</td></tr>
          <tr><td>空爪<span class="tg ovh">中段</span><small>中段。発生16F · ガード時−10 · ヒット時+5。竜の攻撃。空中の通常技でいちばん強い。</small></td><td class="cmd">空中 K</td></tr>
          <tr><td>嵐拳三連<span class="tg arm">アーマー</span><small>上段（胴）。発生21F・ガード時−19・ダウン・硬直28F。自分の拳。3ヒット。浮かない。攻撃が出ている間だけアーマー：1発耐える。最大約138px進む。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>雷蹴り<small>上段（胴）。発生17F・ガード時−8・ヒット時+3・カウンター+5・硬直16F。自分の蹴り。最大約74px進む。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>轟竜砲<small>上段（胴）。発生27F・ガード時−9・ヒット時+5・カウンター+8・硬直24F。竜の攻撃。約340px届く（飛竜跳と同じくらい）。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>天墜尾<span class="tg ovh">中段</span><small>中段。発生24F・ガード時−23・バウンド・硬直33F。竜の攻撃。しゃがみガードを崩す。前方約96〜246pxに当たる。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>不壊の構え<small>返し技。8フレーム目から15フレームの受付。何も受けなければ全体37F。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる。負けるのは投げとガードダッシュだけ。成功するとMP+30。成功すると60ダメージの反撃。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>遠顎<small>下段。発生27F・ガード時−20・ダウン・硬直25F。竜の攻撃。いつも同じ場所、約256〜346px先に出る。近くの相手には当たらない。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>飛竜跳<span class="tg ovh">中段</span><small>下段や突進を飛び越えられる。中段。発生33F・ガード時−17・ダウン・硬直24F。竜に乗る技。最大約200px進む。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>竜皇咆哮<small>上段（胴）。竜の攻撃。対アーマー：アーマーごと当たる（ガードダッシュには効かない）。約150pxまでの近距離技。ジャンプした相手には当たらない。発生18F・ガード時−25・ダウン・硬直35F。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>飛竜降下<span class="tg ovh">中段</span><small>中段。発生23F · ガード時−18 · ダウン。竜に乗る技。前へ最大約170px進む。</small></td><td class="cmd">空中 ← ← + J</td></tr>
          <tr><td>雷踵<span class="tg ovh">中段</span><small>中段。発生19F · ガード時−18 · バウンド。自分の蹴り。前へ最大約96px進む。</small></td><td class="cmd">空中 → → + J</td></tr>
          <tr><td>雷墜<span class="tg ovh">中段</span><small>中段。発生19F · ガード時−18 · バウンド。竜の攻撃。約226px届く。</small></td><td class="cmd">空中 → → + I</td></tr>
          <tr><td>竜放り<span class="tg ovh">中段</span><small>中段。発生19F · ガード時−18 · 打ち上げ。竜がかみつき、空へ放り上げる。2ヒット。</small></td><td class="cmd">空中 → → + K</td></tr>
          <tr class="super"><td>Lv2: 四門竜嵐（2ゲージ）<small>9ヒット。 合計280ダメージ。発生18F · ガード時−24 · ダウン。</small></td><td class="cmd">← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv2: 天空四門（空中）（2ゲージ）<small>8ヒット。 合計280ダメージ。発生16F · ガード時−20 · ダウン。</small></td><td class="cmd">空中 ← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: 天雷竜 降臨（3ゲージ）<small>10ヒット。 合計390ダメージ。発生20F · ガード時−40 · ダウン。</small></td><td class="cmd">→ → + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: 天翔雷竜（空中）（3ゲージ）<small>10ヒット。 合計390ダメージ。発生18F · ガード時−40 · ダウン。</small></td><td class="cmd">空中 → → + パンチ+キック</td></tr>
          <tr class="super"><td>Lv1：雷龍昇天（1ゲージ）<span class="tg jmp">跳び越す</span><small>1ゲージの攻撃（パワーアップの代わり）。上段（胴）。4ヒット、合計140ダメージ（投げは120）。最後の一発で必ず打ち上がり（打ち上げ・バウンドの回数に数えない）、追撃できる。暗転後23F・ガード−20・ステージの約4割先まで届く。出始めは無敵。ジャンプで跳び越せる。ガードは立ちでもしゃがみでもできる。連続技の中では8割のダメージ。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ56）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ技<small>ガード不能。→ → + U のように踏み込んで掴み、投げる：ダメージ120、ガードゲージ−40・ダウン。上段：しゃがみやジャンプで避けられる。アーマーなし：突進中や掴む前に攻撃を当てれば止められる。パンチ2つを同時押し（出たばかりのパンチは掴みに切り替わる）。</small></td><td class="cmd">U + I</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の攻撃を最後まで出し切ってから次が出る。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>拳と肘<small>正拳 › 肘打ち。上段（頭）。2ヒット。発生11F · ガード時−8 · ヒット時+3。</small></td><td class="cmd">U, U</td></tr>
          <tr><td>拳から竜の顎<small>正拳 › 肘打ち › 閉顎。上段（頭）。3ヒット。発生11F · ガード時−16 · 打ち上げ。</small></td><td class="cmd">U, U, I</td></tr>
          <tr><td>脛から膝<small>脛蹴り › 膝蹴り。下段。2ヒット。発生11F · ガード時−10 · ヒット時+3。</small></td><td class="cmd">J, J</td></tr>
          <tr><td>蹴りから竜の爪<small>脛蹴り › 膝蹴り › 砕爪。下段。3ヒット。発生11F · ガード時−16 · バウンド。</small></td><td class="cmd">J, J, K</td></tr>
          <tr><td>竜の顎と爪<small>竜顎 › 顎爪。上段（胴）。2ヒット。発生15F · ガード時−16 · ダウン。</small></td><td class="cmd">I, K</td></tr>
          <tr><td>雷竜行進（10ヒット）<small>正拳がヒットかガードされると始まる。前の技が終わる直前に、順番どおりに押す。4つ目まではガードされても出せる（ガード時−10、4つ目は−16）。5つ目からは、前の一撃がヒットしたときだけ。</small></td><td class="cmd">U, J, U, I, K, → → + J, U, I, K, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>キャンセル。</b> U・J・↓+U・↓+Jはヒット時に必殺技か超必殺技へ、I・K・↓+Iは超必殺技へキャンセルできる。ガードされたら、どの技も硬直を最後まで受ける。</p>
    </article>
`);
