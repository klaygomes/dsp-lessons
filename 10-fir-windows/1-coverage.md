# Coverage: lesson 10

Every point of the first version, and where it went.

| Old section | Point | Status | Where, or why |
|---|---|---|---|
| Opening | Lesson 5’s 31-number filter, 16,000 samples per second, downsampling by 2 | kept | A ghost on the wideband line, opening on the reader’s problem |
| Opening | Test sweep 4,000 to 8,000 Hz in ten seconds; 50% at the start; swells of 9%, 5%, 2%; louder voice near 3,500 Hz | kept | Same section; low-pass and sweep are defined there |
| Opening | Alias at 8,000 minus the tone; the three questions | kept | Same; all three are answered by name at the end of “Above one and below zero” |
| Wheel | 360° × tone ÷ 16,000, quarter turn, half turn, mirror arrows, wheel figure | kept | The wheel, twice as fast; the figure is now stepped |
| Wheel | Frequency response as a step, cutoff at half gain, cutoff figure | kept | Same |
| Perfect filter | Ideal low-pass, coefficients, h[n], impulse response, FIR, click figure, numbering from the middle | kept | The perfect filter; click figure stepped |
| Perfect filter | Radians, sine, formula sin(πn/2)/(πn), h[0] = ½ | kept | Formula read step by step beside Python |
| Perfect filter | Table of values | dropped | The ideal figure and the Hamming pencil table show the values; the new pencil exercise has the reader compute three |
| new | Work out h[1], h[2], h[5] | added | Your move |
| Perfect filter | Even zeros, two-sided, endless, 1 ÷ n, 0.0212, 0.0032, 0.0003 | kept | Same section |
| Cutting | Truncation, delay 15 samples, 0.94 ms, linear phase | kept | Cutting it short |
| Cutting | 0 Hz running totals, prediction, table, figure | kept | Same; locked until the prediction, figure stepped |
| Cutting | Turn, arrow and mirror, cosine, 2 h[m] cos(m × turn), pair figure | kept | Same; the gain is now a formula read step by step, at 3,500 Hz |
| Cutting | Half gain at 4,000 Hz at any length; lab act 1 | kept | Same; the lab gained a line of code |
| Above one | Negative gain, bug table, pair bars, zero crossings, sweep timing, sweep and ghost figure | kept | Above one and below zero |
| Above one | Longer filters, Gibbs, 8.95%, Gibbs and Bôcher, Gibbs figure | kept | More coefficients, then?; Wilbraham 1848 added with a link |
| Above one | Decibels, ladder figure | kept | Same section, with the formula on its own line |
| What people get wrong | A longer filter is not a flatter one | moved | Questions in More coefficients, then? |
| Coefficients | Averaging, four steps, eight and thousand tone checks, wiggle, average and building figures | kept | Where the coefficients come from, in one fold |
| Coefficients | Exact formula “the book shows” | added proof | Same fold: the sum of cosines telescopes, then sin x is almost x |
| Sharp edges | Window, rectangle, window figure, side lobes at 22%, taper, response figure | kept | The cut has sharp edges |
| Sharp edges | Multiplying lists convolves responses, “on trust” | added proof | Fold “Why multiplying the lists slides the curves” |
| Sharp edges | The 9% as left-out lobes, why length does not help, smear figure | kept | Same; “every share stays the same” now says “very nearly” |
| Slope | Voice band, margin, where aliases land, the three-line job, spec figure | kept | Where the slope is allowed to live, with a guess on 4,300 Hz |
| Slope | Plain cut needs 271; chip affords 47 | kept | Same |
| Soft edges | Hamming formula, weights 1 and 0.08, taper figure, pencil table | kept | A window with soft edges; formula read step by step, table folded |
| Soft edges | Plain 45 against Hamming 45, why 45, first moment and 3,500 Hz | kept | Same, locked as one block |
| Soft edges | 4,300 Hz at 31, transition band and its numbers, trade, two figures | kept | Same |
| Your turn | Act 2 lab, two meters, intercom first, three rules, done figure | kept | Build a filter with no ghost; the heading “Your turn” now holds the exercises |
| Your turn | Why both meters agree | added proof | Fold |
| Recap, next | Five points, the analog exchange, 2,363 Hz | kept | Recap, Next on the line |
| new | Three concept checks, spot the bug, three exercises, build it, start and finished files | added | End of the lesson |

## After a fact check and a first reading

| Point | Status | Where |
|---|---|---|
| Sizes and places of the swells in the opening | moved | A table in Above one and below zero, next to the gains |
| Smearing by the window’s response | added | A six-number case by hand, with a guess |
| Averaging against a wiggle | added | A four-tone case and a pencil question |
| Transition band | corrected | From the first stray over 1% to where the gain stays below 1% |
| “Length sets the slope” | corrected | Length and shape together |
| 0 Hz totals table, plain 45 against Hamming 45 table | moved | Folds |
| “A million coefficients” question | dropped | The answer repeated the one before it |

## Where a newcomer got lost in the first version

- The opening was a list of measurements before the reader knew what a low-pass or a sweep was.
- Two results were taken on trust: the exact ideal coefficients, and the step smeared by the window’s response, on which the whole 9% explanation rests.
- The coefficient formula appeared as a bare fraction with a value table, before the reader had worked one out.
- The pair formula and the gain sum were described in words only, so “add what every pair gives” had nothing to look at.
- Negative gain, Gibbs, decibels and the derivation came in a row with no moment to do anything.
- “The bug’s numbers” and the three opening questions were never visibly closed.
