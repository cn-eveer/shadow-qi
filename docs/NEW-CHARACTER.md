# Adding a new fighter

The newest fighters (Kagura, Mirai, Uru, Miles) show the pattern. Copy the structure of the closest one: **Mirai/Kagura** (`js/new-fighters.js`, `new-draw.js`, `new-style.js`: pure data-driven fighters), **Uru** (`tamer-data.js`, `tamer-draw.js`, `tamer-style.js`: friends that act with him), **Miles** (`miles-data.js`, `miles-draw.js`, `miles-style.js`: movement/pass-through/vanish). Put a new fighter's own code in its own `js/<key>-*.js` files, loaded like its neighbours in `index.html` (data → draw → style → movelist).

## 1. Process (do these in order, do not skip the approvals)

1. **Concept.** One short page: role (rushdown, zoner, grappler…), stats (HP vs standard, walk/dash speed, start-up/recovery tendency), 2–3 signature mechanics, look (silhouette, palette, outfit), what makes it **different from every existing fighter**. Review it from two seats and write both down:
   - *Director:* readability (tells for every vanish/teleport), distinctness from the closest existing fighter, animation feasibility.
   - *User reviewer:* fairness (no unblockable cross-ups, every strong move punishable on guard, no infinite reach), fun, input practicality.
2. **Command grid first.** A table of **every** slot: ground normals (U I J K), crouching (↓+U I J K), air (U I J K, ↓+K), techniques `→→ + U/I/J/K`, `←← + U/I/J/K`, air `→→`/`←←` + U/I/J/K, grab (U+I), a parry/counter, power-up (P+K), Lv2/Lv3 supers (ground and air), tackle. **No `← →` commands.** Mark which are attacks and which are movement-only (invulnerable, no hit). Fill the grid so no direction/button is accidentally empty (the owner noticed gaps).
3. **Numbers table.** Per move: start-up / active / recovery / on hit / on guard / height (high, mid, low, overhead 頭上段, anti-air 対空) / damage / range. Follow the house numbers: normals start 3–9F, guard minus of dash moves −18…−24 if the design is "fast start, long recovery", heavy techniques −10…−24, advantage on hit +2…+10 or launch/knockdown. **Show the table and get a yes before building.**
4. **Build in phases:** data + hit boxes → poses and animation → effects → move list/select/menus → samples → CPU → opening → release note. Commit after each phase that passes the checks.
5. **Verify** with `docs/TESTING.md` (all sections). **Report honestly** what is missing.
6. Release note (Japanese, short), build, commit, push, republish the artifact, ask for the merge.

## 2. Touchpoints (everything that mentions an existing new fighter such as `mirai`/`miles`)

