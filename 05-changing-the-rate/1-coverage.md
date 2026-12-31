# Coverage: lesson 5

Every point of the first version, and where it went.

| Old section | Point | Status | Where, or why |
|---|---|---|---|
| A new neighbor | Lesson 4 fixed the whistle; wideband line at 16,000, tones below 8,000 Hz; you build the bridge | changed | Sing something for them, Mum, as a Monday launch. “Up to 8,000” became “below 8,000” |
| A new neighbor | Tickets: a second voice, goes down when the voice goes up | changed | A customer puts her mother on the line to sing a scale |
| A new neighbor | Hum 1,000 Hz: half size, second tone at 7,000 Hz; 500 and 7,500; meter figure; your line can’t store 7,000 | kept | Same section, behind a guess. “Frequency meter” defined there |
| The obvious bridge | Zeros between samples; in/out listing; definition of upsample; n and m = 2n; figure | kept | Same section |
| The obvious bridge | Zeros as placeholders; “is it silence?” | changed | A zero is a number too, as a talk |
| new | Which of lesson 1’s promises fails for the zero filler, and why a new tone is allowed | added | A zero is a number too |
| The wheel, at two speeds | Turn per sample at 8,000 and 16,000; flip and limit; 7,000 as alias vs real tone; figure; 22.5 + 157.5 = 180 | kept | Same tone, half the turn |
| The wheel, at two speeds | cos and sin as the dot’s shadows | changed | Only cos is recalled; lesson 3 teaches both and sin isn’t used here |
| The wheel, at two speeds | Table rows for 2,000 Hz | dropped | Not used by any argument; four rows read faster |
| One tone through the bridge | 1.00, 0.71, 0, −0.71, −1; halves; sum equals output; even identical, odd cancel | changed | Check the meter by hand: a guess at m = 1, table for m = 0 to 4. Stems figure carries m = 0 to 8 and the true tone |
| One tone through the bridge | Flip then 22.5° back; mirror spot on even, opposite on odd; two-dots figure | kept | Same section |
| One tone through the bridge | From one even sample to the next, the 7,000 Hz dot moves 45° backwards while the 1,000 Hz dot moves 45° forwards | kept | Check the meter by hand |
| Filling the gaps | Your own samples come through the average untouched, because their neighbors are zeros | kept | Give back one half, throw out the other |
| Optional box | Downsampling in the book’s letters, x_d[n] = x[2n] | moved | Fold “Why every tone, from any start, gets exactly one image”, last paragraph |
| One tone through the bridge | Lab, act 1, both predictions | kept | Move the hum, watch the ghost. Now with a line of code |
| The mirror rule | 180° − φ, 8,000 minus tone, definition of image, figure, voice 4,600 to 7,700, linearity, half size | kept | The mirror at 4,000 Hz |
| new | The image’s start angle is the tone’s, flipped | added | Same section, with a proof in a fold that includes f = 4,000 |
| Filling the gaps | Gain 2 below 4,000, 0 above; neighbor average 0.85 vs 0.92; h = 0.5, 1, 0.5; figure | kept | Give back one half, throw out the other. “Low-pass” defined there |
| Filling the gaps | Gain 1 + cos φ by the sum identity | changed | By lesson 3’s arrows, as “Your move” |
| Filling the gaps | 96% and 4%, 69% and 31%, distances, 7/15/31, recipe, ripple 9% to 7%, odd lengths | kept | Same section; ripple paragraph still locked. “Odd lengths have a middle sample” dropped: the lab offers only odd ones |
| The other direction | Downsample definition; 6,000 Hz “s”; kept samples; 2,000 Hz; figure | changed | Coming back down, as a guess with held figure |
| new | Downsampling is linear and not time-invariant (a click that vanishes) | added | Coming back down |
| The other direction | Fold onto 8,000 − tone; filter first; cutoff moves to 2,000 Hz; gain 1 | moved | Why the place matters, after the lab (only the filter’s numbers are locked), with the start flip and the 4,000 Hz exception in Coming back down |
| Bigger steps | L = 3, table, images at a third, L − 1, gain L, triple figure | moved | Fold “What if the bridge put in two zeros?” under “So it’s wideband now?”; table now m = 0 to 6 with columns for the three thirds |
| Bigger steps | Why L = 2 has no 9,000 Hz image, figure | moved | Same fold |
| Bigger steps | Bridge figure, where the filter goes | moved | Why the place matters |
| Optional box | x_e[m], (−1)^m, flip figure, book and chapter | moved | Fold “Why every tone, from any start, gets exactly one image”, now a theorem |
| Your turn (old) | Act 2: gateway then bridge, spec, budget 31, target figure | kept | Fix the bridge, both ways; target figure moved after the lab |
| What people get wrong | Upsampling adds no detail | kept | “So it’s wideband now?” The “s” is now said to be lost at lesson 4’s filter, before sampling |
| Recap | Five points | kept | Recap, with “neither is time-invariant” |
| Next | Ripple left; whine at 4,000 Hz inside the samples | changed | Next on the line; adds the 2,000 Hz whine; no later lesson named |
| new | Why not send each sample twice; why overshoot and ripple are equal; building it without multiplying by zero; three end guesses; spot the bug; three exercises; start and finished files; code lines in the lab | added | Through the lesson |

## Mistakes found in the first version

- The lab said the 4,000 Hz hum starts “at the top of its swing so it samples as 1, −1, 1, −1”. On the wheel a dot at the top reads 0. It starts at the far right.
- The lab told a reader with 47 samples in the wrong place that the filter “would meet the spec”. There it fails (voice 0.0% to 109.0%, alias 109.0%).
- “The s was lost the moment your line sampled it.” Lesson 4’s filter removes it before the sampler.
- The wideband line “carries tones up to 8,000 Hz”. The limit itself is a knife edge: below 8,000 Hz.
- The image’s start angle was never given; only tones starting at the far right were shown.
- The footer named the next lesson.

## Where a newcomer got lost in the first version

- Nothing said why a linear bridge was allowed to make a new tone, after three lessons that said it can’t.
- Three tables and a five-row comparison arrived before the reader had done anything.
- The neighbor average’s gain used a school identity, though lesson 3 gives it from three arrows.
- The optional notation box sat between the fix and the lab.
