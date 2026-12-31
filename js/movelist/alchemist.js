'use strict';
// Move list: Hohen, the golem doctor, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card alchemist" data-tab="alchemist" data-lang="en">
      <h2>HOHEN<span>Golem Doctor</span></h2>
      <p class="blurb">An alchemist and doctor in a white coat, and Mortar, his golem: a ring of stones circling Hohen. <b>When he attacks, the stones lock onto him as armour</b> and he hits with a stone fist or boot. The golem itself guards him or attacks on its own order. His guard meter is small: seven tenths of Kuro’s.</p>
      <p class="note"><b>Armor.</b> His U, I, J, K attacks that hit the head or body have armor: one hit is soaked (85% damage, some guard meter). His lows, Falling Moons and the grab have none. A soaked hit costs guard meter, about 9 for a jab and 17 for a heavy blow. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>The ring.</b> It never wears out on its own. It is his weak point: every point of damage Hohen takes wears it down, and after 360 the stones drop and it gathers again in 3 seconds. While it is down he has no golem, and U and J are only a weak body shove.</p>
      <p class="note"><b>How to fight him.</b> Hit Hohen: the order is lost and the golem lets go. Keep hitting him to make the ring drop. He walks slower than everyone else, but he can dash and back dash. Held by the stones, press J + K within the first 20 frames to break free. L (or U + I) is the golem’s grab.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td colspan="2"><b>Flicks and pokes</b></td></tr>
          <tr><td>Stone Flick <small>For: poking. 9F · −6 guarded · +2 on hit (+4 counter) · 10F recovery. Reach about 170px. U again: Cross Flick (high). If it HITS, → → + I follows as a combo.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Stone Thrust <small>For: starting the Orrery Route. 10F · −6 guarded · +2 on hit (+4 counter) · 10F recovery. Reach 150px.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Saturn Ring <small>For: clearing space; a high stone kick that also sweeps behind him (reach 190px). 14F · −9 guarded · +4 on hit (+7 counter) · 15F recovery.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Ground Roll <small>For: a heavy low (stand guard fails). 14F · −16 guarded · +1 on hit (+3 counter) · 12F recovery.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Skimming Stones <small>10F · −12 guarded · +1 on hit (+3 counter) · 10F recovery.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Sky Shard <small>For: anti-air. 10F · −6 guarded · +2 on hit (+4 counter) · 10F recovery. Reach 140px); crouching ducks it.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Spiral Uppercut <small>For: starting a juggle (frame 14, launches). 17F · −18 guarded · launches · 28F recovery.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Ring Strike <small>A heavy stone fist. 13F · −8 guarded · +4 on hit (+7 counter) · 14F recovery.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Orbit Clutch <small>For: beating a guard. Unblockable stone-arm grab (frame 18, about 150px), 120 damage in all, −40 guard meter; crouch, jump or hit Hohen. While held, press I to throw them up and follow with a juggle (the grab has already done the 120 damage). Starting a super lets go of them.</small></td><td class="keys"><kbd>U</kbd>+<kbd>I</kbd></td></tr>
          <tr><td colspan="2"><b>Specials: one job each</b></td></tr>
          <tr><td>Order: Stone Ward <small>For: shots and pressure. The stones turn into the golem, which stands in front of him for 3 s and stops blows and shots. Lows, throws and supers get through. It also blocks walking and dashing: jump over it. It does not attack. No cooldown; no golem attacks while it stands.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Golem Tackle <small>For: a fast attack from mid range. 16F · −8 guarded · +3 on hit (+5 counter) · 16F recovery. A jab (U or J) that hits goes straight into it, and there it lifts them. On someone in the air it becomes the Golem Meteor, a different one each time in a combo (up to three). One golem at a time; no cooldown.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Order: Collapse <small>23F · −18 guarded · launches · 26F recovery. For: hitting where they stand or land, at mid range. The golem, Mortar, pulls itself together on the spot and slams both fists down (a circle shows first). It always closes on the same spot well in front of him, so it MISSES an opponent who is close. Jumping or walking out avoids it. After the slam the golem stays a moment as a wall.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Orbit Counter <small>For: answering an attack. Press it as their attack starts: it catches for only 8 frames, then bursts the ring (60 damage, launches). A miss is 50 frames of open time. Works while the ring is down. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Golem Walk <small>For: pressure. The golem walks forward (up to 320px from Hohen) and, if it reaches them, grabs, lifts and slams: 90 damage, can’t be guarded. The slam bounces them: go on with U, I, J or K (they can be pressed while it still holds them). Jump it or walk out of range. Hohen can move again after about half a second. The golem has no health and cannot be broken; there is no cooldown, and a new golem order replaces the one that is out.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Golem Counter <small>For: stopping attacks. The golem walks forward with its arms up for 1.5 s; a strike against it is caught and it swings back (90, launches). It answers everything: low, body and head blows, attacks from the air and armored attacks (throws and the Guard Dash beat it, a shot or a spell breaks the golem). A success gives 30 MP.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td colspan="2"><b>A shot or a spell breaks the golem in one hit, whatever it is doing (Jesse’s and Lyra’s normals too); the stones need 46 frames to come back. After any golem order (→ → + U, I, J, K and ← ← + U): press U, I, J or K before 20 frames have passed since Hohen recovers: up to two follow-ups, never the same one twice. After a golem blow that hits, both connect: the golem leaps to them in the air, and Hohen can add his own U, U, U. At most two launches and two bounces per combo. While a golem is out the stones are in it: Hohen’s attacks are bare-handed (short, no armor), and he has no stone grab, Elbow Drive, Orbit Counter, supers or power-up.</b></td></tr>
          <tr><td>Sky Breaker <small>A rising uppercut: catches a jump and launches, 45 damage, can be guarded. In a juggle: lifts them again.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Shoulder Break <small>The golem charges from where it is (about 150px), launches, 60 damage, can be guarded. In a juggle: rams them into the floor (bounce).</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Lunge Grab <small>It leaps the last 100px and grabs: 90, can’t be guarded. Jump it. In a juggle: catches them and hurls them down in front of Hohen (bounce).</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Quake Stomp <small>It stamps the ground around its feet: a low that launches, 50 damage. In a juggle: stamps them into the floor (bounce).</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Elbow Drive <small>16F · −25 guarded · +4 on hit (+7 counter) · 36F recovery. For: getting close himself. He steps in with a stone elbow. No armor of its own. Armor break: it goes straight through armor (except the Guard Dash).</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td colspan="2"><b>Strings (guarded, the finisher leaves him about 16–18 frames behind)</b></td></tr>
          <tr><td>U, U → Falling Moons <small>Overhead (mid): a crouching guard fails.</small></td><td class="keys"><kbd>U</kbd> <kbd>U</kbd> <kbd>U</kbd></td></tr>
          <tr><td>U, U → Skimming Stones <small>Low: a standing guard fails.</small></td><td class="keys"><kbd>U</kbd> <kbd>U</kbd> <kbd>J</kbd></td></tr>
          <tr><td>U, U → Saturn Ring <small>The longest reach.</small></td><td class="keys"><kbd>U</kbd> <kbd>U</kbd> <kbd>K</kbd></td></tr>
          <tr><td>U, U → Ring Strike <small>Can be guarded.</small></td><td class="keys"><kbd>U</kbd> <kbd>U</kbd> <kbd>I</kbd></td></tr>
          <tr><td>U, U → Spiral Uppercut <small>Launches; go into the juggle.</small></td><td class="cmd">U, U, ↓ + I</td></tr>
          <tr><td>Short strings <small>U, J, then the same finishers; or U, K straight away.</small></td><td class="keys"><kbd>U</kbd> <kbd>J</kbd> <kbd>U</kbd></td></tr>
          <tr><td>Orrery Route (10 inputs) <small>J first (hit or guarded). Press each one as the blow before it lands. The first six go on even when guarded; the last four only while you hit. ↓ + J in the middle is low.</small></td><td class="cmd">J U J U, ↓ + J, K, U, U, ↓ + I, → → + I</td></tr>
          <tr><td colspan="2"><b>In a juggle (once they’re launched)</b></td></tr>
          <tr><td>Rising Stones <small>Stones push up and hold them in the air: U, U, U.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Stone Pillar <small>A second lift from the floor.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Golem Meteor <small>1st: both fists throw them up. 2nd: Rolling Meteor, a spinning ball of stone. 3rd: Falling Mountain, hammered into the floor from above.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Stone Comet <small>The finisher.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td><b>Magnum Opus</b> <small>Lv2 super (2 bars): the circling stones pack into one giant boulder that rolls straight along the floor, grinds them and bursts. Guard it (standing or crouching) or jump over it.</small></td><td class="cmd">← ← + U + J</td></tr>
          <tr><td><b>Grand Opus</b> <small>Lv3 super (3 bars): a circle is marked where they stand, and a shell of rock closes there before it blasts them up. It can’t be guarded. The only way to avoid it is to get out of the circle (walk, dash or jump out); jumping in place or invincible moves don’t work. In a combo it still catches them.</small></td><td class="cmd">→ → + U + J</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 7–15 from any range up to ~280 px, launches (69 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="keys"><kbd>↓</kbd> + <kbd>U</kbd> + <kbd>J</kbd></td></tr>
          <tr><td>Falling Boulder <small>In the air. One great stone hurled down at them.</small></td><td class="cmd">→ → + I <small>(air)</small></td></tr>
          <tr><td><b>Golem Armour</b> <small>Power-up: P + K, 1 bar (of the three-bar meter, like the others’ power-up; no separate fusion gauge). The golem comes apart and its pieces lock onto him one by one, boots to helmet. As the armour slams on, anyone standing close is left stunned. For ten seconds he fights in it himself, hitting harder, taking a quarter less damage, his techniques armoured for one hit only while the blow is out (not in the start-up or the recovery); lows and armor breaks go through (J his stone-knuckle, K a boulder kick, ↓ + K a low rock sweep); then it crumbles and the golem rises again. In it, his commands are like Tetsu’s:</small></td><td class="keys"><kbd>U</kbd> + <kbd>J</kbd></td></tr>
          <tr><td>· Core Cannon <span class="tg dck">Crouch</span><small>Lv2 super (2 bars): a thin ember-red beam out of his fist, at head height. Guard standing, crouch under it or jump over him.</small></td><td class="cmd">← ← + U + J</td></tr>
          <tr><td>· Stone fists <small>U U U U K, U U I (pillar upper, a launcher), U U K; in a juggle U U U, I, K (a burst of core light from his belly).</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>· Core Beam <small>The core in his belly fires a slow ball of light.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>· Boulder Toss <small>Rocks pack into a boulder in his hands; he hurls it over in an arc and it crashes down on them (a mid; bounces them). In a juggle: Boulder Crash, a boulder called down out of the sky onto them.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>· Rubble Wave <small>Low: a short surge of rubble along the floor scoops them up.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>· Stone Arm <small>A giant arm of stone bursts out of the floor in front of him and smashes them away (in a juggle: under them).</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>· Rolling Boulder <small>A boulder rolled along the floor: three hits.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>· Stone Wall <small>A wall of stone springs up; whatever hits it, he bursts through it.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>· Quake Fist <small>Low: both fists into the floor; rock spikes burst along it.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>· Rock Eruption <small>Three pillars of rock erupt in a line, marching out from him; the last throws them up.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>· Pillar Spike <small>He stays planted and a spike of rock shoots up just in front of him: it catches jumps and launches.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>· Great Core Cannon <span class="tg dck">Crouch</span><small>Lv3 super (3 bars, in the armour): a thick white-gold beam out of his fist, at head height, charged longer. Guard standing, crouch under it or jump over him.</small></td><td class="cmd">→ → + U + J</td></tr>
        </tbody>
      </table>
      <table>
        <tr><th>Move (start / active / recovery)</th><th>Command</th></tr>
        <tr><td>Shard Fan <small>Three forward shards. Guard −8. 16/15/15・46</small></td><td>(in air) → → + U</td></tr>
        <tr><td>Stair Dive <small>Rides stone steps down; ground bounce. Guard −14. 16/18/18・60</small></td><td>(in air) → → + J</td></tr>
        <tr><td>Ring Wheel <small>4-hit stone wheel, armoured (one blow; lows and throws beat it). Guard −12. 18/20/16・68</small></td><td>(in air) → → + K</td></tr>
        <tr><td>Anvil Drop <small>Overhead, big bounce. Guard −16. 20/16/22・81</small></td><td>(in air) ← ← + I</td></tr>
        <tr><td>Back Geyser <small>Blasts stones down and hops back. Guard −10. 16/15/18・50</small></td><td>(in air) ← ← + J</td></tr>
        <tr><td>Sky Grip <small>Catches only someone who is being juggled (can’t be guarded; a jumper is not caught) and throws them down; bounce. 18/15/22・109</small></td><td>(in air) ← ← + K</td></tr>
        <tr><td>Stone Crane <small>Anti-air: armoured against jump attacks, launches. 18F · −22 guarded · launches · 30F recovery. 16/18/24・75</small></td><td>← ← + J</td></tr>
        <tr><td colspan="2"><small>Not available while a golem is standing.</small></td></tr>
      </table>
      </div>
    </article>
    <article class="card alchemist" data-tab="alchemist" data-lang="ja">
      <h2>ホーエン<span>ゴーレム博士</span></h2>
      <p class="blurb">白衣の錬金術師で医師。ゴーレム「モルタル」は、博士のまわりを回る石の輪。<b>博士が攻撃すると石が鎧となって体に付き</b>、石の拳や靴で殴る。ゴーレムは命令で盾になったり、攻撃したりする。ガードゲージは小さい（Kuroの7割）。</p>
      <p class="note"><b>アーマー。</b>頭・胴を狙う通常技はアーマー付き：1発だけ耐える（ダメージ85％、ガードゲージを少し消費）。下段、落月、掴みにはない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>石の輪。</b>時間切れはない。弱点で、博士が受けたダメージの分だけ削れる。合計360で石が落ち、3秒で集まり直す。落ちている間はゴーレムへの指示が出ないが、UとJは弱い体当たりになる。</p>
      <p class="note"><b>ホーエン対策。</b>博士を攻撃すれば命令は取り消され、掴みも離れる。攻撃を当て続ければ輪を落とせる。博士の歩きは一番遅いが、ダッシュとバックダッシュはできる。石に掴まれたら最初の20フレーム以内にJ＋Kで外せる。掴みキー（L、またはU＋I）はゴーレムの掴み。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td colspan="2"><b>石弾きと牽制</b></td></tr>
          <tr><td>石弾き <small>用途：牽制。石の拳のジャブ（約170px）。発生9F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。もう一度Uで返し石（上段）。ヒットすれば→→＋Iがつながる。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>石突き <small>用途：星環連撃の始動。石の靴の蹴り（約150px）。発生10F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>星環薙ぎ <small>用途：間合いを取り直す。後ろまで薙ぐ石の上段蹴り（約190px）。発生14F・ガード時−9・ヒット時+4・カウンター+7・硬直15F。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>転がり石払い <small>用途：重い下段（立ちガード不可）。発生14F・ガード時−16・ヒット時+1・カウンター+3・硬直12F。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>地走り石 <small>発生10F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>天突き石 <small>用途：対空。しゃがみから石の拳で突き上げる（約140px）。しゃがむと当たらない。発生10F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>螺旋昇り <small>発生17F・ガード時−18・打ち上げ・硬直28F。用途：浮かせて空中コンボを始める。ガードされると反撃を受ける。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>環の打撃 <small>発生13F・ガード時−8・ヒット時+4・カウンター+7・硬直14F。重い石の拳。ガードできる。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>環の掴み <small>用途：ガードを崩す。石の腕で掴む。ガード不能（18F、約150px）、ダメージは合計120、ガードゲージ−40。しゃがみ・ジャンプか博士への攻撃で避ける。掴み中にIで放り投げて追撃できる（掴みの時点で120ダメージ）。超必殺技を出すと掴みは離れる。</small></td><td class="keys"><kbd>U</kbd>+<kbd>I</kbd></td></tr>
          <tr><td colspan="2"><b>必殺技：それぞれ役割は一つ</b></td></tr>
          <tr><td>指示：石の盾環 <small>用途：飛び道具や攻めをしのぐ。回る石がゴーレムに変わり、3秒間博士の前に立って打撃と弾を止める。下段・投げ・超必殺技は抜ける。歩きとダッシュも止める（ジャンプで越えられる）。攻撃はしない。クールダウンなし。立っている間はゴーレムの攻撃は出せない。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>石人タックル <small>用途：中距離からの速い攻撃。発生16F・ガード時−8・ヒット時+3・カウンター+5・硬直16F。UかJが当たったらすぐ出せて、そのときは打ち上がる。空中の相手にはゴーレムメテオ。連続技の中で最大3回、毎回ちがう技になる。ゴーレムは一体だけ。クールダウンなし。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>指示：圧潰 <small>用途：中距離で相手の居場所や着地を狙う。ゴーレム（モルタル）がその場で組み上がり、両拳を叩きつける（先に円が出る。発生23F・ガード時−18・打ち上げ・硬直26F。落ちる場所は博士の前の決まった位置なので、近くの相手には当たらない。ジャンプか歩きで避けられる。叩いた後、ゴーレムは少しの間壁になる。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>環の受け <small>用途：相手の打撃への切り返し。相手が攻撃を出し始めた瞬間に押す。受付は8Fだけで、受けると石の輪が弾けて打ち上げる（60ダメージ）。空振りは50Fの大きなスキ。輪が落ちている間も使える。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>石人の歩み <small>用途：攻めの圧力。ゴーレムが歩いて前進（博士から約320px）。届けば掴んで持ち上げ叩きつける：90ダメージ、ガード不能。叩きつけでバウンドするので、U・I・J・Kで追撃できる（掴んでいる間に押してよい）。ジャンプか下がって避ける。博士は約0.5秒で動ける。ゴーレムに体力はなく、壊れない。待ち時間もなく、次の指示を出すと入れ替わる。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>石人の返し <small>用途：相手の攻撃を止める。ゴーレムが両腕を構えて1.5秒歩く。打撃を受けると殴り返す（90ダメージ、打ち上げ）。下段・胴・頭・空中からの攻撃・アーマー技をすべて受けられる（投げとガードダッシュには負け、飛び道具と魔法にはゴーレムが崩される）。成功するとMP+30。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td colspan="2"><b>飛び道具か魔法が1発当たるとゴーレムは何をしていても崩れる（ジェシーとライラの通常技でも）。石が戻るまで46F。ゴーレムの指示（→→＋U・I・J・Kと←←＋U）の後：博士の硬直が終わって20フレーム以内にU・I・J・Kで追撃を2回まで（同じ技は1回）。ゴーレムの攻撃が当たれば2回ともつながり、空中の相手にはゴーレムが飛びかかる。最後に博士のU、U、Uも入る。打ち上げとバウンドは1コンボに2回ずつまで。ゴーレムが出ている間、石はゴーレムに使われる：博士の攻撃は素手（短く、アーマーなし）。石の掴み・岩肘突進・環の受け・超必殺技・パワーアップは使えない。</b></td></tr>
          <tr><td>天砕き <small>上へ突き上げるアッパー：ジャンプを落とす、打ち上げ、45ダメージ、ガード可能。追撃中：もう一度打ち上げる。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>肩砕き <small>その場から突進（約150px）、打ち上げ、60ダメージ、ガード可能。追撃中：床へ叩きつける（バウンド）。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>飛び掴み <small>最後の100pxを飛んで掴む：90ダメージ、ガード不能。しゃがみかジャンプで避ける。追撃中：空中で掴み、博士の前へ投げ落とす（バウンド）。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>地鳴らし <small>足元を踏み鳴らす下段。打ち上げる、50ダメージ。追撃中：床へ踏みつける（バウンド）。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>岩肘突進 <small>発生16F・ガード時−25・ヒット時+4・カウンター+7・硬直36F。用途：博士が自分で近づく。石の肘で踏み込む。自分のアーマーはない。対アーマー：アーマーごと当たる（ガードダッシュには効かない）。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td colspan="2"><b>連続技（ガードされると締めの後は約16〜18フレーム不利）</b></td></tr>
          <tr><td>U、U → 落月 <small>中段：しゃがみガード不可。</small></td><td class="keys"><kbd>U</kbd> <kbd>U</kbd> <kbd>U</kbd></td></tr>
          <tr><td>U、U → 地走り石 <small>下段：立ちガード不可。</small></td><td class="keys"><kbd>U</kbd> <kbd>U</kbd> <kbd>J</kbd></td></tr>
          <tr><td>U、U → 星環薙ぎ <small>一番長く届く。</small></td><td class="keys"><kbd>U</kbd> <kbd>U</kbd> <kbd>K</kbd></td></tr>
          <tr><td>U、U → 環の打撃 <small>ガードできる。</small></td><td class="keys"><kbd>U</kbd> <kbd>U</kbd> <kbd>I</kbd></td></tr>
          <tr><td>U、U → 螺旋昇り <small>浮かせる。そのまま空中コンボへ。</small></td><td class="cmd">U、U、↓ + I</td></tr>
          <tr><td>短い連続技 <small>U、J から同じ締め。またはU、K。</small></td><td class="keys"><kbd>U</kbd> <kbd>J</kbd> <kbd>U</kbd></td></tr>
          <tr><td>星環連撃（10入力） <small>最初にJ（ヒットかガード）。前の一撃が当たるのを待ってから次を押す。6手目まではガードされても出せる。残り4手はヒット中だけ。途中の↓＋Jは下段。</small></td><td class="cmd">J U J U、↓ + J、K、U、U、↓ + I、→ → + I</td></tr>
          <tr><td colspan="2"><b>空中コンボ中（浮かせた後）</b></td></tr>
          <tr><td>昇り石 <small>石が突き上げて空中に留める：U、U、U。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>石柱 <small>床から2回目の浮かせ。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>ゴーレムメテオ <small>1回目：両拳で突き上げる。2回目：転がりメテオ（回る石の玉）。3回目：落ちる山（真上から床に叩きつける）。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>彗星石 <small>締め。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td><b>大いなる錬成</b> <small>Lv2超必殺技（2ゲージ）：回る石がまとまって大岩になり、地面をまっすぐ転がる。当たると削りながら進んで砕ける。ガード（立ち・しゃがみ）するかジャンプで飛び越せる。</small></td><td class="cmd">← ← + U + J</td></tr>
          <tr><td><b>大いなる業</b> <small>Lv3超必殺技（3ゲージ）：相手のいる場所に円が出て、そこに岩の殻が閉じて打ち上げる。ガード不能。避ける方法は円の外へ出ることだけ（歩き・ダッシュ・ジャンプ）。その場のジャンプや無敵技では避けられない。コンボ中はそのまま捕まえる。</small></td><td class="cmd">→ → + U + J</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも7〜15Fで当たり、打ち上げる（ダメージ69）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="keys"><kbd>↓</kbd> + <kbd>U</kbd> + <kbd>J</kbd></td></tr>
          <tr><td>落下大岩 <small>空中。大きな石を相手へ投げ下ろす。</small></td><td class="cmd">→ → + I <small>（空中）</small></td></tr>
          <tr><td><b>ゴーレムアーマー</b> <small>1ゲージ消費（3ゲージの超必殺ゲージから。他のキャラのパワーアップと同じ。専用の融合ゲージはなくなった）。ゴーレムが砕け、ブーツからヘルメットまで一つずつ博士に装着される。装着される瞬間、近くの相手はスタンする。10秒間、博士自身が鎧で戦う——攻撃力が上がり、受けるダメージが4分の1減り、必殺技に、攻撃が出ている間だけ1発耐えるアーマーが付く（発生中と硬直中はなし。下段と対アーマー技は貫く。Jは石拳、Kは岩の蹴り、↓＋Kは低い岩払い）。その後鎧は崩れ、ゴーレムが復活する。鎧の間のコマンドはテツと同じ：</small></td><td class="keys"><kbd>U</kbd> + <kbd>J</kbd></td></tr>
          <tr><td>・コアキャノン <span class="tg dck">しゃがむ</span><small>Lv2超必殺技（2ゲージ）：拳から頭の高さに出る細い赤橙のビーム。立ちガード、しゃがむ、本人を跳び越す、で防げる。</small></td><td class="cmd">← ← + U + J</td></tr>
          <tr><td>・石の拳 <small>U U U U K、U U I（石柱アッパー・浮かせ）、U U K。空中コンボはU U U、I、K（腹のコアから光の炸裂）。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>・コアビーム <small>腹のコアからゆっくり進む光の玉。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>・ボルダートス <small>岩が手に集まって大岩になり、弧を描いて投げ落とす（中段・バウンド）。空中コンボ中は：空から大岩を呼び落とすボルダークラッシュ。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>・ラブルウェーブ <small>下段：床を走る短い瓦礫の波がすくい上げる。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>・ストーンアーム <small>目の前の床から巨大な石の腕が突き出し、殴り飛ばす（空中コンボ中は相手の真下から）。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>・ローリングボルダー <small>床を転がる大岩：3回当たる。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>・ストーンウォール <small>石の壁がせり上がり、当たった攻撃をはじいて突き破る。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>・クエイクフィスト <small>下段：両拳を床に打ち込み、岩の棘が床を走る。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>・ロックイラプション <small>岩の柱が三本、博士から順に噴き出し、最後の一本で打ち上げる。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>・ピラースパイク <small>その場から動かず、目の前に岩の棘が突き上がる。ジャンプを落とし、浮かせる。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>・大コアキャノン <span class="tg dck">しゃがむ</span><small>Lv3超必殺技（3ゲージ・アーマー中）：拳から頭の高さに出る太い白金のビーム。溜めが長い。立ちガード、しゃがむ、本人を跳び越す、で防げる。</small></td><td class="cmd">→ → + U + J</td></tr>
        </tbody>
      </table>
      <table>
        <tr><th>技（発生/持続/硬直）</th><th>コマンド</th></tr>
        <tr><td>石片扇 <small>前に石片を扇状に3連。ガード−8。 16/15/15・46</small></td><td>（空中）→ → + U</td></tr>
        <tr><td>石段落とし <small>石段に乗って降下、地面バウンド。ガード−14。 16/18/18・60</small></td><td>（空中）→ → + J</td></tr>
        <tr><td>環の車輪 <small>4ヒットの石の車輪。アーマー1発（下段と投げには負ける）。ガード−12。 18/20/16・68</small></td><td>（空中）→ → + K</td></tr>
        <tr><td>金床落とし <small>中段。大バウンド。ガード−16。 20/16/22・81</small></td><td>（空中）← ← + I</td></tr>
        <tr><td>後ろ噴石 <small>下に石を噴いて後ろへ逃げる。ガード−10。 16/15/18・50</small></td><td>（空中）← ← + J</td></tr>
        <tr><td>天掴み <small>浮かせた相手だけを掴んで叩き落とす（ガード不能。ジャンプ中の相手には当たらない）。バウンド。 18/15/22・109</small></td><td>（空中）← ← + K</td></tr>
        <tr><td>石の鶴首 <small>対空。飛び込み攻撃にアーマー、打ち上げる。発生18F・ガード時−22・打ち上げ・硬直30F。16/18/24・75</small></td><td>← ← + J</td></tr>
        <tr><td colspan="2"><small>ゴーレムが出ている間は使えない。</small></td></tr>
      </table>
      </div>
    </article>
`);