| Where | What to add |
|---|---|
| `js/state.js` | key in `ALL_CHARS` |
| `js/<key>-data.js` | `CHARS.<key>` (name, HP, speed, jump, colours + `altColors`, `takeMul`…), `SPEC_DATA.<key>` rows, `SPEC_CFG.<key>` animations, `POSES`, JA labels (`LABEL_JA`), sample combos (`NF_COMBOS.<key>` + `NF_COMBO_JA`) |
| `js/<key>-draw.js` | the body drawing and costume, effects, hit-box-matched weapon/limb drawing |
| `js/<key>-style.js` | special rules/wrappers (per-key `applyHit`/`update` wrappers, pass-through, armor, popups, CPU function) |
| `js/movelist/<key>.js`, `index.html` | move list card EN + JA (numbers from the data), tab button, script tags (versioned) |
| `js/select.js` | style text EN/JA, `SEL_EXT` cell data, grid fits |
| `js/menus.js` | `tabNames` |
| `js/limb-boxes.js` | `LB_FIT` (hurt/collision box fitted to the drawn body) |
| `js/normal-push.js` | push values for the fighter |
| `js/spec-tackle.js` | tackle list |
| `js/anti-air.js`, `js/heights.js` | anti-air ids/labels, height tags (overhead `ovh`, anti-air) |
| `js/char-signature.js`, `js/char-costume.js`, `js/spec-fx.js` | signature wind-up values, costume drawing, move FX |
| `js/particles-rounds.js` (`SHOW`), `js/victory.js` (`WIN`) | intro/win poses and lines |
| `js/input-cpu.js` | CPU entry (`<key>Cpu`) |
| `js/spec-demos.js` | demo list, `DEMO_VS` |
| `js/opening.js` | roster entry, `OP_DEMO` (indexes of the fighter's own samples), `OP_MATCHES` (fixed seed), `OP_NTH` label, NEW badge, group shot; update every "N warriors" text |
| `js/updates.js`, `index.html`, `version.json` | release note, version strings |

## 3. Design rules for the fighter itself

- **Distinct:** its own silhouette, palette, stance, walk, run, jump, guard, hit and win poses. Nothing of another fighter's pose set, outfit or colours is reused. Put screenshots next to the most similar fighter before you finish. (Miles was first judged "too similar to Kuro": dark outfit and ninja pieces were replaced by a bright sprinter look.)
- **Distinct attack style:** the style should show in every move (Miles: legs only, no punches, arms only balance). Each move has its own wind-up and strike pose and, where it makes sense, its own effect.
- **Every move has a tell.** Vanishing, teleporting or fading moves leave a streak/ghost/spark at the start and a puff/skid at the end. Armor moves glow while armored.
- **Fixed ranges.** Each travelling move has a fixed distance (`tr`), the same from any gap, capped at the stage edge. A move started from too far whiffs. No homing.
- **Passes / side switches:** facing flips only when a real side switch happens; the "looked-behind" lag belongs only to the techniques designed for it (Miles: Flicker Step and Air Flicker, about 14F; attack passes keep normal turn timing). Guard direction follows where the attacker is.
- **Movement-only moves** are invulnerable, have no hit, cost no meter when used alone; chaining cost is a stated rule, never an accident.
- **Strong moves are punishable:** big guard minus, armor absorbs a fixed number of hits, supers have their own invulnerability, nothing is both safe and strong.
- **Hit box = what is drawn.** The hurt box and collision box fit the drawn body (`limb-boxes.js`); an extended weapon/limb extends the hit box and vice versa; overhead/low heights match what the move looks like.
- **Min active 8F**, strings 2F quicker, dash/charge moves landing by ~26F unless they are deliberately slow heavy charges.
- **Samples:** 8–11 complete samples including bounce, longest (2 lifts + 2 bounces), power-up, 2-bar and 3-bar; each ends with no follow-up possible; no sample for a move that cannot connect (say so in the report).
- **Supers:** distinct motion per super (different pose on every hit, trails, impact freeze, banner colours of the fighter), hit counts and damage defined first, invulnerable through start-up.
- **Power-up (P+K):** does what the design says and nothing more visually (Miles: only the boots glow, body aura disabled).
- **Bilingual:** every label, tip, move list line and sample name has EN and JA.

## 4. Do not

- Do not copy an existing fighter's poses, move names, art or numbers wholesale, and never copy another game's characters.
- Do not use `← →` inputs.
- Do not edit another fighter's data to make yours work; add per-key code. If a shared change is unavoidable, prove with `cstrict2`/`advantage.js` diffs that nobody else moved.
- Do not leave empty command slots by accident, infinite reach, free armor, or unblockable strong moves.
- Do not ship without the opening, select screen, move list and CPU entries (the owner checks them).
- Do not merge to `main`, bump the version differently than instructed, or put model identifiers anywhere in the repo.
- Do not claim a move/combo works without the measured run; do not hide gaps in your report.

**Opening (1.7.23):** the film in `js/opening-film.js` replaces the movie of `js/opening.js`; a new fighter needs a figure, a scene and a place on the title picture there (`INFO`, `TRK`, `LINE`).
