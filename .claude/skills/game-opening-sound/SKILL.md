---
name: game-opening-sound
description: Plan, build and check sound effects and background music for a Shadow x Qi opening film, trailer, title screen or cutscene. Use when the owner asks for sound, SE, BGM, music, audio, "make it feel heavier", or when a film is silent, every hit sounds the same, or the music ignores the picture. Covers the cue sheet, the music arc, one sound identity per fighter, mixing, Web Audio rules and an audio check script.
---

# Sound and music for an opening

Picture first, then sound: lock the edit, read the real hit times from the film, then write a cue sheet. Never compose before the cue sheet exists.

## 1. Think (before any code)
Answer these in one line each:
1. **What should the viewer feel** at the start, the middle and the end? Name three different feelings.
2. **What is the one moment** everybody remembers? It gets the biggest sound, and a near-silence just before it.
3. **What is the hook?** A motif of 3-5 notes, singable, heard at least three times: hinted early, broken in the middle, complete on the title.
4. **Where is it quiet?** Mark at least two rests. Without quiet, nothing is loud.
5. **Who is on screen?** Every fighter needs a sound you can recognise with your eyes shut.

## 2. Cue sheet
One row per scene: `time | picture | feeling | music | effects | what drops out`. Take times from the film, not from memory. The current film's sheet is in `references/relay-opening.md`.

## 3. Music
- **Arc:** call -> groove -> variation -> breather -> threat -> release -> gather -> final hit -> title. Energy must rise AND fall.
- **Tempo:** choose it from the cuts. Move cuts by a few frames onto the beat where possible; otherwise let a fill land on the cut. Slow motion does not slow the music: drop the drums and hold one note.
- **Scale:** Japanese colour from the in scale (D Eb G A Bb) or the yo scale (D E G A B). Use one main colour; borrow another only for a fighter from elsewhere.
- **Change one thing per scene** (instrument, register, drum pattern), keep the pulse. A new song per scene sounds like channel surfing.
- **Final hit:** cut all music 0.2-0.4 s before it, then hit, then let the tail ring into the title chord.
- Original melody only. Other games and films are a "feel" reference: never copy a tune, a jingle or a sample.

## 4. Effects
A blow has layers; build each from up to four:

| Layer | Length | Job |
|---|---|---|
| Whoosh | 80-200 ms BEFORE contact | tells the ear it is coming |
| Crack | 5-30 ms at contact | sharpness, readable on a phone |
| Body | 80-250 ms, 60-200 Hz | weight |
| Tail | 0.3-2 s | place, material, power |

- Weight 1 = whoosh + crack. Weight 2 = add body. Weight 3 = all four, and the music ducks.
- Match the material: steel rings, wood knocks, stone grinds and crumbles, water plops, cloth flaps.
- Vary repeats: pitch +-6 %, level +-2 dB, never the same sample twice in a row.
- At most three effects at once. When more happen, keep the one the camera looks at.
- Pan by screen position (+-0.6 at most). Off-screen sound may announce the next fighter.
- Silence also counts: a bow, a gift or a held look is stronger with only wind and one small sound.

## 5. Fighter identities
Material plus one short gesture; reuse it at the name card, at the special and in the finale. The table is in `references/relay-opening.md`. A new fighter gets a sound no one else has.

## 6. Build (Web Audio)
- Everything is synthesised; no sound files, so no licences. Reuse the ideas in `js/audio.js` (compressor -> limiter chain, hall reverb send, saturation, `boom`, `brass`, `choirNote`).
- Three buses: music, effects, voice/ambience, each with a gain, into compressor and limiter.
- Drive every sound from the FILM clock, scheduled 0.1-0.2 s ahead on `ac.currentTime`; do not start sounds from draw code. Pause, replay, skip and a hidden tab must stop or re-sync everything.
- Sound starts only after a tap (browser rule). Provide on/off and remember to `resume()`.
- Ramp every start and stop (3-10 ms) or it clicks. Filter white noise; raw noise sounds like a broken radio.
- Limit voices (about 24) and stop nodes when they end; phones stutter.

## 7. Mix targets
Peak at or under -1 dBFS; loudest scene 6-10 dB above the quietest; effects 3-6 dB above music on weight 3. Phone speakers lose everything under about 150 Hz: give each low hit a mid-range partner.

## 8. Check
1. Render offline (`OfflineAudioContext`) to a WAV, then `python3 scripts/wav-check.py film.wav [hit times…]`: peak, clipping, loudness per second, long silences, and whether each hit really rises above what came before it.
2. Compare hit times with the film's own list: within 1 frame early, 2 frames late.
3. Claude cannot hear. Say so: report the numbers, and ask the owner to judge the feel on a phone and on headphones.
4. For a new direction, let the owner choose between 2-3 short versions (10-15 s) before scoring the whole film.
