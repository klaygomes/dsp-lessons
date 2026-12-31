# The Voice Underneath

Objective: after this, you can explain why multiplying a real call by a tone makes two copies (the mirror arrows), build the analytic signal with a Hilbert transformer, shift a call by 300 Hz with single sideband, and use arrow arithmetic to predict the ghost a short Hilbert transformer (|1 − G| over 1 + G) or a missing delay (tan of half the extra turn) leaves behind.

Bug: a newspaper's voice-disguise tip line shifts every call up 300 Hz by multiplying by a 300 Hz tone; every caller comes with a ghost voice just as loud 300 Hz lower (a 1,000 Hz tone comes out as half 1,300 Hz plus half 700 Hz). The ghost (0 to 3,100 Hz) overlaps the wanted copy (600 to 3,700 Hz), so no filter can remove it afterwards.
Fix: act 2 of the lab: wire y = x[n − D] cos(ω₀n) − x̂[n] sin(ω₀n) with a windowed Hilbert transformer of 2D + 1 coefficients and the matching delay D on the cosine path. 31 Hann coefficients leave a 5.24% ghost at 300 Hz (just over the 5% target); 35 coefficients (D = 17) bring the worst ghost from 300 to 3,400 Hz down to 2.77%.

Key words: tone, arrow (the line from the wheel's centre to the dot), positive tone / negative tone (not "negative frequency" in prose), mirror arrow (lesson 6), shadow (the left-right position, lesson 6), shift (not "modulate"), ghost (the lower copy; not "image", which is lesson 5's word), wanted copy, analytic signal, Hilbert transformer (not "Hilbert filter"), Hilbert output x̂, cosine path, coefficients (lesson 10; not "taps"), single sideband, sideband, quarter turn, ghost meter (lab only, defined in "Your turn").

Terms (new, exact wording in the prose):
- negative tone (helper, needed by the analytic signal): a dot turning clockwise; −1,000 Hz turns −45° per sample, and its shadow sounds exactly like +1,000 Hz.
- analytic signal: a version of the signal made only of positive tones, with every mirror arrow removed.
- Hilbert transformer: an all-pass filter that turns every positive tone back a quarter turn and every negative tone forward a quarter turn.
- single sideband: a shift that keeps only one of the two sidebands, the two copies a plain multiplication makes either side of each call tone (1,300 and 700 Hz for a 1,000 Hz tone).

Reused terms and conventions: impulse response (lesson 2); the wheel (lesson 3: a dot turning counter-clockwise, 360° × tone ÷ 8,000 per sample), gain, phase (lesson 3: how far behind; older is clockwise); mirror arrow, shadow, filter, multiplying points on the circle adds angles; j as a quarter turn counter-clockwise with j × j = −1 and e^{jωn} the dot; ω in radians with π = 4,000 Hz (lesson 6, each recapped in one line before use); all-pass and linear phase (lesson 8); ideal low-pass by adding up wheels, truncation, window, transition band, Gibbs ripple (lesson 10); multiplying arrows costs four multiplications (lesson 13); Hann window and the chord |1 − e^{jx}| = 2|sin(x/2)| (lesson 14). The book is named in full at its first citation.

Structure (sections as on the page):
1. A second voice under every caller: the symptom and the one-line program.
2. One tone, multiplied by hand: 2,000 Hz times 1,000 Hz by hand, the reader adds 3,000 and 1,000 Hz and halves; then a guess for 1,000 times 300 Hz, checked at sample 1. The rule and its range (300 to 3,700 Hz) are held with the guess. "Wanted copy", "ghost". Multiplying is linear but not time-invariant.
3. Can't you filter it out?: the bands, the 1,700 Hz collision, a still figure of the voice.
4. Every tone is two arrows: shadow, top arrow, mirror arrow, negative tone; the top arrow worked, a guess for the mirror arrow (with the other multiplier arrow and the half sizes in the reveal); the chip; lab 1.
5. A voice with no mirror arrows: analytic signal; cosine and sine; sample 0 with a supposed quarter-turn filter, a guess for the mirror arrow; then the names (Hilbert transformer, x hat, x + jx hat); a fold with e^{jωn} and the book; a guess "delay 2 samples?" (the misconception).
6. Shift it, and keep the shadow: sample 1, the reader does sample 2, ω in radians, formula block; fold with the complex product; single sideband; cosine path and Hilbert path.
7. Building the Hilbert transformer: -j and +j, 2/(πn) on odd n, fold with a proof in averages (no integral sign); cut, Hann with N = 32 and its zero left out, formula block, delay 15.
8. The box on the cosine path: guess which of 500, 1,000, 2,000 Hz suffers most without it; fold with |tan(θ/2)|.
9. Disguise the callers: lab 2.
10. What a short filter can't do (opens when lab 2's question is answered): the jump at 0 Hz, G = 0.9 by hand, the reader does 0.8, formula block, no window, gains fold, and what the ear hears of 31 against 35.
Then recap, two questions (a constant offset comes out as a 300 Hz tone; a second shifter undoes the disguise), spot the bug, exercises with answers, a self-checking function, the teaser.

