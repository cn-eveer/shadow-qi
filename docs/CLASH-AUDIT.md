# Technique clash audit (1.7.19)

Every ground technique of every fighter (→ → / ← ← + U/I/J/K, 8 per fighter) against every technique of every fighter (13 x 13 x 8 x 8 = 10,816 match-ups). Both fighters press on the SAME frame, 200 px apart, full meter. Result = who deals damage first.

- **win** = this technique hit first, **lose** = the other hit first, **trade** = both on the same frame, **clash** = 相殺 (dash clash: both held dashes stop and are shoved apart), **none** = nobody was hit (parries, stances, traps, power-ups, gravity wells, whiffs). win % is out of the 104 opposing techniques.
- Totals: first hit by one side 7,829 (72 %, split 3,927 / 3,902 between the two sides), trade 258 (2 %), clash 585 (5 %), none 2,144 (20 %).
- Side check: 61 match-ups give a different result when the fighters swap sides; 16 of them are won by whoever is player 1 from both sides (grabs, counters, armor landing on the same frame as the other blow: player 1's hit is processed first and cancels player 2's move instead of trading). **Update (1.7.19 follow-up):** re-measured on the current build, the real same-frame player-1 wins were 6 strike-vs-grab pairs (all vs Uru's Don: Trunk Seize); a strike now beats a grab on the same frame from either side (`STRIKE_FIRST`, `js/particles-rounds.js`). The counters win from both sides by design; the rest differ by a frame or more (update order), not by the hit check.
- Hohen's golem techniques score ~1 win because the probe does not put the golem in front of him first.
- Probe: `clash_t.js` in the session scratchpad (`__A__` = fighter key, `__G__` = gap), summary `clsum.js`.

### Kuro
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Snake Rising Fang | 32 | 46 | 3 | 17 | 6 | 31 |
| →→I | Dog Cross Fang | 43 | 39 | 12 | 0 | 10 | 41 |
| →→J | Ox Stampede Kick | 40 | 40 | 6 | 13 | 5 | 38 |
| →→K | Dragon Drop Kick | 71 | 11 | 0 | 3 | 19 | 68 |
| ←←U | Sheep Wool Decoy | 44 | 10 | 0 | 0 | 50 | 42 |
| ←←I | Tiger Thunder Ball | 50 | 46 | 4 | 0 | 4 | 48 |
| ←←J | Rat Feint Sweep | 52 | 44 | 1 | 0 | 7 | 50 |
| ←←K | Rabbit Moon Leap | 75 | 5 | 1 | 0 | 23 | 72 |

### Tetsu
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Meteor Fist | 28 | 45 | 0 | 21 | 10 | 27 |
| →→I | Qi Drive Palm | 27 | 43 | 0 | 25 | 9 | 26 |
| →→J | Qi Scoop | 42 | 29 | 8 | 0 | 25 | 40 |
| →→K | Shoulder Charge | 20 | 40 | 0 | 25 | 19 | 19 |
| ←←U | Push Parry | 16 | 31 | 0 | 0 | 57 | 15 |
| ←←I | Qi Wave | 58 | 32 | 6 | 0 | 8 | 56 |
| ←←J | Earth Stomp | 66 | 10 | 10 | 0 | 18 | 63 |
| ←←K | Cyclone Lariat | 83 | 11 | 2 | 0 | 8 | 80 |

### Mei
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Cloud Rush | 32 | 48 | 0 | 21 | 3 | 31 |
| →→I | Long Staff Lunge | 31 | 39 | 2 | 22 | 10 | 30 |
| →→J | Sliding Staff Sweep | 28 | 49 | 1 | 23 | 3 | 27 |
| →→K | Cyclone Cartwheel | 31 | 53 | 1 | 16 | 3 | 30 |
| ←←U | Whirling Guard | 47 | 10 | 0 | 0 | 47 | 45 |
| ←←I | Cloud Somersault | 62 | 9 | 1 | 27 | 5 | 60 |
| ←←J | Back Vault Smash | 48 | 15 | 0 | 0 | 41 | 46 |
| ←←K | Cloud Rising Upper | 56 | 35 | 7 | 0 | 6 | 54 |

### Lyra
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Crystal Shard | 85 | 10 | 4 | 0 | 5 | 82 |
| →→I | Falling Star | 7 | 65 | 0 | 0 | 32 | 7 |
| →→J | Psychic Lift | 2 | 67 | 0 | 0 | 35 | 2 |
| →→K | Spirit Fist | 66 | 22 | 3 | 0 | 13 | 63 |
| ←←U | Gravity Well | 0 | 64 | 0 | 0 | 40 | 0 |
| ←←I | Far Gravity Well | 0 | 68 | 0 | 0 | 36 | 0 |
| ←←J | Rune Seal | 19 | 51 | 0 | 0 | 34 | 18 |
| ←←K | Far Rune Seal | 2 | 67 | 0 | 0 | 35 | 2 |

### Aldric
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Rampart Charge | 35 | 42 | 0 | 25 | 2 | 34 |
| →→I | Judgement Thrust | 71 | 19 | 6 | 0 | 8 | 68 |
| →→J | Crouching Slash | 33 | 52 | 1 | 16 | 2 | 32 |
| →→K | Crusader Leap | 30 | 62 | 1 | 6 | 5 | 29 |
| ←←U | Bulwark Parry | 4 | 27 | 0 | 0 | 73 | 4 |
| ←←I | Riposte Parry | 37 | 27 | 0 | 0 | 40 | 36 |
| ←←J | Aegis | 0 | 68 | 0 | 0 | 36 | 0 |
| ←←K | Rising Parry | 6 | 56 | 0 | 0 | 42 | 6 |

### Kappa
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Claw Frenzy | 37 | 36 | 0 | 26 | 5 | 36 |
| →→I | Water Cannon | 38 | 53 | 1 | 0 | 12 | 37 |
| →→J | Belly Slide | 36 | 34 | 2 | 25 | 7 | 35 |
| →→K | Pounce | 31 | 45 | 0 | 23 | 5 | 30 |
| ←←U | Shell Parry | 21 | 29 | 0 | 0 | 54 | 20 |
| ←←I | Shell Spin Dash | 64 | 25 | 7 | 0 | 8 | 62 |
| ←←J | Shell Guard | 39 | 7 | 0 | 0 | 58 | 38 |
| ←←K | Geyser | 69 | 19 | 3 | 0 | 13 | 66 |

### Jesse
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Fan the Hammer | 59 | 33 | 4 | 0 | 8 | 57 |
| →→I | Quick Draw | 58 | 33 | 5 | 0 | 8 | 56 |
| →→J | Roll Shot | 52 | 40 | 5 | 0 | 7 | 50 |
| →→K | Jump Shot | 39 | 6 | 0 | 0 | 59 | 38 |
| ←←U | Dynamite | 35 | 63 | 0 | 0 | 6 | 34 |
| ←←I | Make 'em Dance | 55 | 36 | 8 | 0 | 5 | 53 |
| ←←J | Backflip Shot | 47 | 8 | 0 | 0 | 49 | 45 |
| ←←K | Showdown | 41 | 21 | 0 | 0 | 42 | 39 |

### Tanaka
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Paper Cut Dash | 56 | 31 | 7 | 7 | 3 | 54 |
| →→I | Briefcase Smash | 69 | 20 | 5 | 5 | 5 | 66 |
| →→J | Wet Floor Slide | 37 | 34 | 3 | 25 | 5 | 36 |
| →→K | Rush Hour Kick | 73 | 17 | 4 | 5 | 5 | 70 |
| ←←U | Bow Parry | 20 | 34 | 0 | 0 | 50 | 19 |
| ←←I | Angel Possession | 0 | 65 | 0 | 0 | 39 | 0 |
| ←←J | Rebuttal Rush | 26 | 38 | 0 | 0 | 40 | 25 |
| ←←K | Devil Possession | 0 | 69 | 0 | 0 | 35 | 0 |

### Hohen
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Order: Shield Bash | 1 | 68 | 0 | 0 | 35 | 1 |
| →→I | Order: Tackle | 3 | 66 | 0 | 0 | 35 | 3 |
| →→J | Stone Lob | 38 | 54 | 1 | 0 | 11 | 37 |
| →→K | Trap Stone | 31 | 61 | 1 | 0 | 11 | 30 |
| ←←U | Gem Shot | 60 | 29 | 6 | 0 | 9 | 58 |
| ←←I | Elbow Drive | 60 | 25 | 2 | 0 | 17 | 58 |
| ←←J | Golem Thrust | 1 | 66 | 0 | 0 | 37 | 1 |
| ←←K | Bedrock Stride | 1 | 66 | 0 | 0 | 37 | 1 |

### Kagura
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Second Form: Drawn Fire | 54 | 36 | 9 | 1 | 4 | 52 |
| →→I | Third Form: Layered Flames | 31 | 44 | 1 | 23 | 5 | 30 |
| →→J | Fourth Form: Creeping Fire | 37 | 40 | 0 | 25 | 2 | 36 |
| →→K | Fifth Form: Fire Pillar | 28 | 39 | 3 | 22 | 12 | 27 |
| ←←U | Sixth Form: Lantern Return | 31 | 32 | 0 | 0 | 41 | 30 |
| ←←I | Seventh Form: Bonfire Moon | 36 | 34 | 3 | 22 | 9 | 35 |
| ←←J | Eighth Form: Chasing Ember | 25 | 40 | 0 | 0 | 39 | 24 |
| ←←K | Ninth Form: Leaping Spark | 43 | 49 | 6 | 1 | 5 | 41 |

### Mirai
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Jet Knuckle | 33 | 39 | 2 | 25 | 5 | 32 |
| →→I | Gatling Nail | 32 | 41 | 2 | 25 | 4 | 31 |
| →→J | Rocket Kick | 36 | 40 | 1 | 23 | 4 | 35 |
| →→K | Jet Charge | 42 | 35 | 0 | 25 | 2 | 40 |
| ←←U | Holo Shield | 24 | 31 | 0 | 0 | 49 | 23 |
| ←←I | Typhoon Core | 45 | 52 | 5 | 0 | 2 | 43 |
| ←←J | Drone Launcher | 67 | 26 | 3 | 0 | 8 | 64 |
| ←←K | Propeller Kick | 25 | 27 | 8 | 17 | 27 | 24 |

### Uru
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Don: Stampede Carry | 46 | 50 | 3 | 0 | 5 | 44 |
| →→I | Sora: Orbit Dive | 61 | 29 | 6 | 0 | 8 | 59 |
| →→J | Garu: Bounding Bite | 70 | 19 | 7 | 0 | 8 | 67 |
| →→K | Garu: Wall Pounce | 69 | 21 | 6 | 0 | 8 | 66 |
| ←←U | Don: Wall Counter | 37 | 29 | 0 | 0 | 38 | 36 |
| ←←I | Sora: Sky Talon | 43 | 39 | 5 | 0 | 17 | 41 |
| ←←J | Don: Trunk Seize | 60 | 31 | 1 | 0 | 12 | 58 |
| ←←K | Sora: Eagle Drop | 26 | 63 | 5 | 0 | 10 | 25 |

### Miles
| cmd | technique | win | lose | trade | clash | none | win % |
|---|---|---|---|---|---|---|---|
| →→U | Flicker Step | 0 | 37 | 0 | 0 | 67 | 0 |
| →→I | Cutting Line | 61 | 25 | 11 | 0 | 7 | 59 |
| →→J | Low Pass | 64 | 24 | 9 | 0 | 7 | 62 |
| →→K | Straight Line | 62 | 25 | 9 | 0 | 8 | 60 |
| ←←U | Wall Kick Dash | 0 | 67 | 0 | 0 | 37 | 0 |
| ←←I | Vertical Liner | 18 | 41 | 5 | 0 | 40 | 17 |
| ←←J | Sky Run | 0 | 9 | 0 | 0 | 95 | 0 |
| ←←K | Charge Dash | 45 | 50 | 4 | 0 | 5 | 43 |
