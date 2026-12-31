# Coverage: lesson 9

Every point of the first version, and where it went.

| Old section | Point | Status | Where, or why |
|---|---|---|---|
| Opening | Fax goes through, ten thousand 8-bit chips | kept | A hum that doesn’t stop, told from the reader’s side |
| Opening | Whine hops 1,900 / 2,000 / 2,100; three notches at 0.98; unit circle reminder; three-notches figure | kept | A hum that doesn’t stop |
| Opening | Multiplied-out rule, 99.6% at 1,500 Hz, hum on the chip, hum figure | kept | A hum that doesn’t stop; the figure is now stepped |
| What the chip can store | Coefficient, coefficients figure, 256 values, step, 104 = 0.8125, quantization, chip-steps figure, reach 0.99 / 1.98 / 3.97, one step per rule | kept | A ruler with 256 marks, with a talk between 0.81 and 2.8576 |
| What the chip can store | The chip also rounds every product | changed | The numbers never used it. A “This can wait” note now says samples are kept at 16 bits, and what rounding them does |
| Worked example 1 | Lesson 6’s notch, table, H(z), sign flip, poles 0.9014, zeros, 96.9 / 97.0, 60.0 / 60.5, 0 Hz shortcut, volume factor, lesson 7’s 0.848 | kept | One notch on the chip, no harm done. The 1,900 Hz gains now appear only in the lab’s readout |
| Lab, act 1 | Guess, steps 1/128 to 1/2, locked worded answer | kept | Same place; a line of code follows the step |
| Worked example 2 | Feedback table, input side collapses, pole table, pole-drift figure, growth 5.7%, 15.8, four billion, clipping, 76 samples, 20 ms, 1,333 Hz | kept | Three notches on the chip; the prediction is now a `::: guess`; clipping details in a fold |
| Worked example 2 | Whines “get through at 12.9%” | corrected | The rounded rule is unstable, so it has no gain. The text says where the zeros went |
| Worked example 2 | Errors five times bigger, moves 70 to 100 times | kept | Same |
| new | Proof with fractions that a pole is outside | added | Your move |
| new | The hum’s six-sample cycle checked by hand | added | Fold |
| Big numbers | Recipes, three feedback sides, product lines, input side, 0.94177, 2.8021, pile-up, numbers lose meaning | kept | Where the big numbers come from; arithmetic in a fold, with the three factors 0.98022, 0.98020, 0.98019 |
| Crowded poles | Rule, crowd figure, 0.56, 22, 11, 0.5, directions, push figure, 0.3 to 0.65 against 0.10 to 0.14 | kept | Poles that stand too close |
| Crowded poles | “Straight lines don’t hold for moves this big” | added proof | The distances change as the pole moves: 0.02158 ÷ 0.152 = 0.142, in a fold |
| new | Two small equations, one nudge | added | Poles that stand too close, worked by hand, the second as a guess |
| Derivation | Positive powers, factors, lift by ε, crossing slides (tangent figure), product of arrows | moved, added proof | Fold “Where the rule comes from”: an exact identity replaces the picture-only step |
| Derivation | Hand computation of the top pole’s pushes | moved | Fold “The three pushes on the top pole” |
| Fix | Second-order section, lesson 6 and 8 examples, 1,900 build, program, section figure, cascade, cascade figure | kept | Give every pair its own room; figure stepped, three steps |
| Fix | Same filter on paper | added proof | Fold |
| Fix | Factors apart, 1/128 alternative, rounded table, pole table, 0.0037, zeros, 119/128, 99.5 / 95.3 / 99.85 | kept | Same; the alternative is in the questions, now with the 7.4% it lets through (the old text said it works) |
| Fix | Order and headroom; “about twice its size” | corrected | Fold: the worst case is nearly 2.5 times |
| More bits | Bits figure, table, ring on the circle, zeros at 9 bits, 14 bits, cost | kept | Would more bits save it?; “two of them wander off” at 14 bits is corrected (all pairs move) |
| Your turn | Act 2 lab and its conditions | kept | Put the cascade on the chip |
| What people get wrong | Tiny errors, tiny trouble | moved | Questions, in Give every pair its own room |
| Recap, next | Five points, anti-aliasing ripple | kept | Recap, Next on the line |
| new | Three concept checks, spot the bug, three exercises, build it, start and finished files | added | End of the lesson |

## Where a newcomer got lost in the first version

- The rounding of products was announced and then never used.
- A long polynomial was called touchy only through a formula. Nothing let the reader feel it.
- The derivation rested on a tangent picture “not proved”, and its estimate was off by a factor of three to five with no visible reason.
- An unstable rule was given a gain for two of the whines.
- The fix came after five screens of arithmetic with nothing to do.
