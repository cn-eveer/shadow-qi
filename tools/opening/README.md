# Sound of the opening film
`sound2.py` (uses the helpers of `sound.py`) reads `ev.json` (when each sound happens, seconds of the film; made from `ev.txt`, which is in story time) and writes `mix.wav`.
Needs numpy, ffmpeg, `fluidsynth` and `fluid-soundfont-gm`. Run it in a copy of this folder, then
`ffmpeg -i mix.wav -c:a libmp3lame -b:a 128k assets/opening.mp3`.
The picture is `js/opening-film.js`. If the film's timing changes, `ev.json` must be updated too.

# The scene "The Uninvited" (Casey and Leo, 1.8.6)
`uninvited.py OLD.mp3 OUT.wav` (uses the helpers of `sound.py` and `sound2.py`, not `ev.json`) writes the 60 seconds between the last relay fight and the title and joins them to the old track: the old recording runs untouched up to the first guitar chord, is cut dead there, and goes on from its final chord at the new title.
`OLD.mp3` is the track WITHOUT the scene (73.0 s: `python3 sound2.py` as above, or `git show e1dce13:assets/opening.mp3`), never the finished one. Run it in a copy of this folder, then
`ffmpeg -i OUT.wav -c:a libmp3lame -b:a 128k assets/opening.mp3`.
Everything is counted in beats of 0.4 s from that chord (`ub(n)` in `js/opening-film.js`, `tb(n)` here; beat 149 = the title; the shots start on `AA` Casey's combo (five blows, one instrument each), `SP` his LIVE Concert (three pushes and the last chord, `PUSH` in the film), `LL` Leo walks in, `BB` his fight with bare hands (20 contacts, 9 in the air), `UG` the dragon, `DD` the two together (21 contacts: Aldric and Kagura, then Mei and Mirai in the air; `AIR` is the dragon's road, `neck` where he stands on it, `uCam` the camera that follows the fights), `PW` / `FL` power-up and flight, `CC` side by side, `ED` everybody: the same names in both files; every blow in the picture has its own stroke in the music). If the scene's timing changes, change both; `SCENE`, `TITLE` and `OLDTITLE` at the top are the film's seconds (`ev.json` stays the old film without the scene).

# Sounds of the fights
`fight.py` (uses `sound.py` and `sound2.py`) writes `fight.wav` and `fight.json`. Run it in a copy of this folder, then
`ffmpeg -i fight.wav -ac 1 -c:a libmp3lame -b:a 80k assets/fight.mp3`, and put the contents of `fight.json` in `FS_MAP` of `js/fight-sounds.js` (the two always change together).
