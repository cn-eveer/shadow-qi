# Shadow ✕ Qi — rules for agents

A 2D canvas fighting game that runs in the browser (`index.html`, `js/`, `css/style.css`, `tools/build-single.js`). Read this first, then `docs/TESTING.md` (readiness checks) and `docs/NEW-CHARACTER.md` (adding a fighter). The older design notes are `README.md`, `MOVE_TABLE.md` and `POSE_CONCEPT.md`.

## 1. Working agreement with the owner

- **Reply style:** short and concrete. Tables where they help. English in chat. Say what changed, what was measured, and what is NOT done. Never claim something is fixed without a measurement (see `docs/TESTING.md`).
- **Think first, then act.** For a design request (a new move, a new fighter) first propose the table of numbers/commands and get a yes. For a bug, find the cause before editing. When the request is ambiguous, pick the safest default, say which one you chose, and carry on instead of blocking.
- **Never merge into `main` until the owner explicitly says so.** `main` is the live game (GitHub Pages). Merge with `git merge --no-ff <branch>`. No pull request unless asked.
- **After every finished deliverable, ask for the merge decision** as a question in its own final paragraph ("Do you want me to merge … into main?").
- **Work on the branch the session names** (currently `claude/tamer`). Push with `git push -u origin <branch>`. Never force-push, never amend or rewrite a commit that is already pushed; to undo a pushed commit use `git revert`. A Stop hook expects everything to be committed and pushed.
- **Commit trailers:** end every commit with the attribution lines the session's system reminder gives (`Co-Authored-By: …` and `Claude-Session: …`). Never write a model name or ID anywhere else (code, comments, release notes, PR text).
- **Privacy:** never put the owner's name, e-mail or project details in anything sent to an outside service.
- **Original content only:** characters, moves and names are original. Use other games only as a "feel" reference, never copy their names, moves or looks.
- **Temp files** go in the session scratchpad, not in the repo or `/tmp`. Stop only processes you started. Long checks: run in the background and wait for the notification (no sleep loops).
- **Delegating:** big self-contained builds can go to a sub-agent, but give it the full brief (this file + the request + the checks to pass) and verify its report; agents tend to confirm what they were told.

## 2. Versions, release notes, build

- **One version per release, not per change (owner rule):** the next version is always the one after what is LIVE on `main` (check `git show origin/main:version.json`). While work is unmerged, keep adding to that one version and its single `RELEASES` entry; do not bump again for each fix. (The branch was reset to 1.7.13 on this basis, with one merged note.)
- The version lives in `index.html` (all `?v=x.y.z` strings) and `version.json`. Bump both with `sed`. **If the owner says "keep it the same version", do not bump** (players who already loaded it need a cache-bypassing reload to see the change; say so).
- **Release notes** go in `js/updates.js`, constant `RELEASES`, newest first. Written in **Japanese**, plain player language, **concise** (the owner asked twice to shorten them): one short line per change, no technical terms, no frame-data essays. Strings end with commas. Verify: `node -e "new Function(require('fs').readFileSync('js/updates.js','utf8'))"`.
- **Build the single-file test page:** `node tools/build-single.js` writes `shadow-qi-<version>.html` in the repo root (all js/css inlined). It must finish, and be committed, before publishing.
- **Test artifact:** https://claude.ai/artifact/GbRUidBdaYmTupnryb4yCy . Republish with the Artifact tool using the new html as `file_path` and that `url`. If the tool refuses because "a newer version is live", read the diff: if the live page only lacks your newest edits, publish the same file again; otherwise merge the live changes in first.

## 3. Roster and keys

| key | name | key | name |
|---|---|---|---|
| ninja | Kuro | gunman | Jesse |
| brawler | Tetsu | salary | Tanaka |
| staff | Mei | alchemist | Hohen |
| psychic | Lyra | kagu | Kagura |
| paladin | Aldric | mirai | Mirai |
| kappa | Kappa | tamer | Uru |
| miles | Miles (マイル) | | |

