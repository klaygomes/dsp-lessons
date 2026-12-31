# The Exchange That Moved

Objective: after this, you can copy an analog prototype into a digital filter with the bilinear transform, predict where each analog frequency lands with f = (8000/π) arctan(πF/8000), and prewarp the cutoff so it lands where you want.

Bug: the old analog exchange (second-order Butterworth low-pass, cutoff 3,400 Hz, passes 71% there) is copied with the textbook recipe; the digital copy's 71% point is at 2,363 Hz, and at 3,400 Hz it passes 10.2% instead of 70.7%. Calls sound dull.
Fix: the prose prewarps the manual's 3,400 Hz to 10,607 Hz. Act 2 of the lab is a second exchange across town, being switched off too, whose manual is lost: all there is, is the technician's measurement (71% point at 3,250 Hz, printed only in the lab). The reader prewarps for it: prototype cutoff 8,395 Hz, so the copy passes 70.7% at 3,250 Hz.

Key words: analog filter, analog prototype, bilinear transform ("the recipe" survives only as the plain-word name around it), warping (noun), the squeeze (the plain-word picture of warping), prewarp / prewarping, the ruler (analog frequencies), the half circle (digital tones), cutoff (for this filter: where it passes 71%), F for analog frequency, f for digital tone, passes / removes, gain.

Terms:
- analog filter: a filter that works on the smooth voltage itself, with no samples; it has a response at every frequency in Hz, from 0 to infinity.
- analog prototype: the analog filter you start from, the one whose response you want to copy into a digital filter.
- bilinear transform: a substitution, s = 2 × 8,000 × (1 − z^−1)/(1 + z^−1), that turns an analog filter's formula into a digital filter's, and squeezes all analog frequencies, from 0 to infinity, onto the digital tones from 0 to 4,000 Hz.
- warping: the uneven squeeze of analog frequencies onto digital tones, gentle at the bottom and ever tighter toward 4,000 Hz; F lands on f = (8000/π) arctan(πF/8000).
- prewarping: choosing the prototype's cutoff by running the warping formula backward from the digital tone you want, F = (8000/π) tan(πf/8000).

