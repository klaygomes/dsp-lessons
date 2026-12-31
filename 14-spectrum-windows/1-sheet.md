# The Keys That Blur

Objective: after this, you can predict how a tone between bins spreads over a DFT, explain the spread with the two leftover chains (the tone's arrow and its mirror), and pick a window and a block length that tell the keypad's closest tones apart while still hearing a key ten times fainter.

Bug: the live detector from lesson 13 (256-sample blocks, no window, bar 12%, a key counts only when exactly one row tone and one column tone clear the bar) throws out loud presses of 4: the 852 Hz bin (row of 7) clears the bar along with 770 Hz, "4 and 7 at once" (and sometimes the 697 Hz bin, "1 and 4"). A faint rural line (keys a tenth as strong) is never heard: its own bins score 7.7% to 10.2%. Lowering the bar to 6% hears the rural keys but throws out every loud key in the top three rows. No bar works: the loud 4's leak reaches 14.6%, above the faintest key's 7.7%.
Fix: act 2 of the lab: switch on the Hann window, pick a block length of at most 320 samples whose bins land at least about 1.75 bins from every neighboring tone (256 is the intended answer), then set the bar in the live gap between the worst leak and the weakest faint key. Act 2's first case is a call center twice as strong as the loud customer, so at Hann 256 the gap is 5.4% to 9.2% (the prose's 5% bar fails there).

Key words: block (N samples, lesson 12; not "recording", "frame"), match (lesson 12, a % of a full-strength on-bin tone; not "reading", "level", "magnitude"), test wheel, turn back, bin, bar (lesson 12; not "threshold"), thrown out (a press rejected by the bar rule; not "misread", "confused"), leakage (not "spill" after it is named; "spill" only as the callback to lesson 12), leftover arrow, chain (lesson 12's walk for the counter-clockwise arrow) and mirror chain (the same for the mirror arrow), "full match" for the 100% (no "full pile", no "long/short chain"), mirror arrow (lesson 6), main lobe (lesson 10's "hump", renamed once), side lobe, window (only the taper w[n]), Hann window, Hamming window (lesson 10), zero padding, multiplications (the cost unit), loud customer / rural (faint) customer.

Terms (exact wording in the prose): leakage; main lobe; side lobe; zero padding, as in the Glossary of series.md. Helper words introduced in the text: chain, mirror chain, leftover arrow, Hann window.

## The page, section by section

| Section | What the reader does | Moments |
|---|---|---|
| A loud 4, thrown out | The problem, agreeing with lesson 13's last section. Spectrum screen | none |
| Four samples you can walk yourself | 2,000 Hz is clean; 1,000 Hz reads 50, 87 and 50% | guess, pencil (with the four-walks figure) |
| The same thing with eight samples | 0, 100, 0, 0, 0 against 25, 60, 70, 30, 25%; leakage; mid-turn | none |
| The arrow that's left over | Mirror arrow, chains, full pile, leftover arrow, the rule | pencil |
| The mirror chain | 64% and 15%, 60% and 70%, the end bins where both chains are equal; lab, act 1 | lab |
| One curve behind every bin | Main lobe, side lobes, formula block (0.64), proof in a fold | formula |
| Back to the loud 4 | 81% and 13%, 8.9% to 14.6%, 204 of 256, no bar fits | folds for the table and the chains |
| Soften the edges | Hann window, formula block (0.027), 2.7%, bar 5% | formula |
| Why not half the wait too? | 128 samples: 61%, main lobe doubles (all held until the guess) | guess |
| Where the bins land | 224 fails at 1.56 bins; the 1.75-bin rule and its condition; chart and the plain cut in folds | pencil |
| Some presses still go missing | Back-to-back blocks lose about a third of loud 40 ms presses; a new block every 64 samples | pencil |
| Can't you just add zeros? | Zero padding, and the misconception (38% stays) | none |
| Fix your detector | Lab, act 2 | broccoli |
| End | Recap, three folded questions, spot the bug (dividing by N/2), three exercises, build `match(x, k)`, teaser | recap |

Nothing is locked with `working`: the guesses hold their own answers, and no text above a lab states its answer.

Misconception: "Zero padding improves frequency resolution." Why wrong: the zeros add no sound, so the main lobe and side lobes depend only on the real samples and the window.

Figures: four-walks, spectrum-screen, leakage, mid-turn, two-arrows, leftover, two-chains, main-lobe, side-lobes, blocks-apart, blocks-overlap, chain-gap and chord (in the proof fold), keypad-leak, phase-wobble (fold), bar-seesaw, hann-taper, effective-length, hann-three-curves (fold), window-trade, lobe-vs-length, zero-padding, padding-myth (fold). Stepped figures have one note per step; nothing moves by itself.

