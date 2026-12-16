'use strict';
// Move list: Controls, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card ctl" data-tab="ctl" data-lang="en">
      <h2>Controls</h2>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Walk left, right</td><td class="keys"><kbd>A</kbd> <kbd>D</kbd> or <kbd>←</kbd> <kbd>→</kbd></td></tr>
          <tr><td>Jump</td><td class="keys"><kbd>W</kbd>, <kbd>↑</kbd> or <kbd>Space</kbd></td></tr>
          <tr><td>Crouch</td><td class="keys"><kbd>S</kbd> or <kbd>↓</kbd></td></tr>
          <tr><td>Punch: light, heavy<small>Light punches are highs a crouching opponent ducks under; heavy punches vary by fighter. Every move list names the height of each blow.</small></td><td class="keys"><kbd>U</kbd> <kbd>I</kbd></td></tr>
          <tr><td>Kick: light, heavy<small>The light kick is a low for some fighters and a high or a body blow for others; the heavy kick hits the body or higher. Every move list names the height of each blow.</small></td><td class="keys"><kbd>J</kbd> <kbd>K</kbd></td></tr>
          <tr><td>Guard<small>Hold away from your opponent. Standing, it guards highs and mids but not lows. Crouching (away + down), it guards lows, highs (body blows too) and shots, and the highs that reach above a standing head pass over you — but mids (jump attacks, dives, heels and chops from above) and techniques that stun (← ← + I) get through a crouching guard. You can’t guard in the air. A back dash still guards. Slides and sweeps are lows, even the ones that launch. Every guarded hit still takes a little health and some of your guard meter; techniques, charged attacks and supers take far more. If the meter runs out, your guard breaks. In a ground combo (not launched, not stunned) you can guard the next attack if it takes more than 10 frames to reach you (14 after a counter hit): fast follow-ups (U, U) are a true combo, slower ones — a medium like U, I or U, K — can be guarded. With Auto guard on (⚙ Settings, on at first) you don’t need to hold away: standing still guards standing and just crouching (↓) guards crouching, whenever you aren’t attacking or moving toward the opponent. (Not online.)</small></td><td class="keys">hold ←</td></tr>
          <tr><td>Dash<small>Tap toward the opponent twice. Attacks come straight out of the dash.</small></td><td class="keys">→ →</td></tr>
          <tr><td>Back dash<small>Tap away twice: a quick hop back. You can still be hit during it. Tap twice again to keep backing off.</small></td><td class="keys">← ←</td></tr>
          <tr><td>Pause</td><td class="keys"><kbd>Esc</kbd> or <kbd>Enter</kbd></td></tr>
        </tbody>
      </table></div>
      <h3>Moves every fighter has</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Crouching attacks<small>↓ + J is a low kick and ↓ + K a sweep that knocks down. ↓ + U is a low punch (Tanaka’s hits the body) and ↓ + I an uppercut that launches (Tetsu’s ↓ + I is Rising Fist).</small></td><td class="cmd">↓ + attack</td></tr>
          <tr><td>Jump attacks<small>The heavy ones, Hammer Fist and Flying Kick, reach further.</small></td><td class="cmd">attack in air</td></tr>
          <tr><td>Power-up, tackle and supers<small>Press Punch and Kick together — or just the O key, which is both at once. With ↓, ← ←, → → and in the air they are the tackle, the Lv2 and the Lv3 supers. Needs MP (the tackle: guard meter).</small></td><td class="cmd">Punch + Kick / O</td></tr>
          <tr><td>Grab<small>Close up, press U and I together — or just the L key. A throw: it can’t be guarded; jump or hit them first. After it, only the desperation tackle (↓ + O) can carry the combo on: nothing else hits them while they are down.</small></td><td class="cmd">U + I / L</td></tr>
          <tr><td>Special cancel<small>Right after a normal attack connects, enter a special to chain into it.</small></td><td class="cmd">hit, then special</td></tr>
        </tbody>
      </table></div>
      <h3>Recovering</h3>
      <p class="note">After you get hit you need a moment to shake it off before you can attack again (you can still guard). After a heavy attack there’s also a short wait before your next attack.</p>
      <h3>Strings</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Jab, jab, leaping strike<small>Kuro hops in with a kunai slash, Tetsu with a double-fist hammer. Knocks down.</small></td><td class="cmd">U U I</td></tr>
          <tr><td>Jab, jab, slide<small>Ends with a low slide that trips the opponent.</small></td><td class="cmd">U U J</td></tr>
          <tr><td>One-Two<small>Jab, then a quick straight.</small></td><td class="cmd">U I</td></tr>
          <tr><td>One-Two, Rising Kick<small>Ends with a rising kick that knocks them away.</small></td><td class="cmd">U I K</td></tr>
          <tr><td>One-Two, slide<small>Ends with a low slide that trips.</small></td><td class="cmd">U I J</td></tr>
          <tr><td>Jab, kick<small>A jab into a mid kick that pushes them back.</small></td><td class="cmd">U K</td></tr>
          <tr><td>Three kicks<small>Two quick low kicks and a snap kick that pushes them back.</small></td><td class="cmd">J J J</td></tr>
          <tr><td>Two kicks and a roundhouse<small>Two quick low kicks, then a turning roundhouse that knocks down.</small></td><td class="cmd">J J K</td></tr>
          <tr><td>Low, mid<small>A low kick into a mid kick.</small></td><td class="cmd">J K</td></tr>
        </tbody>
      </table></div>
      <p class="note">Press the next button while the previous hit is still going. Pressed later, it’s just a single attack. On top of these strings, any light attack (U or J) that hits or is guarded can go straight into another attack, so you can build your own combos, for example J then I. Crouching ducks the jabs, and kicking low between hits interrupts a combo.</p>
      <p class="note"><b>Guarded launchers.</b> A launcher that’s guarded (↓ + I, anything that lifts them) leaves a big opening.</p>
      <h3>Launchers and juggles</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Uppercut launcher<small>Kuro’s crouching heavy punch. Pops the opponent into the air. Slow, and punishable if guarded.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Rising Fist<small>Tetsu’s launcher, invincible as it starts.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Juggle<small>While a launched opponent is in the air, U, I and K turn into juggle attacks with their own moves: Rising Palm, Elbow Lift and Uppercut on U, a rising strike on I that lifts them high again, and a Spin Kick on K to finish. A combo can launch (L) the opponent twice and bounce (B) them twice, in any order. U, U, I in a juggle counts as a lift. Past that (“LIFT LIMIT” / “BOUNCE LIMIT”) a launcher or bounce move still hits but doesn’t raise them: they fall, and can still be hit on the way down. Jump near them for air attacks: U, U, K is an air string, and K on its own smashes them down. Try ↓ + I, then U, U, K.</small></td><td class="cmd">hit them in the air</td></tr>
        </tbody>
      </table></div>
      <h3>Knockdowns</h3>
      <p class="note">Big hits that aren’t guarded knock the opponent down: roundhouses, the Sky Drop Kick, slide kicks, the Vanish Drop Kick, sweeps and more. A low kick can still hit someone lying down, once. Getting up takes a moment and you can’t be hit while rising. Tap <kbd>←</kbd> or <kbd>→</kbd> while down to roll that way instead, or press an attack while rising to strike as soon as you’re up.</p>
      <h3>Light, heavy and guarding</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Light attacks<small>Fast and safe when guarded. You recover first, so you can guard again in time.</small></td><td class="keys"><kbd>U</kbd> <kbd>J</kbd></td></tr>
          <tr><td>Heavy attacks<small>Each fighter has their own heavy punch and heavy kick with longer reach. They hit harder and drain the guard meter, but recover slowly when guarded, so a light attack can punish them up close.</small></td><td class="keys"><kbd>I</kbd> <kbd>K</kbd></td></tr>
          <tr><td>When you can guard<small><b>You can guard</b> while standing, crouching, recovering, or in a back dash (← ←), as long as you hold <b>back</b> (away from them) — or simply stand or crouch still if Auto guard is on in ⚙ Settings. You can’t guard in the air. Standing guard (holding back, or walking back) stops highs, highs and mids but not lows; crouching guard (back + down) stops lows and highs (and ducks under the tall ones), but a mid (jump attack, dive, heel from above) and a technique that stuns (like ← ← + I) get through it. Right after a cross-up you have about 10 frames in which either direction still guards. <b>You cannot guard</b> while attacking, walking or dashing forward, in hit-stun, when knocked down or launched, while getting up or rolling, and never against throws (U + I), unblockable moves, or from behind. An empty guard meter still guards for 5 seconds, but the 6th blow stuns you. In training, when a blow lands on you, the reason is shown above your head.</small></td><td></td></tr>
          <tr><td>Guard meter<small>The thin bar under your health. Guarding drains it, heavy attacks and specials most of all. It refills slowly while you aren’t guarding. While it is above 70%, guarding costs half as much; below 35%, 10% more. Reaching zero does not stun you: it stays at zero for 5 seconds (you can still guard), then comes back at 70%. Guard 6 hits in that time (or take 6 unguarded) and your guard breaks: the blow goes half through, you are stunned for 5 seconds, everything that hits you meanwhile does 30% more — and the moment the stun is over the meter is back at 70%.</small></td><td></td></tr>
          <tr><td>MP gauge<small>One gauge at the bottom of the screen. It fills slowly as you fight: guarding fills it the most, landing a hit fills it, taking a hit a little less, and getting your attack guarded only a little. An attack that misses fills nothing. (It can’t be charged.)</small></td><td></td></tr>
        </tbody>
      </table></div>
      <h3>Online battle</h3>
      <p class="note">Pick Online on the title screen, enter your username (required) and choose your fighter. Random match pairs you with whoever else is waiting; to play a friend, one of you creates a room with a number and the other joins with the same number. The host plays on the left. Esc leaves the match. Online play needs the page hosted on the web (for example GitHub Pages).</p>
      <h3>CPU vs CPU</h3>
      <p class="note">Pick CPU vs CPU on the title screen (or press <kbd>C</kbd> there) to watch the two CPUs fight a full match. The fighter you pick plays on the left and the CPU opponent you pick on the right. They play the sample combos: hit-confirming jabs into launchers, punishing with counters, chasing launched or stunned opponents, and the name of each combo shows under the hit counter. Press <kbd>Esc</kbd> to pause or quit.</p>
      <h3>Training mode</h3>
      <p class="note">Pick Training on the title screen. Nobody gets knocked out, and health comes back by itself once you’re left alone. The dummy starts out guarding automatically. Use the buttons above the game or the keys: <kbd>R</kbd> resets both fighters to their start positions with full health, <kbd>T</kbd> switches the dummy between always guard, stand guard, crouch guard, jump and no guard, <kbd>M</kbd> turns the MP refill (both fighters’ MP refills to full on its own) on or off, <kbd>H</kbd> shows the hitboxes (red: where an attack hits) and hurtboxes (blue: where a fighter can be hit), and <kbd>L</kbd> shows the 技表 over the game with three tabs (<kbd>C</kbd> or tap): Moves — one at a time, name and command; Combos — your sample combos, their keys in order; Opponent — the dummy’s commands, with ▶ (or <kbd>B</kbd>) to have it do one again and again for punish practice (■ stops it, − + or <kbd>−</kbd> <kbd>=</kbd> set how often; between times it defends as set). ◀ ▶ (or <kbd>,</kbd> <kbd>.</kbd>) step through a tab. Each attack’s frame data (startup, active, recovery, advantage) shows at the bottom. Every hit also shows how high the attack reached — HIGH, MID or LOW, with “miss” when it passes over or under — which you can switch off in ⚙ Settings.</p>
      <p class="note">→ → means tap toward your opponent twice, then press the button; ← ← means tap away from them twice. → means toward your opponent and ← means away, so they flip when you switch sides. Punch is <kbd>U</kbd> (light) or <kbd>I</kbd> (heavy) and Kick is <kbd>J</kbd> (light) or <kbd>K</kbd> (heavy); each one gives a different special. Holding ↓ when you press the button gives the rising version of that special (see each fighter).</p>
      <p class="note"><b>Combo damage.</b> The first hit of a combo does full damage, the second 90%, and every hit after that 8% less (10% less for techniques), down to a quarter (a fifth for techniques, half for supers). A Lv2 or Lv3 super used inside a combo does 70% of its single-hit damage (Lv2 about 172, Lv3 about 275), and it hits every time: the opponent is held in the air for as long as it lasts. Once the combo has used its second lift or bounce, every hit after that does only 60% of that again. Each attack after the starter also keeps 65–95% of its damage depending on how long it takes, so slow, committed attacks are worth more in a combo than quick ones.</p>
      <p class="note"><b>Jumping.</b> You can’t guard in the air: anyone who jumps can be hit. Someone who simply jumps is not in a combo; only an opponent who has been launched (knocked into the air by a launcher) can be juggled.</p>
      <p class="note"><b>Techniques: fast, moderate, heavy.</b> Every → → / ← ← technique has a tier. <b>Fast</b> ones are quick and safe when guarded — only a faster attack beats them. <b>Moderate</b> ones start with a tell (hand signs, a staff twirl, a tug of the tie…): a quick jab during the tell counters them, and when guarded they can be punished by quick attacks (U, U). <b>Heavy</b> ones have a longer tell and are punished hard when guarded (a launcher and a juggle). Inside a combo the tell is skipped. Supers are always safe. <b>Five-hit strings:</b> if the last hit of U, U, U, U, K is guarded, its user is left wide open (a launcher punishes it) — and a string that ends in a throw can’t grab someone who is guarding. <b>No endless strings:</b> a string can’t be started over into itself. When one ends (U, U, U, U, K or a shorter one), its user stops for breath and can’t attack until the opponent has been free for a moment; a single U or J that hits or is guarded leaves a short gap too. <b>Armor:</b> Tetsu’s moderate and heavy techniques and Aldric’s Rampart Charge take the hits but don’t stop — they can only be punished afterwards. The “punishes” button shows every technique countered, punished, or safe.</p>
      <p class="note"><b>Low attacks.</b> Sweeps, slides, low strings and shots aimed at the feet must be guarded <b>crouching</b> (hold back and down) — a standing guard won’t stop them, not holding back, not walking back, and not Aldric’s auto guard. <b>Attack heights.</b> There are four kinds. <b>High (上段), type 1</b> — anything that reaches above a standing head: guarded standing or crouching, but it passes over a crouching fighter, so duck under it and answer with a low. <b>High (上段), type 2: body blows</b> — hit the body: guarded standing <b>or</b> crouching, and a crouching fighter doesn’t duck them. Both highs can be jumped. <b>Mid (中段)</b> — jump attacks and anything coming down from above (dives, meteors, drops, overhead heels and chops), and stunning techniques like ← ← + I (Tiger Thunder Ball, Qi Wave): stopped by a <b>standing</b> guard only; a crouching guard doesn’t stop them and they can combo (bounce). They can be jumped. <b>Low (下段)</b> — sweeps and slides, launchers rising off the floor, and swings that reach the legs: guarded <b>crouching</b> only; a standing guard won’t stop them. Jump over them and hit back in the air. Shots are guarded standing or crouching. <b>Anti-airs.</b> Every attack made in the air counts as a mid, and every mid from above counts as an air attack: both are weak against an anti-air. Kuro’s ← ← + K, Tetsu’s ← ← + K, Mei’s ← ← + J and ← ← + K and Lyra’s → → + K have armor against them (they land and hurt a little, but don’t stop the move), so the anti-air wins. Mids from above: Tetsu’s → → + U, Mei’s → → + K and ← ← + I, Lyra’s → → + I. Lyra’s and Jesse’s normals also aim up at someone in the air. <b>Getting up:</b> for a moment after standing up a fighter can’t be hit — they glow pale and blink — and a ring closes in on them the instant they can be hit again.</p>
      <p class="note"><b>On a phone or tablet.</b> Hold it sideways. The pad at the bottom left moves you (push it toward the opponent to walk, up to jump, down to crouch, away to guard; tap it twice quickly for → → or ← ←). The buttons on the right are U I O / J K GRAB, each with a small label under it: U and I punch, J and K kick, O is Punch + Kick in one button (power-up, tackle and supers, like the O key), and GRAB presses U and I together (a throw). Press U and J together for a super too, and hold a button to charge. ❚❚ pauses. You can add the game to your home screen to play it full screen.</p>
      <p class="note"><b>Escaping supers.</b> Every super can be escaped one way, and every super lands about the same damage in full (except the kappa’s Great Flood and Aldric’s Sanctuary). The four biggest — Tetsu’s Great Qi Cannon, Lyra’s Crystal Storm, — fill the screen: they can only be <b>guarded</b>. The others take a moment longer to come out (the fighter can’t be hit while it gathers) and only hit where they land: <b>jump</b> over Jesse’s High Noon (it hits mid: guard it standing or crouching if you stay down); <b>dash</b> off the golden mark of Mei’s Great Sage Pillar and out of Aldric’s Sanctuary before the dome reaches you; and jump Kuro’s Shadow Army clones, then dash away from the one diving from above. As the super freeze ends, a hint over the target says which: JUMP! / DASH AWAY! / GUARD IT! (The Kappa’s Great Flood doesn’t hit at all: it floods the stage for ten seconds — he swims, attacks faster, heals, and his blows reach you anywhere; you wade, attack slower and slowly drown.)</p>
      <p class="note"><b>Guarded attacks.</b> When an attack is guarded, its user is rocked back off balance for a moment (every fighter loses a few frames, and you can see it), and the one who guarded lowers their guard gradually.</p>
      <p class="note"><b>Ranged attacks can be jumped.</b> Every projectile and ranged spell — bullets, lightning balls, rays, the Psychic Lift ring, the Geyser and the rest — can be cleared with a well-timed jump (forward, back or straight up). Once you’re juggled in a combo, they still follow you into the air.</p>
      <p class="note"><b>Crouch-walk.</b> Every fighter can edge forward while crouching: hold ↓ and forward (↓ + back is still the crouching guard).</p>
      <p class="note"><b>Dive strike (new).</b> Every fighter: ↓ + U in the air dives straight down with their weapon or fist — a mid crashing down from above: guard it standing. Kuro: Kunai Dive · Tetsu: Meteor Elbow · Mei: Staff Pogo Strike · Lyra: Crystal Dive · Aldric: Shield Dive · Kappa: Claw Dive · Jesse: Rain of Lead.</p>
      <p class="note"><b>Two juggles beat one.</b> For every fighter: when a combo adds its second lift or bounce (juggle → bounce → finisher instead of juggle → finisher), it earns a one-time bonus of +26 damage (EXTENDED +26), on top of the extra hits — so the longer route always does clearly more. Hits after it do their normal damage, and the limits (two lifts or bounces, then only the finisher) are unchanged.</p>
    </article>
    <article class="card ctl" data-tab="ctl" data-lang="ja" hidden>
      <h2>操作<span></span></h2>
      <div class="scroll"><table>
        <tbody>
          <tr><td>左右に歩く<small></small></td><td class="cmd">A D / ← →</td></tr>
          <tr><td>ジャンプ<small>相手を飛び越えられる高さ。</small></td><td class="cmd">W / ↑ / Space</td></tr>
          <tr><td>しゃがむ<small></small></td><td class="cmd">S / ↓</td></tr>
          <tr><td>パンチ（弱・強）<small>弱パンチは上段で、しゃがんだ相手には当たらない。強パンチはキャラごとに違う。各キャラの技表に、攻撃ごとの高さを書いている。</small></td><td class="keys"><kbd>U</kbd> <kbd>I</kbd></td></tr>
          <tr><td>キック（弱・強）<small>弱キックの高さはキャラごとに違う（下段・上段・胴への攻撃）。強キックは胴か、それより上。各キャラの技表に、攻撃ごとの高さを書いている。</small></td><td class="keys"><kbd>J</kbd> <kbd>K</kbd></td></tr>
          <tr><td>ガード<small>相手と反対方向を押し続ける。攻撃の高さは上段・中段・下段（上段には二種類）。立ちガードは上段・中段を防ぐが下段は防げない。しゃがみガード（後ろ＋下）は下段・上段・飛び道具を防ぐが、中段（ジャンプ攻撃・急降下・上から来る技・かかと落とし）と気絶技（←←Iなど）は防げない。しゃがむと、立った頭より上に届く上段は頭上を通り過ぎる。空中ではガードできない。バックダッシュ中もガードできる。スライディングや足払い、床から伸び上がる打ち上げは下段。ガードしても少しダメージを受け、ガードゲージが減る（必殺技・溜め攻撃・超必殺技は大きく減る）。ゲージが尽きるとガードブレイク。地上のコンボ（打ち上げ・気絶中以外）では、次の攻撃の発生が10Fより遅ければ（カウンターを受けた後は14F）ガードできる。速いつなぎ（U、U）は確定、中くらいの攻撃（U、I・U、Kなど）はガードできる。オートガード（⚙設定、最初はオン）なら後ろを押さなくてよい：攻撃中や前進中でなければ、立っているだけで立ちガード、しゃがむ（↓）だけでしゃがみガード（オンライン対戦では無効）。</small></td><td class="cmd">← 押しっぱなし</td></tr>
          <tr><td>ダッシュ<small>相手の方向に2回。ダッシュからそのまま攻撃できる。</small></td><td class="cmd">→ →</td></tr>
          <tr><td>バックダッシュ<small>反対方向に2回。素早く後ろへ下がる。攻撃は当たる。続けて2回押すとさらに下がる。</small></td><td class="cmd">← ←</td></tr>
          <tr><td>一時停止<small></small></td><td class="cmd">Esc / Enter</td></tr>
        </tbody>
      </table></div>
      <h3>全員共通の技</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>しゃがみ攻撃<small>↓+Jは下段蹴り、↓+Kはダウンを奪う足払い。↓+Uは下段のパンチ（タナカだけは胴への攻撃）。↓+Iは打ち上げ（キャラごとに形が違う）。</small></td><td class="cmd">↓ + 攻撃</td></tr>
          <tr><td>ジャンプ攻撃<small>強攻撃はリーチが長い。</small></td><td class="cmd">空中で攻撃</td></tr>
          <tr><td>パワーアップ・タックル・超必殺技<small>パンチとキックの同時押し、またはOキー1つ（両方を同時に押したことになる）。↓・←←・→→や空中と組み合わせて、タックル・Lv2・Lv3。MPが必要（タックルはガードゲージ）。</small></td><td class="cmd">パンチ + キック / O</td></tr>
          <tr><td>投げ<small>近づいてUとIの同時押し、またはLキー1つ。ガードできない投げ。ジャンプか先に攻撃で避ける。投げのあとにコンボを続けられるのは捨て身タックル（↓+O）だけで、ほかの技は倒れている間は当たらない。</small></td><td class="cmd">U + I / L</td></tr>
          <tr><td>必殺技キャンセル<small>通常技が当たった直後に必殺技を入力するとつながる。</small></td><td class="cmd">ヒット → 必殺技</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ガードされた打ち上げ技。</b>打ち上げ技（U、U、I・↓＋Iなど相手を浮かせる技）はガードされると大きな隙ができる。</p>
      <h3>打ち上げと追撃</h3>
      <p class="note">打ち上げた相手が空中にいる間、U・I・Kは追撃技になる。近くでジャンプすると空中連続技。1回のコンボで打ち上げ（L）は2回、バウンド（B）は2回まで（順番は自由）。空中追撃のU、U、Iも打ち上げに数える。それを超えると（「打ち上げ上限」／「バウンド上限」）打ち上げ技やバウンド技も当たるが浮かなくなり、相手は落ちながらも攻撃を受ける。気絶は数えない。</p>
      <h3>ダウンと起き上がり</h3>
      <p class="note">大きな攻撃を受けるとダウンする。倒れた相手には下段蹴りが一度だけ当たる。起き上がりは無敵。倒れている間に←か→で転がって移動、起き上がり中に攻撃を押すとすぐ反撃。</p>
      <h3>弱・強とガード</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>弱攻撃<small>速く、ガードされても安全。</small></td><td class="keys"><kbd>U</kbd> <kbd>J</kbd></td></tr>
          <tr><td>強攻撃<small>リーチが長く威力も高いが、ガードされると弱攻撃で反撃される。</small></td><td class="keys"><kbd>I</kbd> <kbd>K</kbd></td></tr>
          <tr><td>ガードできるとき<small><b>ガードできる</b>のは、立ち・しゃがみ・硬直中・後ろダッシュ（←←）のとき、<b>後ろ</b>（相手と反対）を入れているとき。⚙設定のオートガードがオンなら、立ったまま・しゃがんだままでもガードできる。空中ではガードできない。立ちガード（後ろを入れる・後ろに歩く）は上段・中段・頭上段を防ぐが、下段は防げない。しゃがみガード（後ろ+下）は下段と飛び道具を防ぎ上段をくぐるが、中段（ダウンする）・←←Iのような気絶技・頭上段は防げない。入れ替わった（めくり）直後の約10フレームは、どちらの方向でもガードできる。<b>ガードできない</b>のは、攻撃中・前に歩く／ダッシュ中・のけぞり中・吹き飛び中・ダウン中・起き上がり・ロール中、そして投げ（U+I）・ガード不能技・背後からの攻撃。ガードゲージが0でも5秒間はガードできるが、6発目で気絶する。トレーニングでは、攻撃を受けたとき理由が頭の上に表示される。</small></td><td class="cmd"></td></tr>
          <tr><td>ガードゲージ<small>体力の下の細いバー。ガードすると減り、ゲージが70%を超えている間はガードで減る量が半分、35%を下回ると10%増し。0になっても気絶はせず、5秒間0のまま（ガードはできる）で、その後70%に戻る。その間に6回ガード（食らった場合も同じ）するとガードブレイク：ダメージが半分通り、5秒間気絶し、その間に受ける攻撃は30%増し。気絶が終わった瞬間にゲージは70%に戻る。</small></td><td class="cmd"></td></tr>
          <tr><td>MPゲージ<small>画面下。戦うとゆっくりたまる：ガードが一番たまり、攻撃を当てる・受けるでもたまる。ガードされた攻撃は少しだけ、空振りではたまらない。（チャージはできない）</small></td><td class="cmd"></td></tr>
        </tbody>
      </table></div>
      <h3>ノックバック</h3>
      <p class="note">攻撃を受けると後ろに押し出される。壁際で相手が下がれないときは、その分だけ攻撃側が押し戻される。空中でも弱攻撃より強攻撃のほうが大きく飛ぶ。</p>
      <h3>オンライン対戦</h3>
      <p class="note">タイトル画面でオンラインを選び、ユーザー名（必須）を入力してキャラを選ぶ。ランダムマッチは待っている相手と自動で対戦。友だちと遊ぶときは、片方が番号を決めてルームを作り、もう片方が同じ番号で参加する。ルームを作った側が左。Escで退出。オンライン対戦はWeb上（GitHub Pagesなど）に置いたページで動作します。</p>
      <h3>CPU対CPUとトレーニング</h3>
      <p class="note">タイトル画面でCPU対CPUを選ぶ（またはC）と、選んだ2人のCPUが対戦する。コンボ見本のルートを使い、コンボ名がヒット数の下に表示される。トレーニングではKOされず、体力は攻撃を受けていない間に自然に回復。ダミーは最初から自動でガードする。Rで位置リセット、Tでダミーの動き切替（常にガード・立ちガード・しゃがみガード・ジャンプ・ガードなし）、MでMP回復のオン・オフ、Hで当たり判定（赤）とやられ判定（青）の表示、Lで技表（Cまたはタップで3つのタブ：技＝技名とコマンドを1つずつ／コンボ＝コンボ見本の入力／相手＝ダミーの技。▶またはBでダミーがその技を繰り返す反撃練習、■で停止、− +または − = で間隔。合間はダミーの設定どおりに守る）。◀ ▶ または , . で切替。攻撃ごとのフレーム（発生・持続・硬直・硬直差）を画面下に表示。攻撃が当たるかガードされるたびに、その高さ（上段・中段・下段。上や下を通り抜けたら「空振り」）を表示する。⚙設定でオフにできる。</p>
      <p class="note">→→は相手の方向に2回、←←は反対方向に2回押してからボタン。→は相手の方向、←はその反対なので、左右が入れ替わると逆になる。ボタンと一緒に↓を押すと、その必殺技の「上昇版」が出る。</p>
      <p class="note"><b>コンボのダメージ。</b> コンボの最初のヒットは全ダメージ、2ヒット目は90%、以降1ヒットごとに8%ずつ（技は10%ずつ）下がり、最低25%（技は20%、超必殺技は50%）。コンボで2回目の打ち上げかバウンドを使った後のヒットは、さらに60%になる。また、最初の技に続く攻撃は、その技にかかる時間に応じて65〜95%のダメージ：時間のかかる技ほどコンボで重くなる。Lv2・Lv3の超必殺技をコンボ中に当てると、単発の70%のダメージ（Lv2 約172、Lv3 約275）。全段当たるように、技が続く間は空中の相手がその場に留まる。</p>
      <p class="note"><b>ジャンプ。</b> 空中ではガードできない：ジャンプ中は攻撃を受ける。ただジャンプしているだけならコンボ中ではない。空中追撃ができるのは打ち上げ技で浮かされた相手だけ。</p>
      <p class="note"><b>技の種類：速い・中・重い。</b> →→・←←の技にはそれぞれ種類がある。<b>速い技</b>はガードされても安全で、より速い攻撃でしか止められない。<b>中技</b>は予備動作（印を結ぶ、棍を回す、ネクタイを直す…）から始まり、その間に素早いジャブでカウンターできる。ガードすれば素早い攻撃（U、U）で反撃できる。<b>重い技</b>は予備動作が長く、ガードすると大きく反撃される（打ち上げから空中追撃）。コンボ中は予備動作なし。超必殺技は常に安全。<b>5連撃：</b>U、U、U、U、Kの最後の一撃をガードされると大きな隙ができる（打ち上げで反撃できる）。投げで終わる連撃はガード中の相手をつかめない。<b>連撃はループできない：</b>連撃（U、U、U、U、Kやそれより短いもの）が終わると、ひと息ついて、相手が少し動けるようになるまで攻撃できない。単発のUやJも、当たるかガードされると少し間があく。<b>アーマー：</b>テツの中技・重い技とアルドリックのランパートチャージは攻撃を受けても止まらない（後から反撃するしかない）。「反撃見本」で全ての技のカウンター・反撃・安全を確認できる。</p>
      <p class="note"><b>下段攻撃。</b>足払い・スライディング・下段の連撃・足元への射撃は<b>しゃがみガード</b>（後ろ＋下）でしか防げない。立ちガード（後ろを入れる・後ろに歩く）では止められない（アルドリックのオートガードも同じ）。<b>攻撃の高さ。</b>高さは四種類。<b>上段①</b>（立った頭より上まで届く攻撃）：立ちでもしゃがみでもガードできるが、しゃがむと頭上を通り過ぎる。かわして下段で反撃。<b>上段②（胴への攻撃）</b>：立ちガードでもしゃがみガードでも防げて、しゃがんでもかわせない。上段はどちらもジャンプでかわせる。<b>中段</b>（ジャンプ攻撃と、上から来る急降下・流星・落下・振り下ろし・かかと落とし、←←Iのような気絶技）：<b>立ちガード</b>でしか防げない。しゃがみガードでは防げず、コンボ（バウンド）につながる。ジャンプでかわせる。<b>下段</b>（足払い・スライディング、床から伸び上がる打ち上げ、足元まで届く大振り）は<b>しゃがみガード</b>でしか防げない。立ちガードでは止められない。ジャンプでかわして空中から反撃。飛び道具は立ちでもしゃがみでも防げる。<b>対空。</b>空中で出した攻撃はすべて中段として扱い、上から来る中段はすべて空中攻撃として扱う：どちらも対空技に弱い。対空技（アーマーで受けて勝つ）：Kuroの←←K、Tetsuの←←K、Meiの←←JとK、Lyraの→→K。上から来る中段：Tetsuの→→U、Meiの→→Kと←←I、Lyraの→→I。LyraとJesseの通常技は空中の相手に向けて撃つ。<b>起き上がり：</b>立ち上がった直後は少しの間無敵（白く光って点滅する）。無敵が切れた瞬間、輪が縮んで知らせる。</p>
      <p class="note"><b>スマホ・タブレットで遊ぶ場合。</b>横向きにして持ちます。左下のパッドで移動（相手の方へ倒すと前進、上でジャンプ、下でしゃがみ、後ろでガード。2回素早く倒すと→→や←←）。右のボタンは U I O / J K GRAB（それぞれ下に小さく説明つき）。U・I はパンチ、J・K はキック、O はパンチ＋キックを1ボタンで（パワーアップ・タックル・超必殺技、Oキーと同じ）、GRAB は U と I の同時押し（投げ）。U と J の同時押しでも超必殺技、長押しでチャージ。❚❚ で一時停止。ホーム画面に追加すると全画面で遊べます。</p>
      <p class="note"><b>超必殺技のかわし方。</b>どの超必殺技にも、かわし方がひとつある。また、すべての超必殺技はフルヒットでほぼ同じダメージ（カッパの大洪水とアルドリックの聖域を除く）。いちばん大きい4つ（テツの大気功砲、ライラの水晶の嵐）は画面を覆うので、<b>ガード</b>するしかない。それ以外は出るまでに少し時間がかかり（その間、使う側は無敵）、当たる場所が決まっている：ジェシーの真昼の決闘（中段：その場に残るなら立ち・しゃがみどちらでもガード可）は<b>ジャンプ</b>でかわす。メイの斉天大聖の柱は金色の印から、アルドリックの聖域は光のドームが届く前に<b>ダッシュ</b>で逃げる。クロの影分身・軍勢は、分身をジャンプでかわしてから、上から落ちてくる一体をダッシュでよける。超必殺技の暗転が終わると、狙われた側の頭上に「ジャンプでかわせ！」「ダッシュで逃げろ！」「ガードしろ！」と表示される。（カッパの大洪水は攻撃ではなく、30秒間ステージを水没させる：カッパは速く泳ぎ、攻撃も速くどこにいても届き、体力も回復する。相手は動きも攻撃も遅くなり、溺れて体力が減る。）</p>
      <p class="note"><b>ガードされた攻撃。</b>攻撃をガードされると、攻撃した側は一瞬体勢を崩す（全キャラ共通で少し隙が増え、のけぞりが見える）。ガードした側は構えをゆっくり解く。</p>
      <p class="note"><b>遠距離攻撃はジャンプでかわせる。</b>弾・雷の玉・光線・念動浮上の輪・間欠泉など、すべての飛び道具と遠距離の術はタイミングよくジャンプ（前・後ろ・垂直）すればかわせる。ただしコンボで浮かされている間は、空中まで追ってくる。</p>
      <p class="note"><b>しゃがみ歩き。</b>どのキャラも、しゃがんだまま前に進める：↓と前を押す（↓と後ろはこれまで通りしゃがみガード）。</p>
      <p class="note"><b>急降下攻撃（新）。</b>全キャラ：空中で↓+U、武器や拳で真下へ急降下する（上からの振り下ろしなので中段：立ちガードで防ぐ）。クロ：苦無急降下／テツ：流星肘／メイ：棍ホッピング突き／ライラ：水晶急降下／アルドリック：盾急降下／カッパ：爪急降下／ジェシー：鉛の雨。</p>
      <p class="note"><b>2回打ち上げは1回より強い。</b>全キャラ共通：コンボに2回目の打ち上げ・バウンドを入れると（空中追撃→締め ではなく 空中追撃→バウンド→締め）、追加の攻撃に加えて一度だけ+26の追撃ボーナス（「追撃ボーナス +26」）。長いルートは必ずはっきり強くなる。そのあとの攻撃は通常のダメージ。回数制限（打ち上げ・バウンドは2回まで、あとは締めの一撃だけ）はそのまま。</p>
    </article>
`);
