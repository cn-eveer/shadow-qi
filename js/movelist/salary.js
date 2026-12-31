'use strict';
// Move list: Tanaka, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card salary" data-tab="salary" data-lang="en">
      <h2>TANAKA<span>Salaryman</span></h2>
      <p class="blurb">An ordinary office worker in a suit and tie, briefcase in hand, with a tiny angel and a tiny devil riding on his shoulders. He fights with what an office has: business cards, a necktie, the briefcase, a stapler, a sheet of paper that cuts like a blade, the morning train. His signature is the Devil Possession: the Rush Hour Express thunders through.</p>
      <p class="note"><b>Armor (v1.7.14).</b> Holy Ascension (as the angel) has armor only while the blow is out (its active frames; none in the start-up or the recovery): it absorbs a hit (it hurts, but the move keeps going) and costs guard meter, about 9 for a jab and 17 for a heavy blow. Using an armored move also takes 20 guard meter, and it cannot be used with the guard meter empty or below 20. With the meter short or empty the armor is gone. Armor only exists on high and body-height blows, never on mid (overhead) or low moves; grabs and supers go through it, and a multi-hit blow wears it out.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage. Every blow's hit box is his fist, foot, briefcase or palms in the pose it is struck in; each move has its own pose and footwork (scurrying in behind a business card, a plain step, a lunge, a plant) and its own paper, dust or spark on the strike.</p>
      <p class="note"><b>Auto guard.</b> Standing still, he guards by himself (except throws). The moment he moves or attacks he can be hit like anyone else.</p>
      <p class="note"><b>The angel and the devil.</b> They are still on his shoulders: ← ← + I calls the angel and ← ← + K the devil, in every form (the standard one and both possessed ones). Only one spirit at a time: calling the other one swaps the form (also in the middle of a combo; free), calling the same one does nothing, and there is no cooldown before he can possess from his normal form again. The call is instant: he can act on the very next frame, a button pressed during it comes out at once. It can be done in the middle of a combo, straight out of a hit (not out of a special that was guarded): <b>if he possesses during a combo, the lift and bounce count of that combo starts again (twice in one combo at most)</b>. Each form has its own commands. The Lv3 is the Devil Possession itself.</p>
      <p class="note"><b>Pace.</b> A jab of a string comes only after the one before it has recovered, so strings are steady, not a flurry.</p>
      <p class="note"><b>Three modes.</b> <b>Normal</b>: average. <b>Angel</b>: little damage, hard to punish. <b>Devil</b>: big damage, long recovery, easy to punish. The numbers of every move are in its row.<br>
        A normal plays out its whole recovery before a technique: U then ← → + K cannot cancel into it.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Business Card Jab<small>High. 10F · −6 guarded · +2 on hit (+4 counter) · 10F recovery. A business card held out at their face as he scurries in, papers fluttering.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Shin Kick<small>Low. 10F · −12 guarded · +1 on hit (+3 counter) · 10F recovery. A kick at the shin.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Briefcase Swing<small>High. 14F · −8 guarded · +4 on hit (+7 counter) · 14F recovery. The briefcase over his shoulder, then down through them.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Rush Shove<small>High. 14F · −12 guarded · knocks them down · 18F recovery. A lunging shove with both hands.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Pen Stab<small>High. 11F · −6 guarded · +2 on hit (+4 counter) · 10F recovery. A pen stabbed out from a crouch.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Stapler Smack<small>Low. 11F · −12 guarded · +1 on hit (+3 counter) · 10F recovery. The stapler smacked at the shin.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Overtime Uppercut<small>High. 16F · −12 guarded · +3 on hit, launches on a counter hit · 20F recovery. A fist from the floor, for a promotion.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Briefcase Trip<small>Low. 14F · −16 guarded · +1 on hit (+3 counter) · 12F recovery. The briefcase swept along the floor at their feet.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Card Flick / Air Knee / Air Briefcase Drop / Air Heel Kick<small>Jump attacks (half damage of the ground blows).</small></td><td class="cmd">U / J / I / K in the air</td></tr>
          <tr><td>Briefcase Meteor<small>Mid. The briefcase driven down on them from the air: knockdown, 70 damage.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Express Dive<small>Mid. A diving kick from the air: a bounce, 70 damage.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr><td>Business Card<small>High. 15F up close (the flight adds time from afar) · −2 guarded · +4 on hit. A business card flung flat across the stage; long hit-stun and guard-stun, so from far away he is ahead after it. 32.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Stapler Toss<small>High. 18F up close (the flight adds time from afar) · −8 guarded · +12 on hit. The office stapler lobbed in an arc. 46.</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>Paper Cut Dash<small>High (body). 15F · −8 guarded · +2 on hit (+4 counter) · 16F recovery. A crouched run across the stage, a sheet of paper held out like a blade.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Briefcase Smash<small>Mid, mid. 21F · −25 guarded · launches · 34F recovery. A desperate leap, the briefcase brought down.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Wet Floor Slide<small>Low. 20F · −18 guarded · knocks them down · 22F recovery. He sets down a sign and slips past it, feet first.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Rush Hour Kick<small>High (body). 15F · −24 guarded · knocks them down · 34F recovery. "I'm late!" A flying kick; from further away he runs in first. Armor break: it goes straight through armor (except the Guard Dash).</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Bow Parry<small>Counter. Ready on the 8th frame, a 10-frame window; a blow that lands on him is answered with a rising apology that launches. Only throws and the Guard Dash beat it.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Rebuttal Rush<small>Counter. Ready on the 8th frame, dashes forward about 110 px; a blow that lands on him in the 15-frame window is answered at once with an unblockable strike, 52 damage, +12 on hit. 37F in all if it catches nothing. Angel form: Halo Rush, the same. It answers everything: low, body and head blows, attacks from the air, shots, magic and armored attacks (only throws and the Guard Dash beat it). A success gives 30 MP. What touches you close up is hit back; a long weapon bounces off and its owner reels; a shot flies back; a spell on the spot breaks.</small></td><td class="cmd">← ← + J</td></tr>
          <tr class="super"><td>Angel Possession<small>The little angel rises off his shoulder, grows behind him and steps into him (instant and free: he can act at once). For 10 s: every blow he lands mends him (+18 HP on a hit, +6 on a guard), his guard meter refills fast, guarding costs half, the damage of the blow that hit him last can be won back (it flows back after a moment; the next hit replaces what was left to recover), he takes 15% less (and deals 10% less). His moves change to the ones in the Angel form table; ← ← + K swaps to the devil.</small></td><td class="cmd">← ← + I</td></tr>
          <tr class="super"><td>Devil Possession<small>The little devil rises off his shoulder, grows behind him and steps into him (instant and free: he can act at once). For 10 s: every blow does 30% more and is 2 frames less punishable on guard, but he takes 15% more. His moves change to the ones in the Devil form table; ← ← + I swaps to the angel.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Dogeza Uppercut<span class="tg aa">Anti-air</span><small>High. 18F · −14 guarded · launches. He dashes in bowed low in a full apology... then springs up with an uppercut.</small></td><td class="cmd">← → + K</td></tr>
          <tr class="super"><td>Lv1: Approval Stamp (1 bar)<span class="tg jmp">Jump over</span><small>An attack for one bar, in place of a power-up. Hits the body. 4 hits, 140 damage in all (a throw does 120); the last one always launches (it does not use up a lift or a bounce), so a combo can follow. 21F after the flash · −20 guarded · reaches about four tenths of the stage. Invincible until its first blow. A jump goes over it; it can be guarded standing or crouching. Inside a combo it does 80 %.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr><td>Guard Dash<span class="tg arm">Armor</span> (45% guard meter)<small>Mid. Costs 45% of the guard meter, not MP. Armored from the first frame to the end of the blow (only a low stops it: it takes the damage of anything else and runs on; throws and parries do not work on it either; a jump avoids it; Lv2 / Lv3 supers still hit); it hits on about frame 15–17 from any range up to ~280 px, launches (53 damage) and can be juggled; blocked: −6 on guard, no launch. 16F recovery. Can be used out of any recovery, but not out of hit-stun or guard-stun.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
          <tr><td>Grab<small>Cannot be guarded. Drops the briefcase, rushes in, seizes and throws: 120 damage, −40 guard meter, knockdown. A high: ducking or jumping avoids it. No armor: any hit on the grabber during the rush stops it.</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2: Paperwork Avalanche (2 bars)<small>A stack of paper heaved into the air, five flurries of cuts, then the desk comes down. 280 damage (the last counts double); 0.45× inside a combo (about 128). Invincible while it plays. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Rush Hour Express (3 bars)<small>The platform shakes, and the Rush Hour Express thunders through (about two thirds of the stage), carriage after carriage: eight hits, then the last one. About 395 damage (the last counts double); about 180 inside a combo. Invincible while it plays. Active frames +30F, more hits (1.7.16).</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <h3>Angel form (after ← ← + I, 10 s)</h3>
      <p>Slow to start, quick to recover, hard to punish. Every blow he lands heals him.</p>
      <div class="scroll" data-form="angel"><table>
        <tbody>
          <tr><td>Feather Flick<small>High (head). 11F · −6 guarded · +2 on hit (+4 counter) · 10F recovery.</small></td><td class="cmd">U</td></tr>
          <tr><td>Pilgrim Step<small>Low. 11F · −12 guarded · +1 on hit (+3 counter) · 10F recovery.</small></td><td class="cmd">J</td></tr>
          <tr><td>Halo Swing<small>High (body). 15F · −8 guarded · +4 on hit (+7 counter) · 14F recovery.</small></td><td class="cmd">I</td></tr>
          <tr><td>Wing Gust<small>High (body). 15F · −12 guarded · knocks them down · 18F recovery.</small></td><td class="cmd">K</td></tr>
          <tr><td>Quill Prick<small>High (body). 12F · −6 guarded · +2 on hit (+4 counter) · 10F recovery.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Sandal Sweep<small>Low. 12F · −12 guarded · +1 on hit (+3 counter) · 10F recovery.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Rising Halo<small>High (head). 16F · −11 guarded · +3 on hit, launches on a counter hit · 18F recovery.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Wing Sweep<small>Low. 15F · −16 guarded · +1 on hit (+3 counter) · 12F recovery.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Divine Jab<small>High (head). 15F · −5 guarded · +4 on hit (+7 counter) · 11F recovery.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Halo Fist<small>High (body). 15F · −24 guarded · knocks them down · 34F recovery. Armor break: it goes straight through armor (except the Guard Dash). Inside a combo it launches.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Glide<small>Low. 18F · −18 guarded · knocks them down · 18F recovery.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Ascension<span class="tg arm">Armor</span><span class="tg aa">Anti-air</span><small>High (body). 20F · −25 guarded · launches · 36F recovery. Armor while the blow is out (one hit), and it wins against jump attacks.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Blessing<small>Not an attack: he prays and gets health back. A hit stops it.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Halo Rush<small>Counter. The same as his normal Rebuttal Rush: ready on the 8th frame, 15F window, 52 damage, +12 on hit.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Dogeza Uppercut<span class="tg aa">Anti-air</span><small>High (body). 15F up close · −10 guarded · launches.</small></td><td class="cmd">← → + K</td></tr>
          <tr><td>Halo Smash<small>Mid. Knockdown.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Wing Dive<small>Mid. Bounces them.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr class="super"><td>Lv1: Seal of Mercy (1 bar)<span class="tg jmp">Jump over</span><small>About 140 damage in all; the last blow always launches. Invincible until it strikes, very open when guarded.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr class="super"><td>Lv1: Falling Halo (1 bar)<span class="tg jmp">Jump over</span><small>About 140 damage in all; the last blow always launches. Invincible until it strikes, very open when guarded.</small></td><td class="cmd">Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv2: Thousand Pardons (2 bars)<span class="tg dck">Crouch</span><small>About 280 damage in all; knocks them down. Invincible until it strikes, very open when guarded.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Procession of the Low Gate (3 bars)<span class="tg jmp">Jump over</span><small>About 390 damage in all; knocks them down. Invincible until it strikes, very open when guarded.</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: The Weighing (2 bars)<span class="tg stp">Leave the mark</span><small>About 280 damage in all; knocks them down. Invincible until it strikes, very open when guarded.</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: Seraph's Commute (3 bars)<span class="tg dck">Crouch</span><small>About 385 damage in all; knocks them down. Invincible until it strikes, very open when guarded.</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
        </tbody>
      </table></div>
      <h3>Devil form (after ← ← + K, 10 s)</h3>
      <p>Quick to start, slow to recover, hits hardest. He takes 15% more damage.</p>
      <div class="scroll" data-form="devil"><table>
        <tbody>
          <tr><td>Claw Swipe<small>High (head). 9F · −6 guarded · +2 on hit (+4 counter) · 10F recovery.</small></td><td class="cmd">U</td></tr>
          <tr><td>Tail Trip<small>Low. 9F · −12 guarded · +1 on hit (+3 counter) · 10F recovery.</small></td><td class="cmd">J</td></tr>
          <tr><td>Hell Hook<small>High (body). 13F · −8 guarded · +4 on hit (+7 counter) · 14F recovery.</small></td><td class="cmd">I</td></tr>
          <tr><td>Horn Charge<small>High (body). 13F · −12 guarded · knocks them down · 18F recovery.</small></td><td class="cmd">K</td></tr>
          <tr><td>Low Claw Jab<small>High (body). 10F · −6 guarded · +2 on hit (+4 counter) · 10F recovery.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Cloven Stomp<small>Low. 10F · −12 guarded · +1 on hit (+3 counter) · 10F recovery.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Hell Uppercut<small>High (head). 18F · −25 guarded · launches · 34F recovery.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Tail Sweep<small>Low. 13F · −16 guarded · +1 on hit (+3 counter) · 12F recovery.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Beast Lunge<small>High (body). 19F · −14 guarded · +2 on hit (+4 counter) · 24F recovery.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Savage Claws<small>High (body). 16F · −27 guarded · knocks them down · 38F recovery. Armor break: it goes straight through armor (except the Guard Dash). Inside a combo it bounces them.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Crawling Claw<small>Low. 19F · −20 guarded · knocks them down · 22F recovery.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Hellfire<span class="tg aa">Anti-air</span><small>High (body). 23F · −26 guarded · launches · 35F recovery. It wins against jump attacks.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Beckon<small>Counter. He waves you closer; hit him while he does and he claws back.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Hell Chain<small>A chain that catches from afar and drags them in. It cannot be guarded; crouch or jump.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Dogeza Uppercut<span class="tg aa">Anti-air</span><small>High (body). 15F up close · −18 guarded · launches.</small></td><td class="cmd">← → + K</td></tr>
          <tr><td>Claw Plunge<small>Mid. Knockdown.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Hellfire Dive<small>Mid. Bounces them.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr class="super"><td>Lv1: Fine Print (1 bar)<span class="tg jmp">Jump over</span><small>About 150 damage in all (with the burn); the last blow always launches. Invincible until it strikes, very open when guarded.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr class="super"><td>Lv1: Sign Here (1 bar)<span class="tg jmp">Jump over</span><small>About 150 damage in all (with the burn); the last blow always launches. Invincible until it strikes, very open when guarded.</small></td><td class="cmd">Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv2: Clause Storm (2 bars)<span class="tg dck">Crouch</span><small>About 345 damage in all (with the burn); knocks them down. Invincible until it strikes, very open when guarded.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3: Overtime Pit (3 bars)<span class="tg jmp">Jump over</span><small>About 475 damage in all (with the burn); knocks them down. Invincible until it strikes, very open when guarded.</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2: Garnishment (2 bars)<span class="tg stp">Leave the mark</span><small>About 345 damage in all (with the burn); knocks them down. Invincible until it strikes, very open when guarded.</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3: Red-Eye Repossession (3 bars)<span class="tg dck">Crouch</span><small>About 475 damage in all (with the burn); knocks them down. Invincible until it strikes, very open when guarded.</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is coming out. Guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Panic Shove<small>Business Card Jab, Necktie Flick, Briefcase Bump (a low), Hip Check (a low), Panic Shove. The hits land at 10F, 29F, 52F, 83F and 117F; −16 guarded in total (guard the 3rd and 4th crouching) · knockdown. The last shove closes in on a guarding opponent (up to 130 px).</small></td><td class="cmd">U, U, U, U, K</td></tr>
          <tr><td>Deadline Dash<small>A sprinting shove, papers flying. 10F · −16 guarded · knockdown.</small></td><td class="cmd">U, K</td></tr>
          <tr><td>Heel Stomp / Briefcase Sweep<small>Low. J, J (10F · −6), then K: Briefcase Sweep lands at 63F; −16 guarded in total · knockdown. J, K goes to the sweep after one J (sweep at 36F, −16 guarded).</small></td><td class="cmd">J, J, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Damage.</b> The slower a move recovers when guarded, the harder it hits (normals 14–80; techniques 45–85; shots 32 and 46). Supers: 395 / 280 alone, about 180 / 128 in a combo. Techniques used inside a combo do 0.5× down to 0.2×. HP is 1000.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U, ↓ + J, ↓ + I, ↓ + K cancel into any technique or a super on hit; string finishers cancel into a super.</p>
      <p class="note"><b>Juggles.</b> A launch gives a juggle: U, U, K (Briefcase Lift, Necktie Whip, the Paperwork Storm); I in a juggle is the Elevator Uppercut, which lifts again. Tanaka’s limit is 1 launch and 1 bounce per form: every change of form in the combo (calling the angel or the devil) starts the count again, so 2 forms allow 2 and 2, and all three forms 3 and 3.</p>
      <button class="pill watch" data-watch="salary">▶ Watch Tanaka’s combos</button>
      <h3>25 samples</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>1–7. Normal<small>The five-hit string, Promotion launcher, Rush Shove, Stapler Smack (low), Briefcase Smash, Dogeza Uppercut, Grab.</small></td><td class="cmd">see note</td></tr>
          <tr><td>8–14. Angel Possession<small>Seven different starts (Rush Shove, Halo Fist, Holy Ascension, Angel Glide, Stapler Smack, Dogeza Uppercut, Pen Stab), each using the angel’s own commands.</small></td><td class="cmd"></td></tr>
          <tr><td>15–21. Devil Possession<small>Seven different starts (Rush Shove, Stapler Smack, Savage Maul, Dogeza Uppercut, Business Card Jab, Hellfire Geyser, Business Card): the strongest.</small></td><td class="cmd"></td></tr>
          <tr><td>22–25. Changing form in the combo<small>Normal → Angel, Normal → Devil, Angel → Devil, Normal → Angel → Devil: the count starts again at each call, so the combo lifts and bounces once in every form: twice each with two forms, three times each with three.</small></td><td class="cmd"></td></tr>
        </tbody>
      </table></div>
    </article>
    <article class="card salary" data-tab="salary" data-lang="ja" hidden>
      <h2>田中<span>サラリーマン</span></h2>
      <p class="blurb">スーツにネクタイ、カバンを提げた平凡な会社員。両肩には小さな天使と小さな悪魔。オフィスにあるもので戦う：名刺、ネクタイ、カバン、ホッチキス、刃のように切れる紙、そして朝の電車。必殺技は悪魔憑依：ラッシュアワー急行が駆け抜ける。</p>
      <p class="note"><b>アーマー（v1.7.14）。</b>アーマー付きの技は出すだけでガードゲージを20消費し、ガードゲージが空（20未満）のときは出せない。天使の昇天（→ → + K）は攻撃が出ている間だけアーマー付き（発生中と硬直中はなし）：1発は受けてもダメージだけで技は止まらない。受けるとガードゲージを使う（弱い技で約9、強い技で約17）。ゲージが足りない・空のときはアーマーなし。アーマーは上段・上段（胴）の技だけで、中段・下段の技にはない。投げと超必殺技は通り抜け、多段技は削られる。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。すべての攻撃の当たり判定は、その技のポーズでの拳・足・カバン・手のひら。技ごとに専用のポーズと足運び（名刺を差し出してちょこちょこ踏み込む、ふつうの一歩、突っ込み、踏みしめ）と、命中時の紙・砂ぼこり・火花がある。</p>
      <p class="note"><b>オートガード。</b> 静かに立っているときは自動でガードする（投げ以外）。動いたり攻撃した瞬間は普通に当たる。</p>
      <p class="note"><b>天使と悪魔。</b> 両肩にいる。←←+Iで天使、←←+Kで悪魔を呼ぶ（通常でも憑依中でも常に同じ）。憑依は同時に一体だけ：別の方を呼ぶと切り替わり（コンボ中でも可、ゲージ不要）、同じ方は無効、クールダウンはない。呼び出しは即時（呼んだ直後から動け、押したボタンもすぐ出る）で、コンボ中のヒット直後にも出せる（ガードされた必殺技からは出せない）。<b>コンボ中に憑依すると、そのコンボの打ち上げ・バウンドの回数が数え直しになる（1コンボに2回まで）</b>。憑依中は技のコマンドが入れ替わる。Lv3は悪魔憑依そのもの。</p>
      <p class="note"><b>テンポ。</b> 連携の弱攻撃は前の一撃の硬直が終わってから出るので、乱打ではなく落ち着いた連携になる。</p>
      <p class="note"><b>3つのモード。</b> <b>通常</b>：平均的。<b>天使</b>：ダメージは低いが反撃されにくい。<b>悪魔</b>：ダメージは大きいが硬直が長く、反撃されやすい。技ごとの数値はそれぞれの行に。<br>
        通常技は硬直を全部終えてから技が出る：Uのあと← → + Kでキャンセルはできない。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>名刺ジャブ<small>上段。発生10F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。名刺を相手の顔の前に差し出しながらちょこちょこ踏み込む。書類が舞う。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>すね蹴り<small>下段。発生10F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。すねへの蹴り。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>カバン振り<small>上段。発生14F・ガード時−8・ヒット時+4・カウンター+7・硬直14F。肩越しに構えたカバンを振り下ろす。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>体当たりプッシュ<small>上段。発生14F・ガード時−12・ダウン・硬直18F。両手で突き飛ばす踏み込みの押し。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>ペン突き<small>上段。発生11F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。しゃがんだまま突き出すペン。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>ホッチキス殴り<small>下段。発生11F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。すねへのホッチキス。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>残業アッパー<small>上段。発生16F・ガード時−12・ヒット時+3・カウンターで打ち上げ・硬直20F。昇進をかけて床から振り上げる拳。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>カバン足引っかけ<small>下段。発生14F・ガード時−16・ヒット時+1・カウンター+3・硬直12F。床を這うように払うカバン。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中名刺弾き／空中膝／空中カバン落とし／空中かかと蹴り<small>ジャンプ攻撃（地上技の半分のダメージ）。</small></td><td class="cmd">空中でU／J／I／K</td></tr>
          <tr><td>カバン流星<small>中段。空中からカバンを突き下ろす：ダウン、70ダメージ。</small></td><td class="cmd">空中で→→+I</td></tr>
          <tr><td>急行ダイブ<small>中段。空中からの急降下キック：バウンド、70ダメージ。</small></td><td class="cmd">空中で←←+K</td></tr>
          <tr><td>名刺手裏剣<small>上段。近くで14F（300px離れると29F）・ガード−5（遠くからは+4）・ヒット+4。名刺が画面を真っ直ぐ飛ぶ。のけぞり・ガード硬直が長く、遠くから当たったあとは田中が有利。32。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>ホッチキス投げ<small>上段。近くで18F（遠いと弾の飛行分だけ遅れる）・ガード−8・ヒット+12。オフィスのホッチキスを山なりに投げる。46。</small></td><td class="cmd">← → + I</td></tr>
          <tr><td>ペーパーカットダッシュ<small>上段（胴）。発生15F・ガード時−8・ヒット時+2・カウンター+4・硬直16F。低く構えて画面を駆け、紙を刃のように突き出す。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>カバン叩き<small>中段（頭上から）。発生21F・ガード時−25・打ち上げ・硬直34F。必死の跳躍からカバンを叩きつける。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>濡れた床スライド<small>下段。発生20F・ガード時−18・ダウン・硬直22F。看板を置いて、そのまま足から滑り込む。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>ラッシュアワーキック<small>上段（胴）。発生15F・ガード時−24・ダウン・硬直34F。「遅刻だ！」と飛び蹴り。離れていると走ってから出る。対アーマー：アーマーごと当たる（ガードダッシュには効かない）。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>お辞儀受け<small>返し技。8フレーム目から受付10フレーム。その間に攻撃を受けると、謝罪アッパーで打ち上げる。投げとガードダッシュには負ける。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>反論ダッシュ<small>返し技。8フレーム目から受付15フレーム、約110px前へ踏み込む。その間に受けた攻撃に即座に反撃、ガード不能、52ダメージ、ヒット+12。何も受けなければ全体37F。天使形態では「光輪ダッシュ」（同じ）。下段・胴・頭・空中からの攻撃・飛び道具・魔法・アーマー技をすべて受けられる（投げとガードダッシュには負ける）。成功するとMP+30。近い打撃には反撃、遠くからの武器は弾いてよろけさせ、飛び道具は撃った相手へ返り、その場に出る魔法は砕ける。</small></td><td class="cmd">← ← + J</td></tr>
          <tr class="super"><td>天使憑依<small>肩の小さな天使が舞い上がり、背後で大きくなって彼に入り込む（即時・ゲージ不要：呼んだ直後から動ける）。10秒間：技を当てるたび体力が回復（ヒット+18、ガードされても+6）、ガードゲージが素早く回復し、ガードで減る量は半分、最後に受けた攻撃のダメージは取り戻せる（少しして戻ってくる。次に被弾すると、残りは最新の一撃の分に置き換わる）。受けるダメージが15%減る（与えるダメージも10%減）。技は「天使憑依中の技」の表のものに入れ替わる。← ← + Kで悪魔に交代。</small></td><td class="cmd">← ← + I</td></tr>
          <tr class="super"><td>悪魔憑依<small>肩の小さな悪魔が舞い上がり、背後で大きくなって彼に入り込む（即時・ゲージ不要：呼んだ直後から動ける）。10秒間：攻撃のダメージが30%増え、ガードされても2フレ有利になるが、受けるダメージが15%増える。技は「悪魔憑依中の技」の表のものに入れ替わる。← ← + Iで天使に交代。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>土下座アッパー<span class="tg aa">対空</span><small>上段。18F・ガード−14・打ち上げ。深々と頭を下げたまま駆け寄り…跳ね起きてアッパー。</small></td><td class="cmd">← → + K</td></tr>
          <tr class="super"><td>Lv1：決裁印（1ゲージ）<span class="tg jmp">跳び越す</span><small>1ゲージの攻撃（パワーアップの代わり）。上段（胴）。4ヒット、合計140ダメージ（投げは120）。最後の一発で必ず打ち上がり（打ち上げ・バウンドの回数に数えない）、追撃できる。暗転後21F・ガード−20・ステージの約4割先まで届く。出始めは無敵。ジャンプで跳び越せる。ガードは立ちでもしゃがみでもできる。連続技の中では8割のダメージ。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr><td>ガードダッシュ<span class="tg arm">アーマー</span>（ガードゲージ45%）<small>中段。MPではなくガードゲージの45%を使う。最初の1フレームから技の終わりまでアーマー（止められるのは下段だけ。他の攻撃はダメージを受けながら突き進み、投げと当て身も効かない。ジャンプで避けられる。Lv2・Lv3の超必殺技は当たる）。約280pxまでどこからでも15〜17Fで当たり、打ち上げる（ダメージ53）ので追撃できる。ガードされると−6F・打ち上げなし。技後の硬直は16F。どの硬直からでも出せるが、のけぞり・ガード硬直中は不可。</small></td><td class="cmd">↓ + パンチ + キック</td></tr>
          <tr><td>つかみ<small>ガード不能。カバンを放り出して駆け寄り、掴んで投げる：120ダメージ、ガードゲージ−40・ダウン。上段：しゃがみやジャンプで避けられ、走り込む途中で一撃を当てれば止められる。</small></td><td class="cmd">U + I</td></tr>
          <tr class="super"><td>Lv2超必殺技：書類雪崩（2ゲージ）<small>書類の山を放り上げ、五連の紙の刃、最後に机を叩きつける。280ダメージ（最後は2倍）、コンボ中は0.45倍（約128）。演出中は無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3超必殺技：ラッシュアワー急行（3ゲージ）<small>ホームが揺れ、満員の急行が駆け抜ける（ステージの約3分の2まで）：8両、そして最後の一撃。約395ダメージ（最後は2倍）、コンボ中は約180。演出中は無敵。 持続フレーム+30F、ヒット数も増加。</small></td><td class="cmd">→ → + パンチ + キック</td></tr>
        </tbody>
      </table></div>
      <h3>天使憑依中の技（← ← + I のあと10秒）</h3>
      <p>出は遅め、戻りは速く、反撃されにくい。当てるたび体力が回復する。</p>
      <div class="scroll" data-form="angel"><table>
        <tbody>
          <tr><td>羽根はじき<small>上段（頭）。発生11F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。</small></td><td class="cmd">U</td></tr>
          <tr><td>巡礼の足払い<small>下段。発生11F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。</small></td><td class="cmd">J</td></tr>
          <tr><td>光輪振り<small>上段（胴）。発生15F・ガード時−8・ヒット時+4・カウンター+7・硬直14F。</small></td><td class="cmd">I</td></tr>
          <tr><td>翼の突風<small>上段（胴）。発生15F・ガード時−12・ダウン・硬直18F。</small></td><td class="cmd">K</td></tr>
          <tr><td>羽ペン突き<small>上段（胴）。発生12F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>サンダル払い<small>下段。発生12F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>昇る光輪<small>上段（頭）。発生16F・ガード時−11・ヒット時+3・カウンターで打ち上げ・硬直18F。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>翼払い<small>下段。発生15F・ガード時−16・ヒット時+1・カウンター+3・硬直12F。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>天使の突き<small>上段（頭）。発生15F・ガード時−5・ヒット時+4・カウンター+7・硬直11F。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>天使の拳<small>上段（胴）。発生15F・ガード時−24・ダウン・硬直34F。対アーマー：アーマーを貫く（ガードダッシュは除く）。コンボ中は打ち上げ。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>天使の滑空<small>下段。発生18F・ガード時−18・ダウン・硬直18F。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>昇天<span class="tg arm">アーマー</span><span class="tg aa">対空</span><small>上段（胴）。発生20F・ガード時−25・打ち上げ・硬直36F。攻撃が出ている間だけアーマー（1発）。飛び込みにも勝つ。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>祝福<small>攻撃ではない。祈っている間、体力が戻る。攻撃を受けると中断。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>光輪ダッシュ<small>返し技。通常時の反論ダッシュと同じ：8F目から受付15F、52ダメージ、ヒット+12。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>土下座アッパー<span class="tg aa">対空</span><small>上段（胴）。近くで15F・ガード−10・ヒット：打ち上げ。</small></td><td class="cmd">← → + K</td></tr>
          <tr><td>光輪叩き<small>中段。ダウン。</small></td><td class="cmd">空中で → → + I</td></tr>
          <tr><td>翼の飛び込み<small>中段。バウンド。</small></td><td class="cmd">空中で ← ← + K</td></tr>
          <tr class="super"><td>Lv1：慈悲の封蝋（1ゲージ）<span class="tg jmp">跳び越す</span><small>合計約140。最後の一撃で必ず打ち上げ。出し始めは無敵。ガードされると大きな隙。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr class="super"><td>Lv1：落ちる光輪（1ゲージ）<span class="tg jmp">跳び越す</span><small>合計約140。最後の一撃で必ず打ち上げ。出し始めは無敵。ガードされると大きな隙。</small></td><td class="cmd">空中で パンチ + キック</td></tr>
          <tr class="super"><td>Lv2：千の赦し（2ゲージ）<span class="tg dck">しゃがむ</span><small>合計約280。ダウン。出し始めは無敵。ガードされると大きな隙。</small></td><td class="cmd">← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3：天門の行列（3ゲージ）<span class="tg jmp">跳び越す</span><small>合計約390。ダウン。出し始めは無敵。ガードされると大きな隙。</small></td><td class="cmd">→ → + パンチ + キック</td></tr>
          <tr class="super"><td>Lv2：天秤の裁き（2ゲージ）<span class="tg stp">印から出る</span><small>合計約280。ダウン。出し始めは無敵。ガードされると大きな隙。</small></td><td class="cmd">空中で ← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3：熾天使の通勤（3ゲージ）<span class="tg dck">しゃがむ</span><small>合計約385。ダウン。出し始めは無敵。ガードされると大きな隙。</small></td><td class="cmd">空中で → → + パンチ + キック</td></tr>
        </tbody>
      </table></div>
      <h3>悪魔憑依中の技（← ← + K のあと10秒）</h3>
      <p>出は速く、戻りは遅い。威力は最大。受けるダメージが15%増える。</p>
      <div class="scroll" data-form="devil"><table>
        <tbody>
          <tr><td>爪払い<small>上段（頭）。発生9F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。</small></td><td class="cmd">U</td></tr>
          <tr><td>しっぽ足払い<small>下段。発生9F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。</small></td><td class="cmd">J</td></tr>
          <tr><td>地獄フック<small>上段（胴）。発生13F・ガード時−8・ヒット時+4・カウンター+7・硬直14F。</small></td><td class="cmd">I</td></tr>
          <tr><td>角突進<small>上段（胴）。発生13F・ガード時−12・ダウン・硬直18F。</small></td><td class="cmd">K</td></tr>
          <tr><td>しゃがみ爪突き<small>上段（胴）。発生10F・ガード時−6・ヒット時+2・カウンター+4・硬直10F。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>蹄踏み<small>下段。発生10F・ガード時−12・ヒット時+1・カウンター+3・硬直10F。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>地獄アッパー<small>上段（頭）。発生18F・ガード時−25・打ち上げ・硬直34F。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>しっぽ払い<small>下段。発生13F・ガード時−16・ヒット時+1・カウンター+3・硬直12F。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>悪魔の飛びかかり<small>上段（胴）。発生19F・ガード時−14・ヒット時+2・カウンター+4・硬直24F。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>爪の切り裂き<small>上段（胴）。発生16F・ガード時−27・ダウン・硬直38F。対アーマー：アーマーを貫く（ガードダッシュは除く）。コンボ中はバウンド。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>地を這う爪<small>下段。発生19F・ガード時−20・ダウン・硬直22F。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>業火の噴出<span class="tg aa">対空</span><small>上段（胴）。発生23F・ガード時−26・打ち上げ・硬直35F。飛び込みに勝つ。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>手招き<small>返し技。手招きしている間に殴ると、爪でお返し。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>地獄の鎖<small>遠くから鎖で捕まえて引き寄せる。ガードできない。しゃがむか跳んで避ける。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>土下座アッパー<span class="tg aa">対空</span><small>上段（胴）。近くで15F・ガード−18・ヒット：打ち上げ。</small></td><td class="cmd">← → + K</td></tr>
          <tr><td>爪の急降下<small>中段。ダウン。</small></td><td class="cmd">空中で → → + I</td></tr>
          <tr><td>地獄の飛び込み<small>中段。バウンド。</small></td><td class="cmd">空中で ← ← + K</td></tr>
          <tr class="super"><td>Lv1：小さな文字の契約（1ゲージ）<span class="tg jmp">跳び越す</span><small>合計約150（炎のダメージ込み）。最後の一撃で必ず打ち上げ。出し始めは無敵。ガードされると大きな隙。</small></td><td class="cmd">パンチ + キック</td></tr>
          <tr class="super"><td>Lv1：署名の牙（1ゲージ）<span class="tg jmp">跳び越す</span><small>合計約150（炎のダメージ込み）。最後の一撃で必ず打ち上げ。出し始めは無敵。ガードされると大きな隙。</small></td><td class="cmd">空中で パンチ + キック</td></tr>
          <tr class="super"><td>Lv2：違約の嵐（2ゲージ）<span class="tg dck">しゃがむ</span><small>合計約345（炎のダメージ込み）。ダウン。出し始めは無敵。ガードされると大きな隙。</small></td><td class="cmd">← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3：残業地獄（3ゲージ）<span class="tg jmp">跳び越す</span><small>合計約475（炎のダメージ込み）。ダウン。出し始めは無敵。ガードされると大きな隙。</small></td><td class="cmd">→ → + パンチ + キック</td></tr>
          <tr class="super"><td>Lv2：差し押さえの爪（2ゲージ）<span class="tg stp">印から出る</span><small>合計約345（炎のダメージ込み）。ダウン。出し始めは無敵。ガードされると大きな隙。</small></td><td class="cmd">空中で ← ← + パンチ + キック</td></tr>
          <tr class="super"><td>Lv3：真夜中の取り立て（3ゲージ）<span class="tg dck">しゃがむ</span><small>合計約475（炎のダメージ込み）。ダウン。出し始めは無敵。ガードされると大きな隙。</small></td><td class="cmd">空中で → → + パンチ + キック</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の技が出ている間に次のボタンを押す。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>慌てた突き飛ばし<small>名刺ジャブ、ネクタイ払い、カバン押し（下段）、ヒップチェック（下段）、慌てた突き飛ばし。ヒットは10F・29F・52F・83F・117F。全体でガード−16（3発目と4発目はしゃがみガード）・ダウン。最後の突き飛ばしはガード中の相手を追って届く（最大130px）。</small></td><td class="cmd">U, U, U, U, K</td></tr>
          <tr><td>締め切りダッシュ<small>全力疾走の突き飛ばし、書類が舞う。10F・ガード−16・ダウン。</small></td><td class="cmd">U, K</td></tr>
          <tr><td>かかと踏み／カバン足払い<small>下段。J、J（10F・−6）、K：カバン足払いは63Fでヒット、全体でガード−16・ダウン。J、KならJ1回のあと足払い（36F・ガード−16）。</small></td><td class="cmd">J, J, K</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ダメージ。</b> ガードされて隙が大きい技ほど強い（通常技14〜80、必殺技45〜85、飛び道具32と46）。超必殺技は単発395／280、コンボ中は約180／128。コンボ中の必殺技は0.5倍から0.2倍。HPは1000。</p>
      <p class="note"><b>キャンセル。</b> U、J、I、K、↓+U、↓+J、↓+I、↓+Kはヒット時に必殺技か超必殺技へ、連携の締めは超必殺技へキャンセルできる。</p>
      <p class="note"><b>空中追撃。</b> 打ち上げ後はU、U、K（カバン持ち上げ、ネクタイ打ち、書類の嵐）。空中追撃中のIはエレベーターアッパー（再び打ち上げる）。田中の上限は形態ごとに打ち上げ1回・バウンド1回。コンボ中に形態を切り替える（天使・悪魔を呼ぶ）たびに数が0に戻るので、2形態なら2回ずつ、3形態なら3回ずつ。</p>
      <button class="pill watch" data-watch="salary">▶ 田中のコンボ見本を見る</button>
      <h3>25の見本</h3>
      <div class="scroll"><table>
        <tbody>
          <tr><td>1〜7. 通常<small>5ヒット連携、昇進アッパー、突き飛ばし、ホッチキス叩き（下段）、カバン叩き、土下座アッパー、つかみ。</small></td><td class="cmd">注を参照</td></tr>
          <tr><td>8〜14. 天使憑依<small>始動の違う7種（突き飛ばし、光輪拳、聖なる上昇、天使の滑空、ホッチキス叩き、土下座アッパー、ペン突き）。天使の技を必ず使う。</small></td><td class="cmd"></td></tr>
          <tr><td>15〜21. 悪魔憑依<small>始動の違う7種（突き飛ばし、ホッチキス叩き、蛮爪、土下座アッパー、名刺ジャブ、地獄の間欠泉、名刺手裏剣）。最もダメージが高い。</small></td><td class="cmd"></td></tr>
          <tr><td>22〜25. コンボ中に切り替え<small>通常→天使、通常→悪魔、天使→悪魔、通常→天使→悪魔。呼び出した瞬間に数が0に戻り、各形態で1回ずつ、合計で打ち上げ・バウンドが2回（25番は3回）になる。</small></td><td class="cmd"></td></tr>
        </tbody>
      </table></div>
    </article>
`);
