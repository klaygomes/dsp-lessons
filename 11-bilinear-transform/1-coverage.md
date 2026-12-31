# Coverage: lesson 11

Every point of the first version, and where it went.

| Old section | Point | Status | Where, or why |
|---|---|---|---|
| A copy that came out wrong | Old exchange switched off, boss wants the same sound, low-pass, manual, second-order Butterworth, cutoff 3,400 Hz, script, five coefficients | kept | A cutoff that moved; “second-order Butterworth” in the next section |
| A copy that came out wrong | Technician’s table: 99.6/99.5, 94.5/87.2, 78.9/29.2, 70.7/10.2 | moved | The curves in the figure; 2,000 Hz in What the recipe does to one tone; 3,000 Hz in a Your move; 3,400 and 1,000 Hz in the tone-by-tone fold, the lab and the program |
| A copy that came out wrong | Callers sound dull; 71% point at 2,363; uneven damage; overlay-bug figure | kept | A cutoff that moved |
| A filter without samples | Voltage, capacitors and coils, analog filter, F and f, no wheel and no limit, described by its response; analog figure | kept | A filter with no samples |
| A filter without samples | Gain formula, 0 and 3,400 Hz, 70.7% as 71%, −3 dB, cutoff for this filter | kept | A filter with no samples |
| A filter without samples | Table of exchange gains | moved | Fold under the prototype figure |
| A filter without samples | Analog prototype, order, Butterworth catalog; prototype figure | kept | A filter with no samples, with a link |
| A ruler and half a circle | Ruler, half circle, wrapping by sampling the click echo, 5,000 on 3,000, squeeze; figure | kept | A ruler with no end, half a circle with one |
| The squeeze, in numbers | Bilinear transform, arctan formula, ceiling, arctan figure | kept | And to every other tone; arctan figure in the squeeze fold |
| The squeeze, in numbers | Landing table of eleven rows, 629 Hz | moved | Four rows in the main path, the rest in the fold |
| The squeeze, in numbers | Warping, warping figure, gains only move, 3,000 copies 6,148 | kept | And to every other tone; 3,000 Hz is now worked by hand with the arrows, so the figure no longer draws it |
| The squeeze, in numbers | Lab act 1 | kept | And to every other tone |
| Two kinds of radian | ω and j recap, arrow and mirror, arrows figure | kept | And to every other tone, figure in the tan fold |
| Two kinds of radian | Ω = 2πF, two-radians figure | moved | Fold “Where s comes from” |
| Why the squeeze has to look like this | Capacitor on trust, fraction in s, H(s), check against the gain formula, s-line figure | kept | From one number to a program and its first fold. The step from “current follows the rate of change” to j × 2πF is now argued |
| Why the squeeze | Substitution, “bilinear”, bilinear figure | kept | What the recipe does to one tone, From one number to a program; the figure now shows the prewarped numbers |
| Why the squeeze | j tan(ω/2), s = j 16,000 tan(ω/2), F and f formulas, 2 × 8,000 and tan x ≈ x | kept | And to every other tone; proof in the fold |
| What else the squeeze gives you | Double zero, 0% at 4,000 | kept | A Your move, and the five-numbers fold |
| What else the squeeze gives you | Poles 0.44, stability on trust, zplane figure | kept | Now proven, in the stability fold |
| Aim before you squeeze | Prewarping, the guess, 10,607, figure | kept | Aim before you squeeze |
| Aim before you squeeze | Coefficient build, numbers, program, 0 Hz check, poles 0.72, echo figure | kept | From one number to a program; algebra in a fold |
| Aim before you squeeze | Table of prewarped gains, locked | moved | Fold in So does it sound the same now?, after the lab, so no lock is needed |
| Aim before you squeeze | Squeezed-prototype figure, locked | moved | So does it sound the same now? |
| Your turn (lab) | Aged rack, two steps, lab act 2 | kept | The exchange across town: a second exchange with a lost manual, in place of drifted capacitors |
| What people get wrong | One pinned point, 1.6 dB near 3,030, empty top of the line, pinning 3,000 costs the cutoff | kept | So does it sound the same now?; the 3,000 Hz sum is in a fold |
| Recap | Five points | kept | Recap, four points |
| Next on the line | Keypad, two tones, the exchange used to listen | kept | Next on the line |
| new | One tone by hand (2,000 Hz copies 2,546 Hz), the 0 and 4,000 Hz move, proof of stability, formulas beside Python, overlay figure back on the page, concept checks, spot the bug, exercises, build-it, start and finished files | added | Through the lesson |

## Where a newcomer got lost

- The derivation came as one block of six steps with s, Ω, ω, F and f all at once, after the reader had already used its result.
- arctan and tan appeared without saying what they are.
- A long landing table and a long gain table sat in the main path.
- The “guess” before prewarping had no options and its answer followed two paragraphs later.
- A locked table and figure sat between the prose and the lab.

## Fixed along the way

- “At 1,000 Hz the copy is perfect”: it passes 99.5% against 99.6%.
- “‘Exactly the same’ was never on offer”: only true for moving this one cutoff.
- The stability claim now says which filters it covers.
- Lab 1: the message just above 4,000 Hz said everything crowds into the last few hundred hertz (4,050 Hz lands at 2,571 Hz), its worked product 2546.5 × 12.71 did not give the printed 32,356, and two nearby pinned marks were said to shrink a gap that had not shrunk.
