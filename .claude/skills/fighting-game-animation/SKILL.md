---
name: fighting-game-animation
description: Judge and fix character movement in Shadow x Qi (2D canvas, joint-angle poses). Use whenever animation looks weird, stiff, snappy, floaty or unnatural, when adding or changing a pose, move animation, stance, crouch, guard, walk or jump, when the owner says "smoother", "weird movement", "proper human movement", or before shipping any new move. Covers what proper vs weird movement is, the plan -> reference -> implement -> look -> fix loop, the movement audit script, and how to split the work over several sub-agents.
---

# Fighting-game animation: proper vs weird movement

Poses are joint angles (`POSES`, `solve()` in `js/setup.js`: 0 deg = limb straight down, 90 = forward; `t` torso lean, `a1u/a1l` front arm upper/lower, `l1u/l1l` front leg, `2` = back side). What is DRAWN goes through display layers (`sigDisplayPose`, `msDisplayPose`, `js/height-fit.js`, `js/pose-smooth.js`); hit boxes read the raw `f.pose`. Animation fixes belong in the drawing unless the owner asked for a hit-box change, and picture must equal hit box in the active frames.

## What proper movement looks like
A blow has three beats, and each has its own speed:
1. **Anticipation (start-up):** the body winds up the opposite way (pull the fist back, load the hips, bend the knees). Ease in; no joint should jump in one frame from the idle stance.
2. **Strike (last start-up frame + active):** FAST. A snap of 70-180 deg in 1-2 frames here is correct; that is what makes it read as a hit. Hips and shoulders lead, the limb follows, the weight goes onto the front foot.
3. **Recovery:** ease back; overshoot a little then settle. Slower than the strike.

Always true for a human body:
- Knees bend backward only (shin angle <= thigh angle), elbows bend forward only; no joint past its stop.
- On the ground at least one foot is planted; the support foot does not slide or hover. Hip height follows the legs (`hipFor`).
- The head is above the hips and faces the opponent; hands never cover the face outside a blow.
- Balance: the head stays over the feet unless the fighter is lunging, falling or airborne. A long reach needs a step or a lean plus a counter-balancing back leg or arm.
- Arcs: hands and feet travel on curves, not straight teleports. Weight shows as a dip before a jump and a squash on landing.
- Hit reactions and teleports snap on purpose. Do not smooth them.

## What weird movement looks like (and its usual cause)
| Symptom | Usual cause |
|---|---|
| Limb pops to a new angle in one frame outside the strike | stance/style layer switching at move start, a key pose with no in-between |
| Arm or leg swings the long way round through the body | angle wrap (interpolating 170 -> -170 through 0) |
| Feet hover or sink | `f.hipUp` not recomputed for the drawn pose |
| Weapon detached from the hands | weapon drawn from a different pose layer than the body |
| Body lies flat / head under hips | lean added on top of an already leaning pose |
| Blow lands but the limb is elsewhere | IK or display layer applied only to drawing or only to the box |
| Sliding while standing | movement speed not matched to the leg cycle, or a push applied in one frame |

## Loop: plan -> reference -> implement -> look -> fix
1. **Plan:** name the move, its beats in frames (wind-up / strike / recovery from the frame data), which joints lead, where the weight is. For a new look, build 3+ styles on a preview page and let the owner pick.
2. **Reference:** describe the real technique in words first (boxing jab, roundhouse, staff thrust). Feel references only; never copy another game's poses or names.
3. **Implement:** edit the pose keys / motion track for that fighter only. Prefer data to code.
4. **Measure:** `node tools/qa/run.js $PWD .claude/skills/fighting-game-animation/scripts/move-audit.js` (slow in one pass: run one fighter per process by setting `window.MA_ONLY = '<key>'` before the snippet, 13 in parallel). It reports per move: `pop` (a joint > 70 deg in one frame outside the strike), `knee-reversed`, `elbow-reversed`, `feet-off-floor`, `head-under-hips`.
5. **Look:** numbers are not enough. Take a frame-by-frame screenshot sheet of the real game (the `run` skill; Playwright, `fightTick(); render();` per frame, clip around the fighter) with before/after rows and read it. Check weapon in hands, feet on floor, face visible.
6. **Regress:** smoke, fuzz, `cstrict2` (identical samples), then build.

Known audit false alarms: Kappa `head-under-hips` (hunched turtle, by design), Aldric `elbow-reversed` (shield arm convention), Jesse/Miles `feet-off-floor` on kneeling or running poses. Check on screen before "fixing" them.

## Orchestrating several sub-agents
Animation work splits cleanly per fighter, so run it in parallel when more than about three fighters are involved:
1. **Plan first, alone:** run the audit, group the flags per fighter, decide the shared rule (for example "ease wind-ups, never touch active frames").
2. **One agent per fighter (or per 2-3 fighters), all launched in one message.** Each brief must contain: this skill, `CLAUDE.md`, the fighter key, its audit rows, the files it may touch (that fighter's pose/motion files only), the files it must NOT touch (shared engine: `js/hits.js`, `js/state.js`, `js/spec-engine.js`, `js/pose-smooth.js`), and the proof required (audit rows before/after, one screenshot sheet path, smoke 0).
3. **No shared-file edits in parallel.** Shared changes are made by the orchestrator before or after the fan-out, never by the agents.
4. **Verify every report yourself:** re-run the audit and look at the sheets; agents tend to confirm what they were told. Then run fuzz and `cstrict2` once on the merged result.
5. Report per fighter: flags before -> after, what was not fixed and why.
