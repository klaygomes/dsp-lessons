# Coverage: lesson 14

Every point of the first version, and where it went.

| Old section | Point | Status | Where, or why |
|---|---|---|---|
| A new complaint | Live detector, row and column tones, DFT, FFT, 256-sample blocks, 32 ms | changed | Retold from lesson 13’s ending: the bar just came down to 12%. The recap of lessons 12 and 13 is gone |
| A new complaint | Keypad table of 16 keys | dropped | Lessons 12 and 13 showed it, and the lab’s pads show it again |
| A new complaint | Bar rule, loud 4 rejected, rural keys 7.7% to 10.2%, spectrum screen, lowering to 6% | kept | A loud 4, thrown out. The 6% became “lower the bar some more”, so that the first screen has two numbers |
| A new complaint | Bins k × 8,000 ÷ N, 31.25 Hz, tones 73 Hz apart, 852 Hz read at bin 27 | kept | A loud 4, thrown out; Back to the loud 4 |
| Eight samples, two tones | 8-sample block, 1,000 Hz and 1,500 Hz matches | kept | The same thing with eight samples. The two sample tables are the dots in the mid-turn figure, the match table is the leakage figure |
| Eight samples, two tones | Guess before the 1,500 Hz matches | changed | The guess is now on four samples |
| Eight samples, two tones | Leakage, spill callback, definition, block ends partway through a turn | kept | The same thing with eight samples |
| Two arrows per tone | Wheel, mirror arrow, up-down parts cancel | kept | The arrow that’s left over |
| Two arrows per tone | Test wheel, chains, full pile N ÷ 2 | kept | The arrow that’s left over; full size arrows and N in the proof fold |
| The leftover arrow | 22.5°, half a turn, 64%, the rule, closed loop, a tone on a bin leaks nowhere | kept | The arrow that’s left over. The closed loop is now 2,000 Hz on the 1,000 Hz bin, which is lesson 12’s octagon |
| The second chain | 15%, 49% to 79%, 60, 70, 30%, start dependence | kept | The second chain. The chain sizes for bins 2 and 3 are in the figure |
| The second chain | Lab, act 1 | kept | The second chain |
| The shape of a leak | One curve, lesson 10’s hump, main lobe, side lobes, 22%, 3% | kept | One curve behind every bin |
| Keypad at 256 samples | Rows table, 81%, 13%, 10% | moved | Fold in Back to the loud 4; the keypad-leak figure stays open |
| Keypad at 256 samples | 12.2%, 0.6%, 2.3%, 8.9% to 14.6%, 204 of 256, 144 and 60 | kept | Back to the loud 4; the chains in a fold, 144 in the figure’s note |
| Keypad at 256 samples | “the 5, 6 and B in the same row fare about as badly” | dropped | A side fact nothing uses (198, 200 and 206 of 256, recomputed, are in the sheet) |
| Keypad at 256 samples | No bar fits | kept | Back to the loud 4 |
| Why the leak has this shape | Formula, four steps, gap, chord, side lobes 1 ÷ (πd), check 0.64 | kept | Formula block, and a fold with the steps as a proof |
| Taper the edges | Hann window, Hamming, why Hann | kept | Soften the edges; the comparison in a fold |
| Taper the edges | 2.7%, full pile halves, 256 multiplications against 4,096 | kept | Soften the edges |
| Taper the edges | Hann keypad table | dropped | The text gives its worst leak and weakest own bin; the lab shows every bin |
| Taper the edges | 128 samples, table, 61%, half the block, exactly twice, three curves, trade | kept | Why not half the wait too?; the 128 table is dropped (window-trade figure and lab show it) |
| Choose both | 219 samples, 224 fails, bins decide, 1.75 bins and its condition, 320 ceiling, 208 and 256, plain 320 | kept | Where the bins land, with a guess and a pencil |
| Zero padding | Definition, 3.9 Hz, 769.5 Hz, unchanged leak | kept | Can’t you just add zeros? |
| Your turn | Lab act 2 | kept | Fix your detector |
| What people get wrong | Padding does not improve resolution, 38% | moved | Can’t you just add zeros? The second figure is in a fold |
| Recap | Seven points | kept | Recap, five points |
| Next on the line | Tip line, 300 Hz, second voice | changed | Retold to agree with lesson 15’s opening, ends in a question |
| new | Blocks one after another lose short loud presses; a new block every 64 samples, its cost, two figures | added | Some presses still go missing |
| new | Four samples by hand (50, 87, 50%) with a figure; a second formula block for the windowed match; four folded guesses and three folded questions; spot the bug; exercises; build it; start and finished files; code lines in both labs; step notes on the figures | added | Through the lesson |

## Where a newcomer got lost

- The first small case had eight samples, two tables of samples and a table of matches before any reason.
- The mirror arrow, the full pile, the frozen arrow and the leftover arrow arrived in two dense sections.
- The curve’s derivation was a long run of symbols in the main path.
- Four tables of percentages sat in the main path.
- “Walk” in lessons 12 and 13 became “chain” with no link between the words.
- The leftover loop figure said “1,000 Hz tone, 2,000 Hz bin” but drew the turn of the opposite case.
- Stepped pictures of the two bars in “No bar fits” showed nothing at steps 2 and 3 without animation.
