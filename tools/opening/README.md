# Sound of the opening film
`sound2.py` (uses the helpers of `sound.py`) reads `ev.json` (when each sound happens, seconds of the film; made from `ev.txt`, which is in story time) and writes `mix.wav`.
Needs numpy, ffmpeg, `fluidsynth` and `fluid-soundfont-gm`. Run it in a copy of this folder, then
`ffmpeg -i mix.wav -c:a libmp3lame -b:a 128k assets/opening.mp3`.
The picture is `js/opening-film.js`. If the film's timing changes, `ev.json` must be updated too.

# Sounds of the fights
`fight.py` (uses `sound.py` and `sound2.py`) writes `fight.wav` and `fight.json`. Run it in a copy of this folder, then
`ffmpeg -i fight.wav -ac 1 -c:a libmp3lame -b:a 80k assets/fight.mp3`, and put the contents of `fight.json` in `FS_MAP` of `js/fight-sounds.js` (the two always change together).
