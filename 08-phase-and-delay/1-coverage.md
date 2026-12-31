# Coverage: lesson 8

Every point of the first version, and where it went.

| Old section | Point | Status | Where, or why |
|---|---|---|---|
| Opening | Tink gone, notch at 0.85, the rule, 0.7225 and 0.861 | kept | Seventeen slips and one word |
| Opening | Business customer’s fax fails; band 1,000 to 1,800 Hz; gains 98.7%, 93%, 70% | kept | Same, now a notary with seventeen numbered slips |
| Opening | Manual’s 1.5-sample window (0.19 ms), bursts, recording, the smear; smear figure | kept | Same; “burst” and “window” are defined here |
| Opening | Lesson 3’s two things; only the sizes were checked | kept | Same |
| Phase on the wheel | Turn per sample, gain, phase, wheel figure, phase ÷ turn, 90° examples | kept | Ask the wheel what time it is |
| Phase on the wheel | Whole turns | added | Count the phase from 0 Hz without lap jumps |
| Worked example 1 | Three-sample delay table, average’s 11.25°, 33.75°, 67.5°, linear phase | kept | Everybody three samples late; 180° jumps added as a footnote |
| Phase from the lines | Rule, four lines, table, 9.2°, figure | kept | The phase, read off the lines |
| Phase from the lines | Rule on trust; center poles for delay and average | added proof | Fold “Why directions give the phase” |
| Phase from the lines | Notch phase table, linear-phase figure, 0.36 samples (0.045 ms) | kept | Same |
| Lab, act 1 | Prediction, one burst through the notch | kept | Same lab, new voice; still 240 samples |
| The burst arrives later | 0.31 and 3.24, wiggles against shape, neighbors on trust, burst-tones figure | kept | The wave is on time, and the burst isn’t |
| Worked example 2 | 1,700 + 1,800, swell every 80 samples, sample 1,600, table, 11.6° ÷ 4.5° = 2.58, run check, far pair 0.34, catch-up figure | kept | Two tones make a swell, with the answer behind a guess |
| Worked example 2 | Unequal gains don’t move the top | added proof | Fold |
| Group delay | Definition, secant to tangent, figure | kept | Group delay: how steeply the phase climbs |
| Group delay | Optional box: τ, dφ/dω, the book’s sign, pure delay | moved | Fold “The same argument in symbols” |
| Group delay | When it is the arrival time | added | One paragraph and a fold with four burst lengths |
| Group delay | Notch table, 2.92 samples (0.37 ms) | kept | Same; the table stays locked until lab question 1 |
| Fix one | 1/2, 0, 1/2, partners, symmetry figure, 71%, 38%, 16% | kept | Same delay for everybody, at a price |
| Fix one | Symmetric weights give linear phase | added proof | Fold, any length, odd or even |
| Fix one | 65 coefficients, 32 samples, 4 ms, “about 65 multiplications” | corrected | 17 multiplications: 32 of the 65 weights are zero, and pairs add first |
| Fix one | “Lesson 10 builds filters like this” | dropped | The course never names a later lesson |
| Fix two | Distance ratio, pole 0.65 at 54°, zero 1.54, similar triangles, mirror pair, definition, figure | kept | A filter that only makes you wait, with a talk between pole and zero |
| Fix two | Program, 0.4225 and 0.764, reversed numbers | kept | Same; stable and “once settled” added |
| Where it delays | Roadside head, swing figure, swing table | kept | Where an all-pass holds tones back; the table now shows what each line adds |
| Where it delays | An all-pass only holds tones back; 0.53 | moved, added proof | From minimum phase to a fold here |
| Where it delays | Radius table, 0.95, angle scan 1.88 and 3.89 | kept | Same, behind a guess |
| Where it delays | Total table, delay-fix figure, 4.72 to 5.67, price of five samples | kept | Same; the 1,650 Hz column (3.11, 1.65, 4.76) dropped because it answers lab question 1 |
| Lab, act 2 | Print shop and two more faxes, test page | kept | Fix the print shop’s fax |
| Minimum phase | Filters A and B, 0.5, 1.118, 1.5, clicks, figure, extra delays 3 and 1/3 | kept | The earliest a filter can be |
| Minimum phase | Definition, “delays the least”, min phase followed by all-pass | added proof | Fold: flipping zeros, uniqueness, positivity |
| Minimum phase | Zeros on the circle, “the book still counts it” | changed | Not verified in the book; the usual definition asks for strictly inside, and the page says so |
| What people get wrong | Opposite filter, inverse figure, can’t play a tone early | moved | Opens The earliest a filter can be |
| new | Negative group delay, with filter A | added | Questions |
| Recap, ending | Five points, next bug | kept | Recap, Next on the line |
| new | Three concept checks, spot the bug, three exercises, build it, start and finished files | added | End of the lesson |

## Where a newcomer got lost in the first version

- “A burst arrives this late” was said of every burst. It holds for long, smooth ones.
- Phase from the lines, two tables and the linear-phase idea came before anything happened.
- The stronger claim about all-passes (they only hold back) arrived two sections after it was first needed.
- Optional calculus sat in the middle of the path, in a quoted box.
- The story ended on a lab and a warning, with no recap scene, guesses or exercises.
