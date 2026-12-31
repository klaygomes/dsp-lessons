# Coverage: lesson 4

Every point of the first version, and where it went.

| Old section | Point | Status | Where, or why |
|---|---|---|---|
| A clean, wrong tone | East route crisp again and a quiet couple of weeks, a hearing clinic, test whistles, yes or no, 5,000 heard as 3,000, matched with a generator, not fuzzy or quiet | kept | Good news from the clinic, as a call from the audiologist |
| A clean, wrong tone | A patient who can't hear 5,000 Hz still says yes; lying, fluently | kept | Same section |
| A clean, wrong tone | Generator checked; the boost is LTI and can't move a tone; it happens where sound becomes numbers | changed | Same section, with "once it settles". Added: the two promises are about systems that take lists, so they never covered the sampler |
| What the phone stores | True tone, sample, sampling rate 8,000, 125 µs, phone looks away, stores, nothing else survives | kept | Between two samples, nobody’s watching |
| What the phone stores | Could two tones hand over the same list? | changed | A guess with buttons, in place of the quick question |
| Worked example 1 | The wheel recap (left-right is the cosine), 1,000 / 5,000 / 3,000 Hz samples n = 0 to 8 | changed | Round up the suspects. The reader writes 5,000 and 3,000 Hz (n = 0 to 4) by hand; the figure carries n = 0 to 8. The 1,000 Hz row is in the sampler figure |
| Worked example 1 | Differences only in the eleventh decimal; same-dots figure | kept | Same section |
| Worked example 1 | The far end plays the tone below the limit | moved | Same section, right after "alias", with the rule itself |
| When a wheel turns too far | Turn table (1,000 to 8,000 Hz, now a list so it can be read on a phone), 225° lower left, 135° upper left, mirror spots, 360° − 225° = 135°, n × 135° | kept | More than half a turn |
| When a wheel turns too far | Two-wheel figure and eight-sample mirror figure | changed | One stepped figure, n = 0 to 4, one wheel |
| When a wheel turns too far | Looks like a slower wheel backwards | changed | Same section, with "but less than a full one" |
| When a wheel turns too far | Cinema wheel, 23 turns at 24 pictures, 345°, 15° back, one turn a second; figure | kept | Same section, with sources |
| When a wheel turns too far | Lab and its three predictions | kept | Your hand on the true tone |
| The limit, and the alias | Tent, 4,500 to 3,500, 7,000 to 1,000, 8,000 to 0 | kept | Up, then down again (opens after the lab's questions). Added: 7,800 to 200 |
| The limit, and the alias | The limit and its knife edge; alias | kept | Defined in open text: More than half a turn, and Round up the suspects |
| The limit, and the alias | Fold the strip, 4,000 − 1,000 = 3,000, figure, "it moves, it doesn't blur"; guess 6,000 to 2,000 | kept | Up, then down again |
| Worked example 2 | 4,600 Hz, 207°, 153°, 3,400 Hz, sample table, the fan's squeal | moved | Catch the whistle. The table shows n = 0 to 5 |
| Worked example 2 | 8,000, 9,000, 13,000 Hz, zigzag figure | kept | All the way up. Added: the distance to the nearest multiple, and when the start flips |
| Worked example 2 | 4,000 Hz, from 1, −1 to all zeros with timing; figure | changed | Standing on the limit. The three-panel figure became a small lab where the reader finds the zeros |
| Why the fold is exact | T, x_c(nT), ω = 2πf/8000, full turns, cos(−ωn), distance to nearest multiple; full-lap figure; the book in full | moved | Fold "The fold rule, step by step", now a theorem with size and start angle |
| Why the fold is exact | 5π/4 − 2π = −3π/4, 3,000 Hz | kept | End of that fold |
| Why the fold is exact | Sampling theorem, in words | kept | Main path, after the folds. Added: a proof for finitely many tones; the general case is on trust, with a link |
| Why you can't fix it afterwards | No program can tell the lists apart | kept | A talk between the two lists. Added: unless told from outside |
| Why you can't fix it afterwards | Sample faster: 16,000, 112.5°, can't this month | kept | Same section |
| Why you can't fix it afterwards | Filter first, a circuit, frequency response still applies, gain, cutoff at half gain 4,000 Hz, slope 3,400 to 4,600, room, leak folds into 3,400 to 4,000, figure, honest silence | kept | Catch the whistle (filter, cutoff, slope) and Why you can't fix it afterwards. The figure and the cutoff’s numbers open after the lab |
| Why you can't fix it afterwards | Phone lines stop near 3,400 Hz to give the filter room; it keeps the voice away from the knife edge | kept | Same section, said as the answer to lesson 3’s open question |
| Your turn (old) | The call, recall of 3,000 and 3,400, voice-aliases figure, two places to try, goal, act 2 lab | moved | Catch the whistle; the figure after the lab |
| Your turn (old) | After the sampler: 2,400 Hz or lower, eats from 1,800 Hz | kept | Why you can't fix it afterwards |
| What people get wrong | Not blurry: a different, clean tone | kept | Not blurry. Wrong. Added: the size can change at exactly 4,000 Hz and its repeats |
| Recap | Five points, the turn per sample among them | kept | Recap |
| Next | Wideband line at 16,000, ghost above 4,000 | kept | Next on the line, without the word "mirrored" |
| new | Start angle flips under a fold (guess, table, rule); knife-edge lab; theorem for sums of tones; three end guesses; spot the bug; three exercises; start and finished files; code lines in the labs | added | Through the lesson |

## Where a newcomer got lost in the first version

- Every dot started at the right, and nothing said what happens when it doesn't.
- Two worked examples, two tables and the fold arrived before anything could be fixed.
- "More than half a turn looks backwards" met 405°, which looks forwards.
- The definition of "the limit" sat in the part that opened after the lab.
- Five steps of notation stood between the fold and the fix.
- The lab that fixes the bug came last.
