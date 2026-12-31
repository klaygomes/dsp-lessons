# The phone line: lessons in digital signal processing

A series of story-driven lessons on Oppenheim and Schafer's *Discrete-Time Signal Processing* (Prentice Hall, 1989). You are building a digital phone line. Every lesson opens on a bug your customers can hear, and ends when you fix it yourself in an interactive lab.

Open [index.html](index.html) in a browser for the course: sixteen lessons in the book's order. The pages are plain HTML files, so they open straight from disk. Only running Python in a page needs a web server: `python3 -m http.server` in this folder, then http://localhost:8000.

Each lesson folder holds four representations of the same idea:

- `1-prose.md` and `1-sheet.md`: the lesson text, and the teacher's sheet (objective, terms, misconception, numbers).
- `2-figures/`: the figures, one per concept, built from `figures.mjs` with the shared kit in `_kit/`.
- `3-page/`: the interactive page, built from the prose (`python3 build.py`).
- `4-video/`: the storyboard, the narration script and the film.

`series.md` holds the story world, the glossary every lesson shares, and the next bug.

`_kit/` holds the shared figure, page and lab code. `python3 _kit/index.py` rebuilds the course home, the glossary and the search index from `series.md` and the lessons.

`docs/style.md` says how a lesson sounds and looks. Each lesson also has `1-coverage.md` (what became of every point of its first version) and `5-files/` (the program you start with, and the finished one).

## How they are made

With the `klay-learning-ladder` skill for Claude Code: [diagram-design](https://github.com/cathrynlavery/diagram-design) for diagrams, [anatomy](https://github.com/wheresryan22/anatomy) for the test bench, [motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing) for the films, and [agent-voice](https://github.com/klaygomes/agent-voice) for the narration.

## License

Our own text, figures, labs, pages, films, and code are under the [MIT + No Capture License](LICENSE) (MITNC-1.1, source-available). The narration and the caller's voice aren't part of it: they were generated with OmniVoice, whose weights are for non-commercial use only. Code from other projects, KaTeX, the fonts, and the vegetable characters aren't either. [NOTICE](NOTICE) says whose they are.
