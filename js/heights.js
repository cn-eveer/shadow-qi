'use strict';
/* ================= attack heights ================= */
// Every technique has ONE height — high, mid or low — and it never changes: not with the frame of the swing it lands on, not with how big
// the fighter it hits is, not with the distance. This table is where it's written down: fighter → the technique's name (the name in the
// training frame data and the move list) → its height, with the command it comes from. The game reads nothing else (see fixedHeight).
//   high  passes over a crouching fighter; a standing guard stops it
//   mid   (1.7.14: a body-height blow, 上段 type 2) a standing OR a crouching guard stops it; a crouching fighter doesn't duck it
//   ovh   the real 中段: a standing guard stops it, a crouching guard doesn't; it passes no duck
//   low   a crouching guard stops it; a standing one doesn't; it can be jumped over
// To change a technique's height, change it here. A technique that isn't listed (there should be none) is worked out from its hitbox the
// first time it lands and then kept — HEIGHTS_LATE says which, so it can be added.
const HEIGHTS = {
  ninja: { // Kuro 影の忍者
    'Kunai Slash': 'mid', // I
    'Light Kick': 'low', // J
    'Crescent Kick': 'low', // K
    'Light Punch': 'high', // U
    'Sweep Slash': 'low', // J, J
    'Shadow Snap Kick': 'mid', // J, K
    'Moonrise Kunai': 'low', // U, I
    'Crescent Moon Drop': 'low', // U, K
    'Reverse Slash': 'high', // U, U, U
    'Shadow Step': 'low', // U, U, U, U
    'Uppercut Launcher': 'high', // ↓ + I
    'Low Kick': 'low', // ↓ + J
    'Sweep': 'low', // ↓ + K
    'Low Punch': 'mid', // ↓ + U
    'Lightning Ball': 'mid', // ← ← + I
    'Rat Feint Sweep': 'low', 'Rat Low Sweep': 'low', 'Rat Heel Drop': 'high', // ← ← + J (J: low; K: an overhead)
    'Rabbit Moon Leap': 'ovh', // ← ← + K (1.8.9: 中段, it comes down on a crouch too)
    'Fire Breath': 'high', // ← ← + U
    'Full Moon Tempest': 'high', // ← → + I
    'Moon Tempest': 'high', // ← → + U
    'Dog Cross Fang': 'mid', // → → + I
    'Shadow Clone': 'high', // → → + J
    'Sky Drop Kick': 'high', // → → + K
    'Shadow Charge Upper': 'low', // → → + U
    'Drop Slide': 'low', // → → + K, J
    'Turnaround Kick': 'mid', // → → + K, K
    'Shadow Leap': 'low', // → → + U, I
    'Shadow Slide': 'low', // → → + U, J
    'Shadow Roundhouse': 'mid', // → → + U, K
    'Shadow Strike': 'mid', // → → + U, U
    'Shadow Meteor': 'low', // jump, ↓ + K
    'Kunai Dive': 'low', // jump, ↓ + U
    'Shadow Clone Rise': 'low', // I (in a juggle)
    'Shadow Slash': 'high', // K (in a juggle)
    'Rising Kunai Slash': 'high', // U (in a juggle)
    'Fire Spout': 'low', // ← ← + U (in a juggle)
    'Air Iai': 'high', // → → + I (in a juggle)
    'Clone Relay': 'high', // → → + J (in a juggle)
    'Air Kunai Slash': 'high', // follow-up or combo hit
    'Lightning Rain': 'high', // follow-up or combo hit
    'Shadow Upper': 'high', // follow-up or combo hit
    'Twin Kunai': 'high', // follow-up or combo hit
  },
  brawler: { // Tetsu 格闘家
    'Qi Palm': 'mid', // I
    'Light Kick': 'low', // J
    'Axe Kick': 'ovh', // K (1.7.14: a heel from above is a 中段)
    'Crescent Heel (overhead)': 'ovh', // K, K (中段)
    'Light Punch': 'high', // U
    'Low Kick': 'low', // J, J
    'Crescent High Kick': 'high', // J, K
    'Ascending Dragon': 'low', // U, I
    'Mountain Splitter': 'high', // U, K
    'Qi Straight': 'high', // U, U
    'Body Blow': 'mid', // U, U, U
    'Elbow Smash': 'high', // U, U, U, U
    'Rising Fist': 'mid', // ↓ + I
    'Sweep': 'low', // ↓ + K
    'Low Punch': 'mid', // ↓ + U
    'Earth Stomp': 'low', // ← ← + J
    'Cyclone Lariat': 'mid', // ← ← + K
    'Qi Blast': 'mid', // ← → + U
    'Crouching Upper': 'mid', // → → + I
    'Qi Sweep': 'low', // → → + J
    'Shoulder Charge': 'mid', // → → + K
    'Meteor Fist': 'ovh', // → → + U (an overhead: 頭上段)
    'Air Cyclone': 'high', // ← ← ↓ + K
    'Qi Spiral': 'low', // ← ← ↓ + U
    'Qi Geyser': 'low', // → → ↓ + I
    'Shoulder Rocket': 'low', // → → ↓ + K
    'Hammer Spike': 'low', // → → ↓ + U
    'Meteor Knee': 'low', // jump, ↓ + K
    'Meteor Elbow': 'low', // jump, ↓ + U
    'Qi Cannon': 'low', // super
    'Qi Geyser Palm': 'low', // I (in a juggle)
    'Thunder Palms': 'high', // K (in a juggle)
    'Twin Palm Lift': 'high', // U (in a juggle)
    'Air Elbow': 'high', // follow-up or combo hit
    'Air Hammer Fist': 'mid', // follow-up or combo hit
    'Air Palm': 'high', // follow-up or combo hit
    'Counter Kick': 'high', // follow-up or combo hit
    'Falling Mountain': 'high', // follow-up or combo hit
    'Hammer Fist': 'high', // follow-up or combo hit
  },
  staff: { // Mei 孫悟空
    'Staff Sweep': 'high', // I
    'Low Thrust': 'low', // J
    'Round Swing': 'mid', // K
    'Staff Thrust': 'mid', // U
    'Staff Jab': 'mid', // J, J
    'Floor Sweep': 'low', // J, K
    'Cloud Launcher': 'low', // U, I
    'Golden Cudgel Crash': 'low', // U, K
    'Twin Thrust': 'mid', // U, U
    'Low Staff Twirl': 'low', // U, U, U
    'Low Spin Sweep': 'low', // U, U, U, U
    'Rising Staff': 'low', // ↓ + I
    'Crouch Staff Poke': 'low', // ↓ + J
    'Staff Floor Sweep': 'low', // ↓ + K
    'Low Punch': 'mid', // ↓ + U
    'Cloud Somersault': 'high', // ← ← + I
    'Back Vault Smash': 'low', // ← ← + J
    'Monkey Feint': 'mid', // ← ← + K
    'Staff Windmill': 'mid', // ← ← + U
    'Staff Whirlwind': 'high', // ← → + I
    'Staff Boomerang': 'mid', // ← → + U
    'Pole Vault Smash': 'low', // → → + I
    'Pole Spin Kick': 'mid', // → → + J
    'Sweeping Staff': 'low', // → → + K
    'Extending Staff': 'mid', // → → + U
    'Rush: Overhead Crash': 'low', // → → + J, I
    'Rush: Low Sweep': 'low', // → → + J, J
    'Rush: Spinning Finish': 'mid', // → → + J, K
    'Rush: Staff Thrust': 'mid', // → → + J, U
    'Dance: Vault Strike': 'high', // → → + K, I
    'Dance: Second Sweep': 'low', // → → + K, J
    'Dance: Pole Slam': 'mid', // → → + K, K
    'Dance: Rising Poke': 'high', // → → + K, U
    'Cloud Chase': 'high', // ← ← ↓ + I
    'Rising Windmill': 'high', // ← ← ↓ + U
    'Vault Spike': 'low', // → → ↓ + I
    'Pole Rocket Kick': 'high', // → → ↓ + J
    'Staff Lift': 'mid', // → → ↓ + U
    'Staff Meteor': 'low', // jump, ↓ + K
    'Staff Pogo Strike': 'low', // jump, ↓ + U
    'Great Sage Pillar': 'low', // super
    'Pinwheel Rise': 'low', // I (in a juggle)
    'Cloud Staff Smash': 'high', // K (in a juggle)
    'Staff Jab Lift': 'high', // U (in a juggle)
    'Air Staff Jab': 'high', // follow-up or combo hit
    'Falling Staff': 'low', // follow-up or combo hit
    'Pole Upper': 'high', // follow-up or combo hit
    'Staff Swing Lift': 'high', // follow-up or combo hit
  },
  psychic: { // Lyra
    'Glyph Burst': 'high', // I
    'Floor Glyph': 'low', // J
    'Gravity Well': 'low', // K
    'Ripple': 'high', // U
    'Crystal Ascension': 'low', // U, I
    'Constellation Burst': 'low', // U, K
    'Glyph Spark': 'high', // U, U
    'Floor Glyph 2': 'low', // J, U, J
    'Glyph Trip': 'low', // J, U, K
    'Crystal Needle': 'high', // U, U, U, U
    'Floor Rune': 'low', // U, U, U, U
    'Ground Burst': 'high', // ↓ + I
    'Crouch Floor Glyph': 'low', // ↓ + J
    'Triple Ray': 'high', // ← ← + I
    'Orb Ray': 'mid', // ← ← + U
    'Falling Star': 'low', // → → + I
    'Psychic Lift': 'mid', // → → + J (1.7.22: 上段（胴）)
    'Spirit Fist': 'high', // → → + K
    'Crystal Shard': 'low', // → → + U
    'Levitate': 'low', // → → ↓ + J
    'Spirit Fist Burst': 'high', // → → ↓ + K
    'Air Glyph Drop': 'mid', /* (1.8.4: the circle opens at the feet: it meets a crouching body too) */ // jump, J
    'Psy Meteor': 'low', // jump, ↓ + K
    'Crystal Dive': 'low', // jump, ↓ + U
    'Trinity Burst': 'high', // K (in a juggle)
    'Rune Burst': 'high', // U (in a juggle)
    'Crystal Meteor': 'low', // follow-up or combo hit
    'Long Orb': 'mid', // follow-up or combo hit
    'Rune Chain': 'high', // follow-up or combo hit
    'Strong Orb': 'mid', // follow-up or combo hit
  },
  paladin: { // Aldric 聖騎士
    'Heavy Cleave': 'high', // I
    'Low Cut': 'low', // J
    'Heavy Thrust': 'mid', // K
    'Shield Punch': 'mid', // U
    'Low Cut 2': 'low', // J, J
    'Shield Sweep': 'low', // J, K
    "Heaven's Rise": 'low', // U, I
    'Bulwark Breaker': 'mid', // U, K
    'Shield Bash': 'mid', // U, U
    'Overhead Cleave': 'ovh', // U, U, U, U (中段)
    'Rising Slash': 'mid', // U, U, U
    'Rising Blade': 'high', // ↓ + I
    'Crouch Sword Poke': 'low', // ↓ + J
    'Shield Trip': 'low', // ↓ + K
    'Crouch Shield Jab': 'low', // ↓ + U
    'Judgement Thrust': 'low', // → → + I
    'Crouching Slash': 'low', // → → + J
    'Floor Breaker': 'low', // ← ← + K
    'Crusader Leap': 'low', // → → + K
    'Rampart Charge': 'mid', // → → + U
    'Rampart Slam': 'mid', // → → + U
    'Air Slash': 'high', // jump, I
    'Air Shield Drop': 'high', // jump, K
    'Plunging Sword': 'low', // jump, ↓ + K
    'Shield Dive': 'low', // jump, ↓ + U
    'Sanctuary': 'low', // super
    'Ascension': 'low', // I (in a juggle)
    'Cross of Judgement': 'high', // K (in a juggle)
    'Shield Lift': 'mid', // U (in a juggle)
    'Low Cleave': 'low', // follow-up or combo hit
    'Riposte': 'mid', // follow-up or combo hit
    'Rising Cleave': 'high', // follow-up or combo hit
    'Rising Strike': 'low', // follow-up or combo hit
    'Sword Lift': 'high', // follow-up or combo hit
  },
  kappa: { // Kappa
    'Rending Claws': 'high', // I
    'Sumo Toss': 'low', // J
    'Whirlpool Toss': 'low', // K
    'Claw Swipe': 'high', // U
    'Geyser': 'low', // U, I
    'Whirlpool Rake': 'mid', // U, K
    'Backhand Claw': 'mid', // U, U
    'Ankle Bite': 'low', // U, U, U
    'Upward Rake': 'low', // ↓ + I
    'Belly Dive': 'low', // ↓ + J
    'Swimming Dive': 'low', // ↓ + K
    'Dive Jab': 'low', // ↓ + U
    'Riptide': 'low', // ← ← + K
    'Water Bubble': 'high', // ← ← + U
    'Water Cannon': 'mid', // → → + I
    'Pounce': 'low', // → → + J
    'Claw Frenzy': 'mid', // → → + K
    'Plate Throw': 'high', // → → + U
    'Water Drop': 'high', // jump, K
    'Belly Flop': 'low', // jump, ↓ + K
    'Claw Dive': 'low', // jump, ↓ + U
    'Geyser Hop': 'low', // I (in a juggle)
    'Shell Cannonball': 'high', // K (in a juggle)
    'Rake Lift': 'high', // U (in a juggle)
    'Air Rake': 'high', // follow-up or combo hit
    'Air Rending Claws': 'high', // follow-up or combo hit
    'Beak Peck': 'high', // follow-up or combo hit
    'Diving Claws': 'high', // follow-up or combo hit
    'Rain Claws': 'high', // follow-up or combo hit
    'Surfacing Rake': 'low', // follow-up or combo hit
    'Tail Sweep': 'low', // follow-up or combo hit
  },
  gunman: { // Jesse ガンマン
    'Twin Shot': 'high', // I
    'Low Shot': 'low', // J
    'Heavy Shot': 'high', // K
    'Hip Shot': 'high', // U
    'Low Shot 2': 'low', // J, J
    'Ground Shot': 'low', // J, K
    'Ricochet Launcher': 'low', // U, I
    'Hammer Fan Finale': 'high', // U, K
    'Second Shot': 'high', // U, U
    'Cross Draw': 'mid', // U, U, U
    'Spin Shot': 'high', // U, U, U, U
    'Sky Shot': 'low', // ↓ + I
    'Crouch Shot': 'low', // ↓ + J
    "Make 'em Dance": 'low', // ← ← + I
    'Backflip Shot': 'mid', // ← ← + J
    'Dynamite': 'low', // ← ← + U
    'Double Heavy Shot': 'high', // ← → + K
    'Quick Draw': 'high', // → → + I
    'Roll Shot': 'high', // → → + J
    'Jump Shot': 'mid', // → → + K
    'Fan the Hammer': 'high', // → → + U
    'Air Twin Shot': 'high', // jump, I
    'Air Double Shot': 'high', // jump, K
    'Dive Shot': 'low', // jump, ↓ + K
    'Rain of Lead': 'low', // jump, ↓ + U
    'High Noon': 'low', // super
    'Coin Shot': 'mid', // I (in a juggle)
    'Six-Shooter Finale': 'high', // K (in a juggle)
    'Juggle Shot': 'mid', // U (in a juggle)
    'Air Shot': 'high', // follow-up or combo hit
    'Draw!': 'low', // follow-up or combo hit
    'Twin Juggle Shot': 'high', // follow-up or combo hit
  },
  salary: { // Tanaka 会社員
    'Briefcase Swing': 'high', // I
    'Light Kick': 'low', // J
    'Shove and Run': 'mid', // K
    'Light Punch': 'mid', // U
    'Shin Kick': 'low', // J, J
    'Briefcase Sweep': 'low', // J, K
    'Promotion Uppercut': 'low', // U, I
    'Deadline Dash': 'mid', // U, K
    'Necktie Whip': 'high', // U, U, U
    'Shoulder Bump': 'mid', // U, U, U, U
    'Uppercut Launcher': 'low', // ↓ + I
    'Stapler Toss': 'mid', // ↓ + J
    'Briefcase Trip': 'low', // ↓ + K
    'Pen Throw': 'mid', // ↓ + U
    'Dogeza Uppercut': 'low', // ← ← + J
    'Hot Coffee': 'high', // ← ← + U
    'Briefcase Smash': 'high', // → → + I
    'Rush Hour Kick': 'low', // → → + J
    'Sliding Dogeza': 'low', // → → + K
    'Business Card': 'high', // → → + U
    'Spilled Coffee': 'low', // ← ← ↓ + J
    'Wet Floor Slide': 'low', // → → ↓ + J
    'Mug Drop': 'low', // jump, I
    'Meteor Knee': 'low', // jump, ↓ + K
    'Briefcase Drop': 'low', // jump, ↓ + U
    'Ultimate Dogeza': 'low', // super
    'Elevator Uppercut': 'low', // I (in a juggle)
    'Hellclaw': 'mid', // I (devil)
    'Holy Palm': 'mid', // I (angel)
    'Tail Flick': 'high', // J (devil)
    'Paperwork Storm': 'high', // K (in a juggle)
    'Tail Crack': 'high', // K (devil)
    'Wing Kick': 'low', // K (angel)
    'Briefcase Lift': 'high', // U (in a juggle)
    'Devil Swipe': 'mid', // U (devil)
    'Light Jab': 'mid', // U (angel)
    'Feather Kick': 'low', // J, J (angel)
    'Low Talon': 'low', // J, J (devil)
    'Halo Sweep': 'low', // J, K (angel)
    'Tail Sweep': 'low', // J, K (devil)
    'Halo Ascension': 'low', // U, I (angel)
    'Hellgate Upper': 'low', // U, I (devil)
    'Infernal Tail Lash': 'mid', // U, K (devil)
    'Wing Slap': 'high', // U, U (angel)
    'Halo Chop': 'high', // U, U, U (angel)
    'Horn Butt': 'high', // U, U, U (devil)
    'Halo Skim': 'high', // ↓ + J (angel)
    'Low Tail Flick': 'low', // ↓ + J (devil)
    'Feather Sweep': 'low', // ↓ + K (angel)
    'Feather Shot': 'mid', // ↓ + U (angel)
    'Hellfire Spit': 'mid', // ↓ + U (devil)
    'Heaven’s Gaze': 'high', // ← ← + J (angel)
    'Humble Gaze': 'low', // ← ← + J (angel)
    'Tail Hammer': 'low', // ← ← + J (devil)
    'Tail Whip': 'high', // ← ← + J (devil)
    'Soul Drain': 'high', // ← ← + K (devil)
    'Halo Fist': 'high', // → → + I (angel)
    'Savage Maul': 'mid', // → → + I (devil)
    'Angel Glide': 'high', // → → + J (angel)
    'Tail Lash': 'high', // → → + J (devil)
    'Holy Ascension': 'low', // → → + K (angel)
    'Tail Hook': 'low', // → → + K (devil)
    'Beast Lunge': 'mid', // → → + U (devil)
    'Divine Jab': 'high', // → → + U (angel)
    'Feint Sweep': 'low', // ← ← ↓ + K (devil)
    'Hell Chain': 'mid', // ← ← → + J (devil)
    'Ascending Gaze': 'high', // ← ← ↑ + J (angel)
    'Feint Hammer': 'low', // ← ← ↑ + K (devil)
    'Hell Crawl': 'low', // → → ↓ + J (devil)
    'Feather Dive': 'low', // jump, ↓ + U (angel)
    'Hellfire Drop': 'low', // jump, ↓ + U (devil)
    "Heaven's Gate": 'low', // super (angel)
    'Hellish Frenzy': 'mid', // super (devil)
    'Air Briefcase': 'high', // follow-up or combo hit
    'Air Feather': 'high', // follow-up or combo hit
    'Air Hellclaw': 'high', // follow-up or combo hit
    'Brimstone Rise': 'low', // follow-up or combo hit
    'Claw Lift': 'high', // follow-up or combo hit
    'Feather Ascension': 'low', // follow-up or combo hit
    'Feather Lift': 'high', // follow-up or combo hit
    'Gotcha!': 'mid', // follow-up or combo hit
    'Halo Kick': 'high', // follow-up or combo hit
    'Hellfire Kick': 'high', // follow-up or combo hit
    'Overtime Upper': 'high', // follow-up or combo hit
    'Wing Strike': 'high', // follow-up or combo hit
  },
  alchemist: { // Hohen 錬金術師
    'Golem Grab': 'mid', // I
    'Golem Thrust': 'mid', // J
    'Golem Backhand': 'high', // K
    'Golem Jab': 'mid', // U
    'Stone Knuckle': 'high', // U, J
    'Stone Throw': 'mid', // U, J
    'Heavy Stone': 'mid', // U, K
    'Stone Blow': 'mid', // U, U, J
    'Golem Hammer': 'high', // U, U, U
    'Golem Body Punch': 'mid', // ↓ + U
    'Bedrock Burst': 'low', // ← ← + K
    'Great Stone': 'mid', // ← → + K
    'Desperate Charge': 'mid', // ↓ + P + K
    'Falling Boulder': 'mid', // → → + I (in the air)
    'Gem Drop': 'mid', // ← ← + K (in the air)
    'Transmute Palm': 'mid', // ← → + I (a spike of rock under them)
    'Stone Sweep': 'low', // ← → + J
    'Elbow Drive': 'mid', // ← ← + I
    'Gem Shot': 'mid', // ← ← + U
    'Golem Hook': 'high', // ← → + J, U
    'Golem Tackle': 'mid', // → → + I
    'Stone Lob': 'low', // → → + J
    'Trap Stone': 'low', // → → + K
    'Golem Shield Bash': 'mid', // → → + U
    'Stone Volley': 'high', // → → ↑ + K
    'Meteor Knee': 'low', // jump, ↓ + K
    'Falling Stone': 'low', // jump, ↓ + U
    'Magnum Opus': 'mid', // super
    'Stone Pillar': 'low', // I (in a juggle)
    'Stone Comet': 'high', // K (in a juggle)
    'Air Smash': 'high', // → → ↑ + J (in a juggle)
    'Boulder Crash': 'low', // follow-up or combo hit
    'Boulder Toss': 'low', // follow-up or combo hit
    'Core Beam': 'mid', // follow-up or combo hit
    'Core Burst': 'low', // follow-up or combo hit
    'Core Cannon': 'mid', // the armour's Lv2 / Lv3 beam, out of his belly: guardable standing
    'Core Geyser': 'low', // follow-up or combo hit
    'Golem Heave': 'low', // follow-up or combo hit
    'Golem Meteor': 'high', // follow-up or combo hit
    'Golem Rising Jab': 'mid', // follow-up or combo hit
    'Golem Uppercut': 'mid', // follow-up or combo hit
    'Overhand Smash': 'high', // follow-up or combo hit
    'Pillar Spike': 'low', // follow-up or combo hit
    'Pillar Upper': 'low', // follow-up or combo hit
    'Rock Eruption': 'low', // follow-up or combo hit
    'Rock Sweep': 'low', // follow-up or combo hit
    'Rolling Boulder': 'low', // follow-up or combo hit
    'Rubble Wave': 'low', // follow-up or combo hit
    'Stone Arm': 'low', // follow-up or combo hit
    'Stone Jab': 'high', // follow-up or combo hit
    'Stone Lift': 'high', // follow-up or combo hit
    'Stone Spiral': 'mid', // follow-up or combo hit
    'Stone Straight': 'high', // follow-up or combo hit
  },
};
// Hits whose height is part of the technique's design, one hit to the next (a super's mid, then low, then overhead waves): not in the table
const HEIGHT_BY_HIT = { ninja: ['Shadow Army'], psychic: ['Crystal Storm'] };
const HEIGHTS_LATE = []; // (labels hit that the table doesn't list: kept as first worked out, so a test can say which to add)
const HEIGHTS_NOW = {}, HEIGHTS_SET = { 'psychic|Sky Fist': 'mid' }; // (worked out in this match / said here because the box alone could read as a low; not in the table: its box must stay tall, it is an anti-air)
function heightOfLabel(key, label) { const t = HEIGHTS[key]; return t && label ? t[label] : undefined; }
// The one height of a blow: from the table (by the blow's own name, then by the technique it came out of).
function fixedHeight(a, h, hb, d) { const r = fixedHeight0(a, h, hb, d); return h && h.proj && r === 'high' ? 'mid' : r; } // (a shot is never a high: 中段)
function fixedHeight0(a, h, hb, d) {
  const k = a && a.key, ml = a && a.move && a.move.label;
  if (!k) return h.height;
  const by = HEIGHT_BY_HIT[k]; if (by && (by.includes(h.label) || (!h.label && by.includes(ml)))) return h.height; // (a super that mixes heights: each hit says its own, or its box does)
  const t = heightOfLabel(k, h.label) || (!h.label && heightOfLabel(k, ml)) || undefined;
  if (t) return t;
  const label = h.label || ml;
  if (label && HEIGHTS_SET[k + '|' + label]) return HEIGHTS_SET[k + '|' + label];
  if (!label || !hb) return h.height;
  if (HEIGHTS_NOW[k + '|' + label]) return HEIGHTS_NOW[k + '|' + label];
  const first = heightTag(h, hb, d);
  HEIGHTS_NOW[k + '|' + label] = first; HEIGHTS_LATE.push(k + ': ' + label + ' = ' + first); // (1.8.8: for this match only, never into the table: js/draw-pure.js)
  return first;
}
