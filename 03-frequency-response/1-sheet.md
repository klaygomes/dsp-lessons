# The Wall on the Line

Objective: after this, you can measure a linear, time-invariant system's frequency response (gain and phase per tone), compute it from a short impulse response by adding arrows, and undo a muffle by boosting each band by one over its gain.

Bug: calls on the new east route sound muffled, as if through a wall (an old smoothing circuit, fitted to hide a now-retired exchange's crackle, with impulse response 0.15, 0.70, 0.15).
Fix: act 2 of the lab: measure the route's gain per band with test tones, then set each band's boost to 1 ÷ gain so route and boost together keep every band between 95% and 105%.

Key words: tone (not "note"; "frequency" only inside "frequency response" and as the book's word for pitch in Hz), the wheel and the dot (not "circle", "phasor", "unit circle"; unit circle is lesson 6), turns (not "rotates", "spins"), arrow (for a weighted copy in the sum), gain (not "attenuation", "level"), phase (not "lag", "offset"; "behind" and "trails" only as plain verbs explaining phase), frequency response (not "spectrum", "transfer function"), boost (not "amplify", "equalize"), band, the east route, the click (lesson 2's impulse), recipe (for the tones' proportions), keeps (for gain as a percentage; "passes" is lesson 6's word, avoid it here).

Terms (new here):
- tone as a wheel: a dot turning 360° × tone ÷ 8,000 per sample, whose left-right position is the sample. 45° for every 1,000 Hz.
- gain: how much a system scales one tone: output size divided by input size.
- phase: how many degrees the output's dot trails the input's.
- frequency response: for every tone, how much the system scales it and how far it delays it.
- band (small extra term, not in the table): a stretch of neighboring tones looked after by one boost knob, named by the tone at its middle. Between two middles the boost box blends linearly from one knob to the next, and past the end knobs it holds.

Reused: sample (lesson 1), signal, system, linear, time-invariant, clipping of the gain stage (lesson 1), impulse, impulse response, convolution (lesson 2).

Misconception: "A muffled voice was blurred or smeared: the route added or mixed sound." Why wrong: a linear, time-invariant system only scales and delays each tone; every tone out went in, and only a non-linear stage such as lesson 1's clipping adds tones. Story beat, not the sheet's misconception: the volume knob scales every tone equally, so the recipe stays muffled and loud callers clip.

Worked examples:
1. 2,000 Hz tone (1, 0, −1, 0, ...) through y[n] = 0.15 x[n] + 0.70 x[n−1] + 0.15 x[n−2]: out 0, 0.70, 0, −0.70, ... Same tone, gain 0.70, one sample late (phase 90°). Check with 0 Hz: gain 1.
2. 500 Hz + 3,000 Hz (vowel swell plus consonant edge), n = 0..9; outputs start at n = 2 because each needs the two samples before it. Each tone at size 0.5, so the input stays inside ±1. Convolution output n = 2..9 (from the unrounded samples): 0.279, 0.345, 0.359, −0.244, −0.014, −0.345, −0.624, −0.245, equal (to one in the last digit) to 0.977 × (500 Hz one late) + 0.488 × (3,000 Hz one late) (n = 2: 0.451 − 0.172 = 0.279). Labelled pairs, one sample shifted: n = 6 pure vowel −0.35 → −0.345; n = 4 pure consonant −0.50 → −0.244. Recipe 1 : 1 becomes 0.977 : 0.488.

Derivation: y = Σ h[k] cos(ωn − ωk) = A cos ωn + B sin ωn, A = Σ h[k] cos ωk, B = Σ h[k] sin ωk (sine = the dot's up-down reading). Arrow convention (series-wide): dots turn counter-clockwise, so a copy k samples old sits ωk CLOCKWISE behind; arrows of length h[k] point ωk clockwise, tip to tail, and end at (A, −B). G = √(A² + B²), φ = how far clockwise the end point sits (not tan φ = B/A, which fails at 2,000 Hz and in the left half); y = G cos(ωn − φ). Worked check at 3,000 Hz only (the 1,000 Hz check was cut as a repeat of the table): end point (−0.345, −0.345), G = 0.488, φ = 135°. Book form H(e^{jω}) = Σ h[k] e^{−jωk} = A − jB: size = gain, angle = −φ (the minus sign is the clockwise).

Figures (stills, or stepped with a note per step; nothing moves by itself; `2-figures/figures.mjs`): click, convolution (stepped, in a fold), tone-in-out (stepped), wheel, phase (stepped), same-delay, response, two-tones, parts-sum (in a fold), volume, cascade, arrows-turning (stepped), arrows, point (in the derivation fold), tone-bars (misconception). The seven bands are drawn by the act 2 lab.

Labs (`3-page/lab.js`):
- [[crank-lab]]: the wheel turned by hand. Tone 0 to 4,000 Hz in steps of 250, sample n 0 to 32 by button, slider or dragging the dot, with `x[n] = cos(n × turn)` beside it. Every tone in the steps gets home within 32 samples.
- [[lab]] act 1, explore: a tone slider 0 to 4,000 Hz, two wheels (into the east route, out of it) stepped by hand, gain and phase readout, play the tone or a caller, through the route or straight. Predict first: how much of 4,000 Hz is kept (about four tenths, not nothing as lesson 1’s smoother would).
- [[lab-act2]] act 2, fix: the west route, hidden (h = 0.10, 0.80, 0.10), seven bands. Predict what one boost of 1.30 everywhere does; send each test tone; set each knob; pass at 95% to 105% in every band. Two more routes follow: north (0.125, 0.75, 0.125) and harbour (0.05, 0.90, 0.05). A volume knob is there to fail with: it keeps the band ratios and, near × 3, clips the recorded caller (who peaks at 0.45).
- The lab's boost box is a 65-weight filter: about 33 samples (4 ms) of delay with the route's one. With exact knobs it stays within 102% everywhere; with every knob at the top of the tolerance it can reach about 107% at 0 Hz.

Facts from outside, checked at:
- F and S are hard to tell apart on a telephone: https://en.wikipedia.org/wiki/Spelling_alphabet
- Phone voice band, about 300 to 3,400 Hz: https://en.wikipedia.org/wiki/Voice_frequency
- Most of a sibilant's energy sits around 8,000 Hz: https://en.wikipedia.org/wiki/Sibilant
- Walls block low sounds less than high ones: https://commercial-acoustics.com/sound-advice/why-bass-is-hard-to-block/
- Equalizer: https://en.wikipedia.org/wiki/Equalization_%28audio%29

Numbers (computed with python3, math module; gain = 0.7 + 0.3 cos ω for the symmetric route, phase = ω):
- 0 Hz 1.000, 0°; 300 Hz 0.992, 13.5°; 500 Hz 0.977, 22.5°; 1,000 Hz 0.912, 45°; 1,500 Hz 0.815, 67.5°; 2,000 Hz 0.700, 90°; 2,500 Hz 0.585, 112.5°; 3,000 Hz 0.488, 135°; 3,400 Hz 0.433, 153°; 4,000 Hz 0.400, 180°.
- Angle of (A, B) (atan2): 2,000 Hz (0, 0.70) 90°; 3,000 Hz (−0.345, 0.345) 135°; 4,000 Hz (−0.40, 0) 180°. tan alone gives −45° at 3,000 and 0° at 4,000.
- Boosts 1 ÷ gain: 1.02, 1.10, 1.23, 1.43, 1.71, 2.05, 2.31 for 500 to 3,400 Hz; products with the rounded boosts 0.997 to 1.003.
- 1,000 Hz: A = 0.645, B = 0.645, G = 0.912, φ = 45°.
- Example 2 (each tone 0.5): inputs 1.00, 0.11, 0.35, 0.54, −0.50, 0.16, −0.35, −0.82, 0.00, −0.82 (exact −0.8155 at n = 7 and 9); n = 2 by hand 0.15 × 0.35 + 0.70 × 0.11 + 0.15 × 1.00 = 0.28; parts to 3 decimals, from the exact gains 0.97716 and 0.48787: 0.451/−0.172, 0.345/0.000, 0.187/0.172, 0.000/−0.244, −0.187/0.172, −0.345/0.000, −0.451/−0.172, −0.489/0.244 (exact sums 0.279, 0.345, 0.359, −0.244, −0.014, −0.345, −0.624, −0.245); click rule from the unrounded samples: 0.278903, 0.345480, 0.359460, −0.243934, −0.014485, −0.345480, −0.623878, −0.244648. At × 2 the output is 0.558, 0.691, 0.719, −0.488, −0.029, −0.691, −1.248, −0.489: n = 8 asks for −1.25, past −1.
- Ratio after the route: 0.488 ÷ 0.977 = 0.499. Volume × 2: 1.954 and 0.976, ratio 0.50.
- Route plus an exact inverse boost: output equals the input one sample late. With the lab's per-band knobs (95% to 105% accepted), tones can come out up to about 5% bigger, and a real boost's own delays can reshape peaks slightly; the prose says so and relies on headroom.
- Arrow end points (python3, clockwise convention): 1,000 Hz (0.645, −0.645), 0.912, 45°; 2,000 Hz (0, −0.70), 90°; 3,000 Hz (−0.345, −0.345), 0.488, 135°; 4,000 Hz (−0.40, 0), 180°.
- One-sample delay for every tone: the click 0.15, 0.70, 0.15 is symmetric around sample 1.
- One-sample delay: 0.125 ms.

Next bug: a hearing clinic plays a 5,000 Hz test whistle and patients hear a clean 3,000 Hz (lesson 4: a dot turning more than half a turn per sample).

Assumptions:
- Lesson 1 defines sample, uses tone and Hz informally, and its bug is clipping (samples past the line's range cut off flat). The prose avoids "gain stage" so "gain" has one meaning.
- Lesson 2 taught convolution both as "a sum of shifted, scaled copies of the impulse response" and as "each output sample is a weighted sum of recent input samples".
- The derivation uses real trigonometry (the cosine difference identity, stated not proved) instead of complex exponentials, since Euler's formula arrives in lesson 6; H(e^{jω}) is named only.
- The counter-clockwise direction is stated as a choice, so lesson 4 can show that the samples cannot see it.
- The boost box comes from the lab; building it from samples is lessons 6 and 10. The crackle the smoother hid is written out of the story (exchange retired), with the noise trade stated.
- The phone band 300 to 3,400 Hz is stated here and explained in lesson 4 (room for the anti-aliasing filter).
- The route's impulse response is symmetric, so its phase is a pure one-sample delay; unequal delays are left to lesson 8.
