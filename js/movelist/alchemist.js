'use strict';
// Move list: Hohen, the golem doctor, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card alchemist" data-tab="alchemist" data-lang="en">
      <h2>HOHEN<span>Golem Doctor</span></h2>
      <p class="blurb">An alchemist and doctor in a white coat, glowing stones on his chest and in his pockets, and Mortar, his stone golem. <b>U, I, J and K are all the golem’s blows</b> (J and K its lows); Hohen’s own are ← → + U (a stone-knuckle up close, a slow stone throw further off), ← → + K (the Great Stone), ← → + I (Transmute Palm), ← → + J (Stone Sweep), ← ← + I (Elbow Drive), ← ← + U (Gem Fan), ↓ + J and his strings. His guard meter is small: seven tenths of Kuro’s. The golem walks out to stand between him and the opponent, and never attacks by itself. Ordered, it throws the blow at once from where it stands, with a fixed reach like anyone’s (it doesn’t walk in first): out of reach, it misses.</p>
      <p class="note"><b>Armor (v1.7.14).</b> Elbow Drive has armor from frame 6 to the end of its active frames: it absorbs a hit (it hurts, but the move keeps going; the armor lasts 8 frames longer than the active frames, v1.7.14) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 10 guard meter, and it cannot be used with the guard meter empty or below 10. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>Duet strings.</b> Any mix of U and J, up to three presses (the first J is the golem’s thrust, a later one his stone-knuckle), then a finisher: U the golem’s hammer, J his stone barrage, K one heavy stone that knocks them down, I the golem’s uppercut (it only knocks back), ↓ + I the same uppercut as a launcher. Where they stand changes the combo — golem in front of him or behind the opponent, Hohen close in or far back (see the sample combos). In a juggle: U the golem’s rising jab, J his aimed stone, I the stone pillar, → → + I the meteor, K the Stone Comet. At most lift, lift, bounce.</p>
      <p class="note"><b>The golem is solid.</b> The opponent can’t walk through it: they have to jump over it or break it (it has its own health, a third of a fighter’s; blows and shots that hit it don’t reach him). It lasts thirty seconds before it crumbles; beaten apart or worn out, it’s rebuilt five seconds later. On the ground it never stands inside the opponent: they’re always kept its width apart. Left on the opponent’s far side, it hops back over them. <b>No stone limit</b>: every command throws one stone at a time.</p>
      <p class="note"><b>How to fight him.</b> Hit the conductor: when Hohen is hit, the golem’s order is lost and its grab lets go. Hohen can’t dash or back dash (except in the golem armour; his Elbow Drive steps in), the golem never dashes, jumps or hops. Held by the golem, press J + K together within the first 20 frames to break free (Hohen can go on hitting you meanwhile). The grab key (L, or U + I) is the golem’s grab. The golem’s blows can be countered too: hit it while it winds up and its blow is lost and it takes 40% more. Guard away from whoever is attacking — the golem or him. The golem’s heavy blows (hammer, uppercut, tackle) leave Hohen committed when they’re guarded or miss: punish him. Jump the grab and the Bedrock burst; throw him out of his stone skin. See the punish samples.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Golem Jab · Hook <small>Jab: high. U, then U again: the hook, a high — it passes over a crouching fighter.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Golem Hammer <small>High: duck under it. The third U of a string; knocks down. Guarded, Hohen is open.</small></td><td class="keys"><kbd>U</kbd> <kbd>U</kbd> <kbd>U</kbd></td></tr>
          <tr><td>Golem Body Punch <small>High: a punch into the body. Guard it standing; it hits a crouching fighter.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Golem Grab <small>Can’t be guarded (jump it, or hit Hohen). It holds them up to three seconds, facing him, and lets go after four hits or a knockdown; then it can’t grab again for two and a half seconds. Held, they take more from his blows; U then makes Hohen walk up to them and punch them himself (it only lands up close).</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Golem Heave <small>While it holds them: it hoists them mid and throws them up — a launcher.</small></td><td class="keys"><kbd>I</kbd> <small>(held)</small></td></tr>
          <tr><td>Golem Uppercut <small>High. A launcher; slow, and punishable when guarded.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Golem Thrust <small>High. J orders the golem to drive a straight stone fist into their chest.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Stone Knuckle / Stone Throw <small>High. Up close he drives a stone held in his fist: no recovery, plus on guard. Further off he lobs one slowly and heavily: he is open for a long recovery after it.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Stone Blow <small>The third J of a string: one blow (a knuckle up close, one stone from afar) that knocks down.</small></td><td class="keys"><kbd>J</kbd> <kbd>J</kbd> <kbd>J</kbd></td></tr>
          <tr><td>Golem Backhand <small>High. K orders the golem to swing its arm at head height and knock them down; duck under it.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Transmute Palm <small>Hohen’s own, high. He slaps the floor and the ground turns to rock under them: a spike that launches. Slow, and punishable when guarded.</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>Stone Sweep <small>Hohen’s own, low. A stone-heeled sweep along the floor that knocks down; crouch-guard it.</small></td><td class="cmd">← → + J</td></tr>
          <tr><td>Elbow Drive<span class="tg arm">Armor</span> <small>Hohen’s own, high. He drives in behind a stone elbow: the one way he closes the gap himself.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Gem Shot <small>Hohen’s own, high. One glowing stone, quick and flat; it knocks down.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Great Stone <small>High. One huge, slow stone that takes over half a full guard (a second one breaks it) and knocks them down; he's free the moment it's thrown, plus on guard. (K no longer charges.)</small></td><td class="cmd">← → + K</td></tr>
          <tr><td>Crouching Stone <small>Thrown from a crouch at chest height: a top (stand to guard).</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Crouching Golem Backhand <small>↓ + K: he stays crouched and orders the golem's backhand (no stones).</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Stone Lob <small>Mid (drops from above). It stuns.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Trap Stone <small>Set on the floor ahead; bursts when they step on it, or after six seconds. Six at most.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Golem Shield Bash <small>High. A slab of stone that stops shots and bashes; safe.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Golem Tackle <small>High. It charges in from anywhere; punishable when guarded. On someone in the air: Golem Meteor, a leap that slams them into the floor (the bounce).</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Bedrock Stride <small>His skin turns to stone as he strides in (armour: blows land but don’t stop him), then it bursts all round him and knocks down. Throws and supers go through the armour; the burst runs along the floor, so jump it; punishable when guarded.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td colspan="2"><b>In a juggle</b> (once they’re launched)</td></tr>
          <tr><td>Golem Rising Jab <small>The golem punches up and holds them in the air. U, U, U — and J in between: his stone.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Stone Pillar <small>The golem pounds the floor and a pillar of rock rises under them — the second lift.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Golem Meteor <small>High. The golem leaps and slams them into the floor — the bounce.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Stone Comet <small>The finisher: one big glowing stone hurled down at them.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td><b>Magnum Opus</b> <small>Lv2 super (2 bars): the golem bursts into stones that fly onto them and lock them in a shell of rock; he throws six glowing stones around them, and when the circle closes it erupts and blasts them up. A long start-up, but it can’t be guarded or walked away from — the only escape is up in the air before the stones land.</small></td><td class="cmd">← ← + U + J</td></tr>
          <tr><td><b>Grand Opus</b> <small>Lv3 super (3 bars): Magnum Opus in full — twelve white-violet stones in a double circle, an even longer start-up and a far bigger burst. Unguardable; escape only by being in the air.</small></td><td class="cmd">→ → + U + J</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (1/3 guard meter)<small>Mid. Costs a third of the guard meter, not MP. Armored from the first frame to the end of the blow (absorbs one hit, not invincible); it hits on about frame 7–15 from any range up to ~280 px, launches (69 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be thrown out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="keys"><kbd>↓</kbd> + <kbd>U</kbd> + <kbd>J</kbd></td></tr>
          <tr><td>Falling Boulder <small>In the air. One great stone hurled down at them.</small></td><td class="cmd">→ → + I <small>(air)</small></td></tr>
          <tr><td>Gem Drop <small>In the air. One glowing stone driven down at them.</small></td><td class="cmd">← ← + K <small>(air)</small></td></tr>
          <tr><td><b>Golem Armour</b> <small>Power-up: P + K, 1 bar (of the three-bar meter, like the others’ power-up; no separate fusion gauge). The golem comes apart and its pieces lock onto him one by one, boots to helmet. As the armour slams on, anyone standing close is left stunned. For ten seconds he fights in it himself, hitting harder, taking less damage, his techniques armoured (J his stone-knuckle, K a boulder kick, ↓ + K a low rock sweep); then it crumbles and the golem rises again. In it, his commands are like Tetsu’s:</small></td><td class="keys"><kbd>U</kbd> + <kbd>J</kbd></td></tr>
          <tr><td>· Core Cannon <small>Lv2 super (2 bars): a thin ember-red beam of core light from his belly. Can be guarded.</small></td><td class="cmd">← ← + U + J</td></tr>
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
          <tr><td>· Great Core Cannon <small>Lv3 super (3 bars, in the armour): a thick white-gold beam out of his belly, charged longer. Can be guarded.</small></td><td class="cmd">→ → + U + J</td></tr>
        </tbody>
      </table></div>
    </article>
    <article class="card alchemist" data-tab="alchemist" data-lang="ja">
      <h2>ホーエン<span>ゴーレム博士</span></h2>
      <p class="blurb">白衣の錬金術師で医師。胸とポケットに光る石を持ち、石のゴーレム「モルタル」を連れる。<b>U・I・J・Kはすべてゴーレムの攻撃</b>（J・Kは下段）。ホーエン自身の攻撃は←→＋U（近くでは石を握った拳、離れると遅い石投げ）、←→＋K（大石）、←→＋I（錬成掌）、←→＋J（石の足払い）、←←＋I（岩肘突進）、←←＋U（宝石の扇）、↓＋Jと連続技。ガードゲージは小さめ（クロの7/10）。ゴーレムは博士と相手の間に立ちに行き、自分からは攻撃しない。命令するとその場ですぐ攻撃し、リーチは普通のキャラと同じく一定（近づいてからは攻撃しない）。届かなければ空振りする。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを10消費し、ガードゲージが空（10未満）のときは出せない。Elbow Driveは6フレ目から持続の終わりまでアーマー付き：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>二重奏の連続技。</b>UとJを好きな順で3回まで（最初のJはゴーレムの突き、2回目以降のJは博士の石拳）、そして締め：Uでゴーレムハンマー、Jで石の連打、Kでダウンを奪う重い石、Iでゴーレムの掴み、↓+Iでアッパー。立ち位置でコンボが変わる——ゴーレムが博士の前か、相手の後ろか、博士が近いか遠いか（コンボ見本を参照）。空中コンボ：Uでゴーレムのライジングジャブ、Jで狙い石、Iで石柱、→→+Iでメテオ、Kでストーンコメット。浮かせは「浮かせ・浮かせ・バウンド」まで。</p>
      <p class="note"><b>ゴーレムは通り抜けられない。</b>相手はジャンプで越えるか、壊すしかない（自分の体力はキャラの約3分の1。ゴーレムに当たった攻撃や飛び道具は博士に届かない）。30秒で崩れ、壊されても崩れても5秒後に復活する。地上では相手と重ならず、いつもゴーレムの幅だけ離れる。相手の向こう側に残ると、飛び越えて間に戻る。<b>石は無制限</b>で、技ごとに投げるのは1つずつ。</p>
      <p class="note"><b>ホーエン対策。</b>指揮者を狙え：博士が攻撃を受けると、ゴーレムへの命令は取り消され、掴みも離れる。ホーエンはダッシュ・バックダッシュができず（ゴーレム融合中を除く。岩肘突進は踏み込む）、ゴーレムはダッシュもジャンプもしない。ゴーレムに捕まれたら、最初の20フレーム以内にJ＋Kを同時押しで外せる（その間もホーエンは攻撃できる）。掴みキー（L、またはU＋I）はゴーレムの掴み。ゴーレムの攻撃もカウンターできる：振りかぶっている間に攻撃すると、その攻撃は潰れ、ダメージが4割増える。攻撃している側（ゴーレムか博士）の反対へガード。ゴーレムの重い攻撃（ハンマー・アッパー・タックル）は、ガードされたり外れたりすると博士が動けない——反撃を。掴みと岩肌の炸裂はジャンプでかわし、石の肌は投げで崩す。反撃見本を参照。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>ゴーレムジャブ・フック <small>ジャブは上段。Uのあと、もう一度U：フックは上段で、しゃがむと頭上を通る。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>ゴーレムハンマー <small>上段：しゃがんでかわせる。連続技の3回目のU。ダウンさせる。ガードされると博士にスキ。</small></td><td class="keys"><kbd>U</kbd> <kbd>U</kbd> <kbd>U</kbd></td></tr>
          <tr><td>ゴーレムボディブロー <small>上段：体を殴る。立ちガードで防ぐ。しゃがんでいると当たる。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>ゴーレムの掴み <small>ガード不能（ジャンプでかわすか、博士を攻撃）。最大3秒、博士の方へ向けて押さえ、4発当たるかダウンで離す。離した後2.5秒は掴めない。捕まえている間は博士の攻撃が強くなる。このときUで博士が自分で歩み寄って殴る（近くでのみ当たる）。連続技の締めにも。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>ゴーレムの持ち上げ <small>掴んでいる間に：頭上に持ち上げて投げ上げる（浮かせ技）。</small></td><td class="keys"><kbd>I</kbd> <small>（掴み中）</small></td></tr>
          <tr><td>ゴーレムアッパー <small>上段。浮かせ技。遅く、ガードされると反撃を受ける。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>ゴーレムの突き <small>上段。Jでゴーレムが石の拳をまっすぐ胸に突き入れる。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>石拳・石投げ <small>上段。近くでは石を握った拳で、硬直なし・ガードされても有利。離れるとゆっくり重く石を投げる：投げたあとに長い硬直がある。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>石の一撃 <small>連続技の3回目のJ：1発（近くでは拳、離れると石を1つ）でダウン。</small></td><td class="keys"><kbd>J</kbd> <kbd>J</kbd> <kbd>J</kbd></td></tr>
          <tr><td>ゴーレムの裏拳 <small>上段。Kでゴーレムが頭の高さで腕を振り、ダウンを奪う。しゃがんでかわせる。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>錬成掌 <small>博士自身の上段。床を叩くと足元が岩に変わり、棘が突き上がって浮かせる。遅く、ガードされると反撃を受ける。</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>石の足払い <small>博士自身の下段。石のかかとで床を払ってダウンさせる。しゃがみガード。</small></td><td class="cmd">← → + J</td></tr>
          <tr><td>岩肘突進<span class="tg arm">アーマー</span> <small>博士自身の上段。石の肘を先に踏み込む。博士が自分で間合いを詰められる唯一の技。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>宝石弾 <small>博士自身の上段。光る石を1つ、速く真っすぐ投げる。ダウンさせる。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>大石 <small>上段。大きくて遅い石を一つ投げる。満タンのガードの半分以上を削り（2発目で割れる）、ダウンを奪う。（Kの溜めは廃止。）</small></td><td class="cmd">← → + K</td></tr>
          <tr><td>しゃがみ投げの石 <small>しゃがんで胸の高さに投げる上段。立ちガードで防ぐ。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>しゃがみゴーレム裏拳 <small>↓＋K：しゃがんだまま、ゴーレムに裏拳を命じる（石は投げない）。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>石の山なり投げ <small>中段（上から落ちる）。気絶させる。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>罠の石 <small>前方の床に置く。踏むか6秒で爆発。最大6個。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>ゴーレムシールドバッシュ <small>上段。飛び道具を止めて殴る。反撃されない。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>ゴーレムタックル <small>上段。どこからでも突進。ガードされると反撃を受ける。空中の相手には：ゴーレムメテオ（跳んで床に叩きつける・バウンド）。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>岩肌の行進 <small>肌が石になって前進（アーマー：攻撃を受けても止まらない）、そして周囲に炸裂してダウンさせる。投げと超必殺技はアーマーを貫く。炸裂は床を走るのでジャンプでかわせる。ガードされると反撃を受ける。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td colspan="2"><b>空中コンボ中</b>（浮かせた後）</td></tr>
          <tr><td>ゴーレムのライジングジャブ <small>上へ殴って空中に留める。U、U、U——間にJで博士の石。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>石柱 <small>ゴーレムが床を叩き、足元から岩の柱（2回目の浮かせ）。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>ゴーレムメテオ <small>上段。跳び上がって床に叩きつける（バウンド）。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>ストーンコメット <small>締め：大きな光る石を叩きつける。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td><b>大いなる錬成</b> <small>Lv2超必殺技（2ゲージ）：ゴーレムが石に砕けて相手に飛びつき、岩の殻で閉じ込める。周りに光る石を6つ投げ、円が閉じると錬成陣が炸裂して打ち上げる。発生は遅いがガード不能で、歩いても逃げられない——石が落ちる前に空中へ逃げるしかない。</small></td><td class="cmd">← ← + U + J</td></tr>
          <tr><td><b>大いなる業</b> <small>Lv3超必殺技（3ゲージ）：大いなる錬成の完全版：白紫の石12個の二重の円、さらに遅い発生、はるかに大きな炸裂。ガード不能、空中に逃げるしかない。</small></td><td class="cmd">→ → + U + J</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ1/3）<small>中段。MPではなくガードゲージの1/3を使う。最初の1フレームから技の終わりまでアーマー（1発耐える・無敵ではない）。約280pxまでどこからでも7〜15Fで当たり、打ち上げる（ダメージ69）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="keys"><kbd>↓</kbd> + <kbd>U</kbd> + <kbd>J</kbd></td></tr>
          <tr><td>落下大岩 <small>空中。大きな石を相手へ投げ下ろす。</small></td><td class="cmd">→ → + I <small>（空中）</small></td></tr>
          <tr><td>宝石落とし <small>空中。光る石を1つ相手へ打ち下ろす。</small></td><td class="cmd">← ← + K <small>（空中）</small></td></tr>
          <tr><td><b>ゴーレムアーマー</b> <small>1ゲージ消費（3ゲージの超必殺ゲージから。他のキャラのパワーアップと同じ。専用の融合ゲージはなくなった）。ゴーレムが砕け、ブーツからヘルメットまで一つずつ博士に装着される。装着される瞬間、近くの相手はスタンする。10秒間、博士自身が鎧で戦う——攻撃力が上がり、受けるダメージが減り、必殺技にアーマーが付く（Jは石拳、Kは岩の蹴り、↓＋Kは低い岩払い）。その後鎧は崩れ、ゴーレムが復活する。鎧の間のコマンドはテツと同じ：</small></td><td class="keys"><kbd>U</kbd> + <kbd>J</kbd></td></tr>
          <tr><td>・コアキャノン <small>Lv2超必殺技（2ゲージ）：腹のコアから出る細い赤橙のビーム。ガード可能。</small></td><td class="cmd">← ← + U + J</td></tr>
          <tr><td>・石の拳 <small>U U U U K、U U I（石柱アッパー・浮かせ）、U U K。空中コンボはU U U、I、K（腹のコアから光の炸裂）。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>・コアビーム <small>腹のコアからゆっくり進む光の玉。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>・ボルダートス <small>岩が手に集まって大岩になり、弧を描いて投げ落とす（下段・バウンド）。空中コンボ中は：空から大岩を呼び落とすボルダークラッシュ。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>・ラブルウェーブ <small>下段：床を走る短い瓦礫の波がすくい上げる。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>・ストーンアーム <small>目の前の床から巨大な石の腕が突き出し、殴り飛ばす（空中コンボ中は相手の真下から）。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>・ローリングボルダー <small>床を転がる大岩：3回当たる。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>・ストーンウォール <small>石の壁がせり上がり、当たった攻撃をはじいて突き破る。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>・クエイクフィスト <small>下段：両拳を床に打ち込み、岩の棘が床を走る。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>・ロックイラプション <small>岩の柱が三本、博士から順に噴き出し、最後の一本で打ち上げる。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>・ピラースパイク <small>その場から動かず、目の前に岩の棘が突き上がる。ジャンプを落とし、浮かせる。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>・大コアキャノン <small>Lv3超必殺技（3ゲージ・アーマー中）：腹から出る太い白金のビーム。溜めが長く、ガード可能。</small></td><td class="cmd">→ → + U + J</td></tr>
        </tbody>
      </table></div>
    </article>
`);
