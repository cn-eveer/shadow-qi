---
name: shadow-qi-fighting-game
description: Build and tune Shadow x Qi, the browser 2D canvas fighting game in this repo. Use for new fighters or moves, frame data, hit boxes, poses and animation, combo samples, scripted 10-hit routes, effects, HUD or phone layout, move lists, release notes and QA. Read CLAUDE.md first; this skill is the short workflow.
---

# Shadow x Qi: fighting-game skill

Full rules live in `CLAUDE.md` (decided rules, per-fighter history), `docs/TESTING.md` and `docs/NEW-CHARACTER.md`. This is the working method.

## Workflow
1. `git status -sb`; stay on the session branch; never merge to `main` without the owner's yes; ask the merge question as the last paragraph of each deliverable.
2. Design request: propose a numbers table (start-up / active / recovery / guard / hit / damage) and wait for a yes. Bug: find the cause first.
3. Change data first (`SPEC_DATA` rows, `SPEC_CFG`, `POSES`); otherwise a per-key wrapper in a NEW file loaded in `index.html`. Global engine changes must be proven not to move other fighters.
4. Measure before claiming a fix (probe with Playwright in the scratchpad; `export NODE_PATH=$(npm root -g)`).
5. Update the move list (EN+JA, `js/movelist/*.js`), Japanese release note (`js/updates.js`, concise), and a CLAUDE.md paragraph.
6. Build (`node tools/build-single.js`), commit with the trailers, push, update the test artifact, report numbers and what is NOT done.

## Fighting-game rules to respect
- Frames: first blow at start-up, every damaging move active >= 8F; limits in `js/frame-limits.js`. Guard minus floor -6, string finisher -16, techniques play out their whole move, strings play full frames.
- Heights: 上段(頭) high, 上段(胴) mid, 中段 overhead (standing guard only), 下段 low (crouch guard only). Hit box, drawing and label must agree.
- Fixed ranges: no dash or projectile reaches "infinitely"; drawn path = hit path; always face the opponent.
- Armor = takes damage and keeps going; invincible = takes none; armor only on high/body blows.
- New commands use `-> ->`, `<- <-`, `down +`; never `<- ->`. Original names and looks only.

## Design, layout and animation
- Canvas 2D: poses are joint angles in `POSES`; draw order and effects through `drawFighter` wrappers; effects are particles (rings, rays, sparks, streaks, shake, freeze) and must not cost frames. Avoid per-stroke `ctx.filter` (lag).
- Preview new animation styles on a separate artifact first and let the owner pick (done for Kuro, Miles, Lyra, Jesse).
- Phone layout lives in `js/menus.js` `layoutTouch`; measure on a real device before centring changes. No pop-up text (`js/no-popups.js`).
- Scripted routes (Miles Sprint Barrage, Lyra Spell Route, Jesse Lead Storm): opener arms the route, 36F press buffer, each step plays full frames, blow applied at contact, later steps need the previous hit, guarded steps carry on to a point.

## QA (all must stay clean)
`node tools/qa/smoke.js` (errors 0), `node tools/qa/run.js $PWD tools/qa/fuzz.js` (errs []), `cstrict2.js` (samples play every step; compare with the last baseline), `heights-audit.js`, `advantage.js`. A sample with a string-step link breaks and is dropped via `COMBO_DROP`; no sample may use a super.
