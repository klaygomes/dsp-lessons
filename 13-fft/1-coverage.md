# Coverage: lesson 13

Every point of the first version, and where it went.

| Old section | Point | Status | Where, or why |
|---|---|---|---|
| Falling behind | Detector from lesson 12 rejects voices by computing bins 0 to 102; cheap chip falls behind | kept | The digits arrive late |
| Falling behind | Multiplication as the unit; arrow from a sample costs 2; 42,230 per block, 39 blocks a second, 1.65 million against 1 million | kept | The digits arrive late, Where does the time go? |
| Falling behind | Arrow turned by an arrow costs 4, the four products, multiply-cost figure | moved | Eight samples by hand, where the first such turn happens |
| Falling behind | Work grid, chip share 25,625 (61%) | kept | Where does the time go? |
| Falling behind | “65% more than the chip can give”, buy a faster chip or look for repeats | kept | The opening; 65% in Why stop at one split? |
| The DFT repeats itself | Block of 8, bins 0 to 7000 Hz, mirror bins | changed | A block of 4 comes first; mirror bins are lesson 12’s and are not retold |
| The DFT repeats itself | “Back” is clockwise; radians, 45° = 2π ÷ 8, back-wheel figure | kept, moved | Back in Four samples by hand; radians and the figure in the five-step fold |
| The DFT repeats itself | Guess about bins 1 and 5 | changed | A `::: guess` with four options about which samples |
| The DFT repeats itself | Angle table | dropped | The shared-arrows figure shows all sixteen angles, stepped |
| The DFT repeats itself | Even samples same, odd opposite, why (180° more), even part, odd part, bin 1 and bin 5 as sum and difference, any pair half a block apart | kept | Bin 1 meets bin 5, Eight samples by hand, the butterfly |
| Splitting eight samples by hand | Recording, even part as a four-sample DFT (2), odd part (2 right, 2 up, 2.83 at 45°), extra turn, 4.83 and −0.83 | kept | Eight samples by hand; the two arrow tables became two sentences and the odd-walk figure |
| Splitting eight samples by hand | Butterfly: definition, 4 multiplications, butterfly figure, X[k], E, O, W | kept | The figure now shows words only; symbols are in the formula block |
| Splitting eight samples by hand | Lab, act 1 | kept | Now you split one |
| Again, and again | 128, 80, 48; split down to single samples; split-tree; layer; N ÷ 2 per layer; log₂; FFT; 2N log₂ N; growth figure and 1,024; bit reversal | kept | Why stop at one split?; bit reversal in a fold; “position” dropped as a word, the reader counts the layers before log₂ is named |
| Again, and again | “one of the most used algorithms ever written” | changed | “turns up wherever there are signals” (no ranking to back), plus Cooley–Tukey and Gauss |
| Making it fit | 205 = 5 × 41, 256, 31.25 Hz, 32 ms, bins figure, 25% bar check 77% and 15%, budget 32,000 | kept | 205 won’t halve |
| Making it fit | Table of tone, bin, bin’s tone | dropped | The bins figure and the lab list the same |
| Making it fit | The live line’s 12% bar | moved | Next on the line, as the change that causes the next bug |
| Making it fit | Split table, mirror-bin aside, budget figure, 3 splits, 4,096, 128,000 a second | changed | The rule and 131,072 are open; the figure and the result lock until the lab. The table is dropped (the figure has all rows), 128,000 a second too (“an eighth of the chip” stays) |
| Why the split works | Two lines, five steps, wrap-wheel figure, B(N) = 2B(N/2) + N/2 | changed | Formula block and a fold with statement and proof. The B(N) recurrence is replaced by the layer count in the main path |
| Do you even need every bin? | 3,280, pole and zero reminder, H(z) product, recurrence, swing figure, 8.5 / 90 / 158, last step, 91.8, why it is the bin, 1,656, crossover at 16, voice rejection needs all | kept | Do you even need every bin?; algebra and proof in two folds; ring values are in the figure |
| Your turn | Lab act 2 | kept | Make it keep up |
| What people get wrong | FFT is not a rougher DFT, 2 × 10⁻¹², same resolution | kept | A `::: questions` block after the lab |
| Recap | Five points | kept | Recap |
| Next on the line | Loud 4 thrown away, faint keys, spill | changed | Shorter, ends in a question, and introduces the 12% bar |
| new | Four samples by hand; a second walk for the reader; 16-sample count; three questions to guess; spot the bug; three exercises; build your own FFT; start and finished files; code lines in both labs | added | Through the lesson |

## Where a newcomer got lost

- The first repeat shown was at eight samples, with an extra 45° turn, a table of angles and two tables of arrows in one passage.
- Two costs (2 and 4) arrived before either had been used.
- Bins 1 and 5 were explained as the first example, next to the mirror pairs 1 and 7, with nothing to tell the two kinds of pair apart.
- W₈¹, X[k], E[1] and O[1] appeared in a figure before the formula that names them.
- The 12% bar arrived from nowhere, after lesson 12 had chosen 25%.
- Goertzel’s recurrence, pole algebra and proof came as one long section after the fix.
