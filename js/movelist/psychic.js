'use strict';
// Move list: Lyra, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card psychic" data-tab="psychic" data-lang="en">
      <h2>LYRA<span>Psychic Sage</span></h2>
      <p class="blurb">A calm sage in a long robe who floats just above the ground. She never throws a punch: her power takes the shape of turning rune circles, crystals of light and orbs that fight beside her. She carries a tall staff topped with a glowing crystal and casts every spell through it. Her light spells (U, J) cancel out against an opponent's light normal, and her heavy spells (I, K) against a heavy normal, when the timing is exact (clash: the slower one recovers 3F sooner).</p>
      <p class="note"><b>Armor (v1.7.14).</b> Spirit Fist has armor from frame 6 to the end of its active frames: it absorbs a hit (it hurts, but the move keeps going; the armor lasts 8 frames longer than the active frames, v1.7.14) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 10 guard meter, and it cannot be used with the guard meter empty or below 10. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>v1.3.9: her staff.</b> She holds it low down — a short end below her hand, the long end with the crystal out in front — and her rays and Crystal Shard come out of the crystal at its tip.</p>
      <p class="note"><b>Her staff is her weapon.</b> Every blow is a staff action — a flick, a mid slam, a low sweep along the floor, a scoop, a lance-like thrust — and the staff points at the glyph or crystal it casts: that magic is the hit box. Every move has its own pose and its own footwork (a hover-glide in, a float back before the cast, a hop, a blink to a new spot) and leaves a faint trail.</p>
      <p class="note"><b>Slow magic, quick feet.</b> Her attacks are the slowest in the game to come out — every magic circle holds for a moment before its crystal falls — but she walks, backs off and jumps faster than anyone.</p>
      <p class="note"><b>Quick light spells (v1.7.14).</b> Her staff is longer and U, J and ↓ + J reach about 260px; she only raises the staff (no step). They recover as quickly as Mei's light normals (U 4F, J 6F, ↓ + J 8F) and on guard leave −6 when the enemy is close, −9 (↓ + J −12) at the far end of the reach. The 6F longer recovery below does not apply to these three.</p>
      <p class="note"><b>Shorter spells, longer recovery (v1.7.14).</b> Every spell now reaches only as far as its drawn circle (about 20% shorter, no hidden extra reach), so a dash or a back-dash can get out of it. The circle stands in place during start-up and only hurts during the active frames. Every spell recovers 6F longer, and its guard minus is 6 worse (for example U −16). Traps, air spells and supers keep their old timing. Her combo strings no longer step in toward them: every step casts at its own fixed spot (the U,K constellation and U,I crystal spires form at K's and I's spots, about 340px and 330px in front of her, not on top of them, and they hit from close in out to K's / I's farthest reach). Spirit Fist (→ → + K) always throws its fist out to the same spot, whatever the gap; Falling Star and Triple Ray reach as far as K (about 400px), and the three rays fly out in fixed directions. The hit box of every spell, Crystal Shard, the Orb Burst and Triple Ray rays and the Rune Seals included, is also 40% smaller than what is drawn. The farthest point each one hits is unchanged; the box shrinks toward her, so someone very close can slip under the edge.</p>
      <p class="note"><b>U, J and ↓ + J: the box is the circle (v1.7.14).</b> The hit box is only where the circle or crystal is. The circle lands on the opponent when they are close and slides out with the gap, up to its maximum (U 187px, J 202px, ↓ + J 222px from her). The farthest hit stays as before.</p>
      <p class="note"><b>Crystals.</b> On the ground, a rune circle flares right where they stand, then a crystal falls into it out of a second magic circle that opens above them (or spears up out of a floor rune). Her U, U, K uses magic circles only. In a juggle she never moves: crystals form above them, wherever they are up to half the stage away, and fall on them, several at a time (U: a rune bursts on them, U: a chain of runes, I: a magic circle opens above them and the crystal meteor falls out of it and lifts them again, K: a triangular magic circle closes around them and explodes).</p>
      <p class="note"><b>Theme.</b> Astral crystal · lilac and crystal blue. A calm sage who reads the stars. Signatures: U, U, K Constellation Burst (three runes join into a constellation and burst); U, I Crystal Ascension (crystal spires grow under them; after U, U it only knocks back).</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Rune Seal (obstacle)<small>A fast set-up: a standing rune seal forms on the floor close in front of her (about 130px) and lasts about 5 seconds. Someone on the floor cannot walk or dash through it, and a dashing technique without armor stops at its edge. When they reach it, crystals burst up under them: 60 damage, launches, cannot be guarded, and the seal is spent. A jump goes over it. Only one seal can stand at a time: setting one removes the other. It ends if she is hit.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Far Rune Seal (obstacle)<small>The same rune seal, set at a fixed spot in front of her (about 260px, where K lands, whatever the gap), just as fast. Only one seal can stand at a time: setting one removes the other. It ends if she is hit. When someone is launched by it, her juggle follow-ups reach them at any distance.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Crystal Smash (in the air)<small>In the air, the staff is smashed down and one giant crystal slams straight down on them, from any distance: a knockdown for 70 damage.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Shard Smash (in the air)<small>In the air, the staff whirls and swings down, and a cluster of shards falls slowly from high above onto them, from any distance (time to see it and get away): a bounce for 70 damage.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Ripple and Glyph Burst<small>No homing. U, Ripple: fast, short, a high; it knocks them back to where I and K land. I, Glyph Burst: a long-range blast about 330px in front of her — it misses anyone nearer or much further. Against someone in a juggle or bounce, both home in on them.</small></td><td class="keys"><kbd>U</kbd> <kbd>I</kbd></td></tr>
          <tr><td>Floor Glyph<small>No homing. A fast, short rune circle on the floor just in front of her; it hits low and knocks them back to where I and K land. Against someone in a juggle or bounce it homes in on them.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Gravity Well<small>Heavy kick, a high. No homing. A gravity glyph crushes down at chest height about 330px in front of her — it misses anyone nearer or much further; it homes in on someone in a juggle or bounce. Launches if it counters or punishes.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Crystal Shard<small>Sends a crystal of light straight ahead, no step forward or back; it flies as far as K reaches (about 400px) and no further.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Falling Star<span class="tg ovh">Mid</span><small>A mid. A giant fist of light forms above them and falls, bouncing them back toward her. In a combo it becomes a blazing star meteor out of a magic circle that slams them into the floor, and they bounce up again.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Psychic Lift<small>A glowing ring under their feet, then a column of light that lifts them and draws them toward her. No step forward: the ring opens at a fixed spot in front of her, as far out as K reaches (about 400px at the far edge). They can see it coming.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Spirit Fist<span class="tg aa">Anti-air</span><span class="tg arm">Armor</span><small>A giant fist of light punches far out in front of her (about a third of the stage), three hits that send them flying. Anti-air: it has armor against jump attacks and mids from above, so it wins against them.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Orb Burst<small>With the Gravity Field on, her three orbs each fire a ray at them; without it, one ray from the staff tip. The rays reach no further than K (about 400px, hit box included).</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Triple Ray<small>Three rays at once from her hands, reaching almost half the stage; the third leaves them stunned.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Ground Burst<small>She barely moves, only raises her hand, and the ground bursts open under them in a column of light up to head height: a high (crouching ducks under it), three hits. It bursts at a fixed spot in front of her, as far as I reaches (about 380px at the far edge) — no homing.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Glyph Trip<small>A glyph opens at a fixed spot in front of her, as far as K reaches (about 400px at the far edge): a low that launches them for a juggle. Even guarded, it pops them up off the ground.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Gravity Field (power-up)<small>1 bar. A long gathering — 56 frames, not invincible, a hit cancels it — the staff goes up and whirls, and a field of gravity spreads about 330 px around her for 10 seconds: whoever is inside it walks, dashes and jumps at about half speed, and all her attacks do 1.25× health damage (not more guard-meter damage) — and three orbs orbit her for as long as it lasts: each attack that lands or is guarded is joined by a ray from them, and her Orb Burst fires them all.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (1/3 guard meter)<small>Mid. Costs a third of the guard meter, not MP. Armored from the first frame to the end of the blow (absorbs one hit, not invincible); it hits on about frame 15–17 from any range up to ~280 px, launches (81 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be thrown out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Rushes in like → → + U, then seizes and throws: 150 damage, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush or the reach stops it. Press both punches together; it takes over a punch that has just started.</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2 Super: Prism Barrage<small>2 bars. The staff held high, six crystals fall on them one after another wherever they are (in the air too); the last knocks them down. 250 damage in all (the last hit counts double); 0.75× inside a combo (about 188). Invincible while it plays. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3 Super: Crystal Storm<small>3 bars. The staff whirled mid, crystal shards rain in from every side, then one giant crystal. Up close it bounces them back to her. Up to sixteen hits, about 400 damage in all (40% of health, the last hit counts double); 0.75× inside a combo (about 290). Invincible while it plays. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <button class="pill watch" data-watch="psychic">▶ Watch Lyra’s sample combos</button>
      <p class="note"><b>In high-air.</b> In a juggle, U, U, I relaunches and U, U, K finishes with moves different from the ground string (lifting rune, crystal rain, star pillar, trinity burst). Jumping after them, U, U, I and U, U, K become: air rune, air crystal, shard barrage, orbit burst.</p>
      <h3>Six combos, each with one or two juggles</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>1. Glyph Trip<small>One juggle: ↓ + K, U, U, K. Two juggles: ↓ + K, U, → → + J (Levitate lifts them again), U, U, K.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>2. Psychic Lift<small>From K's distance. One juggle: → → + J, U, U, K. Two juggles: → → + J, U, I (Crystal Meteor lifts them again), K.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>3. Falling Star<small>One juggle: → → + I, U, U, K. Two juggles: → → + I, U, → → + I (a second star bounces them again), U, U, K.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>4. Triple Ray<small>A stun, not a lift. One juggle: ← ← + I, ↓ + K, U, U, K. Two juggles: ← ← + I, ↓ + K, U, U, I (Crystal Meteor), K.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>5. Counter Gravity Well<small>The heavy kick launches when it catches an attack starting up. One juggle: K, U, U, K. Two juggles: K, U, U, I (Crystal Meteor lifts them again), K.</small></td><td class="cmd">K</td></tr>
          <tr><td>6. Traps<small>One juggle: ← ← + J (rune lattice), → → + J, U, U, K. Two juggles: ← ← + K (crystal net), → → + J, U, I, K.</small></td><td class="cmd">← ← + J / K</td></tr>
          <tr><td>7. Max combo: lift, lift, bounce<small>→ → + J (Psychic Lift), U, I (Crystal Meteor), → → + I (Falling Star), K.</small></td><td class="cmd">→ → + J</td></tr>
        </tbody>
      </table></div>
      <p class="note">U, U, K in a juggle is lifting glyph, spirit glyph and force push. While they’re launched, → → + U, → → + I, → → + J and → → + K turn into juggle versions: Shard Flurry, Falling Star, Levitate and Spirit Fist Burst. Hold ↓ with the button to use them on their own.</p>
      <p class="note"><b>Combo strings.</b> Every hit comes from her staff. U, U, U, U, K: glyph spark, crystal needle, floor rune, starburst. I from any point: a Levitation Rune lifts them; K ends with Repulse. J, J, K: floor glyph, glyph trip. In a juggle: lifting rune, crystal rain, spirit rune, gravity slam. In the air: rune, crystal, crystal storm, starburst.</p>
    </article>
    <article class="card psychic" data-tab="psychic" data-lang="ja" hidden>
      <h2>ライラ<span>超能力の賢者</span></h2>
      <p class="blurb">長いローブをまとい、地面から少し浮いた静かな賢者。拳は振るわず、回る魔法陣と光の水晶、そばで戦うオーブで戦う。どの攻撃も一瞬力を溜めてから放つ。光る水晶のついた長い杖を持ち、すべての術を杖から放つ。（相殺）弱の術（U・J）は相手の弱攻撃と、強の術（I・K）は相手の強攻撃と、ぴったり重なると打ち消し合う。遅いほうは3F早く動ける。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを10消費し、ガードゲージが空（10未満）のときは出せない。Spirit Fistは6フレ目から持続の終わりまでアーマー付き：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>v1.3.9：杖。</b>杖の下の方を握るように（手の下は短く、水晶のついた長い方が前に）。光線と水晶の欠片は、杖の先の水晶から放たれる。</p>
      <p class="note"><b>杖が武器。</b>すべての攻撃は杖の動き（払い、頭上からの叩きつけ、床すれすれの薙ぎ、すくい上げ、槍のような突き）で、杖の先が魔法の紋や水晶を指し、その魔法が当たり判定になる。技ごとに専用のポーズと足運び（滑り込む、後ろに浮いてから放つ、跳ねる、瞬間移動）があり、うっすら残像が出る。</p>
      <p class="note"><b>遅い魔法、速い足。</b>攻撃の発生は全キャラで一番遅い（魔法陣が少し留まってから水晶が落ちる）が、歩き・後退・ジャンプは誰よりも速い。</p>
      <p class="note"><b>素早い弱の魔法（v1.7.14）。</b>杖が長くなり、U・J・↓+Jは約260px届く。杖を上げるだけで足は動かない。硬直はメイの弱攻撃と同じくらい（U 4F・J 6F・↓+J 8F）、ガードされたときは相手が近いと−6F、遠い端で−9F（↓+Jは−12F）。下の「硬直6F増加」はこの3つには適用しない。</p>
      <p class="note"><b>短い魔法、長い硬直（v1.7.14）。</b>魔法の届く距離は描かれた円と同じ（約2割短縮、見えない当たり判定なし）。ダッシュやバックステップでかわせる。円は発生中その場に出ていて、持続中だけ当たる。全ての魔法は硬直が6F長くなり、ガードされたときのマイナスも6大きくなった（例：U −16）。罠・空中の魔法・超必殺技は今まで通り。連続技は相手に詰め寄らず、各段が決まった位置に出る（U,Kの星座とU,Iの水晶の柱はKとIの位置、彼女の約340px・330px前に出て、相手の真上には出ない。近くから、Kの最大射程・Iの最大射程まで当たる）。霊拳（→ → + K）は相手との距離に関係なく同じ位置に拳を飛ばす。落星と三連光線もKと同じ約400pxまで届き、三本の光線は決まった方向に飛ぶ。さらに全ての魔法（水晶の矢、オーブ破裂・三連光線の光線、魔紋封印も）の当たり判定は描かれたものより40%小さい。一番遠くに当たる位置は変わらず、判定は彼女側に縮む。</p>
      <p class="note"><b>U・J・↓+J：当たり判定は魔法陣だけ（v1.7.14）。</b>判定は魔法陣・水晶のある場所だけ。相手が近いときは相手の位置に出て、離れるほど外へ出ていき、最大距離で止まる（U 187px・J 202px・↓+J 222px）。いちばん遠くまで届く距離は今まで通り。</p>
      <p class="note"><b>水晶。</b> 地上では相手の立っている場所に魔法陣が光り、頭上に開いたもう一つの魔法陣から水晶が落ちる（床の紋からは水晶が突き上がる）。U、U、Kは魔法陣だけで戦う。空中追撃ではライラは動かない：画面の半分まで、相手がどこにいてもその上に水晶が現れて次々と降り注ぐ（U：魔法陣の炸裂、U：魔法陣の連鎖、I：頭上高くに大きな魔法陣が開き、巨大な水晶の流星が落ちて再び浮かせる、K：三角の爆発）。</p>
      <p class="note"><b>テーマ.</b> 星と水晶・薄紫と水晶色。星を読む静かな賢者。決め技：U、U、K「星座の爆発」（3つの紋が星座を結び炸裂）／U、U、I「水晶の昇天」（足元から水晶の柱）。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>魔紋の封印（障害物）<small>素早く出せる設置技：彼女のすぐ前（約130px）の床に魔紋の封印が立ち、約5秒間残る。地上の相手は歩きもダッシュも、アーマーのない突進技も通り抜けられず、封印の縁で止まる。触れると足元から水晶が突き上がる：ダメージ60・打ち上げ・ガード不能で、封印は消える。ジャンプで飛び越えられる。封印は同時に一つまで：新しく立てると、もう一方は消える。彼女がやられると消える。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>遠隔の魔紋封印（障害物）<small>同じ魔紋の封印を、彼女の前方の決まった位置（Kが当たる場所、約260px。相手との距離に関係なし）に素早く立てる。封印は同時に一つまで：新しく立てると、もう一方は消える。彼女がやられると消える。封印で打ち上げた相手には、どれだけ遠くてもジャグルで追撃できる。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>クリスタルスマッシュ（空中）<small>空中で杖を振り下ろし、巨大な水晶を真下に叩きつける。どの距離でも届き、ダウン、70ダメージ。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>シャードスマッシュ（空中）<small>空中で杖を回して振り下ろし、水晶の欠片の束を高いところからゆっくり落とす。どの距離でも届き、落ちてくる間に見て避けられる。バウンド、70ダメージ。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>波紋と紋章爆発<small>追尾しない。U・波紋：速くて短い上段。当たると相手をIとKが届く位置まで押し戻す。I・紋章爆発：彼女の約330px先に出る長距離の爆発で、それより近い・遠い相手には当たらない。打ち上げ中・バウンド中の相手には両方とも追尾する。</small></td><td class="keys"><kbd>U</kbd> <kbd>I</kbd></td></tr>
          <tr><td>床の紋<small>追尾しない。彼女のすぐ前の床に出る速くて短い魔法陣。下段で、当たると相手をIとKが届く位置まで押し戻す。打ち上げ中・バウンド中の相手には追尾する。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>重力井戸<small>強キック（上段）。重力の紋を胸の高さに叩きつける。追尾しない。彼女の約330px先に出て、それより近い・遠い相手には当たらない。打ち上げ中・バウンド中の相手には追尾する。カウンターで打ち上げ。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>水晶の欠片<small>光の水晶を真っすぐ飛ばす。前にも後ろにも動かない。Kと同じ距離（約400px）までしか届かない。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>落ちる星<span class="tg ovh">中段</span><small>中段。相手の上に巨大な光の拳ができて落下、手前にバウンドさせる。空中コンボ中は魔法陣から燃える星の流星が降り、床に叩きつけてバウンドさせる。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>念動浮上<small>足元に光の輪、そして光の柱で持ち上げて引き寄せる。前に動かず、彼女の前の決まった位置（Kと同じ距離、遠い端で約400px）に輪が開く。見切られやすい。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>霊気の拳<span class="tg aa">対空</span><span class="tg arm">アーマー</span><small>巨大な光の拳が3回殴り、遠くへ押し出す。 対空：空中攻撃と中段にアーマーで勝つ。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>オーブ破裂<small>重力領域の間は3つのオーブがそれぞれ光線を放つ。パワーアップなしでは杖の先から1本。光線はKと同じ距離（当たり判定込みで約400px）までしか届かない。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>三連光線<small>両手から3本の光線を同時に放つ。3本目で気絶。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>大地噴出<small>手を上げるだけで、相手の足元から頭の高さまで光の柱が噴き上がる。上段3ヒット（しゃがむとくぐれる）。彼女の前の決まった位置、Iと同じ距離（遠い端で約380px）に噴き上がる。追尾しない。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>躓きの紋<small>彼女の前の決まった位置（Kと同じ、遠い端で約400px）に紋が開く。下段で打ち上げて空中コンボへ。ガードされても地面から浮かせる。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>重力領域（パワーアップ）<small>1ゲージ。56フレームの長い溜め（無敵なし、攻撃を受けると中断）のあと、杖を掲げて回すと、彼女のまわり約330pxに重力の領域が10秒間広がる。中にいる相手は歩き・ダッシュ・ジャンプが半分ほどの速さになり、彼女の攻撃は体力ダメージが1.25倍（ガードゲージへのダメージは変わらない）。その間、3つのオーブが周りを回り、攻撃が当たる（ガードされる）たびに光線を放つ。オーブ破裂は3つ同時に撃つ。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ1/3）<small>中段。MPではなくガードゲージの1/3を使う。最初の1フレームから技の終わりまでアーマー（1発耐える・無敵ではない）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ81）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ技<small>ガード不能。→ → + U のように踏み込んで掴み、投げる：ダメージ150・ダウン。上段：しゃがみやジャンプで避けられる。アーマーなし：突進中や掴む前に攻撃を当てれば止められる。パンチ2つを同時押し（出たばかりのパンチは掴みに切り替わる）。</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2超必殺技：プリズムバラージ<small>2ゲージ。杖を高く掲げ、6つの水晶が相手のいる場所（空中でも）へ次々に降り注ぎ、最後の1発でダウン。合計250ダメージ（最後の1発は2倍）、コンボ中は0.75倍（約188）。発動中は無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3超必殺技：水晶の嵐<small>3ゲージ。杖を頭上で回し、四方から水晶の欠片が降り注ぎ、最後に巨大な水晶。至近距離なら手前にバウンド。最大16ヒット、合計約400ダメージ（体力の40%、最後の1発は2倍）、コンボ中は0.75倍（約290）。発動中は無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + パンチ + キック</td></tr>
        </tbody>
      </table></div>
      <button class="pill watch" data-watch="psychic">▶ ライラのコンボ見本を見る</button>
      <p class="note"><b>空中。</b> 空中追撃では、U、U、Iで再打ち上げ、U、U、Kで締める地上とは違う技（持ち上げの紋、水晶の雨、星の柱、三角の爆発）。ジャンプして追うと、U、U、IとU、U、Kは：空中の紋、空中水晶、破片の連射、軌道の爆発。</p>
      <h3>6つのコンボ（1回打ち上げ／2回打ち上げ）</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>1. 躓きの紋<small>1回：↓+K、U、U、K。2回：↓+K、U、→→+J（浮揚）、U、U、K。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>2. 念動浮上<small>Kの距離から。1回：→→+J、U、U、K。2回：→→+J、U、I（水晶流星）、K。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>3. 落ちる星<small>1回：→→+I、U、U、K。2回：→→+I、U、→→+I（二つ目の星）、U、U、K。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>4. 三連光線<small>気絶は打ち上げに数えない。1回：←←+I、↓+K、U、U、K。2回：←←+I、↓+K、U、U、I（水晶流星）、K。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>5. カウンター重力井戸<small>1回：K、U、U、K。2回：K、U、U、I（水晶流星）、K。</small></td><td class="cmd">K</td></tr>
          <tr><td>魔紋の封印（障害物）<small>素早く出せる設置技：彼女のすぐ前（約130px）の床に魔紋の封印が立ち、約5秒間残る。地上の相手は歩きもダッシュも、アーマーのない突進技も通り抜けられず、封印の縁で止まる。触れると足元から水晶が突き上がる：ダメージ60・打ち上げ・ガード不能で、封印は消える。ジャンプで飛び越えられる。彼女がやられると消える。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>7. 最大コンボ：打ち上げ・打ち上げ・バウンド<small>→→+J（念動浮上）、U、I（水晶流星）、→→+I（落ちる星）、K。</small></td><td class="cmd">→ → + J</td></tr>
        </tbody>
      </table></div>
      <p class="note">空中の相手に→→+U・→→+I・→→+J・→→+Kを使うと追撃版（欠片の連打・落ちる星・浮揚・霊気の拳の噴出）になる。↓を押しながら使うと単体でも出る。</p>
      <p class="note"><b>連続技。</b> すべて杖から放つ。U、U、U、U、K：紋の火花・水晶の針・床の紋・星の爆発。途中のIで浮遊の紋（打ち上げ）、Kで反発。J、J、K：床の紋・紋の足払い。空中追撃：持ち上げの紋・水晶の雨・霊の紋・重力落とし。</p>
    </article>
`);
