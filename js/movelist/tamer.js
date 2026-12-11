'use strict';
// Move list: Uru, in English and then Japanese (generated from the move table in js/tamer-data.js).
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card tamer" data-tab="tamer" data-lang="en">
      <h2>URU<span>Beast Tamer</span></h2>
      <p class="blurb">An Ice Age boy with a stone-tipped spear. Every blow of his own is a thrust; three friends answer his calls with the technique commands: Sora the eagle (→ → + I, ← ← + K, and a dive in the air), Garu the sabre-toothed cat (→ → + K) and Don the mammoth (← ← + I). A friend that is hit is sent away, and Uru takes the blow. Herd Bond (P + K) makes his blows hit harder for 10 seconds.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Short Thrust<small>High. 1 hit. 8F · -2 guarded · 0 on hit.</small></td><td class="cmd">U</td></tr>
          <tr><td>Butt Jab<small>Mid. 1 hit. 7F · -3 guarded · 0 on hit.</small></td><td class="cmd">J</td></tr>
          <tr><td>Long Thrust<small>Mid. 1 hit. 11F · -10 guarded · 0 on hit.</small></td><td class="cmd">I</td></tr>
          <tr><td>Butt Sweep<small>Mid. 1 hit. 9F · -6 guarded · +1 on hit.</small></td><td class="cmd">K</td></tr>
          <tr><td>Low Thrust<small>Low. 1 hit. 9F · -7 guarded · +1 on hit.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Shin Jab<small>Low. 1 hit. 10F · -9 guarded · +1 on hit.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Rising Thrust<small>High. 1 hit. 13F · -15 guarded · launches.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Haft Sweep<small>Low. 1 hit. 9F · -15 guarded · +1 on hit.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Thrust<small>Mid. 1 hit. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">(air) U</td></tr>
          <tr><td>Air Butt<small>Mid. 1 hit. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">(air) J</td></tr>
          <tr><td>Plunging Thrust<small>Mid. 1 hit. 11F · +5 guarded · +12 on hit.</small></td><td class="cmd">(air) I</td></tr>
          <tr><td>Air Sweep<small>Mid. 1 hit. 12F · +6 guarded · +14 on hit.</small></td><td class="cmd">(air) K</td></tr>
          <tr><td>Thrust and Lift<small>High. 2 hits. 8F · -10 guarded · launches.</small></td><td class="cmd">U, I</td></tr>
          <tr><td>Butt and Sweep<small>Mid. 2 hits. 7F · -12 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Double Thrust<small>Mid. 2 hits. 11F · -12 guarded · knockdown.</small></td><td class="cmd">I, I</td></tr>
          <tr><td>Spear Throw<small>Mid. 1 hit. 22F · -2 guarded · +2 on hit.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Charging Thrust<small>Mid. 3 hits. 20F · -10 guarded · 0 on hit.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Sora: Eagle Strike<small>High. 5 hits. 22F · -16 guarded · knockdown.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Low Charge<small>Low. 4 hits. 16F · -6 guarded · +1 on hit.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Garu: Sabre Pounce<small>Mid. 5 hits. 26F · -28 guarded · launches.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Spear Counter<small>4 hits. 6F.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Don: Tusk Sweep<small>Mid. 6 hits. 26F · -18 guarded · knockdown.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Back Thrust<small>Mid. 3 hits. 16F · -14 guarded · knockdown.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Sora: Eagle Drop<small>Mid. 5 hits. 22F · -22 guarded · launches.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Hawk Dive<small>Mid. 2 hits. 11F · -12 guarded · knockdown.</small></td><td class="cmd">(air) → → + I</td></tr>
          <tr><td>Spin Thrust<small>Mid. 2 hits. 15F · -9 guarded · bounce.</small></td><td class="cmd">(air) ← ← + K</td></tr>
          <tr class="super"><td>Herd Bond (power-up)<small>1 hit. 10F · -24 guarded · knockdown.</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr class="super"><td>Lv2 Super: Glacier Hunt<small>9 hits. 7F · -20 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2 Super: Glacier Hunt (air)<small>4 hits. 7F · -18 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick in the air</td></tr>
          <tr class="super"><td>Lv3 Super: Wrath of the Earth<small>12 hits. 9F · -40 guarded · launches.</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3 Super: Wrath of the Earth (air)<small>12 hits. 9F · -40 guarded · launches.</small></td><td class="cmd">→ → + Punch + Kick in the air</td></tr>
          <tr><td>Shoulder Charge<small>Mid. 1 hit. 16F · -14 guarded · launches.</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). Supers cost whole bars.</p>
    </article>
    <article class="card tamer" data-tab="tamer" data-lang="ja">
      <h2>ウル<span>獣使いの少年</span></h2>
      <p class="blurb">石の穂先の槍を持つ氷河期の少年。自分の攻撃はすべて突き。三匹の友だちが技のコマンドで応える：大鷲のソラ（→→＋I、←←＋K、空中の急降下）、剣歯虎のガル（→→＋K）、マンモスのドン（←←＋I）。友だちが攻撃を受けるとウルがダメージを受ける。群れの絆（P+K）で10秒間、攻撃が強くなる。</p>
      <p class="note"><b>数値。</b>発生 · ガード時 · ヒット時。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>短突き<small>上段。1ヒット。発生8F · ガード時-2 · 0（ヒット時）。</small></td><td class="cmd">U</td></tr>
          <tr><td>石突き打ち<small>中段。1ヒット。発生7F · ガード時-3 · 0（ヒット時）。</small></td><td class="cmd">J</td></tr>
          <tr><td>長突き<small>中段。1ヒット。発生11F · ガード時-10 · 0（ヒット時）。</small></td><td class="cmd">I</td></tr>
          <tr><td>石突き払い<small>中段。1ヒット。発生9F · ガード時-6 · +1（ヒット時）。</small></td><td class="cmd">K</td></tr>
          <tr><td>下段突き<small>下段。1ヒット。発生9F · ガード時-7 · +1（ヒット時）。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>すね突き<small>下段。1ヒット。発生10F · ガード時-9 · +1（ヒット時）。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>突き上げ<small>上段。1ヒット。発生13F · ガード時-15 · 打ち上げ。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>柄払い<small>下段。1ヒット。発生9F · ガード時-15 · +1（ヒット時）。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中突き<small>中段。1ヒット。発生8F · ガード時+2 · +10（ヒット時）。</small></td><td class="cmd">U（空中）</td></tr>
          <tr><td>空中石突き<small>中段。1ヒット。発生8F · ガード時+2 · +10（ヒット時）。</small></td><td class="cmd">J（空中）</td></tr>
          <tr><td>落とし突き<small>中段。1ヒット。発生11F · ガード時+5 · +12（ヒット時）。</small></td><td class="cmd">I（空中）</td></tr>
          <tr><td>空中払い<small>中段。1ヒット。発生12F · ガード時+6 · +14（ヒット時）。</small></td><td class="cmd">K（空中）</td></tr>
          <tr><td>突きと突き上げ<small>上段。2ヒット。発生8F · ガード時-10 · 打ち上げ。</small></td><td class="cmd">U, I</td></tr>
          <tr><td>石突きと払い<small>中段。2ヒット。発生7F · ガード時-12 · ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>二連突き<small>中段。2ヒット。発生11F · ガード時-12 · ダウン。</small></td><td class="cmd">I, I</td></tr>
          <tr><td>投げ槍<small>中段。1ヒット。発生22F · ガード時-2 · +2（ヒット時）。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>突進突き<small>中段。3ヒット。発生20F · ガード時-10 · 0（ヒット時）。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>ソラ：大鷲の襲撃<small>上段。5ヒット。発生22F · ガード時-16 · ダウン。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>低い突進<small>下段。4ヒット。発生16F · ガード時-6 · +1（ヒット時）。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>ガル：剣歯虎の飛びかかり<small>中段。5ヒット。発生26F · ガード時-28 · 打ち上げ。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>槍の返し<small>4ヒット。発生6F。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>ドン：牙の薙ぎ払い<small>中段。6ヒット。発生26F · ガード時-18 · ダウン。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>後ろ突き<small>中段。3ヒット。発生16F · ガード時-14 · ダウン。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>ソラ：大鷲の急落下<small>中段。5ヒット。発生22F · ガード時-22 · 打ち上げ。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>鷲の急降下<small>中段。2ヒット。発生11F · ガード時-12 · ダウン。</small></td><td class="cmd">→ → + I（空中）</td></tr>
          <tr><td>回転突き<small>中段。2ヒット。発生15F · ガード時-9 · バウンド。</small></td><td class="cmd">← ← + K（空中）</td></tr>
          <tr class="super"><td>群れの絆<small>1ヒット。発生10F · ガード時-24 · ダウン。</small></td><td class="cmd">Punch + Kick</td></tr>
          <tr class="super"><td>Lv2超必殺技：氷河の狩り<small>9ヒット。発生7F · ガード時-20 · ダウン。</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv2超必殺技：氷河の狩り（空中）<small>4ヒット。発生7F · ガード時-18 · ダウン。</small></td><td class="cmd">← ← + Punch + Kick（空中）</td></tr>
          <tr class="super"><td>Lv3超必殺技：大地の怒り<small>12ヒット。発生9F · ガード時-40 · 打ち上げ。</small></td><td class="cmd">→ → + Punch + Kick</td></tr>
          <tr class="super"><td>Lv3超必殺技：大地の怒り（空中）<small>12ヒット。発生9F · ガード時-40 · 打ち上げ。</small></td><td class="cmd">→ → + Punch + Kick（空中）</td></tr>
          <tr><td>肩当たり<small>中段。1ヒット。発生16F · ガード時-14 · 打ち上げ。</small></td><td class="cmd">↓ + Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b>3本（300MP）。超必殺は1本単位で消費する。</p>
    </article>
`);
