# The music

All the music is played by these scripts with recordings of real instruments, and saved as mp3 files.

- `show.py`: the midnight show, `newyear/art/band.mp3`. Its times match `newyear/speech.js`.
- `carols.py`: the four carols in `music/`. It reads the tunes from a JSON copy of `S` in the Christmas page.
- `score.py`: the opening film's music and the three taps on the present. `mix-opening.sh` adds the narrator.
- `sampler.py` and `band.py`: the sampler and its instruments.

To run them, unpack these into one folder and set `SAMPLES` to it. All are CC0:
[VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE), [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums), [Weresax](https://github.com/sfzinstruments/karoryfer.weresax), [Meatbass](https://github.com/sfzinstruments/karoryfer.meatbass).

The crowd and the corks are CC0 recordings from Freesound (in the FSD50K set): 221567, 221568, 267247, 277024, 334941, 346685, 434143. They go in a folder called `crowd` next to the samples.
