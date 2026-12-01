'use strict';
// Move list: Tanaka, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card salary" data-tab="salary" data-lang="en">
      <h2>TANAKA<span>Salaryman</span></h2>
      <p class="blurb">An ordinary office worker in a suit and tie, briefcase in hand, with a tiny angel and a tiny devil riding on his shoulders. He fights with what an office has: business cards, a necktie, the briefcase, a stapler, a sheet of paper that cuts like a blade, the morning train. His signature is the Devil Possession: the Rush Hour Express thunders through the whole stage.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage. Every blow's hit box is his fist, foot, briefcase or palms in the pose it is struck in; each move has its own pose and footwork (scurrying in behind a business card, a plain step, a lunge, a plant) and its own paper, dust or spark on the strike.</p>
      <p class="note"><b>Auto guard.</b> Standing still, he guards by himself (except throws). The moment he moves or attacks he can be hit like anyone else.</p>
      <p class="note"><b>The angel and the devil.</b> They are still on his shoulders: ← ← + I calls the angel and ← ← + K the devil, in every form (the standard one and both possessed ones; calling the other one swaps the form, calling the same one renews its 10 s). Each form has its own commands. The Lv3 is the Devil Possession itself. (Double possession is off for now.)</p>
      <p class="note"><b>Pace.</b> Light normals come out in 14–16 frames, heavy ones in 19–21; a jab of a string comes only after the one before it has recovered, so strings are steady, not a flurry.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Business Card Jab<small>High. 15F · −3 guarded · +4 on hit. A business card held out at their face as he scurries in, papers fluttering.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Shin Kick<small>Low. 16F · −6 guarded · +2 on hit. A kick at the shin.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Briefcase Swing<small>Mid. 20F · −10 guarded · knockdown. The briefcase over his shoulder, then down through them.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Rush Shove<small>Mid. 21F · −12 guarded · +1 on hit. A lunging shove with both hands.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Pen Stab<small>Mid. 14F · −2 guarded · +4 on hit. A pen stabbed out from a crouch.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Stapler Smack<small>Low. 15F · −5 guarded · +3 on hit. The stapler smacked at the shin.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Overtime Uppercut<small>Mid. 19F · −16 guarded · launches. A fist from the floor, for a promotion.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Briefcase Trip<small>Low. 20F · −13 guarded · knockdown. The briefcase swept along the floor at their feet.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Card Flick / Air Knee / Air Briefcase Drop / Air Heel Kick<small>Jump attacks (half damage of the ground blows).</small></td><td class="cmd">U / J / I / K in the air</td></tr>
          <tr><td>Briefcase Meteor<small>Mid. The briefcase driven down on them from the air: knockdown, 70 damage.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Express Dive<small>Mid. A diving kick from the air: a bounce, 70 damage.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr><td>Business Card<small>Mid. 16F · +6 guarded · +10 on hit. A business card flung flat across the stage; long hit-stun and guard-stun, so he is ahead after it. 32.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Stapler Toss<small>Mid. 22F · +8 guarded · +12 on hit. The office stapler lobbed in an arc. 46.</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>Paper Cut Dash<small>High. 22F · −10 guarded · knockdown. A crouched run across the stage, a sheet of paper held out like a blade.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Briefcase Smash<small>Mid, overhead. 28F · −14 guarded · launches. A desperate leap, the briefcase brought down.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Wet Floor Slide<small>Low. 24F · −13 guarded · bounces them. He sets down a sign and slips past it, feet first.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Rush Hour Kick<small>Mid. 26F · −15 guarded · knockdown. "I'm late!" A sprint and a flying kick.</small></td><td class="cmd">→ → + K</td></tr>
          <tr class="super"><td>Angel Possession (1 bar)<small>The little angel rises off his shoulder, grows behind him and steps into him (a long, unguarded call; MP 100). For 10 s: his guard meter refills fast, guarding costs half, every blow that lands heals 3 HP, he takes 15% less (and deals 10% less) — and his commands change: → → + U Divine Jab, → → + I Halo Fist, → → + J Angel Glide, → → + K Holy Ascension, ← ← + U Blessing, ← ← + I Holy Ward, ← ← + J Heaven’s Gaze; ← ← + K calls the devil instead. His heavy punch is the Holy Palm.</small></td><td class="cmd">← ← + I</td></tr>
          <tr class="super"><td>Devil Possession (1 bar)<small>The little devil rises off his shoulder, grows behind him and steps into him (a long, unguarded call; MP 100). For 10 s: every blow does 30% more and is 2 frames less punishable on guard, but he takes 15% more — and his commands change: → → + U Beast Lunge, → → + I Savage Maul, → → + J Tail Lash, → → + K Tail Hook, ← ← + U Beckon, ← ← + J Tail Whip, ← ← + K Soul Drain; ← ← + I calls the angel instead. His heavy punch is the Hellclaw.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Dogeza Uppercut<small>Mid. 22F · −14 guarded · launches. He dashes in bowed low in a full apology... then springs up with an uppercut.</small></td><td class="cmd">← → + K</td></tr>
          <tr class="super"><td>Overtime (power-up, 1 bar)<small>A long, unguarded gathering (56F): a can of coffee, a hit stops it. For 10 s he has a contract with both: the angel mends him (his guard meter refills fast, each guarded hit costs him half as much, every blow that lands heals 4) and the devil drives every blow (2 frames less punishable on guard, and all his blows do 1.25× damage; the guard meter is not changed). A halo shows over his head, hellfire at his feet.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Rush Hour Charge (35% guard meter)<small>Mid. 15F · 0 guarded (not minus) · launches (60). A shoulder charge that costs guard meter, not MP. Armored from the first frame through the hit. Can be thrown out of any recovery, a walk or a dash, but not out of hit-stun or guard-stun. It runs up to 280 px at one steady speed, however far they are (the further, the later it comes out), with little recovery after.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Drops the briefcase, rushes in, seizes and throws: 150 damage, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush stops it.</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2: Paperwork Avalanche (2 bars)<small>A stack of paper heaved into the air, five flurries of cuts, then the desk comes down. 245 damage (the last counts double); 0.45× inside a combo (about 112). Invincible while it plays.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Devil Possession: Rush Hour Express (3 bars)<small>The devil takes him, the platform shakes, and the Rush Hour Express thunders through the whole stage, carriage after carriage: eight hits, then the last one. About 395 damage (the last counts double); about 180 inside a combo. Invincible while it plays.</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is coming out. Guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Panic Shove<small>Business Card Jab, Necktie Flick (15F · −4), Briefcase Bump (−4), Hip Check (−6), Panic Shove. Last hit 20F · −18 guarded · knockdown.</small></td><td class="cmd">U, U, U, U, K</td></tr>
          <tr><td>Promotion Uppercut<small>Business Card Jab, … , Promotion Uppercut. 19F · −14 guarded · launches. Leads into juggles.</small></td><td class="cmd">U, I / U, U, I</td></tr>
          <tr><td>Deadline Dash<small>A sprinting shove, papers flying. 22F · −18 guarded · knockdown.</small></td><td class="cmd">U, K</td></tr>
          <tr><td>Heel Stomp / Briefcase Sweep<small>Low. J, J (14F · −6), then K: Briefcase Sweep 20F · −16 guarded · knockdown. J, K goes straight to the sweep.</small></td><td class="cmd">J, J, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Damage.</b> The slower a move recovers when guarded, the harder it hits (normals 14–80; techniques 45–85; shots 32 and 46). Supers: 395 / 245 alone, about 180 / 112 in a combo. Techniques used inside a combo do 0.5× down to 0.2×. HP is 1000.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U, ↓ + J, ↓ + I, ↓ + K cancel into any technique or a super on hit; string finishers cancel into a super.</p>
      <p class="note"><b>Juggles.</b> A launch gives a juggle: U, U, K (Briefcase Lift, Necktie Whip, the Paperwork Storm); I in a juggle is the Elevator Uppercut, which lifts again. At most 2 launches and 2 bounces per combo.</p>
      <button class="pill watch" data-watch="salary">▶ Watch Tanaka’s combos</button>
      <h3>25 samples</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>1–5. Strings and launchers<small>The five-hit string, Promotion Uppercut, Overtime Uppercut, Deadline Dash, the low string.</small></td><td class="cmd">see note</td></tr>
          <tr><td>6–12. Techniques and cancels<small>Paper Cut Dash, Briefcase Smash, Wet Floor Slide, Rush Hour Kick, Dogeza Uppercut, Briefcase Swing into Briefcase Smash, Rush Shove into Dogeza Uppercut.</small></td><td class="cmd"></td></tr>
          <tr><td>13–18. Shots, parries, tackle<small>Business Card, Stapler Toss, Angel Possession, Angel’s Ward, Devil Possession, Rush Hour Charge.</small></td><td class="cmd"></td></tr>
          <tr><td>19–25. Power-up, supers, grab, max combos<small>Overtime, Paperwork Avalanche, Rush Hour Express, Briefcase Smash into Express, Grab, lift·lift·bounce, bounce·lift.</small></td><td class="cmd"></td></tr>
        </tbody>
      </table></div>
    </article>
    <article class="card salary" data-tab="salary" data-lang="ja" hidden>
      <h2>田中<span>サラリーマン</span></h2>
      <p class="blurb">スーツにネクタイ、カバンを提げた平凡な会社員。両肩には小さな天使と小さな悪魔。オフィスにあるもので戦う：名刺、ネクタイ、カバン、ホッチキス、刃のように切れる紙、そして朝の電車。必殺技は悪魔憑依：ラッシュアワー急行が画面全体を駆け抜ける。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。すべての攻撃の当たり判定は、その技のポーズでの拳・足・カバン・手のひら。技ごとに専用のポーズと足運び（名刺を差し出してちょこちょこ踏み込む、ふつうの一歩、突っ込み、踏みしめ）と、命中時の紙・砂ぼこり・火花がある。</p>
      <p class="note"><b>オートガード。</b> 静かに立っているときは自動でガードする（投げ以外）。動いたり攻撃した瞬間は普通に当たる。</p>
      <p class="note"><b>天使と悪魔。</b> 両肩にいる。←←+Iで天使、←←+Kで悪魔を呼ぶ（通常でも憑依中でも常に同じ。別の方を呼ぶと切り替わり、同じ方なら10秒に延長）。憑依中は技のコマンドが入れ替わる。Lv3は悪魔憑依そのもの。（二重憑依は一時廃止）</p>
      <p class="note"><b>テンポ。</b> 弱攻撃の発生は14〜16フレーム、強攻撃は19〜21フレーム。連携の弱攻撃は前の一撃の硬直が終わってから出るので、乱打ではなく落ち着いた連携になる。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>名刺ジャブ<small>上段。15F・ガード−3・ヒット+4。名刺を相手の顔の前に差し出しながらちょこちょこ踏み込む。書類が舞う。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>すね蹴り<small>下段。16F・ガード−6・ヒット+2。すねへの蹴り。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>カバン振り<small>中段。20F・ガード−10・ダウン。肩越しに構えたカバンを振り下ろす。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>体当たりプッシュ<small>中段。21F・ガード−12・ヒット+1。両手で突き飛ばす踏み込みの押し。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>ペン突き<small>中段。14F・ガード−2・ヒット+4。しゃがんだまま突き出すペン。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>ホッチキス殴り<small>下段。15F・ガード−5・ヒット+3。すねへのホッチキス。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>残業アッパー<small>中段。19F・ガード−16・打ち上げ。昇進をかけて床から振り上げる拳。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>カバン足引っかけ<small>下段。20F・ガード−13・ダウン。床を這うように払うカバン。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中名刺弾き／空中膝／空中カバン落とし／空中かかと蹴り<small>ジャンプ攻撃（地上技の半分のダメージ）。</small></td><td class="cmd">空中でU／J／I／K</td></tr>
          <tr><td>カバン流星<small>中段。空中からカバンを突き下ろす：ダウン、70ダメージ。</small></td><td class="cmd">空中で→→+I</td></tr>
          <tr><td>急行ダイブ<small>中段。空中からの急降下キック：バウンド、70ダメージ。</small></td><td class="cmd">空中で←←+K</td></tr>
          <tr><td>名刺手裏剣<small>中段。16F・ガード+6・ヒット+10。名刺が画面を真っ直ぐ飛ぶ。のけぞり・ガード硬直が長く、当たったあとは田中が有利。32。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>ホッチキス投げ<small>中段。22F・ガード+8・ヒット+12。オフィスのホッチキスを山なりに投げる。46。</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>ペーパーカットダッシュ<small>上段。22F・ガード−10・ダウン。低く構えて画面を駆け、紙を刃のように突き出す。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>カバン叩き<small>中段（頭上から）。28F・ガード−14・打ち上げ。必死の跳躍からカバンを叩きつける。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>濡れた床スライド<small>下段。24F・ガード−13・バウンド。看板を置いて、そのまま足から滑り込む。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>ラッシュアワーキック<small>中段。26F・ガード−15・ダウン。「遅刻だ！」全力疾走からの飛び蹴り。</small></td><td class="cmd">→ → + K</td></tr>
          <tr class="super"><td>天使憑依（1ゲージ）<small>肩の小さな天使が舞い上がり、背後で大きくなって彼に入り込む（長く無防備な呼び出し、MP100）。10秒間：ガードゲージが素早く回復し、ガードで減る量は半分、攻撃が当たるたびに3回復し、受けるダメージが15%減る（与えるダメージも10%減）。さらに技が入れ替わる：→→+U 神聖ジャブ、→→+I 光輪拳、→→+J 天使の滑空、→→+K 聖なる上昇、←←+U 祝福、←←+I 聖なる結界、←←+J 天の眼差し。←←+Kで代わりに悪魔を呼ぶ。強パンチは聖掌。</small></td><td class="cmd">← ← + I</td></tr>
          <tr class="super"><td>悪魔憑依（1ゲージ）<small>肩の小さな悪魔が舞い上がり、背後で大きくなって彼に入り込む（長く無防備な呼び出し、MP100）。10秒間：攻撃のダメージが30%増え、ガードされても2フレ有利になるが、受けるダメージが15%増える。さらに技が入れ替わる：→→+U 獣の突進、→→+I 蛮爪、→→+J 尾の連打、→→+K 尾の鉤打ち、←←+U 手招き、←←+J 尾の鞭、←←+K 魂吸い。←←+Iで代わりに天使を呼ぶ。強パンチは地獄爪。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>土下座アッパー<small>中段。22F・ガード−14・打ち上げ。深々と頭を下げたまま駆け寄り…跳ね起きてアッパー。</small></td><td class="cmd">← → + K</td></tr>
          <tr class="super"><td>残業（パワーアップ・1ゲージ）<small>56フレームの長い溜め（ガード不可、攻撃を受けると中断）：缶コーヒーをあおる。10秒間、二人と契約する：天使が彼を癒し（ガードゲージが素早く回復、ガードの消耗は半分、当てるたびに4回復）、悪魔が全ての攻撃を後押しする（技はガードされても2フレーム軽くなり、全ての攻撃が1.25倍のダメージ。ガードゲージは変わらない）。頭上に光の輪、足元に地獄の炎。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr><td>満員電車タックル（ガードゲージ35%）<small>中段。15F・ガード0（不利なし）・打ち上げ（60）。MPではなくガードゲージを使う肩からのタックル。最初から当たるまでアーマー付き。攻撃後の隙・歩き・ダッシュからでも出せるが、のけぞり・ガード硬直中は不可。走る速さは距離に関係なく一定で、最大280px。技後の硬直も短い。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ<small>ガード不能。カバンを放り出して駆け寄り、掴んで投げる：150ダメージ・ダウン。上段：しゃがみやジャンプで避けられ、走り込む途中で一撃を当てれば止められる。</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2超必殺技：書類雪崩（2ゲージ）<small>書類の山を放り上げ、五連の紙の刃、最後に机を叩きつける。245ダメージ（最後は2倍）、コンボ中は0.45倍（約112）。演出中は無敵。</small></td><td class="cmd">← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3超必殺技：悪魔憑依・ラッシュアワー急行（3ゲージ）<small>悪魔が乗り移り、ホームが揺れ、満員の急行が画面全体を駆け抜ける：8両、そして最後の一撃。約395ダメージ（最後は2倍）、コンボ中は約180。演出中は無敵。</small></td><td class="cmd">→ → + パンチ + キック</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の技が出ている間に次のボタンを押す。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>慌てた突き飛ばし<small>名刺ジャブ、ネクタイ払い（15F・−4）、カバン押し（−4）、ヒップチェック（−6）、慌てた突き飛ばし。最後は20F・ガード−18・ダウン。</small></td><td class="cmd">U, U, U, U, K</td></tr>
          <tr><td>昇進アッパー<small>名刺ジャブ、…、昇進アッパー。19F・ガード−14・打ち上げ。空中コンボへ。</small></td><td class="cmd">U, I / U, U, I</td></tr>
          <tr><td>締め切りダッシュ<small>全力疾走の突き飛ばし、書類が舞う。22F・ガード−18・ダウン。</small></td><td class="cmd">U, K</td></tr>
          <tr><td>かかと踏み／カバン足払い<small>下段。J、J（14F・−6）、K：カバン足払い 20F・ガード−16・ダウン。J、Kなら直接足払い。</small></td><td class="cmd">J, J, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ダメージ。</b> ガードされて隙が大きい技ほど強い（通常技14〜80、必殺技45〜85、飛び道具32と46）。超必殺技は単発395／245、コンボ中は約180／112。コンボ中の必殺技は0.5倍から0.2倍。HPは1000。</p>
      <p class="note"><b>キャンセル。</b> U、J、I、K、↓+U、↓+J、↓+I、↓+Kはヒット時に必殺技か超必殺技へ、連携の締めは超必殺技へキャンセルできる。</p>
      <p class="note"><b>空中追撃。</b> 打ち上げ後はU、U、K（カバン持ち上げ、ネクタイ打ち、書類の嵐）。空中追撃中のIはエレベーターアッパー（再び打ち上げる）。打ち上げは2回、バウンドは2回まで。</p>
      <button class="pill watch" data-watch="salary">▶ 田中のコンボ見本を見る</button>
      <h3>25の見本</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>1〜5. 連携と打ち上げ<small>5ヒット連携、昇進アッパー、残業アッパー、締め切りダッシュ、下段連携。</small></td><td class="cmd">注を参照</td></tr>
          <tr><td>6〜12. 必殺技とキャンセル<small>ペーパーカットダッシュ、カバン叩き、濡れた床スライド、ラッシュアワーキック、土下座アッパー、カバン振りからカバン叩き、体当たりから土下座アッパー。</small></td><td class="cmd"></td></tr>
          <tr><td>13〜18. 飛び道具・受け流し・タックル<small>名刺手裏剣、ホッチキス投げ、天使憑依、天使の結界、悪魔憑依、満員電車タックル。</small></td><td class="cmd"></td></tr>
          <tr><td>19〜25. パワーアップ・超必殺技・つかみ・最大コンボ<small>残業、書類雪崩、ラッシュアワー急行、カバン叩きから急行、つかみ、打ち上げ・打ち上げ・バウンド、バウンド・打ち上げ。</small></td><td class="cmd"></td></tr>
        </tbody>
      </table></div>
    </article>
`);