Figures: ghost-arrows and hilbert step with `notes`; the others are still.

Labs:
- The recorded voice in both labs has everything below 300 Hz removed (511-coefficient high-pass), as a phone line does. Without that, 40% of its energy sits below 300 Hz and the whole-recording ghost with 35 coefficients is about 6.4%; with it, about 0.6% (0.8% with 31).
- Lab 1: wheel, spectrum and question first. Question: shift down by 300 Hz, where is the ghost (1,300 Hz). Then two arrows on the wheel, "Show all four arrows" on request. The voice keeps the call tone at 300 Hz or above.
- Lab 2 ("Open the shifter lab"): question, where the leftover ghost is loudest with a matched delay (near 300 Hz). The first line starts with the delay box at 14. Length and delay sliders, then shift and window once the delay has matched. "Try another line" answers: 39, 43, 27, 51.

Files: `5-files/ghost-start.py` (plain multiplication, worst ghost 100%) and `ghost-finished.py` (shifter, 35 coefficients, delay 17, worst 2.77% at 300 Hz). Their made-up voice has nothing below 300 Hz (harmonics from 420 Hz).

What the 5% target measures: the worst single tone, which sits at 300 Hz and whose ghost lands at 0 Hz. From 500 Hz up both 31 and 35 coefficients leave under 1%, so by ear they are nearly alike.

Numbers (computed with python3 and cmath; numpy not installed; the 31-coefficient shifter also simulated end to end on cosine tones):
- Turns per sample: 300 Hz 13.5°, 1,000 Hz 45°, 1,300 Hz 58.5°, 700 Hz 31.5°. Voice 300 to 3,400 Hz: wanted 600 to 3,700, ghost 0 to 3,100; ghost of 2,000 Hz at 1,700 Hz.
- Worked example tables at three decimals as above; y equals cos 1,300 Hz at all 8 samples.
- h[n] = 2/(πn), odd n: 0.637, 0.212, 0.127, 0.091, 0.071; same from (1 − cos πn)/(πn).
- Hann ½ + ½ cos(πn/16), n = −15 to 15 (lesson 14's Hann with N = 32, centred), phase exactly −90°: gain 0.3866 (100 Hz), 0.9004 (300 Hz), 1.0016 (1,000 Hz), 1.0050 (3,400 Hz); ghost 44.2%, 5.24%, 0.08%, 0.25%. Simulation: −61.9 dB at 1,000 Hz, −52.0 dB at 3,400 Hz. (The textbook Hann with zero endpoints, ½ + ½ cos(πn/15), would give 6.84% at 300 Hz: the lab must use the same window.)
- Worst ghost 300 to 3,400 Hz (25 Hz steps), Hann: 31 coefficients 5.24%, 35: 2.77%, 39: 1.13%, 43: 0.62%, 63: 0.25%.
- 31 plain: gain 0.9443 at 1,000 Hz (ghost 2.86%), 1.1458 at 300 Hz (6.79%, the worst from 300 to 3,400 Hz in 5 Hz steps, so it fails the 5% target), 0.7333 at 100 Hz (15.4%), 0.9644 at 3,400 Hz.
- h[n] as the average of sin(ωn) over 0 to π, checked numerically: n = 1, 2, 3, 5 give 0.6366, 0, 0.2122, 0.1273.
- Delay 15 samples = 1.875 ms. Unmatched delay, ghost |tan(θ/2)| with θ = 15 × 360° × tone ÷ 8,000: 500 Hz 19.9%, 1,000 Hz 41.4% (θ = 675°), 1,500 Hz 66.8%, 2,000 Hz 100%, 3,000 Hz 241%.
- Misconception: 2 samples is 90° at 1,000 Hz, 180° at 2,000 Hz, 45° at 500 Hz.

The page rounds sample 1 to two decimals (0.69 - 0.17 = 0.52) so that the printed arithmetic comes out as printed.

Next bug: calls through a partner network across the sea carry an echo of unknown delay, made inside the partner's network, with a different delay on every route; lesson 2's echo fix needs the delay, and you cannot send the partner a click (lesson 16, the cepstrum).

Assumptions:
- Lesson 3 teaches phase as how far behind a tone's dot sits (older is clockwise); lesson 8 teaches all-pass and linear phase; lesson 10 derived the ideal low-pass's coefficients by adding up the wheels it passes and taught truncation, windows, transition band and Gibbs ripple; lesson 13 counts an arrow times an arrow as four multiplications; lesson 14 shows the chord |1 − e^{jx}| = 2|sin(x/2)|.
- "Negative tone" is new wording here for the mirror arrow, introduced because the analytic signal needs it. It is not in the table's new terms and may deserve a glossary row.
- The 300 to 3,400 Hz voice band is the standard telephone band. "Ghost" names the lower copy; "image" is avoided because lesson 5 uses it.
- The table's "mirrored copy" is told as a lower copy made by the mirror arrows; it is literally mirrored only for voice tones below 300 Hz (200 Hz goes to 100 Hz), which the prose does not dwell on.
