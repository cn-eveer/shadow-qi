'use strict';
/* ================= no special reaches across the whole stage (1.8.4, owner) =================
   The playable stage is 876 px. Techniques reach at most RL_TECH (measured 440-500), supers at most RL_SUPER.
   Moves that aim at the opponent ask rlX() for their spot: them while they stand inside the limit, else a fixed spot well short of it (so it misses, and is drawn where it is).
   Used by Lyra (Crystal Storm, Crystal Smash, Shard Smash), Hohen (Grand Opus), Tanaka (Rush Hour Express), Mirai (air Lv2 / Lv3 lunge: MRS_REACH in mirai-supers.js).
   Juggle follow-ups (Lyra, Hohen) and shots at a juggled opponent stop at RL_SUPER too; beams (Great Qi Cannon, Core Cannon) are RL_SUPER long.
   Also capped at their own rows: Tetsu's Earth Stomp (WAVE_LIFE in projectiles.js), Hohen's Magnum Opus (HO.range). */
const RL_TECH = 438, RL_SUPER = 560, RL_JUG = 500, RL_SHORT = 200;
function rlIn(f, x, R) { return Math.abs(x - f.x) <= R; }
function rlX(f, o, R) { return rlIn(f, o.x, R) ? o.x : clamp(f.x + (Math.sign(o.x - f.x) || f.facing) * (R - RL_SHORT), WALL_L, WALL_R); }