Also named, not taught as terms: s = j 2πF (the book's letter, one line), Butterworth (a catalog family, flat below the cutoff).

Reused terms: filter, unit circle, zero, pole, stable, H(z) (lesson 6); frequency response, gain, phase (lesson 3); alias (lesson 4); cutoff (lesson 4's switch from keeping to removing; lesson 10 measures it where the gain is half; here pinned to "passes 71%" for this filter family, as in series.md), decibels (lesson 10). The wheel is lesson 3's picture, which lesson 6 turned into the unit circle; the prose says they are the same picture and uses the canonical wording.

Misconception: "After prewarping, the copy matches the analog filter everywhere." · Why wrong: prewarping pins one frequency; every other one is still squeezed, so at 3,000 Hz the copy passes 94.8% where the exchange passed 78.9%, and at 4,000 Hz 0% where the exchange passed 58.6%. Taught where the reader meets it: act 2's prediction (flatter below, steeper above) and its post-fix check; "So does it sound the same now?" shows the gap, explains it with 2,000 Hz (the copy looks up 0.24 of its prototype's cutoff, the exchange is at 0.59 of its own), and keeps the 3,000 Hz pinning in a fold.

Worked examples:
1. Warping table: analog 0, 500, 1,000, 2,000, 3,000, 3,400, 5,000, 10,000, 20,000, 100,000, 1,000,000 Hz land on 0, 494, 953, 1,695, 2,208, 2,363, 2,800, 3,365, 3,678, 3,935, 3,994 Hz. Check: digital 3,000 Hz comes from analog 6,148 Hz, where the exchange passes 29.2%, the technician's number.
2. Prewarp: F = 2546.5 × tan(1.3352) = 2546.5 × 4.1653 = 10,607 Hz. Coefficients counted out: multiply by (1 + z^−1)^2, collect powers; in billions Ωc² = 4.4415, K² = 0.2560, √2 Ωc K = 1.5080; bottom 6.2055, 8.3711, 3.1895; divide by 6.2055: 0.7157, 1.4315, 0.7157 on the input, feedback 1.3490 and 0.5140. 0 Hz check 2.8629 / 2.8630 = 1.000. Click response (figure only now) 0.7157, 0.4660, −0.2807, 0.1392, −0.0435, −0.0129. Gains 100.0%, 99.8%, 94.8%, 70.7%, 10.7%, 0% at 1,000, 2,000, 3,000, 3,400, 3,800, 4,000 Hz.

Order of the page: A cutoff that moved; A filter with no samples; A ruler with no end, half a circle with one; What the recipe does to one tone; And to every other tone (lab 1); Aim before you squeeze; From one number to a program; The exchange across town (lab 2); So does it sound the same now?; Recap; Before you go on; Can you spot the bug; Your turn; Next on the line. Nothing is locked.

Derivation: s is introduced in the main path (the rate of change of a turning arrow is j × 2πF times the arrow). 2,000 Hz by hand (z = j, s = 16,000j, F = 2,546 Hz), the reader does 0 and 4,000 Hz, then 3,000 Hz by hand with the half-step turn (1.8478 upright over 0.7654 flat = j × 2.4142, F = 6,148 Hz), then tan and F = (8000/π) tan(πf/8000), which the reader uses at 1,000 Hz (1,055 Hz, 99.5%). Folds: the general proof of j tan(ω/2); where s comes from, Ω and H(s) as the gain formula; the five numbers; stability (every analog pole left of the axis gives a digital pole inside the circle, for a top with no higher power of s than the bottom).

Figures, in page order: overlay-bug, analog, prototype, wrap-vs-squeeze, arrows (fold), arctan (fold), warping (reads up from 3,400 only), prewarp, bilinear (the prewarped numbers), echo, two-radians, s-line and zplane (folds), overlay (exchange, script's copy, prewarped copy), squeezed-prototype. Stepped with notes: arrows, s-line, zplane, prewarp. The others are single pictures.

Lab:
- [[lab]] act 1: the mark on the analog ruler (0 to 100,000 Hz, log scale) and where it lands on the half circle, with both gain curves, a line of code, pin, and sound. Two predictions first, about 3,800 Hz.
- [[lab-act2]] act 2: the exchange across town at 3,250 Hz (answer 8,395 Hz), then 3,100 (6,903), 3,500 (12,802) and 2,900 (5,524). One knob, the prototype's cutoff (1,000 to 20,000 Hz), which starts at the measured cutoff itself. One prediction first: how the two curves compare at the other tones.

Numbers (computed in python3 with math and cmath, no numpy available; fs = 8,000; prototype H(s) = Ωc²/(s² + √2 Ωc s + Ωc²); bilinear with constant 2 fs):
- Exchange gains 1/√(1 + (F/3400)^4): 1,000 Hz 99.6%; 2,000 94.5%; 3,000 78.9%; 3,400 70.7%; 3,800 62.5%; 4,000 58.6%; 5,000 42.0%; 6,148 29.2%; 10,000 11.5%.
- Unwarped copy (Ωc = 2π·3400): b = 0.3817, 0.7633, 0.3817; a1 = 0.3351, a2 = 0.1915; poles radius 0.438 at 112.5° (about 2,500 Hz). Gains: 1,000 Hz 99.5%, 2,000 87.2%, 3,000 29.2%, 3,400 10.2%, 3,800 1.1%, 4,000 0%. 71% point 2,363.0 Hz (bisection).
- Warping f(F): 500 to 493.7 (−6), 1,000 to 952.9 (−47), 2,000 to 1,695.4 (−305), 3,000 to 2,207.8 (−792), 3,400 to 2,363.0 (−1,037), 5,000 to 2,800.5, 10,000 to 3,365.0, 20,000 to 3,677.5, 100,000 to 3,935.2, 1,000,000 to 3,993.5; 10,000 to 1,000,000 spans 628.5 Hz. Backward F(f): 500 from 506.5, 1,000 from 1,054.8, 2,000 from 2,546.5, 3,000 from 6,147.7, 3,400 from 10,606.8, 3,800 from 32,356.
- 8000/π = 2546.48; π·3400/8000 = 1.3352; tan = 4.1653; F = 10,606.8; ratio to 3,400 is 3.12.
- Prewarped copy (Ωc = 2π·10,606.8): b = 0.7157, 1.4315, 0.7157; a1 = 1.3490, a2 = 0.5140; poles radius 0.717 at 160.2°. Gains: 1,000 Hz 100.0%, 2,000 99.8%, 3,000 94.8%, 3,400 70.7%, 3,800 10.7%, 4,000 0%. 71% point 3,400.0 Hz. Full-precision click response 0.7157, 0.4660, −0.2807, 0.1392, −0.0435, −0.0129; the prose table uses the rounded coefficients (0.4660, −0.2808, 0.1393, −0.0436, −0.0128).
- 71% is −3.0 dB.
- Reverse lookup check: π·3000/8000 = 1.1781, tan = 2.4142, × 2546.48 = 6,147.7.
- H(s) to gain: with u = F/3400, bottom Ωc²[(1 − u²) + j√2 u], length squared 1 + u⁴.
- Warp shifts: 5,000 −2,200; 10,000 −6,635; 20,000 −16,322; 100,000 −96,065; 1,000,000 −996,006.
- Ωc for 3,400 Hz: 21,362.8 rad/s.
- Coefficient build (prewarped): Ωc = 66,644.8; Ωc² = 4.44153e9; K² = 2.56e8; √2 Ωc K = 1.50800e9; A = 6.20553e9, B = 8.37106e9, C = 3.18953e9.
- Exchange gain at 6,147.7 Hz: 29.25%, so the copy's 3,000 Hz value is 29.2% (unwarped copy at 3,000 Hz also 29.25% directly). 5,000 Hz lands on 2,800.46 Hz.
- Compromise: largest gap between the prewarped copy and the exchange below 3,400 Hz is 1.596 dB at 3,026 Hz (prose: 1.6 dB near 3,030 Hz; 0.48 dB at 2,000 Hz). Pinning 3,000 Hz instead needs F/cutoff = 3,000/3,400 at F = 6,147.7, so cutoff 6,147.7 × 3,400 / 3,000 = 6,967.4 Hz; its 71% point lands at 3,108 Hz and it passes 39.6% at 3,400 Hz.
- Prewarped pole angle 160.2° is about 3,560 Hz; the negative real part explains why the echo flips sign at almost every sample (it does not flip between n = 4 and 5, nor between 13 and 14).
- Act 2 cases (prototype cutoff = 2546.48 × tan(π X / 8000)): 3,250 Hz from 8,394.6; 3,100 from 6,903; 3,500 from 12,802; 2,900 from 5,524. The prose's 10,607 Hz lands at 3,400 Hz, so on the first case it passes 84.7% at 3,250 Hz.
- Gains are written as percentages everywhere (series.md: "passes" is the gain as a percentage); 71% is the rounded name for the 70.7% point.

Next bug: the line must tell which keypad key was pressed from its two tones (DTMF, lesson 12).

Assumptions:
- The learner has never seen analog filters, Laplace or the s-plane. s is explained as "times j × 2πF", how fast a turning arrow changes.
- Taken on trust: a capacitor's current follows how fast its voltage changes, so a circuit's response is a fraction in s.
- Proven in folds: j tan(ω/2), H(s) as the gain formula, and that stability survives.
- The exchange filter is a second-order Butterworth at 3,400 Hz. The exchange across town is the same make, so the same kind of filter.
- Impulse invariance is not taught; its failure is shown as lesson 4's wrapping, to motivate the squeeze.
- "Cutoff" for this filter is where it passes 71%; lesson 10 measured its own at half.
- Files: exchange-start.py and exchange-finished.py, one line apart.
