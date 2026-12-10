'use strict';
// Move list: Kagutsuchi, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
// Generated from the move table in js/new-fighters.js: names, heights, startup (発生), guard and hit advantage.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card kagu" data-tab="kagu" data-lang="en">
      <h2>KAGUTSUCHI<span>Wandering Samurai</span></h2>
      <p class="blurb">A plain, formal swordsman with a katana and fire. The blade stays sheathed for U, J and K and comes out for I and every technique; P + K sets the blade burning for ten seconds: every blow that lands leaves them burning for 3 seconds (1 HP every 0.3 s, never lethal).</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Pommel Strike<small>High. 8F · 0 guarded · +2 on hit.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Shin Kick<small>Mid. 7F · −1 guarded · +2 on hit.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Drawing Slash<small>Mid. 11F · −7 guarded · +3 on hit.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Front Kick<small>Mid. 9F · −3 guarded · +4 on hit.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Low Pommel<small>Low. 9F · −5 guarded · +3 on hit.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Low Cut<small>Low. 10F · −7 guarded · +3 on hit.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Rising Slash<small>High. 13F · −11 guarded · launches.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Ankle Sweep<small>Low. 9F · −11 guarded · +5 on hit.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Pommel<small>Mid. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Air Kick<small>Mid. 8F · +2 guarded · +10 on hit.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Air Slash<small>Mid. 11F · +5 guarded · +12 on hit.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Air Heel Drop<small>Mid. 12F · +6 guarded · +14 on hit.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>Flame Runner<small>Mid. 22F · travels 380 px · +2 guarded · +6 on hit.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Spark Draw<small>Mid. 22F · moves about 260 px · −14 guarded · knockdown.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Blaze Combo<small>Mid. 2 hits. 16F · moves about 120 px · −12 guarded · knockdown.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Sliding Cut<small>Low. 18F · moves about 220 px · −14 guarded · knockdown.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Rising Flame<small>High. 14F · −22 guarded · launches.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Return Flame<small>Mid. 6F.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Flame Wheel<small>Mid. 2 hits. 14F · −14 guarded · knockdown.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Back Heel Flame<small>Mid. 16F · moves about 100 px · −10 guarded · knockdown.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Moon Leap Cut<small>Mid. 2 hits. 22F · moves about 110 px · −16 guarded · launches.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Falling Flame<small>Mid. 2 hits. 11F · −8 guarded · knockdown.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Heel Wheel<small>Mid. 2 hits. 15F · −5 guarded · bounces them.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr class="super"><td>Lv2: Fire of Kagutsuchi (2 bars)<small>5 hits. 7F · moves about 200 px · −20 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv1: Descent of Kagutsuchi (1 bar)<small>Power-up. The gathering is long and unguarded (about 48F): a hit stops it. Lasts 10 seconds.</small></td><td class="cmd">Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is still coming out. On hit they always connect; guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Pommel and Rising Cut<small>Pommel Strike › Rising Cut. High. 2 hits. 8F · −10 guarded · launches.</small></td><td class="cmd">U, I</td></tr>
          <tr><td>Kick Combination<small>Shin Kick › Front Kick. Mid. 2 hits. 7F · −12 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Double Slash<small>Drawing Slash › Return Slash. Mid. 2 hits. 11F · −12 guarded · knockdown.</small></td><td class="cmd">I, I</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). A hit gives you 60% of its damage in MP (them 40%); a guarded hit 8% (them 12%). Supers cost whole bars.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U and ↓ + J cancel into any technique (on hit or guard) or a super (on hit). Jump attacks cancel into an air technique on hit.</p>
      <p class="note"><b>Highs and crouching.</b> High normals and strings pass over a crouching fighter; techniques and supers can’t be ducked.</p>
    </article>

    <article class="card kagu" data-tab="kagu" data-lang="ja" hidden>
      <h2>カグヅチ<span>流浪の侍</span></h2>
      <p class="blurb">質素で礼儀正しい、刀と炎の剣士。U・J・Kでは刀を抜かず、Iと必殺技で抜刀する。P+Kで10秒間、刃が燃え、当たった相手を3秒間炎上させる（0.3秒ごとに1ダメージ・倒しきらない）。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>柄打ち<small>上段。発生8F · ガード時0 · ヒット時+2。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>すね蹴り<small>中段。発生7F · ガード時−1 · ヒット時+2。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>抜刀の大振り<small>中段。発生11F · ガード時−7 · ヒット時+3。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>蹴り<small>中段。発生9F · ガード時−3 · ヒット時+4。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>下段柄打ち<small>下段。発生9F · ガード時−5 · ヒット時+3。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>下段斬り<small>下段。発生10F · ガード時−7 · ヒット時+3。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>斬り上げ<small>上段。発生13F · ガード時−11 · 打ち上げ。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>足払い<small>下段。発生9F · ガード時−11 · ヒット時+5。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中柄打ち<small>中段。発生8F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 U</td></tr>
          <tr><td>空中蹴り<small>中段。発生8F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 J</td></tr>
          <tr><td>空中斬り<small>中段。発生11F · ガード時+5 · ヒット時+12。</small></td><td class="cmd">空中 I</td></tr>
          <tr><td>空中かかと落とし<small>中段。発生12F · ガード時+6 · ヒット時+14。</small></td><td class="cmd">空中 K</td></tr>
          <tr><td>火走り<small>中段。発生22F · 射程380px · ガード時+2 · ヒット時+6。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>火花（居合）<small>中段。発生22F · 約260px進む · ガード時−14 · ダウン。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>烈火の連斬<small>中段。2ヒット。発生16F · 約120px進む · ガード時−12 · ダウン。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>滑り斬り<small>下段。発生18F · 約220px進む · ガード時−14 · ダウン。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>昇り火<small>上段。発生14F · ガード時−22 · 打ち上げ。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>返し火<small>中段。発生6F。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>火炎車<small>中段。2ヒット。発生14F · ガード時−14 · ダウン。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>後ろ火かかと<small>中段。発生16F · 約100px進む · ガード時−10 · ダウン。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>月跳び斬り<small>中段。2ヒット。発生22F · 約110px進む · ガード時−16 · 打ち上げ。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>降り火<small>中段。2ヒット。発生11F · ガード時−8 · ダウン。</small></td><td class="cmd">空中 → → + I</td></tr>
          <tr><td>輪かかと<small>中段。2ヒット。発生15F · ガード時−5 · バウンド。</small></td><td class="cmd">空中 ← ← + K</td></tr>
          <tr class="super"><td>Lv2: 火之迦具土（2ゲージ）<small>5ヒット。発生7F · 約200px進む · ガード時−20 · ダウン。</small></td><td class="cmd">← ← + パンチ+キック</td></tr>
          <tr class="super"><td>迦具土降ろし（1ゲージ）<small>パワーアップ。ためは長く無防備（約48F）で、被弾で中断される。10秒間、攻撃のたびに追加の効果。</small></td><td class="cmd">パンチ+キック</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の攻撃が出ている間に次のボタンを押す。ヒットすれば必ずつながる。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>柄打ち・昇り斬り<small>柄打ち › 昇り斬り. 上段。2ヒット。発生8F · ガード時−10 · 打ち上げ。</small></td><td class="cmd">U, I</td></tr>
          <tr><td>蹴り連携<small>すね蹴り › 蹴り. 中段。2ヒット。発生7F · ガード時−12 · ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>二連斬り<small>抜刀の大振り › 返し斬り. 中段。2ヒット。発生11F · ガード時−12 · ダウン。</small></td><td class="cmd">I, I</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b> 3本（300 MP）。ヒットでダメージの60%（相手は40%）、ガードされると8%（相手は12%）たまる。超必殺技は本数分を消費。</p>
      <p class="note"><b>キャンセル。</b> U・J・I・K・↓+U・↓+Jは必殺技（ヒット・ガード）か超必殺技（ヒット）へキャンセルできる。ジャンプ攻撃は空中必殺技へ。</p>
      <p class="note"><b>上段としゃがみ。</b> 上段の通常技と連続技はしゃがんだ相手の上を空振りする。必殺技と超必殺技はしゃがんでもかわせない。</p>
    </article>
`);
