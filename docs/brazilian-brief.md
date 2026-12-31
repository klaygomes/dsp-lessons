# Brief: one lesson of the Brazilian edition

You tell lesson {N}, folder `{FOLDER}`, in Brazilian Portuguese. The page must look exactly like the English one, and read as if it had been written in Portuguese.

You write only in `pt/{FOLDER}/`. Never edit the English lesson, `_kit/`, `site/`, `docs/`, or `/Users/cleiton/translation-project` (read only). No commits.

1. Read, in full: `docs/style-pt.md`, the English lesson (`1-prose.md`, `3-page/`, `2-figures/figures.mjs`), and the finished Portuguese lessons before yours. For the voice, read `/Users/cleiton/translation-project/book-pt/chapters/15-buzzer.qmd` and `38-rs485.qmd`. Take the voice, never the sentences.
2. Write these files:
   - `1-prose.md`: every section, block, slot, table, formula, and exercise, in the same order. Section titles carry no anchors: the kit takes the anchor from the English title at the same place, so keep the same number of `##` headings and `::: fold` blocks.
   - `2-figures/figures.mjs`: a copy with only the visible words changed (titles, descriptions, captions, notes, labels). Portuguese words are longer: shorten the label, don't shrink the letters.
   - `3-page/`: every `.html` part, `lab.js`, `shell.html`, and `build.py`, with only the words that the reader sees or hears changed. Keep ids, classes, `data-` names, and logic. In `build.py`, the `from` and `through` phrases must quote your Portuguese text, and `parents[2]` becomes `parents[3]`. Sound files are found in the English folder, so don't copy them.
3. Decimal comma in prose, tables, captions, figure labels, and formulas (`0{,}71`, `8{.}000`). Code and program output stay as they are. Labs keep the kit's number helpers (`K.fmt` and so on): the kit prints them the Portuguese way. If a lab formats a number by hand (`toFixed`, `toLocaleString`), tell the lead where.
4. No film, no link to one, no sentence that needs one.
5. Links to other lessons keep the form of the English text.
6. Read the Portuguese alone, top to bottom, twice: once for sentences that sound translated, once for sentences that perform instead of talk. Check every “sai”, “cabe”, and “é cortado” against the rule “diga o que sai, não quem fala”, in the figures and labs too. Check every short sentence and every sentence that starts with “E” against “frase inteira, ligada à seguinte”. Then compare facts, numbers, and conditions with the English, line by line.

7. Write `terms.yml` in your folder: the terms that `../../terms.yml` (the English one) gives your lesson, in the format of `pt/terms.yml`, plus the symbols and formulas of your lesson. Keep `symbol`, `tex`, `kind`, `lesson`, and `only`. A `tex` must be written exactly as in your Portuguese text. Write `glossary.md` too: the glossary lines of your lesson from `series.md`, in the format of `pt/series.md`.
8. Build and look at it (the setup is at the end of this page). Fix every problem that the build or `check_look` reports. Look at screenshots of your figures and labs at 1280 and 390 px, and play the labs to the end.

Report: new nicknames and terms that belong in the vocabulary table, terms from `terms.yml` that this lesson introduces with a Portuguese name, plural forms, and tip for each, places where the English is wrong or unclear, and numbers formatted by hand.

## Building one lesson

```bash
cd /Users/cleiton/dsp-lessons
. "$SETUP/env.sh"
export COURSE_LANG=pt COURSE_DRAFT=1
python3 pt/{FOLDER}/3-page/build.py
TABS=1 node _kit/check_look.mjs pt/{FOLDER}/3-page/3-page.html
node "$SETUP/view.mjs" http://127.0.0.1:8123/pt/{FOLDER}/3-page/3-page.html OUT 1280 "JAVASCRIPT TO RUN FIRST"
```

`view.mjs` writes `OUT.png`, one screen of 900 px. Never run `_kit/index.py` or `_kit/stamp.py`: the lead does that. Plain math such as x[n], n = 0, or 0,8 ÷ 0,5 needs no markup: the kit sets it apart. Real program text goes between backticks, as in English.
