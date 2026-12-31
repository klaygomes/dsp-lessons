# Which Key Did They Press?

Objective: after this, you can walk a short block of samples against a backward test wheel by hand, say which tone each bin stands for (k × 8,000 ÷ N Hz), choose a block length whose frequency resolution gives every keypad tone its own bin with an empty bin between neighbors, and decode a DTMF key from the one row bin and one column bin that clear the bar.

Bug: the support line must tell which keypad key a customer pressed, from samples alone.
Fix: in the second lab, choose N so the eight keypad tones land on eight different bins with room between them (N = 205 recommended), then read the row bin and column bin that clear the 25% bar for each press of a four-digit account number.

Path of the page: the job (keypad, DTMF); one test tone, multiply and add, with a guess for the wrong tone; the same tone a quarter turn behind hides (guess); the walk, four samples by hand, then the reader's four as a guess; match; why the wheel turns backward (mirror arrows); which test wheels (octagon, bins, DFT as the arrows X[k], one formula in the main path and the book's in a fold, mirror bins, proof folds); first lab; bins shared, resolution, spill, empty bin; the bar; second lab; why 205 and decoding key 5; recap and the closing sections.

Key words: tone (not "frequency" for the sound itself; "frequency resolution" is the term), test tone (the one-line test), test wheel (not "reference", "basis", "kernel"), backward = clockwise, walk (the samples laid tip to tail), match (not "correlation", "energy", "power"), bin, block (N samples), DFT, frequency resolution, row tone / column tone, left-right sum / up-down sum, spill (the one-word stand-in for leakage), bar, multiplication (the cost unit in the last section).

Terms:
- DTMF (dual-tone multi-frequency): the keypad's two-tone scheme, where a key plays the tone of its row and the tone of its column together.
- test tone: your own copy of the tone you're looking for, multiplied with the recording sample by sample and summed.
- test wheel: a wheel turning backward, clockwise, at the test tone's speed.
- match: how far the walk of a block's samples, each laid along the test wheel, ends from its start.
- bin: a numbered slot; bin k holds the wheel that makes k turns in N samples, at the tone k × 8,000 ÷ N Hz, and the match the recording gets against it.
- DFT: the list of the arrows X[0] to X[N − 1]; each arrow's length is that bin's match.
- frequency resolution: the spacing between neighboring bins, 8,000 ÷ N Hz.
- bar: the match a bin must clear for its tone to count; a key counts only when exactly one row tone and exactly one column tone clear it (25% here; lesson 13 lowers it to 12% and lesson 14 depends on it).

Reused: sample, the limit, alias (lesson 4); the wheel and phase (lesson 3); shadow (lesson 7); unit circle, mirror arrow, zero, pole, H(z) (lesson 6); the cheap chip (lesson 9).

Misconception: "The DFT finds the tones in the recording." It only reports how well the recording matches N test wheels fixed in advance; a 770 Hz tone shows as bin 20 (780.5 Hz) at 90% with spill into bins 19 and 21. A decoder that reads only the nearest bin cannot separate two tones that share it.
Secondary pitfall: a single test tone misses a tone with the wrong phase.

Worked numbers:
1. Eight samples 1, 0, −1, 0, ...: 2,000 Hz test sums to 4; 0, 1,000, 3,000 and 4,000 Hz to 0. The tone a quarter turn behind, 0, 1, 0, −1, sums to 0 on that test.
2. Walk: four samples 1, 0, −1, 0 end 2 right; 0, 1, 0, −1 end 2 down. Eight samples: (4, 0), (2.83, −2.83), (0, −4), all 4 long. Half a turn behind: (−4, 0); N = 16: 8.
3. DFT of 1, 0, −1, 0, ...: 4 at bins 2 and 6. A tone at 0 or 4,000 Hz gets N × |cos(start)|.
4. 2,500 Hz at N = 8: 1.0, 1.19, 2.8, 2.4, 1.0 in bins 0 to 4. 1,500 Hz: the same list in reverse.
5. Nearest row bins: N = 8: 1,1,1,1; 40: 3,4,4,5; 100: 9,10,11,12; 205: 18,20,22,24. Columns at 205: 31, 34, 38, 42. At 40, columns 1,336 and 1,477 share bin 7.
6. Spill, share of a full match, one tone, long block away from 0 and 4,000 Hz: halfway between bins about 64% (at N = 8, 1,500 Hz: 60% and 70%); at 1.5 bins about 21%; at 2.5 about 13%. With both tones of a key, a keypad rival can reach 24.8% at N = 166 and 25.2% at N = 175. One forward half arrow d bins off: |sin(180° d)| ÷ (N sin(180° d ÷ N)).
7. Key 5 at N = 205: 13, 90, 12, 7, 8, 92, 6, 3% of 102.5. Bin 19 32%, bin 21 20%. Both tones a quarter turn behind: 88%, 91%. At N = 100: 697 Hz bin 48%, 770 Hz bin 77%.
8. Bar: over all 16 keys and all phases at full strength, own bins at least 85.9%, keypad rivals at most 16.2%.
9. Lengths with an empty bin, up to 40 ms: 166, 175 to 177, 184 to 189, 193 to 200, 203 to 320. Many lengths without one still read every key (93, 113, 151, 167 to 169, 180 among them), so the lab says only that there is little room there.
10. Block not aligned with the press: a 40 ms press puts at least 160 of its samples into some 205-sample block; simulated at 160 to 205 samples, all keys and random phases, own bins at least 69%, rivals at most 21%, all read.
11. Last section: 103 bins × 205 samples × 2 = 42,230 multiplications a block; 39.02 blocks a second; 1.65 million against about 1 million.

Assumptions and sources:
- The 40 ms minimum key press is the commonly cited DTMF receiver figure (ITU-T Recommendation Q.24, not opened), stated as the shortest press a receiver has to accept, "about". 205: MathWorks, "DFT Estimation with the Goertzel Algorithm" (opened), which chooses it because it minimizes the error between the tones and the estimated frequencies.
- About 1,000,000 multiplications a second for the chip is a story fact.
- The first lab comes after the bins are defined, so that every lab question is about something already taught.
- The second lab starts each block where its press starts; the page says so.

Figures: keypad, test-tone (steps), hidden-tone, sample-arrow, shadows, mirror-arrows (steps), unspin, polygon, bin-wheels (steps), dft-bars, circle-bins (in a fold), bins, spill, key5-bars. No figure moves by itself.

Files: `5-files/keypad-start.py` (N = 40, reads ????) and `keypad-finished.py` (N = 205, reads 5839); both write `keypad.wav`. Done needs the right number, an empty bin between neighboring tones and at most 320 samples; the shortest such N is 166.
