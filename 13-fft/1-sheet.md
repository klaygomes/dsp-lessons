# The Detector That Couldn't Keep Up

Objective: after this, you can explain why bins k and k + N ÷ 2 share their work, compute a butterfly by hand, count the multiplications of a direct DFT (2 × N × N) and an FFT ((N ÷ 2) × log₂ N butterflies at 4 each), choose a power-of-two block that still separates the keypad tones, derive Goertzel's recurrence from a pole pair, and say when Goertzel beats the FFT.

Bug: to reject voices that fake a key, the detector computes bins 0 to 102 of every 205-sample block: 42,230 multiplications per block, 1.65 million a second, and the cheap chip from lesson 9 manages about 1 million. It falls behind live calls.
Fix: the lab in “Make it keep up”: switch the block to N = 256, then split the DFT into even and odd samples round by round until the multiplications per block fit the 32,000 budget (3 splits), and all the way to the FFT’s 4,096; the detector then decodes live key presses against lesson 12’s 25% bar. The 12% bar appears only in “Next on the line”.

Key words: multiplication (the one cost unit; "turn" only ever means a rotation), turn back / back = clockwise, split (not "decimate" in prose), even part / odd part, butterfly, layer, FFT, bit-reversed order, Goertzel, cos (the left-right part of an arrow, named in the Goertzel section), test wheel, bin, match, bar, block, frequency resolution (lesson 12 meanings).

Terms:
- butterfly: takes the odd result and turns it by one arrow of the test wheel, then adds the turned result to the even result for bin k and subtracts it for bin k + N ÷ 2; four multiplications.
- FFT: the DFT split into even and odd samples again and again until only butterflies are left; (N ÷ 2) × log₂ N butterflies, 2 × N × log₂ N multiplications, against 2 × N × N.
- Goertzel: a filter with a pole pair on the unit circle at one bin's point, run for N samples, whose last two outputs give that one bin.
- Helper words, defined in place: multiplication as the cost unit (a sample into an arrow costs 2, an arrow turned by an arrow costs 4), even part, odd part, layer (all the butterflies that combine small DFTs of one size into DFTs twice that size), bit-reversed order, cos θ (the left-right part of the arrow at angle θ).

Reused terms: DFT, bin, match, test wheel, block, frequency resolution, bar (lesson 12, 25%); filter, pole, unit circle, stable, H(z), j (lesson 6); lesson 1’s clipped list as the eight-sample recording.

Misconception: "The FFT is a faster, rougher approximation of the DFT (or one with better resolution)." Why wrong: it computes exactly the same N numbers in a different order; on 256 random samples the two differ by about 1.8 × 10⁻¹², rounding only, and the bins and the resolution 8,000 ÷ N are unchanged.

Worked examples, in this order:
1. N = 4, recording 3, 2, 1, 1, bins 0 and 2 by hand: even part 4, odd part 3, so 7 and 1. No multiplications, no arrows off the line.
2. The reader’s turn: bins 1 and 3 of the same recording: even part 2 right, odd part 1 down, so 2 right 1 down and 2 right 1 up.
3. N = 8, lesson 1’s clipped list 1, 1, 0, −1, −1, −1, 0, 1: even part 2 (lesson 12’s walk), odd walk 2 right and 2 up, turned back 45° to 2.83; the reader gets bin 1 = 4.83 and bin 5 = −0.83.
4. N = 256: 31.25 Hz, 32 ms, keypad bins 22, 25, 27, 30, 39, 43, 47, 52; 131,072 with no split (66,048 with mirror bins skipped), 33,792 at two splits, 17,920 at three, 4,096 at eight; budget 32,000.

Page order: The digits arrive late; Where does the time go?; Four samples by hand (pencil); Bin 1 meets bin 5 (guess); Eight samples by hand (pencil, butterfly, formula, proof fold); Now you split one (lab 1); Why stop at one split? (FFT, pencil on layers, bit-reversal fold); 205 won’t halve (the chart and the result lock until lab 2); Make it keep up (lab 2, broccoli, questions); Do you even need every bin? (Goertzel, formula, two folds); Recap; Before you go on, take a guess; Can you spot the bug? (split into halves instead of even and odd); Your turn; Next on the line.

