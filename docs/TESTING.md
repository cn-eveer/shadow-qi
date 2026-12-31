# Readiness checks (run before every release / hand-off)

A change is **ready** only when every applicable item below is measured and passes. Report the numbers, not "looks fine". Scripts are in `tools/qa/` (need `playwright`; in the cloud container `export NODE_PATH=$(npm root -g)`; Chromium is pre-installed).

## 0. How to run things

| What | Command |
|---|---|
| Page errors / version | `node tools/qa/smoke.js` → must print `errors 0` |
| Drawing never changes a fight | `node tools/qa/draw-skip.js tamer/staff,kourai/miles 700 777` → every pair `same` (pictures skipped at random) |
| Does it miss when it cannot reach, and one dash speed | `node tools/qa/whiff.js KEY g\|a\|s > DIR/KEY-g.txt` (one fighter, ground / air / supers, 4 at a time), then `python3 tools/qa/whiff-sum.py DIR`: "light on a target it cannot hit" may only list parries, golem bodies, Miles's pass-throughs and Lyra's pull field. It does not see lines thinner than about 6 px: look at a picture too |
| Every super: stand, guard, crouch-guard, its answer, at 4 distances | `node tools/qa/super-evade.js KEY > DIR/KEY.txt`, then `python3 tools/qa/super-evade-sum.py DIR` |
| Hit shapes of the supers (after changing a super's drawing, hit frames or reach) | `bash tools/qa/super-shapes.sh [fighters]` rewrites `js/super-shapes.js`; look at them with H in training |
| Run any in-page snippet | `node tools/qa/run.js <repo root> <snippet.js>` (the snippet body runs in the page after start-up and `return`s JSON) |
| Fuzz (all fighters × inputs × air/ground × cancels) | `node tools/qa/run.js <root> tools/qa/fuzz.js` → `{"runs":N,"errs":[]}` |
| Sample combos, every fighter | `node tools/qa/run.js <root> tools/qa/cstrict2.js > new.json` |
| Compare with `main` | make a baseline once: `git worktree add /tmp/base main` then `node tools/qa/run.js /tmp/base tools/qa/cstrict2.js > base.json`; then `node tools/qa/compare-combos.js base.json new.json` |
| Advantage / hit frame per move (whiff / guard / hit at 4 gaps) | `node tools/qa/run.js <root> tools/qa/advantage.js` (set `window.__KEYS=['miles']` first to limit it) and diff against the same run on `main` |
| Guard meter rules | `node tools/qa/run.js <root> tools/qa/guard-meter.js` |
| Supers, power-up and meter cost gating | `node tools/qa/supers-meter.js`-style snippet (`tools/qa/supers-meter.js`, edit the character key) |
| What the CPU knows (after changing moves or samples) | `tools/qa/cpu-moves.js` → `CPU_MV` in `js/cpu-smart.js` (also `salary:angel` / `salary:devil`), `tools/qa/cpu-routes.js` → `CPU_OK` in `js/cpu-combos.js`; `tools/qa/cpu-air.js` → `CPU_AIR` and `tools/qa/cpu-juggles.js` → `CPU_JUG` in `js/cpu-full.js`; one fighter per process with `window.KS` |
| Near-duplicate samples | `node tools/qa/run.js <root> tools/qa/sample-overlap.js` |
| Getting up from a knockdown, every choice against every choice | `tools/qa/wakeup.js` (set `window.V`, `A`, `OV`, `CORNER` in front of it, see its head; one attacker per process) |
| A fighter's specials frame by frame, in the real game | `node tools/lv1/spec-lab.js sheet ninja ffU,ffI,dI out.png 190` or `clip ninja ffU outdir 190` |
| The approved frame numbers of every opener (start, guard, hit, counter, recovery) | `bash tools/qa/final-frames.sh check` (40 s) compares the game with `tools/qa/final-frames.json`; without `check` it writes the table into `js/final-frames.js` and recalibrates (about a minute a round) |
| Damage columns of the move list | `bash tools/qa/move-damage.sh` |
| Phone layout rectangles | `node tools/qa/phone-layout.js` |

Write your own measuring snippets in the scratchpad when needed: start a match (`game.p1Char=…; startMatch(true,false,false)`), drive fighters with `fighter.ctrl = { read: () => input }` (input = `{h, down, up, btn:'lp|hp|lk|hk', sup, ff, bb, charge}`), call `fightTick()` and read `fighters[i]` (`x, y, state, mf, move, hp, meter, facing, guard`). Set `a.hp = o.hp = 99999` to count damage.

## 1. Always (every change)

1. `smoke.js` → 0 errors.
2. `fuzz.js` → 0 errors (all fighters, including any new one).
3. `cstrict2` vs `main` → **no regression** (a sample that completes fewer steps/hits). Re-run once if a known flaky item moves (CLAUDE.md §5.8).
4. If you touched shared engine code (`state.js`, `hits.js`, `spec-engine.js`, `frame-171.js`, `new-style.js`, …): also diff `advantage.js` output against `main` for **all** fighters; the only differences allowed are the intended ones.
5. Release note line (Japanese, short) added; version handled as instructed; build succeeds (`node tools/build-single.js`).

## 2. Combos and samples (the "last hit" rule)

For every sample combo of the fighter: `done == steps`, `broke` empty, hit count as designed.
- **Finish properly:** after the last step the opponent must have no reasonable follow-up. Try ~16 extra moves (normals, ↓ normals, `→→`/`←←` techniques, ground and air) at 0 and 8 frames of delay from the real position/state; if any connects, extend the combo until none does. (Rooms left after a bounce or juggle were a past complaint.)
- Include these kinds for every fighter: short/medium/long juggles with different openers, at least one **bounce** juggle, the **longest** one (2 lifts + 2 bounces, the most the engine allows: see `js/combo-set.js`), power-up, 2-bar super, 3-bar super samples. About 8–11 samples in total, no duplicates, names in EN + JA (`NF_COMBO_JA` / `SPEC_COMBO_JA`).
- Every step's command in the sample must be what the move list says.
- The opening demo (`OP_DEMO` in `js/opening.js`) indexes a fighter's sample list: if you cut/reorder samples, update it and play the opening.

## 3. Moves: frames and logic

For each move measure (at gaps of 50/90/130/200/300 px where relevant):
- start-up, active, recovery, **first hit frame**, hit advantage, guard advantage (stand and crouch guard), counter-hit behaviour, knock/launch/bounce type; compare with the design table.
- **Active ≥ 8F** for damaging moves; strings play every hit's full frames and the finisher leaves −16 on guard; dash/charge moves landing by ~26F (heavy-charge exceptions documented).
- **Height tags** are right (high / mid / low / overhead 頭上段 / anti-air 対空) and the block test agrees: overhead hits a crouching guard and is blocked standing; low is the reverse.
- **Armor / invulnerability:** armor absorbs exactly the designed number of hits (test with two quick hits: first absorbed, second interrupts); invulnerable frames really dodge (test with an attacker timed into them).
- **Range:** fixed travel (same end position at 150/300/600 px gaps), falls short and whiffs when too far, stops at the stage edge; hit box equals what is drawn.
- **Facing after every move** equals the side of the opponent unless a real switch happened. Run this for each move at two gaps and for CPU games.
- **Meter/HP/state side effects:** meter before/after a move, power-up lasts the designed time, supers only start under their conditions, supers' hit count and total damage as designed, no free infinite loops.
- Wall/corner: run each travelling move with the user at a wall. `tools/qa/wall.js` (every command at both walls against mid-stage; `window.KS`, `window.WMODE` = stand / guard / jug, one fighter per process) and `tools/qa/wall-samples.js` (every sample with the opponent at the wall).

## 4. Visual check (screenshots, `deviceScaleFactor: 1` for your own look, 2 for anything the owner will see)

Take screenshots in the training mode / a scripted match and look at them:
- Idle, walk, dash, jump, crouch, guard, hit, knockdown, win, intro, select portrait.
- One frame at the **active** moment of every move: the drawn limb/weapon/projectile covers the hit box (`当たり判定` toggle in training draws boxes: hitbox, hurtbox, collision box). Nothing floats away from the body, nothing is much longer than its reach, nothing hits where it is not drawn.
- Wind-up and recovery poses differ per move (no copy-pasted pose), limbs obey joint limits, the character is **clearly distinguishable** from others in silhouette and colours (put it next to the most similar fighter).
- Effects (trails, flashes, auras): readable, match the move's timing, do not cover the opponent or the HUD; power-up changes only what the design says.
- Fade/vanish tricks must leave a tell (streak, ghost, spark).
- Super flash banners, popups (e.g. GUARD BREAK!) and HUD bars do not overlap.

## 5. Menus, language, other screens

- Select screen: portrait, name, style text (EN/JA), grid fits all fighters without growing the screen; arrow keys / click / touch reach every cell.
- Move list (⚙ drawer and training card) EN + JA: every command and number matches the data.
- Training mode: readout shows full active window; dummy modes work with the new fighter.
- Opening movie: plays end to end with 0 page errors; every new fighter has a spotlight, filmed fight, NEW badge and nth-warrior label.
- CPU: play the new fighter as CPU in real mode against every other fighter on both sides (24 games): 0 errors, uses its signature moves, facing 0 bad. (Demo mode does not exercise the real CPU.)
- Phone: `phone-layout.js` and a real-device screenshot if the owner reports an issue; touch buttons for every command that needs them.

## 6. Report format

Finish with: what changed; a table of measured numbers vs design; checks run with results (smoke, fuzz, cstrict2, advantage diff, CPU games); **anything not checked or not working** (say it plainly); artifact version; the merge question.

## Opening film (`js/opening-film.js`)

`node tools/qa/opening.js <url or file> desk|'iPhone 13'|'Pixel 7' <png prefix>`: muted start, sound button, Sound off/on, a late jump, skip, menu, replay, end by itself, then a fight. `t` and `au` must agree within 0.1 s while the sound plays, `bgm` must be false during the film, `q` must be back to its old value in the menu, errors 0. Read the pictures.

`node tools/qa/sounds.js <single-file html>`: every command of every fighter with the sound on; `wrong` (another fighter's clip) and `silent moves` must be 0.

- **Match memory:** `node tools/qa/match-memory.js psychic/kagu,ninja/staff 1100`: the same fight on a fresh page and after other matches must be `same` (online). **Drawing-only changes:** the same scripted fights in the old and new build must end in the same state, `draw-skip.js` `same`, `cstrict2` byte-identical. **Looks of specials:** `tools/lv1/spec-lab.js` (sheet), `spec-perf.js` (cost, compare with the old build on an idle machine), `spec-video.js` (film).