Labs: act 1 (tone, start, block length, chains of one bin) and act 2 (window, block length, bar; three cases). Both show their settings as lines of code.

Files: 5-files/leak-start.py (no window, bar 12%, hears nothing) and leak-finished.py (Hann, bar 5%, all 16 keys of both lines heard at 16 pairs of starts each, writes keys.wav). Of all block lengths to 320, one plain block passes: 299 samples (leak 8.9%, faint 9.0%), and the text says so.

Derivation (chapter 11 of Oppenheim and Schafer, Discrete-Time Signal Processing, 1989): sum of e^{jΔn}; geometric series; |1 - e^{jx}| = 2|sin(x/2)|; match |sin(πd) / (N sin(πd/N))|; zeros one bin apart; side lobes about 1 ÷ (π d).

Overlapping blocks (320-sample press, Hann 256, bar 5%, random starts and offsets, 4,000 presses): a new block every 256 samples misses 1,479 loud presses and no rural one; every 64 samples misses none and reads no wrong key. A scan of blocks covering any part of a press (step 4 samples, 8 x 8 starts) finds no wrong key for loud or rural at 5%. For the call center (2x) a few partial blocks can read a wrong key at bars of 6% and 7% (and 9%), not at 8%. Cost 4 x 4,352 = 17,408 multiplications per 256 samples, of 32,000.