Outside facts, checked at Wikipedia: [Cooley–Tukey](https://en.wikipedia.org/wiki/Cooley%E2%80%93Tukey_FFT_algorithm) (1965 paper; Gauss around 1805, asteroid orbits), [Goertzel algorithm](https://en.wikipedia.org/wiki/Goertzel_algorithm) (used for DTMF, cheaper than an FFT for few bins).

Derivation (chapter 9, decimation in time). On the page: the butterfly in words and figure, then the two lines as a formula block; the fold “Why it works for every even N and every k, in five steps” holds the statement (N even, k from 0 to N/2 − 1), the radians and W_N notation with the back-wheel figure, the steps (DFT; split into n = 2r and n = 2r + 1; pull out W_N^k; W_N² = W_{N/2}; E and O repeat after N/2 bins and W_N^{k+N/2} = −W_N^k) and the wrap-wheel figure. The book’s G[k], H[k] are E[k], O[k] here. The butterfly count comes from the main path: N/2 per layer, log₂ N layers, N a power of two.
Goertzel: the main path has the pole pair (with lesson 6 recalled), the swing figure, the formula block (recurrence and last step), the cost and the crossover. Two folds: (1 − p z⁻¹)(1 − p̄ z⁻¹) = 1 − (p + p̄) z⁻¹ + p p̄ z⁻², p + p̄ = 2 cos θ, p p̄ = 1; and why the last two outputs give the bin (subtracting p̄ s[n−1] leaves one pole at p, whose output at N − 1 is the DFT’s walk turned forward by N − 1 steps as a whole: same length), with the goertzel-final figure.

Figures (stepped ones have one note per step; the first step already shows something). Order on the page is the order of the prose, not of this list:
- [[diagram:multiply-cost]] (the cost unit; still): left, a sample value x turned into an arrow by the wheel's arrow (c, d): two product tiles, x·c and x·d. Right, an arrow (a, b) turned by (c, d): four tiles, ac − bd and ad + bc. Labels "2 multiplications", "4 multiplications".
- [[diagram:work-grid]] (the bill; stepped): a 103 × 205 grid, rows = bins 0 to 102, columns = samples, each cell = one sample turned (2 multiplications), filling row by row while a clock runs past the 25.6 ms block; the chip's share for that block (25,625 multiplications, about 61% of the 42,230) outlined. Still: the full grid with the share outlined and "42,230 needed, 25,625 available".
- [[diagram:back-wheel]] (clockwise convention and radians; still): one wheel with the right marked 0, turned-back positions 90° (down), 180° (left), 270° (up) with clockwise arcs, each also in radians (π/2, π, 3π/2), plus "360° = 2π" and "45° = 2π ÷ 8", with the 45° step drawn as a dotted spoke and labelled.
- [[diagram:shared-arrows]] (bins k and k + N ÷ 2 share arrows; stepped): bin 1 (45° back per sample) and bin 5 (225° back) stepping through samples 0 to 7; even samples light up together, odd ones joined by a "flip" mark. Still: eight pairs of arrows, even pairs identical, odd pairs opposite.
- [[diagram:odd-walk]] (the odd part by hand; stepped): the four odd-sample arrows tip to tail; their sum, 2.83 at 45°; that arrow turned back 45° to point right. No sums with the even part: the reader does those.
- [[diagram:butterfly]] (one butterfly; still): “even part” and “odd part” in, the turn on the odd leg, crossing lines, “bin k” and “bin k + N ÷ 2” out. No numbers, so it does not answer the question above it.
- [[diagram:split-tree]] (splitting down; stepped): an 8-sample block splitting into evens and odds down to eight single samples, then rebuilding upward, with a multiplication counter: 128 (direct), 80 (one split), 48 (all the way). Still: the full tree with the counts beside its levels.
- [[diagram:butterfly-network]] (layers; still): the 8-point network, inputs in shuffled order, non-zero turns labelled in degrees (45°, 90°, 135°), large minus signs, the bin 1 / bin 5 butterfly thick.
- [[diagram:growth]] (the gain grows with N; still): multiplications against N on log-log axes for N = 8 to 1,024: direct 2N² (128, 512, 2,048, 8,192, 32,768, 131,072, 524,288, 2,097,152) and FFT 2N log₂ N (48, 128, 320, 768, 1,792, 4,096, 9,216, 20,480), separated by line style; ratio labels at 8 (2.7), 256 (32), 1,024 (102). Prose and caption: going up each grid line is ten times the one below; going right N doubles at each tick.
- [[diagram:bit-reverse]] (bit-reversed order; still): positions 0 to 7 in binary, each with its bits mirrored (001 to 100), arrows from sample numbers to positions.
- [[diagram:bins-256]] (the new block length; still): frequency axis 650 to 1,650 Hz, bin ticks every 31.25 Hz, the eight tones as dots over bins 22, 25, 27, 30, 39, 43, 47, 52, empty bins shaded; 770 Hz marked "0.36 bin off". The 205-sample comb faint behind it, different line style.
- [[diagram:budget]] (the chip's budget; still): bars for all nine split counts at N = 256 (131,072 down to 4,096) on an ordinary axis from 0 (so the stacked butterfly share is drawn to scale), each bar split into "small DFTs" and "butterfly multiplications", a line at 32,000, bars below the line filled and above it hollow. Side note "205 = 5 × 41: no split".
- [[diagram:wrap-wheel]] (an N ÷ 2-sample DFT repeats after N ÷ 2 bins; stepped): a 4-sample wheel with four spokes (right, down, left, up). Bins 0 to 7 step through in turn, each showing its four sample arrows; bins 4 to 7 land exactly on the spokes of bins 0 to 3 (bin 4 = full turn = bin 0, bin 5 = 450° = bin 1). Still: the eight bins in two rows of four, columns identical.
- [[diagram:goertzel-swing]] (Goertzel ring; stepped): the unit circle with the pole pair on it at bin 20's point (35.1° up) and its mirror, the factor multiplication beside it (p + p̄ as two arrows whose up-down parts cancel), then the ring s[n] over 205 samples for key 5's 770 Hz pushing in time (swing about 8.5 in the first ten samples, labelled −8.5 at its dot; 90 around sample 100; −158 at sample 203, s[N−2], a swing of 158) and for a tone at the wrong speed staying small. Still: both finished traces, separated by line style. The wrong-speed tone has its own strip below, at the same scale.
- [[diagram:goertzel-final]] (the final step; still): s[N−1] = −117.2 on the horizontal axis; s[N−2] = −158.1 turned back 35.1° into the arrow (−129.3, 91.0) (recomputed: (−129.345, 90.979)); the subtraction drawn tip to tail, landing at (12.2, −91.0), length 91.79 labelled "the match of bin 20".
- [[diagram:crossover]] (Goertzel against the FFT; still): cost against number of bins at N = 256: Goertzel 258 × bins rising (2,064 at 8 bins, 4,128 at 16) against the FFT's flat 4,096, crossing just below 16; the 8 keypad bins marked.

Lab:
- [[lab]] (act 1): N = 8. Opens with one question only (recording and question); dials, plots, readouts and controls appear after the first answer. Partner-bin questions, then one of a second kind (add 1 to one sample: do bins k and k + 4 move together or apart?). Done at three right at the first try (partner questions count once per recording; bin 5 on the tone preset never counts).
- [[lab-act2]] (act 2, fix the bug): button “Put the caller on the line”; controls work at once. Block 205 or 256; at 256 one question (how many splits) before the split button. Meter against the budget, one line of feedback, the N and SPLITS code line, a timeline, the last digit’s two shares. Five exchanges (needing 3, 4, 5, 2 and 6 splits). Goertzel switch after the first fix.

Numbers (computed with python3, cmath; numpy not installed):
- Bill: bins 0 to 102, 2 × 103 × 205 = 42,230 per block; 39.02 blocks/s; 1,648,000 multiplications/s against 1,000,000 (65% over). Chip share per block 1,000,000 × 205 ÷ 8,000 = 25,625 (61%).
- N = 8 angle table (verified mod 360). E = 0, 2, 0, 2; O = 0, 2 + 2j, 0, 2 − 2j; W_8 O[1] = 2.828; X[1] = 4.828, X[5] = −0.828; direct DFT X = 0, 4.828, 0, −0.828, 0, −0.828, 0, 4.828.
- Direct vs FFT: N = 8, 16, 32, 64, 128, 256, 512, 1,024: 2N² = 128, 512, 2,048, 8,192, 32,768, 131,072, 524,288, 2,097,152; 2N log₂ N = 48, 128, 320, 768, 1,792, 4,096, 9,216, 20,480. Split once at N = 8: 80.
- N = 256: 31.25 Hz, 32 ms, 31.25 blocks/s, budget 32,000 per block. Split rows 0 to 8: 131,072, 66,048, 33,792, 17,920, 10,240, 6,656, 5,120, 4,608, 4,096. Direct with bins 0 to 128 only: 2 × 129 × 256 = 66,048. FFT per second 128,000 (12.8%).
- Keypad bins at N = 256 as tabled; 770 Hz is 0.36 bin (11.25 Hz) from bin 25, rivals at least 2.26 bins from any tone. Key 5, zero phase: 11, 80, 12, 5, 3, 92, 7, 4%.
- Bar rule at N = 256, 25% bar, every key over 16 × 16 start-phase pairs: 0 thrown out (own bins at least 77.0%, rival at most 14.6%).
- Whole keys at the 12% bar, N = 256, 16 × 16 start-phase pairs per key (22.5° steps), exactly one row and one column must clear: 4 thrown out 204/256 (144 as rows 770 + 852, "4 and 7"; 60 as rows 697 + 770, "1 and 4"); 5: 198; 6: 200; B: 206; 7: 46; 8: 20; 9: 14; C: 4; the 697 Hz and 941 Hz rows (1, 2, 3, A, *, 0, #, D): 0.
- Cliffhanger: 770 Hz alone into bin 27 at N = 256, 12 phases: 11.6% to 12.8%; key 4 (770 + 1,209) into bin 27 over 144 phase pairs: 8.9% to 14.6%. Keys at a tenth of full height, own bins, 16 keys × 16 phase pairs: 7.7% to 10.2%.
- FFT vs DFT on 256 random samples: max difference 1.79 × 10⁻¹². Bit reversal for N = 8: 0, 4, 2, 6, 1, 5, 3, 7.
- Goertzel, bin 20 (780.5 Hz, nearest 770 Hz), N = 205, key 5: angle 360 × 20 ÷ 205 = 35.12°; cos = 0.8179; 2 cos = 1.6359. s[N−1] = −117.19, s[N−2] = −158.14; W_N^k s[N−2] = (−129.35, 90.98); y = (12.16, −90.98), |y| = 91.788 = |X[20]| by direct DFT; y = p^{N−1} X[20] to 5 × 10⁻¹³. 91.788 ÷ 102.5 = 89.5%. Ring maxima: 8.5 (samples 0 to 9), 90.0 (95 to 105), 158.1 at sample 203.
- Goertzel cost per bin N + 2 (one per sample, two for the final turn; lengths not counted, as for DFT and FFT): 8 bins at N = 205: 1,656; direct 8 bins: 3,280; FFT 256: 4,096; crossover at N = 256: 4,096 ÷ 258 = 15.9 (8 bins 2,064; 16 bins 4,128).

Files: 5-files/fft-start.py (N = 205, SPLITS = 0: 42,230 per block, says “too slow”) and fft-finished.py (N = 256, SPLITS = 8: 4,096). Both write detector.wav, the keys and a click when each digit is reported.

Next bug: with the live 12% bar, most presses of a loud 4, 5, 6 or B are thrown away (198 to 206 of 256 phase pairs), because 770 Hz spills over the bar into the 852 Hz bin (11.6% to 12.8% alone, up to 14.6% with the column tone) or the 697 Hz bin, so two rows count, as if 4 and 7 (or 1 and 4) were pressed together; and faint rural keys (about 8% to 10%) stay under the bar and are missed (lesson 14, windows).

Assumptions:
- The cost unit is the ordinary multiplication throughout (the book counts complex multiplications, which are the butterflies here); trivial turns (by 1 or −1) are counted. Bin lengths (squares) are not counted for any method.
- The chip does about 1,000,000 multiplications a second: a story fact shared with lesson 12.
- The row for no splits counts all 256 bins; the prose notes the mirror-skipping direct DFT (66,048) and that real-input FFTs halve the same way.
- Lesson 6 taught that poles on the unit circle ring forever and are not stable, that a real filter's poles and zeros come in mirror pairs, and how to read a system function's bottom as feedback (its notch example). Goertzel uses all three.
- "cos" is named here for the first time as the left-right part of an arrow; lesson 6 used it in formulas.
- Under the bar rule a 4 is never decoded as a 7: the press is thrown away as "4 and 7 at once". Lesson 14's bug wording should be read that way.
