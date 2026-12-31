# Retelling a lesson

You retell lesson {N}, folder `{FOLDER}`, so that it follows `docs/style.md`. You write only in that folder. Lesson 1 is the approved example: read its text, its built page, and its `1-coverage.md` first.

1. Read `docs/style.md`, `docs/terms.instructions.md`, `series.md`, the text of every retold lesson before yours, and your lesson's `1-prose.md`, `1-sheet.md`, `3-page/` and `2-figures/figures.mjs`. For the voice, read `book/chapters/15-buzzer.qmd` and `38-rs485.qmd` in `/Users/cleiton/translation-project` (read only). Take the voice and the ideas, never the sentences.
2. List every point of the old text in `1-coverage.md` (format as in lesson 1), and list where a newcomer gets lost. Recompute every number with your own Python.
3. Tell the lesson again from the start. Don't patch the old text. Keep its subject, its bug, its fix, every definition, condition, proof step and number. A step that was "on trust" gets a proof in a fold, if one fits what the reader knows.
4. Figures: replace every animation with `notes`, one short sentence per step. For guesses in the text, use `::: guess` (`_kit/README.md`). The first step of a figure must already show something, and the last must read as a still. Nothing moves by itself.
5. Labs keep their behavior and get the new voice. A control that stands for a value in a program changes a line of code (`Kit.code`). One new small lab is welcome where the reader can discover something by hand.
6. `3-page/shell.html` and `build.py` follow lesson 1. The footer stays empty, because the build adds it. Lock with `working` whatever gives away a lab's or a bet's answer, but never lock the only definition of a term.
7. `5-files/NAME-start.py` and `NAME-finished.py`, standard library only. The page runs the starting file, so it finishes within a few seconds and writes at most three `.wav` files.
8. Formulas a reader has to understand get `::: formula` (`_kit/README.md`), two or three per lesson: from the inside out, one piece and one plain sentence at a time, beside short Python that prints a number the text already uses. Not for proof steps. Lesson 2 shows how. Such a formula needs no tip in `terms.yml`. Part names are lower case.
9. Every `python` block on the page can be run by the reader. Run them all.

## What readers of lesson 1 stumbled over

- The hardest idea in one packed passage. Work the smallest case by hand, let the reader do the second one, then generalize.
- A `Show the working` lock that doesn't say what it hides, and a figure whose first step is an empty panel.
- Python lines over about 42 characters: they wrap on a phone.
- More than two numbers on the first screen.
- A lab that only works when you jump. Follow its instructions with small steps too, with the + button and by dragging: a value that’s rounded at every step can drift and stick.
- Robotic fun: a cute stranger, staged quotes, rows of short sentences. Read “Talk, don’t perform” in `docs/style.md` before you write the opening, and again before you hand in.
- A definition that sat in a locked part.
- An answer directly under its question, in the next paragraph, figure or character bubble.
- A general claim without its condition ("the same pitch comes out" needs a system that settles). Ask of every "always" and "never": for which systems, for which inputs?
- "It's linear, because doubling works". Adding has to work, too.
- Rounded numbers whose printed arithmetic doesn't come out as printed.
- Text, figure, caption and lab message that disagree. Read all four side by side.
- Lab messages that are true for the default setting only. Try the ends and equal values.
- Three hard ideas and two tables in a row. Spread them, and show the reason for each.
- Tables wider than about 340 px on a phone, and code lines longer than about 45 characters.
- Exercises without answers, or with the answer in a table further up.
- A lab question about something that only the next section teaches.
- A reason that sounds right for a true number. Check the reason as well, not only the number.
- "Ever", "any", "the more, the more": try a long input, a second step, the far end.
- Text that leans on a table or figure that may still be locked.
- A promise in the main path ("one click gives you every gain") whose *how* sits only in a fold. If an exercise needs it, the main path teaches it.
- Too much locked. Lock only what gives an answer away, never the recap, and read the page once without answering anything: does every sentence still point at something visible?
- A rule that the rest of the lesson needs, held back by a guess. Hold back only the answer; state the rule after `::: /guess`, where everybody reads it.
- Symbols first. Work one case out in numbers, three times if need be, and only then give the thing its letter.
- More than two new things between two wins. After each new idea the reader does something with it.
- A last big topic after the lab that feels like the finish. Say why it's there, start it with a question somebody in the story asks, and keep it small.
- Headings, which also stand in the page's contents, that answer a guess or a lab question.
- A lock whose note names the wrong question, and lab advice that blames the wrong control. Walk through the corners of both controls.
- Arrows subtract, sizes don't. The same goes for every "add" and "take away" of gains.
- One word for two things ("the top" of a swing and the top of the wheel).
- The text right after an unanswered guess giving its answer. End the held part with `::: /guess` after the last sentence that does.
- A wrong option whose label holds the reason, so that the reply starts in the middle of a thought. Short labels, whole sentences as replies.
- Code a reader will try that answers in another unit or format than the text says (`atan2` in radians). Run every snippet, even the ones in a sentence.
- A name used as if it were known ("the click rule"). Say it once: "we'll call this...".
- A thread of the story left hanging: every route, caller or ticket that gets opened gets closed.
- A lab that says "right" after checking only a part of what makes it right.
- Moving the focus in a lab so that its instructions scroll off the screen.

## Checks

Set `LADDER_SKILL` and `LEARNING_LADDER_HOME` first (`_kit/README.md`, "Building"). Then: `python3 {FOLDER}/3-page/build.py`, `python3 _kit/check_terms.py`, and `node _kit/check_look.mjs {FOLDER}/3-page/3-page.html`. Step through every figure and play every lab to its end in a real browser, with wrong answers too. No em dashes.

If you start a Chrome of your own, use `--remote-debugging-port=0` and read the port from `DevToolsActivePort` in its profile folder. Other agents run browsers on this computer, and a fixed port may be theirs.

Write scratch files only to a folder you made with `mktemp -d`, by its full path, and stop when a `cd` fails.

Don't commit, and don't edit `terms.yml`, `goals.yml`, `series.md`, `_kit/`, or another lesson: put what you need there in your report, ready to paste. Report also what you changed in the structure, every mistake you found in the old text, and what you're unsure about.