Buttons: U = light punch (`lp`), I = heavy punch (`hp`), J = low kick (`lk`), K = mid kick (`hk`), O = P+K (power-up), grab = U+I. Commands are written `→ → + I` (forward double-tap), `← ← + K`, `← → + U`, `↓ + I`, `(in air) …`. **New moves use only `→ →` and `← ←` (and `↓ +` variants), never `← →`** (owner preference, awkward to input).

## 4. Game rules that are already decided (do not undo)

Frames/hits (engine: `js/particles-rounds.js` `step()`, `js/state.js`, `js/hits.js`, `js/spec-engine.js`, `js/frame-171.js`):
- Hit window: `f.mf > (mv.hitFrom ?? mv.startup)` and `f.mf <= startup + active`.
- **Every damaging move is active ≥ 8F** (normals +7F, techniques +8F extension that is cut on contact; `MINACT = 8`). Only utility moves (traps, heals, parries, aegis/call) are exempt.
- **Strings:** the 2nd+ hit comes `STR_QUICK = 2`F earlier; air techniques 1–3F earlier; a connected string has no gap.
- **Dash/charge moves must land by about frame 26** even from 300 px (hold-dash / hold-leap in `spec-engine.js`); moves with their own longer start-up are the exception (heavy charge moves).
- Advantage on guard is the TOTAL gap; where the guard minus is bigger than the recovery the attacker gets block-only lag (`techGuardLag` / `launcherGuardLag`); a whiff gets none.
- Counter hit = the opponent is attacking and still in its start-up frames only.
- Only Mei steers in the air. U/J never link into ↓+I. Walking back guards; back-step does not. Air ← ← + K: knockdown only (bounces in a juggle or on a counter).
- Normals push the opponent away (`js/normal-push.js`).
- **Clash (相殺)** (`js/clash.js`): Jesse's and Lyra's normals cancel out against an opponent's normal of the same weight (light U/J with light, heavy I/K with heavy) when both are active (or on the last start-up frame). Both stop; the slower blow (longer start-up) recovers 3F sooner (`CLASH_LAG 10`, `CLASH_BONUS 3`). Other projectiles and other fighters' normals are not covered yet.
- **Aldric**: each parry costs 15 % guard meter; no parry and no Aegis while the guard meter is empty.
- **↓ + P + K is the Guard Dash** (`js/spec-tackle.js`), the same for every fighter (the old 捨て身タックル is gone): a dash only, invincible from the first frame to the end of the run, no hit, no damage, no push; costs a third of the guard meter (`TACKLE_GUARD = 100/3`), no MP; runs about 220 px (Hohen about 180) and stops at the opponent's body; 16F recovery; can still be thrown out of any recovery (not out of hit-stun or guard-stun).
- **Kuro's power-up is Beast Chain (十二獣連)** (`js/kuro-chain.js`; the old shadow-clone echo is switched off by `KURO_ECHO = false`): 36F unguarded gathering, 8 s; a technique that hit or was guarded cancels into a technique of a different animal (never on a whiff, never the same animal twice, max 4 links, `CHAIN_ANIMAL` maps ids to animals), each link costs 8 % guard and −10 % damage. Kuro's names stay inside the twelve zodiac animals.
- **Sheep Wool Decoy** (Kuro ← ← + U): costs 20 % guard (`DECOY_COST`), refused below that or while guard is empty; a caught non-projectile strike swaps Kuro behind the attacker (`kDir` must be set or the counter whiffs), Ram Toss 30 damage.
- **Kuro tuning 1.7.21** (`js/frame-171.js` Kuro block + `js/spec-engine.js`): Tusk Tempest 0 on guard; Rising Fang start-up +6F at ≤100 px fading to +0 at 260 px (`FANG_TELL`, keeps the far dash ≤ frame 26); Dragon Drop −12 on guard from ≥300 px (−19 closer); Rabbit whiff 55F; Thunder Ball chase dash 120 px (stops 150 px away, `vx` zeroed at start-up+9). Guard Dash stays throwable out of any recovery (the owner's rule above wins over the earlier "restrict it" idea).
- **Kuro 1.7.22:** Tusk Tempest dash cancel (`js/kuro-chain.js`, `runMove` wrapper: after hit/guard, `inp.ffNow` runs him in ~110 px, once, `freeStep` exempts it from the no-forward-in-recovery rule in `js/air-rules.js`); Sheep Decoy's counter ends in a dash to ~80 px from the downed attacker (`maxTravel`/`freeStep` on the counter move).
- **Kuro 1.7.28:** technique follow-ups (`kfBoar/kfSnake/kfRat/kfDog/kfBull`) start up in 6–7F (`KF_SU` in `js/frame-171.js`, rows in `js/spec-engine.js`); the window runs through the technique's whole recovery (`chainLate = recovery + 6`) and, after the move ends (Dragon Drop lands first), up to 24F of landing (`lc.late`, a press while he is still in the air is kept and done on landing). Snake Strike is drawn low (`kSnakeLow` pose, `KM.T.kfSnake = KM.T.cp0` motion, `crouch: true`). Rat Feint Sweep renames itself to Rat Low Sweep / Rat Heel Drop when J/K is chosen (training readout follows; `BODY_FIT.skip` and heights list the new labels).
- **Kuro 1.7.32 (poses):** Snake Fang Jab / Snake Strike use a trailing-back-leg lunge (`km_sn*` override entries near the end of `js/kuro-motion.js`; edit THOSE, the first `kmDef` lines are overwritten by them). Do NOT change `POSES.kuLowFang` in `js/low-poses.js` (Rising Fang's fist-at-the-shins contact): lifting it broke the Beast Chain sample 13 (5→1 steps). Rising Fang therefore stays a very low dash by design. Power-up gathers in `km_pwG` (`SPEC_POWER_POSE`). Moves built from a sequence (`kSeq`, e.g. Rising Fang) lose their motion track after the first hit and fall back to the original pose.
- **Kuro 1.7.33 (dash unification):** every → → technique runs at 14 px/F (`KURO_DASH_V` in `js/moves.js`). Range caps (1.7.34, owner: identical dashes, no kanji pop-ups): one front dash of Kuro = 88 px, so EVERY → → dash technique (Fang, Ox, Rat, Dog) is capped at two front dashes = 176 px (`KURO_CAP_Q` = `KURO_CAP_T`, `tr` rows in `spec-kuro-tech.js`); Dragon Drop runs one front dash (88 px, none inside a Beast Chain link: sample 13 needs that), vanishes and the whole move reaches at most 176 px from the start. NO animal text is shown.
- **Kuro 1.7.35:** the extra ~7 px on Dog/Dragon came from the generic step-in in `js/limb-boxes.js` (blows step up to 64 px to reach); Kuro's `swordSlash/teleKick/vanishSlide` are now exempt. Dog started from beyond its reach stops after its 176 px instead of running on through (`mv.dogReach`); it can still hit inside the sword's own reach after the run. Dragon: 5 steps in, vanish at mf 6, reappear with `tele.x2` capped to 292 px from the start. Dog: approach from mf 5 with the clock held at mf 17 until there, then 14 px/F through them to mf 30, turn at 31. Rat: 4F wind-up, dash mf 5-20. Snake Strike start-up 7F. Measured guard −19 on Dog (was −17), whiff run 65F (was 56).
- **Kuro 1.7.36:** a technique with follow-ups (`mv.kFullRec`, set in `js/spec-engine.js` next to `chainLate`) releases its queued follow-up only at `startup + active + recovery`, however early it hit or was guarded (gate in `js/state.js`, the `f.chainQ` launch line). Measured: follow-up starts the frame after the full total (Ox 35/36, Dog 55/56, Dragon 33/34); before it came ~20 frames early.
- **Kuro 1.7.37:** Beast Chain links follow the same rule (`kuroChain` in `js/kuro-chain.js`: the link press is kept in `mv.kcPend` and fires at `mf >= total - 1`, the last call before the move ends; Ox->Dog 35/36, Fang->Dragon 50/51, Dog->Ox 55/56).
- **Kuro 1.7.34:** (a) The real Dragon Drop `onFrame` is the one in `js/frame-171.js` (`f171hi` block), NOT `teleKick` in `js/moves.js`: edit the dash steps, the 龍 reveal and the 292 px cap there. (b) Fang/Ox hold-dash: Kuro runs at exactly 14 px/F, started `kDashD/14` frames before the end of start-up so he arrives as the blow comes out (the old 'land by frame 26' burst of up to 48 px/F is not used for him). (c) The +8F recovery tried on the techniques with follow-ups was removed again (owner: once follow-ups wait for the full recovery, the original recovery is right).
- **Kuro 1.7.27:** Dragon Drop −12 is decided by the gap at the input (`m.farStart`, ≥300 px, measured at mf 1 with the 2.4 px first step). Lv2 crosses to the far side after hit 2 and back after hit 4, only on a hit (never on a guard) (`js/kuro-chain.js`).
- **Kuro 1.7.26:** Lv2 shows two shadow bodies around the target (`clones: [1, 3]` in `js/spec-fighters.js`; drawing only, the hits and damage are Kuro's).
- **Kuro 1.7.25:** the reward of Ox Stampede sits in its branches (`kfSnake` dmg 36, `kfDog` 46; whole string on hit: J 60, U 73, I 82, opener stays 45).
- **Kuro 1.7.24:** Ox Stampede branches have different jobs: J = safe high (−6), U (Snake Strike) = LOW (hits a standing guard after the mid opener), I (Dog Bite Cut) = big, −21. (The mid opener already beats a crouch guard, so an overhead branch would add nothing.)
- **Kuro 1.7.23:** Lv2 is Monkey-Rabbit-Tiger Vanish Barrage (5 hits, names only changed); Lv2/Lv3 end behind a downed opponent on a hit, facing them (`KURO_END_BEHIND` in `js/kuro-chain.js`), with Kuro-only super totals 205 / 360 (`SUPER_TOTAL_NINJA` in `js/spec-balance.js`). Tusk Tempest and Thunder Ball are NOT Beast Chain sources (their hit lands after the cancel window; measured, left as is).
- **Kuro's ← ← + J / ← ← + K / → → + I are now Rat Feint Sweep, Rabbit Moon Leap, Dog Cross Fang** (moves in `js/moves.js`: `vanishSlide`, `vanishDrop`, `swordSlash`; ids kept). Rat: vanish-dash (≈120 px, stops 80 px short) that deals nothing; J after the stop = low sweep (+8F), K = overhead heel (+14F), none = feint (46F total). Rabbit: vs a jumper (`f.vdAbove`) he reappears above them. Dog: runs through them and re-faces. **Renaming a Kuro move label means also editing the label regexes in `js/limb-boxes.js` (pass-through list) and `BODY_FIT.skip` in `js/hits.js`, or his dash stops at contact / steps in.** Damage of `old` techniques comes from guard-minus (`spec-balance.js`), not from the row's `dm`.
- **Tetsu's Rising Fist** has armor (not invincibility); strong blows break it except air attacks and overheads.
- **Guard meter** (`js/hits.js` constants): at zero it stays empty 10 s (`GUARD_OUT 600`; Aldric 15 s, `GUARD_OUT_PALADIN 900`), comes back at 50 % (`GUARD_REFILL`); while empty the **3rd** hit (`GUARD_OUT_HITS 2`) is a guard break: 10 s stun (`GBREAK_STUN 600`); **any one hit ends the stun** (the hit lands normally, then the meter is back at 50 %).
- Training readout (`fdMeasure` wrapper in `js/new-style.js`) must show the real full active window and the real planned numbers at input time.
- Phone layout lives in `js/menus.js` `layoutTouch`. Do not make horizontal-centring changes without a real-device measurement (one attempt was dropped); the covered-strip inset (`--insR`) is already in.

## 5. Engineering rules (lessons learned)

1. **Data first.** Moves are rows in `SPEC_DATA` (`NH`/`NS` helpers) with animation in `SPEC_CFG`/`POSES`. Change numbers in data, not with ad-hoc code, wherever possible.
2. **A global engine change must be proven not to move other fighters.** Past breakages: a global "stall release" for dashes broke other fighters' combo samples (restricted to Uru by key); the min-active floor changed Hohen's close-range variant (fixed with `nearO`). Prefer per-character keys and wrappers; run the full comparison (`docs/TESTING.md`) after any shared change.
3. **A fix is not a fix until measured** (frames, positions, damage, facing, meter). Screenshots prove visuals, numbers prove logic.
4. **Visual = logical.** Drawn weapons/limbs must match the hit box (Mei's staff was drawn longer than its real reach; Uru's bird flew below its hitbox). When changing a hit box, change the drawing, and vice versa.
5. **Fixed ranges.** No move may reach "infinitely": every dash/pass/rebound has a fixed travel distance, falls short when started too far away, and is capped at the stage edge. The drawn path must equal the hit path.
6. **Facing:** after any move the fighter must face the opponent unless a real side switch happened. Test this for every move and for the CPU.
7. **Resource cost:** a movement-only move must not cost meter unless that is the stated rule; check the meter before/after.
8. **Do not trust one run of a flaky check.** Known non-deterministic items in `cstrict2`: Lyra "Max damage" (14 vs 15 hits), Kuro "Counter-hit Horse Hoof Kick link"; psychic/salary/mirai counts can shift between identical runs. Re-run before calling a regression.
9. **Edit the real text.** Re-read the file before a scripted replace; assert the old string exists. Do not amend pushed commits (an accidental amend once forced a reset to the remote state).
10. **Keep release notes and the in-game move list (EN + JA) in sync** with the data. Wrong numbers in the move list count as a bug.

## 6. Before you start any task (checklist)

1. `git status -sb`, confirm the branch and that it contains `main` (`git merge main` if behind).
2. Read this file, then the files you will touch. Check how a similar existing fighter does it (Mirai/Kagura for data-driven, Uru for friends, Miles for movement/pass-through).
3. Decide the measurements that will prove it works before writing code.
4. Make the change small, isolated (new file or per-key wrapper), and load it the same way as its neighbours in `index.html`.
5. Run the checks in `docs/TESTING.md`; fix; re-run.
6. Release note line (Japanese, short), build, commit with trailers, push, republish the artifact, report with the measured numbers and anything not done, then ask about merging.
- **Technique follow-ups (all fighters):** `mvFullRec` in `js/state.js`: any non-normal move with a `chain` (Kuro Ox/Dragon/Dog, Hohen Stone Knuckle) releases its follow-up only at startup + active + recovery, however early it hit. Normals' strings keep the old 'no gap' rule. Fuzz of every command showed no other fighter has such a technique follow-up (`follow` moves are not used). The sample 'Beast Chain: Snake → Dragon → flurry' was removed: after the full recovery Rising Fang (+3 on hit) no longer links into Dragon Drop (the opponent has recovered).
- **Techniques play out their whole move (1.7.14):** a non-normal technique hit or guarded early is no longer cut short: (a) `fixAdv` in `js/hits.js` sets the GUARDER's stun from the attacker's remaining frames (`left + blockAdv + stall`; where the minus exceeds what is left the attacker gets the difference as extra recovery) instead of cutting/adjusting the attacker; normals and shots keep the old code; (b) `cutOnHit` no longer ends the blow; (c) the +8 `activeAdd` extension is cut on contact only for normals (`js/new-style.js`). Advantage numbers are unchanged (`tools/qa/advantage.js` diff 0); only the attacker's busy time on early hits grew (up to +8F) and the defender's stun with it. **Exception, on purpose:** a launcher/bounce that hits a juggle still recovers at `KLAUNCH_REC` (`js/spec-engine.js`, `kLaunchCut`): removing that cut broke 33 combo samples across every fighter (all air chases).
- **Kuro 1.7.14 (air teleport):** air `→ → + I` (Monkey Stoop Slash, `kFallMoon`) vanishes at mf 2, reappears at `S0-2` 60 px in front of the opponent (`d.tele` in `js/spec-engine.js`, capped 176 px from the jump start, faces them; at 70 px a guarding opponent was out of reach, 60 connects), then the normal mid blow comes down (damage 35 base ≈ 40 landed, `js/spec-balance.js`; measured guard −15). **Rat Feint Sweep** (`← ← + J`) now always ends in the low sweep when no button is pressed by mf 30 (no pure feint any more).
