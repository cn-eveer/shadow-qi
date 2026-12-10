'use strict';
// Move list: Mirai, in English and then Japanese (shown in the ⚙ Settings drawer and used for the training move card).
// Loaded before the game scripts; it fills the empty <section id="info"> in index.html.
// Generated from the move table in js/new-fighters.js: names, heights, startup (発生), guard and hit advantage.
document.getElementById('info').insertAdjacentHTML('beforeend', `
    <article class="card mirai" data-tab="mirai" data-lang="en">
      <h2>MIRAI<span>Gadget Girl</span></h2>
      <p class="blurb">A kid otaku girl with gadget gauntlets and jet boots. Wind and shots from the arms, kicks from the boots. She can steer in the air and air-dash (double-tap → → or ← ← in the air; 25 battery, once per jump). Steering drains the battery, the floor recharges it. She takes about 18% more damage (850 HP). P + K is Full Boost for ten seconds: unlimited battery and air dashes, +10% damage.</p>
      <p class="note"><b>Numbers.</b> Startup · guard advantage · hit advantage.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Gauntlet Jab<small>High. 6F · 0 guarded · +2 on hit.</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>Quick Boot<small>Mid. 5F · −1 guarded · +2 on hit.</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>Charge Shot<small>Mid. 9F · −7 guarded · +3 on hit.</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>Jet Boot<small>Mid. 7F · −3 guarded · +4 on hit.</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>Low Jab<small>Low. 7F · −5 guarded · +3 on hit.</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>Low Boot<small>Low. 8F · −7 guarded · +3 on hit.</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>Upward Blast<small>High. 11F · −11 guarded · launches.</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>Slide Boot<small>Low. 7F · −11 guarded · +5 on hit.</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>Air Jab<small>Mid. 6F · +2 guarded · +10 on hit.</small></td><td class="cmd">U in the air</td></tr>
          <tr><td>Air Boot<small>Mid. 6F · +2 guarded · +10 on hit.</small></td><td class="cmd">J in the air</td></tr>
          <tr><td>Air Charge<small>Mid. 9F · +5 guarded · +12 on hit.</small></td><td class="cmd">I in the air</td></tr>
          <tr><td>Air Jet Boot<small>Mid. 10F · +6 guarded · +14 on hit.</small></td><td class="cmd">K in the air</td></tr>
          <tr><td>Micro Missile<small>Mid. 18F · travels 400 px · +2 guarded · +6 on hit.</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>Air Cannon<small>Mid. 14F · travels 420 px · −4 guarded · knockdown.</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>Gadget Barrage<small>Mid. 3 hits. 12F · −12 guarded · knockdown.</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>Jet Kick<small>Mid. 14F · moves about 340 px · −12 guarded · knockdown.</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>Tornado Upper<small>High. 12F · −22 guarded · launches.</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>Wind Wall<small>Mid. 6F.</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>Typhoon Ball<small>Mid. 26F · travels 350 px · +6 guarded · stuns.</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>Backstep Boost<small>Mid. 16F · moves about 140 px · −10 guarded · knockdown.</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>Windmill Kick<small>Mid. 2 hits. 16F · −16 guarded · launches.</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>Air Dash Punch<small>Mid. 2 hits. 9F · −8 guarded · knockdown.</small></td><td class="cmd">→ → + I in the air</td></tr>
          <tr><td>Jet Flip Kick<small>Mid. 2 hits. 15F · −5 guarded · bounces them.</small></td><td class="cmd">← ← + K in the air</td></tr>
          <tr class="super"><td>Lv2: Hyper Typhoon Cannon (2 bars)<small>5 hits. 7F · moves about 160 px · −20 guarded · knockdown.</small></td><td class="cmd">← ← + Punch + Kick</td></tr>
          <tr class="super"><td>Lv1: Full Boost (1 bar)<small>Power-up. The gathering is long and unguarded (about 48F): a hit stops it. Lasts 10 seconds.</small></td><td class="cmd">Punch + Kick</td></tr>
        </tbody>
      </table></div>
      <h3>Strings</h3>
      <p class="note">Press the next button while the previous hit is still coming out. On hit they always connect; guarded, the numbers are for the last hit.</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>Jab and Upward Blast<small>Gauntlet Jab › Upward Blast. High. 2 hits. 6F · −10 guarded · launches.</small></td><td class="cmd">U, I</td></tr>
          <tr><td>Boot Combination<small>Quick Boot › Jet Boot. Mid. 2 hits. 5F · −12 guarded · knockdown.</small></td><td class="cmd">J, K</td></tr>
          <tr><td>Triple Jab<small>Gauntlet Jab › Gauntlet Jab 2 › Gauntlet Burst. High. 3 hits. 6F · −9 guarded · knockdown.</small></td><td class="cmd">U, U, U</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>Meter.</b> Three bars (300 MP). A hit gives you 60% of its damage in MP (them 40%); a guarded hit 8% (them 12%). Supers cost whole bars.</p>
      <p class="note"><b>Cancels.</b> U, J, I, K, ↓ + U and ↓ + J cancel into any technique (on hit or guard) or a super (on hit). Jump attacks cancel into an air technique on hit.</p>
      <p class="note"><b>Highs and crouching.</b> High normals and strings pass over a crouching fighter; techniques and supers can’t be ducked.</p>
    </article>

    <article class="card mirai" data-tab="mirai" data-lang="ja" hidden>
      <h2>ミライ<span>ガジェット少女</span></h2>
      <p class="blurb">腕とブーツにガジェットを付けたオタクの少女。腕から風と弾、ブーツで蹴り。空中で動きを操作でき、エアダッシュ（空中で→→か←←・電池25・1ジャンプに1回）もできる。動かすと電池が減り、地面で回復する。体力は850相当（受けるダメージ約1.18倍）。P+Kで10秒間「フルブースト」：電池・エアダッシュ無制限、ダメージ1割増し。</p>
      <p class="note"><b>数値の見方。</b> 発生F・ガード時・ヒット時。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>ガントレット<small>上段。発生6F · ガード時0 · ヒット時+2。</small></td><td class="keys"><kbd>U</kbd></td></tr>
          <tr><td>すばやいブーツ<small>中段。発生5F · ガード時−1 · ヒット時+2。</small></td><td class="keys"><kbd>J</kbd></td></tr>
          <tr><td>チャージ弾<small>中段。発生9F · ガード時−7 · ヒット時+3。</small></td><td class="keys"><kbd>I</kbd></td></tr>
          <tr><td>ジェットブーツ<small>中段。発生7F · ガード時−3 · ヒット時+4。</small></td><td class="keys"><kbd>K</kbd></td></tr>
          <tr><td>下段ジャブ<small>下段。発生7F · ガード時−5 · ヒット時+3。</small></td><td class="cmd">↓ + U</td></tr>
          <tr><td>下段ブーツ<small>下段。発生8F · ガード時−7 · ヒット時+3。</small></td><td class="cmd">↓ + J</td></tr>
          <tr><td>突き上げ弾<small>上段。発生11F · ガード時−11 · 打ち上げ。</small></td><td class="cmd">↓ + I</td></tr>
          <tr><td>スライディング<small>下段。発生7F · ガード時−11 · ヒット時+5。</small></td><td class="cmd">↓ + K</td></tr>
          <tr><td>空中ジャブ<small>中段。発生6F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 U</td></tr>
          <tr><td>空中ブーツ<small>中段。発生6F · ガード時+2 · ヒット時+10。</small></td><td class="cmd">空中 J</td></tr>
          <tr><td>空中チャージ<small>中段。発生9F · ガード時+5 · ヒット時+12。</small></td><td class="cmd">空中 I</td></tr>
          <tr><td>空中ジェットブーツ<small>中段。発生10F · ガード時+6 · ヒット時+14。</small></td><td class="cmd">空中 K</td></tr>
          <tr><td>マイクロミサイル<small>中段。発生18F · 射程400px · ガード時+2 · ヒット時+6。</small></td><td class="cmd">← → + U</td></tr>
          <tr><td>エアキャノン<small>中段。発生14F · 射程420px · ガード時−4 · ダウン。</small></td><td class="cmd">→ → + U</td></tr>
          <tr><td>ガジェット連射<small>中段。3ヒット。発生12F · ガード時−12 · ダウン。</small></td><td class="cmd">→ → + I</td></tr>
          <tr><td>ジェットキック<small>中段。発生14F · 約340px進む · ガード時−12 · ダウン。</small></td><td class="cmd">→ → + J</td></tr>
          <tr><td>竜巻アッパー<small>上段。発生12F · ガード時−22 · 打ち上げ。</small></td><td class="cmd">→ → + K</td></tr>
          <tr><td>風の壁<small>中段。発生6F。</small></td><td class="cmd">← ← + U</td></tr>
          <tr><td>台風弾<small>中段。発生26F · 射程350px · ガード時+6 · スタン。</small></td><td class="cmd">← ← + I</td></tr>
          <tr><td>バックブースト<small>中段。発生16F · 約140px進む · ガード時−10 · ダウン。</small></td><td class="cmd">← ← + J</td></tr>
          <tr><td>風車キック<small>中段。2ヒット。発生16F · ガード時−16 · 打ち上げ。</small></td><td class="cmd">← ← + K</td></tr>
          <tr><td>空中ダッシュパンチ<small>中段。2ヒット。発生9F · ガード時−8 · ダウン。</small></td><td class="cmd">空中 → → + I</td></tr>
          <tr><td>ジェット宙返り蹴り<small>中段。2ヒット。発生15F · ガード時−5 · バウンド。</small></td><td class="cmd">空中 ← ← + K</td></tr>
          <tr class="super"><td>Lv2: ハイパー台風キャノン（2ゲージ）<small>5ヒット。発生7F · 約160px進む · ガード時−20 · ダウン。</small></td><td class="cmd">← ← + パンチ+キック</td></tr>
          <tr class="super"><td>フルブースト（1ゲージ）<small>パワーアップ。ためは長く無防備（約48F）で、被弾で中断される。10秒間、攻撃のたびに追加の効果。</small></td><td class="cmd">パンチ+キック</td></tr>
        </tbody>
      </table></div>
      <h3>連続技</h3>
      <p class="note">前の攻撃が出ている間に次のボタンを押す。ヒットすれば必ずつながる。ガード時の数値は最後の一撃のもの。</p>
      <div class="scroll"><table>
        <tbody>
          <tr><td>ジャブ・突き上げ弾<small>ガントレット › 突き上げ弾. 上段。2ヒット。発生6F · ガード時−10 · 打ち上げ。</small></td><td class="cmd">U, I</td></tr>
          <tr><td>ブーツ連携<small>すばやいブーツ › ジェットブーツ. 中段。2ヒット。発生5F · ガード時−12 · ダウン。</small></td><td class="cmd">J, K</td></tr>
          <tr><td>三連ジャブ<small>ガントレット › ガントレット二 › ガントレット連射. 上段。3ヒット。発生6F · ガード時−9 · ダウン。</small></td><td class="cmd">U, U, U</td></tr>
        </tbody>
      </table></div>
      <p class="note"><b>ゲージ。</b> 3本（300 MP）。ヒットでダメージの60%（相手は40%）、ガードされると8%（相手は12%）たまる。超必殺技は本数分を消費。</p>
      <p class="note"><b>キャンセル。</b> U・J・I・K・↓+U・↓+Jは必殺技（ヒット・ガード）か超必殺技（ヒット）へキャンセルできる。ジャンプ攻撃は空中必殺技へ。</p>
      <p class="note"><b>上段としゃがみ。</b> 上段の通常技と連続技はしゃがんだ相手の上を空振りする。必殺技と超必殺技はしゃがんでもかわせない。</p>
    </article>
`);