Numbers (computed with python3 and cmath; numpy not installed; exact DFT sums on cosine tones at 8,000 samples/s; match = |X[k]| ÷ (sum of window ÷ 2); Hann periodic; whole keys = row tone + column tone, independent starts on a 16 × 16 grid unless stated):
- 8,000 ÷ 256 = 31.25 Hz, 256 samples = 32 ms, 320 = 40 ms, 8,000 ÷ 8 = 1,000 Hz, 8,000 ÷ 2,048 = 3.906 Hz, 2,048 − 256 = 1,792. Tone gaps 73, 82, 89 Hz (rows), 127, 141, 156 Hz (columns).
- Napkin chains: long 0.641 (bins 1 and 2), 0.225 (bin 3); mirror 0.150 (bin 1), 0.127 (bins 2 and 3). Start-phase ranges over 72 starts: bin 1 49.1% to 79.1%, bin 2 51.3% to 76.8%, bin 3 9.8% to 35.2%; at the start 1.00: 60%, 70%, 30%. Mirror leftover angles: −112.5°, −157.5°, −202.5° per sample.
- 770 Hz at N = 256: 24.64 bins; bin 27 is 2.36 bins away, bin 22 2.64. Into bin 27: long chain 0.1221, mirror 0.0060 (about 52 bins away: (−770 − 843.75) ÷ 31.25 = −51.6); alone 11.61% to 12.80%. Into bin 22: 10.3% to 11.6%. 1,209 Hz into bin 27: 0.0227 and 0.0045.
- Plain 256 tone-alone rows (zero start): 697 [85.6, 9.5, 5.4, 3.3]; 770 [10.3, 80.6, 12.8, 5.9]; 852 [4.8, 10.6, 89.2, 8.3]; 941 [1.6, 2.4, 3.7, 98.1] %.
- Whole key 4 (770 + 1,209 Hz), 72 × 72 starts: 852 bin 8.89% to 14.62%; 697 bin 9.15% to 13.60%. At a 12% bar over 256 start pairs: 52 decoded, 144 thrown out by the 852 bin, 60 by the 697 bin. Row 770 keys thrown out 204, 198, 200, 206 of 256; row 852 keys 46, 20, 14, 4; rows 697 and 941 none. Faint keys (strength 0.1), all 16: own bins 7.70% to 10.16%, all missed at 12%, all decoded at 6%. At a 6% bar loud keys in rows 697, 770, 852 are thrown out 256 of 256; row 941: 140, 170, 88, 0.
- Hann 256 tone-alone rows: 697 [94.2, 1.5, 0.3, 0.1]; 770 [1.8, 91.9, 2.7, 0.2]; 852 [0.2, 2.5, 95.6, 1.3]; 941 [0.0, 0.1, 0.4, 99.2] %. Whole keys: worst leak 2.69%, weakest own 91.9%; faint 9.19%; bar 5% decodes 4,096 of 4,096 loud and 4,096 of 4,096 faint.
- Hamming 256 (0.54 − 0.46 cos(2πn/N)), whole keys: worst leak 1.07%, weakest own 89.7%; first side lobe 0.74%; at 10.5 bins Hamming 0.43%, Hann 0.028%.
- Chain angles at the napkin, start 1.00: short vs long chain 112.5° (1,000 Hz bin), 67.5° (2,000 and 3,000 Hz bins); totals 0.5995, 0.6995, 0.2980. 8 arrows at 22.5° span 157.5°.
- 1,209 Hz into bin 27: 1.82% to 2.72% (long chain 2.27%, mirror 0.45%). Hann arrow response 0.5, 0.170, 0, 0.024, 0, 0 at 1, 1.5, 2, 2.5, 3, 4 bins.
- Hann 128 tone-alone rows (bins 11, 12, 14, 15 at 687.5, 750, 875, 937.5 Hz): 697 [98.5, 61.4, 0.7, 0.3]; 770 [27.4, 93.6, 8.8, 1.6]; 852 [1.9, 10.7, 91.6, 24.4]; 941 [0.1, 0.2, 45.8, 99.8] %. Hann above 1/2 for 32 < n < 96 (cos(2πn/N) < 0).
- Plain 320 whole keys: worst leak 10.72%, weakest own 68.5% (faint 6.85%, quoted as 6.85%, quoted as 6.8%).
- First side lobe: plain 0.217 at 1.43 bins; 1 ÷ (π × 1.43) = 0.223; 1 ÷ (π × 10.5) = 0.0303; plain match at exactly 10 bins = 0. Hann first side lobe 0.0267.
- Identity check: |1 − e^{jx}| = 2 sin(x/2) at x = 1.234 (1.15718 both).
- 2 × 8,000 ÷ 73 = 219.2 (the tempting rule the prose refutes); Hann main lobe edge 62.5 Hz at 256, 125 Hz at 128.
- Pass/fail by block length, Hann, lab lengths (steps of 8), all 32 presses over 16 × 16 starts. Loud customer (1) and rural (0.1): fails at every length to 200 and at 224; passes 208, 216, 232 and every length 240 to 320 (and on to 512). Call center (2) and rural (0.1), act 2 case 1: passes 208 and 240 to 320; fails 216, 224, 232 and every length to 200. Closest neighbor landing in bins: 176 1.67, 184 1.60, 192 1.27, 200 1.57, 208 1.85, 216 1.79, 224 1.56, 232 1.79, 240 2.09, 248 1.87, 256 2.26, 264 2.00, 272 2.18, 280 2.61, 288 2.67, 296 2.21, 304 2.51, 312 2.82, 320 2.80. Hann curve at 1.56, 1.67, 1.79 bins: 14.0%, 9.3%, 4.9%. At 224 the 697 row's bin is 20 (714.29 Hz), 55.7 Hz from 770 Hz; a loud 4 leaks 14.0% into it at every start.
- Zero padding 256 → 2,048, plain, 770 Hz alone: bin 197 (769.53 Hz) 99.6% to 100.5% over starts; bin 216 (843.75 Hz) 11.61% to 12.80%.
- Hann 128, 697 Hz evaluated at exactly 770 Hz: 37.7%.
- Cost: Hann 256 multiplications per block; FFT 1,024 butterflies × 4 = 4,096.

- Four samples, 1,000 Hz (1, 0.71, 0, -0.71): bins 0, 1, 2 read 50, 86.6, 50%. Bin 1 chains: long 65.3%, mirror 27.1%, 45 degrees apart. Bin 0: 65.3% and 65.3%.
- Spot the bug: Hann on an on-bin tone divided by N/2 prints 0.5.
- Formula blocks: 1 / (8 sin(pi/16)) = 0.64; Hann match of 770 Hz at bin 27, start 0, 256 samples = 0.027.

Next bug: shifting a whole call up 300 Hz for a newspaper's voice-disguise tip line creates a second, fainter copy of the voice underneath (lesson 15).

Assumptions:
- The bar rule and the 12% live bar come from lessons 12 and 13 as revised. A 4 is never decoded as 7; it is thrown out. My count over a 16 × 16 start grid per key (204 of 256 presses of 4, 892 of 4,096 over all keys) differs from lesson 13's sheet sampling (46 of 256 presses over 16 keys × 16 starts), because lesson 13 spread its 256 presses over all keys. The prose quotes my per-key count; lesson 13's cliffhanger says "sometimes", which understates how often the 770 Hz row is thrown out.
- "A tenth as strong" stands in for the level spread between lines.
- The 40 ms shortest key press is the commonly cited DTMF minimum (lesson 12 says "about 40 ms").
- Lesson 10 named side lobes and the central hump informally and taught the Hamming window; the Hann formula is new detail here.
