'use strict';
// Move list: Casey (key kanade), in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html. The numbers are those of the table KN in js/kanade-data.js (start-up = hit frame + 1).
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card kanade" data-tab="kanade" data-lang="en">
      <h2>CASEY<span>One-Man Band</span></h2>
      <p class="blurb">He fights with his guitar and calls band members made of light to attack with him. Every attack plays real music.</p>
      <p class="note"><b>The instrument tells you how to guard.</b> Drums aim at the head: crouch and they miss. Guitar hits the body: guard standing or crouching. Bass is low: guard crouching. Piano comes from above: guard standing. The singer puts people to sleep.</p>
      <p class="note"><b>Sleep.</b> Lullaby and Rest put them to sleep for about 1.2 seconds. Any hit wakes them up, so open with a strong move.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Pick Slash<small>High (body). 9F · −6 guarded · +2 on hit (+4 counter) · 10F recovery. Guitar.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Bass Line<small>Low. 9F · −12 guarded · +1 on hit (+3 counter) · 10F recovery. Bass. The string of sound runs 170 px along the floor.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Power Chord<small>High (body). 13F · −10 guarded · +4 on hit (+7 counter) · 16F recovery. Guitar. Reaches 210 px; longer during LIVE Concert.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Crash<small>High (head). 13F · −10 guarded · +4 on hit (+7 counter) · 16F recovery. Drums. A crouch ducks it.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Slap<small>Low. 9F · −12 guarded · +1 on hit (+3 counter) · 10F recovery. Bass.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Walking Bass<small>Low. 9F · −12 guarded · +1 on hit (+3 counter) · 10F recovery. Bass.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Cymbal Riser<span class="tg aa">Anti-air</span><small>High (head). 17F · −13 guarded · +3 on hit, launches on a counter hit · 21F recovery. Drums. Anti-air: it has armor against jump attacks and mids from above. Starts most of his combos.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Sub Drop<small>Low. 15F · −18 guarded · +1 on hit (+3 counter) · 14F recovery. Bass.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Pick<span class="tg ovh">Mid</span><small>Mid. 12F · −6 guarded · +3 on hit. Guitar.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Low Octave<span class="tg ovh">Mid</span><small>Mid. 12F · −8 guarded · +3 on hit. Bass. Hits straight below him.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Air Chord<span class="tg ovh">Mid</span><small>Mid. 13F · −8 guarded · +4 on hit. Guitar.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Axe Fall<span class="tg ovh">Mid</span><small>Mid. 14F · −10 guarded · +5 on hit. Guitar.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>Feedback<small>High (body). 16F · −8 guarded · +3 on hit (+5 counter) · 17F recovery. Guitar. The wave flies 350 px (438 px during LIVE Concert), then it is gone.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Grand Lid<span class="tg ovh">Mid</span><span class="tg arm">Armor</span><small>Mid. 21F · −22 guarded · bounces them · 30F recovery. Piano. Armor while the blow is out: it absorbs one hit.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Knee Slide<small>Low. 18F · −18 guarded · knocks them down · 20F recovery. Bass. Slides up to 190 px.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Drum Roll Rush<span class="tg arm">Armor</span><small>High (head). 19F · −19 guarded · launches · 27F recovery. Drums. 3 hits. Armor while the blow is out: it absorbs one hit. Runs up to 176 px.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Lullaby<span class="tg arm">Armor</span><small>High (body). 27F · −16 guarded · +50 on hit (+54 counter) · 26F recovery. Voice. 20 damage and they fall asleep for about 1.2 seconds. Any blow wakes them, a throw misses a sleeper, a super does half damage to one. Only once until they have been knocked down. Reaches 240 px.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Piano Drop<span class="tg ovh">Mid</span><small>Mid. 29F · −16 guarded · bounces them · 24F recovery. Piano. It always falls on the same spot, about 300 px in front of him. The shadow shows where.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Rest<small>A parry: ready on the 8th frame, then 15 frames of window. 37F in all if it catches nothing. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. No damage: whoever strikes him falls asleep; a shot is only wiped out. Sleep works once until they have been knocked down.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Guitar Smash<small>High. 18F · −26 guarded · knocks them down · 38F recovery. Guitar. Beats armor: it hits right through it (not the Guard Dash). It misses anyone who is jumping. In a combo it takes its 16F version.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Key Rain<span class="tg ovh">Mid</span><small>Mid. 17F · −16 guarded · bounces them. Piano.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Tom Tumble<span class="tg ovh">Mid</span><small>Mid. 17F · −18 guarded · launches. Drums. 2 hits.</small></td><td class="cmd">→ → + K in the air</td></tr>
          <tr><td>Stage Drop<span class="tg ovh">Mid</span><small>Mid. 19F · −20 guarded · knockdown. Bass. Drops straight down; the floor shakes on both sides.</small></td><td class="cmd">← ← + J in the air</td></tr>
          <tr class="super"><td>Lv2: Guitar Solo (2 bars)<small>10 hits. 280 damage in all. 16F · −24 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: Sky Solo (air) (2 bars)<small>8 hits. 280 damage in all. 14F · −20 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: Full Band (3 bars)<small>12 hits: drums, bass, piano, voice, then all together. 390 damage in all. 18F · −40 guarded · knockdown.</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Rooftop Concert (air) (3 bars)<small>10 hits. 390 damage in all. 16F · −40 guarded · knockdown.</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv1: LIVE Concert (1 bar)<small>Power-up. The start is long and a hit stops it. For 10 seconds his own song plays and a stage follows him: an opponent inside it (about 210 px) loses a little health on every beat (60 at most in all, never the last of it). His guitar, bass and drum normals and Feedback reach 25% further.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 15–17 from any range up to ~280 px, launches (56 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in like → → + U, then seizes and throws: 120 damage, −40 guard meter, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush or the reach stops it. Press both punches together; it takes over a punch that has just started.</small></td><td class="cmd">U + I</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Each blow plays to its end before the next comes out. Guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Pick and Up<small>Pick Slash › Up Pick. High. 2 hits. 9F · −8 guarded · +3 on hit.</small></td><td class="cmd">U, U</td></tr>
          <tr><td>Low Outro<small>Pick Slash › Up Pick › Low Outro. High. 3 hits. 9F · −16 guarded · knockdown.</small></td><td class="cmd">U, U, J</td></tr>
          <tr><td>Crash Accent<small>Pick Slash › Crash Accent. High. 2 hits. 9F · −16 guarded · +4 on hit.</small></td><td class="cmd">U, K</td></tr>
          <tr><td>Octave Run<small>Bass Line › Octave Run. Low. 2 hits. 9F · −16 guarded · +3 on hit.</small></td><td class="cmd">J, J</td></tr>
          <tr><td>Fill In<small>Bass Line › Fill In. Low. 2 hits. 9F · −16 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Chord Break<small>Power Chord › Chord Break. High. 2 hits. 13F · −16 guarded · knockdown.</small></td><td class="cmd">I, K</td></tr>
          <tr><td>Double Crash<small>Crash › Double Crash. High. 2 hits. 13F · −16 guarded · knockdown.</small></td><td class="cmd">K, K</td></tr>
          <tr><td>Set List (10 hits)<small>Starts when Pick Slash hits or is guarded. Press the buttons in this order, each one as the move before it ends. The first four also come out on guard (−10, −16 after the fourth); from the fifth on, the blow before it must have hit.</small></td><td class="cmd">U, J, U, K, I, → → + U, J, ← ← + I, K, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Cancels.</b> U, J, ↓ + U and ↓ + J cancel into any technique or super on a hit; I, K and ↓ + I into a super. Guarded, every one of them plays its whole recovery.</p>
    </article>
    <article class="card kanade" data-tab="kanade" data-lang="ja" hidden>
      <h2>ケイシー<span>ひとりバンド</span></h2>
      <p class="blurb">ギターで戦い、光でできたバンド仲間を呼んで一緒に攻撃する。攻撃するたびに本当に曲が鳴る。</p>
      <p class="note"><b>楽器を見れば、ガードのしかたがわかる。</b>ドラムは頭をねらう（しゃがめば当たらない）。ギターは胴（立ちでもしゃがみでもガードできる）。ベースは下段（しゃがんでガード）。ピアノは中段（立ってガード）。ボーカルは相手を眠らせる。</p>
      <p class="note"><b>眠り。</b>ララバイか休符が決まると、相手は約1.2秒動けない。攻撃を当てると起きるので、最初の一発に強い技を選ぶとよい。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>ピックスラッシュ<small>上段（胴）。発生9F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。ギター。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>ベースライン<small>下段。発生9F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。ベース。音の弦が床を約170px走る。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>パワーコード<small>上段（胴）。発生13F・ガード時−10・ヒット時+4・カウンター+7・硬直16F。ギター。約210px届く。ライブコンサート中はもっと長い。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>クラッシュ<small>上段（頭）。発生13F・ガード時−10・ヒット時+4・カウンター+7・硬直16F。ドラム。しゃがみでかわせる。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>スラップ<small>下段。発生9F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。ベース。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>ウォーキングベース<small>下段。発生9F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。ベース。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>シンバルライザー<span class="tg aa">対空</span><small>上段（頭）。発生17F・ガード時−13・ヒット時+3・カウンターで打ち上げ・硬直21F。ドラム。対空：空中攻撃と中段にアーマーで勝つ。コンボの入り口。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>サブドロップ<small>下段。発生15F・ガード時−18・ヒット時+1・カウンター+3・硬直14F。ベース。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>エアピック<span class="tg ovh">中段</span><small>中段。発生12F · ガード時−6 · ヒット時+3。 ギター。</small></td><td class="cmd">空中 U</td></tr>
          <tr><td>ローオクターブ<span class="tg ovh">中段</span><small>中段。発生12F · ガード時−8 · ヒット時+3。 ベース。真下に強い。</small></td><td class="cmd">空中 J</td></tr>
          <tr><td>エアコード<span class="tg ovh">中段</span><small>中段。発生13F · ガード時−8 · ヒット時+4。 ギター。</small></td><td class="cmd">空中 I</td></tr>
          <tr><td>アックスフォール<span class="tg ovh">中段</span><small>中段。発生14F · ガード時−10 · ヒット時+5。 ギター。</small></td><td class="cmd">空中 K</td></tr>
          <tr><td>フィードバック<small>上段（胴）。発生16F・ガード時−8・ヒット時+3・カウンター+5・硬直17F。ギター。音の波が約350px飛んで消える（ライブコンサート中は約438px）。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>グランドリッド<span class="tg ovh">中段</span><span class="tg arm">アーマー</span><small>中段。発生21F・ガード時−22・バウンド・硬直30F。ピアノ。攻撃が出ている間だけアーマー：1発耐える。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>ニースライド<small>下段。発生18F・ガード時−18・ダウン・硬直20F。ベース。最大約190px滑る。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>ドラムロールラッシュ<span class="tg arm">アーマー</span><small>上段（頭）。発生19F・ガード時−19・打ち上げ・硬直27F。ドラム。3ヒット。攻撃が出ている間だけアーマー：1発耐える。最大約176px進む。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>ララバイ<span class="tg arm">アーマー</span><small>上段（胴）。発生27F・ガード時−16・ヒット時+50・カウンター+54・硬直26F。ボーカル。20ダメージで、約1.2秒眠らせる。攻撃が当たると起きる。眠っている相手に投げは当たらず、超必殺技は半分のダメージ。次に眠らせられるのは、一度ダウンしたあと。約240px届く。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>ピアノドロップ<span class="tg ovh">中段</span><small>中段。発生29F・ガード時−16・バウンド・硬直24F。ピアノ。いつも同じ場所、約300px先に落ちる。影が目印。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>休符<small>返し技。8フレーム目から15フレームの受付。何も受けなければ全体37F。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。ダメージはなし：打ってきた相手を眠らせる。弾は消すだけ。次に眠らせられるのは、一度ダウンしたあと。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>ギタースマッシュ<small>上段（胴）。ギター。対アーマー：アーマーごと当たる（ガードダッシュには効かない）。ジャンプした相手には当たらない。発生18F・ガード時−26・ダウン・硬直38F。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>キーレイン<span class="tg ovh">中段</span><small>中段。発生17F · ガード時−16 · バウンド。 ピアノ。</small></td><td class="cmd">空中 → → + I</td></tr>
          <tr><td>タムタンブル<span class="tg ovh">中段</span><small>中段。発生17F · ガード時−18 · 打ち上げ。 ドラム。2ヒット。</small></td><td class="cmd">空中 → → + K</td></tr>
          <tr><td>ステージドロップ<span class="tg ovh">中段</span><small>中段。発生19F · ガード時−20 · ダウン。 ベース。真下へ落ち、床の音が左右に広がる。</small></td><td class="cmd">空中 ← ← + J</td></tr>
          <tr class="super"><td>Lv2: ギターソロ（2ゲージ）<small>10ヒット。 合計280ダメージ。発生16F · ガード時−24 · ダウン。</small></td><td class="cmd">← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv2: スカイソロ（空中）（2ゲージ）<small>8ヒット。 合計280ダメージ。発生14F · ガード時−20 · ダウン。</small></td><td class="cmd">空中 ← ← + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: フルバンド（3ゲージ）<small>12ヒット：ドラム、ベース、ピアノ、ボーカル、最後は全員で。 合計390ダメージ。発生18F · ガード時−40 · ダウン。</small></td><td class="cmd">→ → + パンチ+キック</td></tr>
          <tr class="super"><td>Lv3: ルーフトップコンサート（空中）（3ゲージ）<small>10ヒット。 合計390ダメージ。発生16F · ガード時−40 · ダウン。</small></td><td class="cmd">空中 → → + パンチ+キック</td></tr>
          <tr class="super"><td>ライブコンサート（1ゲージ）<small>パワーアップ。発動までが長く、攻撃を受けると止まる。10秒間、ケイシーの曲が流れ、足元にステージが広がる。その中（約210px以内）にいる相手は、ビートに合わせて体力が少しずつ減る（合計で最大60。これだけでは倒れない）。ギター・ベース・ドラムの通常技とフィードバックの射程が25%のびる。</small></td><td class="cmd">パンチ+キック</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ56）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ技<small>ガード不能。→ → + U のように踏み込んで掴み、投げる：ダメージ120、ガードゲージ−40・ダウン。上段：しゃがみやジャンプで避けられる。アーマーなし：突進中や掴む前に攻撃を当てれば止められる。パンチ2つを同時押し（出たばかりのパンチは掴みに切り替わる）。</small></td><td class="cmd">U + I</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の攻撃を最後まで出し切ってから次が出る。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>ピック＆アップ<small>ピックスラッシュ › アップピック。上段（胴）。2ヒット。発生9F · ガード時−8 · ヒット時+3。</small></td><td class="cmd">U, U</td></tr>
          <tr><td>ローアウトロ<small>ピックスラッシュ › アップピック › ローアウトロ。上段（胴）。3ヒット。発生9F · ガード時−16 · ダウン。</small></td><td class="cmd">U, U, J</td></tr>
          <tr><td>クラッシュアクセント<small>ピックスラッシュ › クラッシュアクセント。上段（胴）。2ヒット。発生9F · ガード時−16 · ヒット時+4。</small></td><td class="cmd">U, K</td></tr>
          <tr><td>オクターブラン<small>ベースライン › オクターブラン。下段。2ヒット。発生9F · ガード時−16 · ヒット時+3。</small></td><td class="cmd">J, J</td></tr>
          <tr><td>フィルイン<small>ベースライン › フィルイン。下段。2ヒット。発生9F · ガード時−16 · ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>コードブレイク<small>パワーコード › コードブレイク。上段（胴）。2ヒット。発生13F · ガード時−16 · ダウン。</small></td><td class="cmd">I, K</td></tr>
          <tr><td>ダブルクラッシュ<small>クラッシュ › ダブルクラッシュ。上段（頭）。2ヒット。発生13F · ガード時−16 · ダウン。</small></td><td class="cmd">K, K</td></tr>
          <tr><td>セットリスト（10ヒット）<small>ピックスラッシュがヒットかガードされると始まる。前の技が終わる直前に、順番どおりに押す。4つ目まではガードされても出せる（ガード時−10、4つ目は−16）。5つ目からは、前の一撃がヒットしたときだけ。</small></td><td class="cmd">U, J, U, K, I, → → + U, J, ← ← + I, K, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>キャンセル。</b> U・J・↓+U・↓+Jはヒット時に必殺技か超必殺技へ、I・K・↓+Iは超必殺技へキャンセルできる。ガードされたら、どの技も硬直を最後まで受ける。</p>
    </article>
`);
