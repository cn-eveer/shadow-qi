# Sound of the opening film
`sound2.py` (uses the helpers of `sound.py`) reads `ev.json` (when each sound happens, seconds of the film; made from `ev.txt`, which is in story time) and writes `mix.wav`.
Needs numpy, ffmpeg, `fluidsynth` and `fluid-soundfont-gm`. Run it in a copy of this folder, then
`ffmpeg -i mix.wav -c:a libmp3lame -b:a 128k assets/opening.mp3`.
The picture is `js/opening-film.js`. If the film's timing changes, `ev.json` must be updated too.
