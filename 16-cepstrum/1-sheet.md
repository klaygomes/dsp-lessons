# The Echo With No Address

Objective: after this, you can find the delay of an unknown echo in a recording by taking its cepstrum (FFT, log of each bin's size, FFT again) and reading the quefrency of the tallest peak; you can explain why an echo D samples late ripples the gain every 8,000 ÷ D Hz, why a block needs more than 2D samples, and why a canceller working on a mixed recording must subtract its own shifted output.

Bug: calls through a partner network arrive with an echo (strength about 0.5) already mixed in, and its delay changes with the route. Lesson 2's canceller worked because it held the clean outgoing voice and knew the delay (2,000 samples); here there is no clean copy and no known delay, and the hardwired canceller adds a second ghost on a 1,200-sample echo.
Fix: the second lab, in "Fix the line": compute the cepstrum of an unknown call, read the delay off the peak's quefrency, guess the strength as twice the peak height (reads low), set the feedback canceller `clean[n] = heard[n] − strength × clean[n − D]`, and raise the strength until the cepstrum peak is gone.

Key words: per-sample step (the angle a dot moves per sample, 360° × tone ÷ 8,000; "turn" as a noun count stays a full revolution, as in lessons 3 to 15), lap (one full revolution, 360°), echo (not "reflection"; "ghost" only in the story), delay (not "lag", "offset"), strength (not "volume", "amplitude"; "gain" stays the lesson 3 word for how much the line scales a tone), ripple (not "wiggle", "wave"), log spectrum, cepstrum, quefrency (not "frequency"; "time" only as its unit), peak (for the echo's main one; "spikes" only for the row at D, 2D, 3D in the derivation), canceller, spectrum (lessons 12 and 14), wheel, bin, mirror (lesson 6's mirror arrow, and the mirror bin N − k).

Terms (as written in the prose):
- strength: how big the copy is compared with the original.
- ripple: the gain rises and falls in a regular pattern as you walk up through the tones.
- log spectrum: the logarithm of the size of every bin of the spectrum.
- cepstrum: the FFT of the log spectrum. It shows which periods the log spectrum repeats with: a peak at position D means an echo D samples late.
- quefrency: a position in the cepstrum, counted in samples or in seconds. A peak at quefrency 1,200 samples means something in the call repeats 1,200 samples, or 0.15 s, later.
- peak is used as the plain word, bolded once, not a new technical term.

Reused, with their earlier wording: tone as a wheel (360° × tone ÷ 8,000 per sample, the lesson 6 wording), gain (lesson 3), linear, time-invariant (lessons 1 and 3), unit circle and its mirror arrows, feedback, stable (lesson 6), DFT, bin, frequency resolution (lesson 12), FFT (lesson 13), window, leakage (lesson 14), the limit, alias (lesson 4).

Rules (the block rule is derived in the prose as bins per ripple = (8,000 ÷ D) ÷ (8,000 ÷ N) = N ÷ D > 2):
- An echo D samples late puts a ripple in the gain that repeats every 8,000 ÷ D Hz: D ripples round the whole circle of tones, so the cepstrum peak is at quefrency D.
- The block must hold more than 2D samples (N > 2D), which is the same as more than two bins per ripple, lesson 4's sampling rule applied to the ripple. A real voice wants several times that.

Misconception: "A long echo makes a long, slow ripple." · Why wrong: the ripple repeats every 8,000 ÷ D Hz, so a longer delay makes a tighter ripple (4 samples: 2,000 Hz; 40: 200 Hz; 1,200: 6.67 Hz; 2,000: 4 Hz), and its cepstrum peak moves further out.

Worked examples:
1. Tiny echo, D = 4, strength 0.5. 2,000 Hz comes out 1.5 times as tall from sample 4 on; 1,000 Hz comes out at 0.5 (the echo sits 180° behind). Gains: 0 Hz 1.5, 500 Hz 1.12, 1,000 Hz 0.5, 2,000 Hz 1.5, 3,000 Hz 0.5, 4,000 Hz 1.5. Log list at 16 bins 500 Hz apart (0 to 7,500 Hz, upper half mirroring the lower) repeats 0.41, 0.11, −0.69, 0.11. FFT ÷ 16 (the prose says so where 0.27 appears; a plain FFT gives 4.39): bin 4 ≈ 0.27, bin 12 ≈ 0.27 (mirror), bin 8 ≈ −0.13 (lopsided-ripple spike, doubled by crowding). Match at bin 4, the delay.
2. The ticket's call, D = 1,200 (0.15 s), strength 0.5. Ripple period 6.67 Hz. N > 2D = 2,400. Pure echo, no voice: N = 1,024 puts the peak at 176 (1,200 − 1,024, wrapped), N = 2,048 at 848 (2,048 − 1,200, mirror; 1.7 bins per ripple). With a voice: blocks of 8,192 with a Hann window, log spectra averaged over many blocks, the second transform once, tallest value from 100 to 4,096. The voice's pitch slides, so its peaks sink in the average and the echo's stays.

Derivation (book chapter 12, first edition, real cepstrum; one symbol D for the delay throughout, α for strength): ω tied to degrees (ω = 2π × tone ÷ 8,000; 1,000 Hz is π/4 = 45°; a lap is 2π) → y[n] = x[n] + α x[n − D], H = 1 + α e^{−jωD}, Y = X H → log|Y| = log|X| + log|H| → log(r e^{jθ}) = log r + jθ, so the real part of the log is the log of the size (checked: log(1 − 0.5j) = 0.112 − 0.464j, log 1.118 = 0.112) → log(1 + u) series with u = α e^{−jωD} → log|H| = α cos(ωD) − (α²/2) cos(2ωD) + (α³/3) cos(3ωD) − ... → spikes c[D] = α/2, c[2D] = −α²/4, c[3D] = α³/6, halves because a cosine is two arrows, the second showing as the mirror at N − D (bin 12 of the 16-bin list). The book's inverse-DFT note follows the derivation. Canceller: Clean(1 + αz^(−D)) = Heard, so 1 / (1 + αz^(−D)), poles at radius α^(1/D) = 0.99942 for α = 0.5, D = 1,200; raw-copy version gives 1 − α²z^(−2D).

Sections, in order: Every word, twice · An echo small enough for a pencil · The echo on the wheel · The voice gets in the way · A spectrum of a spectrum (with lab 1) · Why are there smaller spikes? · The partner’s call · The voice has peaks too · Fix the line (lab 2) · Recap · Before you go on · Can you spot the bug? · Your turn · The line you built.

Guesses and reader's moves: every tone 1.5 times as tall? (No) · 1,000 Hz samples 4 to 7 (−0.5, −0.35, 0, 0.35) · 1,500 Hz on the wheel (270°, 1.12) · delay 8, peaks how far apart? (1,000 Hz) · strength 0.8, swing of the logs in the valley and on the hump (2.20 both) · a list of eight entries repeating, 0.41, 0.34, 0.11, −0.31, −0.69, −0.31, 0.11, 0.34 (2 turns in 16, delay 2) · 2,048 samples for a 1,200 echo (848) · 8 blocks averaged (echo stays, pitch fades) · feedback canceller on one click, sample 8 (nothing).

Figures: echo-samples, gain-ripple, echo-wheel (stepped), delay-vs-ripple, log-spectrum, lapping-echo (stepped), tone-circle and list-dft (in a fold), lopsided-log, bins-vs-ripple, real-cepstrum (one block against the average of 8), cepstrum, canceller.

Formulas read step by step: the gain at 1,000 Hz (0.5); one cepstrum entry at position 4 of 16 (0.27).

Lab 1: task, make the gain's peaks 100 Hz apart (D = 80); then the log and cepstrum plots and a question about strength 0.9 (0.64 and −2.30); then sweep, pin, zoom. Past D = 80 the plots show the first 20 ripples. The echo in the sweep (1,000 Hz per second) sits D ÷ 8 Hz below the original.
Lab 2: the recorded call (18.5 s), log spectrum averaged over blocks of 8,192 with a Hann window, hidden delay 400 to 2,400 and strength 0.3 to 0.7. One prediction (too much strength flips the peak into a dip). Done when the delay is exact and the cepstrum there is under 0.01.

Files: the made-up call is 36,864 samples (8 blocks of 8,192, each starting halfway through the one before), with a pitch that slides between about 65 and 185 Hz. `echo-start.py` guesses 2,000 samples, has the canceller off and subtracts heard. `echo-finished.py` finds 1,340 samples, finds the strength where the peak falls to zero (0.50) and leaves 0.0% of the echo. Page exercise: `cancel(heard, D, s)`.

Tested with the finished file's voice: delays 200 to 3,000 in steps of 100 (and 1,152, 1,280, 1,340, 1,920, 2,048) at strengths 0.2, 0.3, 0.5 and 0.8: every delay found, under 1% of the echo left. Fails: strength 0.05 from 3,200 up, strength 0.1 at 4,000; a voice whose pitch doesn't move (finds 128); delays under 100.

Window and block length: white noise, 8,192 samples, strength 0.5: the cepstrum at D reads 0.250 at D = 100, 0.202 at 1,200, 0.119 at 2,400, 0.040 at 3,900. Without a window: 0.244, 0.197, 0.155, 0.110.

Numbers (plain python3 with a hand-written radix-2 FFT; numpy could not be installed, no network):
- D = 4, α = 0.5: sample tables as printed; |1 + 0.5 e^{−jωD}| = 1.5 (0, 2,000, 4,000 Hz), 1.1180 (500 Hz), 0.5 (1,000, 3,000 Hz); 4,500 Hz and 3,500 Hz both log-gain 0.1116.
- log 1.5 = 0.4055, log 0.5 = −0.6931, log 1.118 = 0.1116; series to 7 terms 0.4058; complex log of 1 − 0.5j = 0.1116 − 0.4636j.
- 16-bin log list: plain FFT bin 4 = 4.394 = 16 × 0.2747. Inverse FFT: −0.016 at 0, 0.275 at 4, −0.128 at 8, 0.275 at 12, zero elsewhere. 64 bins: 0.25 at 4, −0.0625 at 8, 0.0208 at 12.
- log 150 = 5.011, log 50 = 3.912, swing 1.0986 = log 1.5 − log 0.5.
- 8,000 ÷ 4 = 2,000 (2 humps below 4,000 Hz); 8,000 ÷ 40 = 200 (20 humps); lapping: 8,000 Hz × 45° per 1,000 Hz = 360° per sample of delay; 8,000 ÷ 2,000 = 4, 1,000 peaks below 4,000 Hz; 8,000 ÷ 1,200 = 6.667, 600 peaks; 0.15 × 8,000 = 1,200; 2D = 2,400.
- How far the echo sits behind at D = 1,200: 1,000 Hz 0°, 1,001.67 Hz 90°, 1,003.33 Hz 180°, 1,005 Hz 270°, 1,006.67 Hz 0°.
- Bins: 8,000 ÷ 1,024 = 7.81 Hz, 8,000 ÷ 2,048 = 3.91 Hz (6.67 ÷ 3.91 = 1.71 bins per ripple), 8,000 ÷ 8,192 = 0.977 Hz (6.83 bins per ripple).
- Pure echo cepstrum peak (exact log spectrum, N bins): N = 1,024 → 176; 2,048 → 848; 4,096 → 1,200; 8,192 → 1,200; all 0.25 tall.
- Figure simulation: a pulse train with a sliding pitch (125 ± 40 ± 20 Hz) and light noise, in syllables, through resonators at 700 and 1,200 Hz; echo 0.5 at 1,200; Hann window. One block of 8,192: c[1200] = 0.20, the voice's largest value from 100 on 0.06. Average of 8 blocks: c[1200] = 0.20, voice 0.02, c[2400] = −0.04. With a fixed pitch of 125 Hz the finished file's method finds 128 instead of the echo.
- Canceller pole radius 0.5^(1/1200) = 0.99942. Feedback canceller reconstructs the voice exactly (max error 9e−16); feedforward leaves exactly −0.25 × voice[n − 2,400].

Next bug: none. The last lesson closes on what the reader can do now, the book, and three free sources, opened and read: dspguide.com chapter 22 (homomorphic processing and the cepstrum), Allen Downey's Think DSP (greenteapress.com), MIT OpenCourseWare 6.341 (Oppenheim's course, problem sets with solutions, second edition of the book).

Assumptions:
- Lesson 2's canceller predicted the echo from the clean outgoing voice it held and subtracted it; this lesson says so and introduces the feedback canceller as new, justified by lesson 6's feedback and stability.
- "Spectrum" means the size of every DFT bin, as lessons 12 and 14 used it; restated at first use.
- Lesson 12 taught the DFT as comparing a list with N wheels, and that a mirror-symmetric list has a mirror-symmetric DFT (bin N − k); the prose restates the mirror at the reveal.
- The lesson uses the real cepstrum (log of the size). The book's chapter 12 (first edition, 1989) centers on the complex cepstrum, which keeps the phase and can be inverted; finding a delay needs only the real one.
- The book defines the cepstrum with the inverse DFT; for a real, mirror-symmetric log spectrum the FFT ÷ N is identical, and the prose says why.
- History: Bogert, Healy and Tukey, 1963, coined "cepstrum" (spec reversed to ceps) and "quefrency" (a shuffle of frequency) while studying echoes in seismic data; checked at mathworld.wolfram.com/Quefrency.html and agilescientific.com/blog/2012/3/23/the-spectrum-of-the-spectrum.html.
- The log(1 + u) series is proven for its real part, in a fold, with a little calculus.
