# Coverage: lesson 2

Every point of the first version, and where it went.

| Old section | Point | Status | Where, or why |
|---|---|---|---|
| Hello, hello | Booster now ×1.6, ticket, canyon, “hello”, stammering, 0.25 s × 8,000 = 2,000 samples | kept | Hello? ...hello. Delayed auditory feedback got its name and a link |
| Hello, hello | Cast, the box, the leak, predict it and subtract it; the-line figure | kept | Hello? ...hello. The box got its real name, hybrid |
| Echo path | Linear and time-invariant, shown by running two tests | changed | The box you can’t open: a talk, then stated as our assumption, because tests can’t prove it (lesson 1) |
| Echo path | T, x, y, y[n] = T{x[n]} | kept | The box you can’t open |
| Echo path | LTI never adds a tone; one measurement tells everything | kept | The box you can’t open, with “once it settles” |
| Shortest sound | Impulse, δ[n], shifted and scaled, why minus means later, figure | kept | Poke it with an impulse. The table of the click is carried by the figure and the sentence |
| Shortest sound | Impulse response, figure, 2,002 numbers, delay and two sizes | kept | Poke it with an impulse, figure now stepped |
| Shortest sound | Table of h[n] | dropped | The figure and the next paragraph carry the same numbers |
| Shortest sound | Click of 0.1, divide; quiet moment; lab line is quiet | kept | Questions block. Added: hiss grows tenfold too |
| One word | “hi”, guess, word as clicks, four bullets, copies figure and table, 2,001 sum | kept | A word is only a row of clicks. The guess is now a bet with buttons that holds the working back |
| One word | Start, peak, five samples, 4 + 2,002 − 1 = 2,005, not just quieter | kept | Same section. The empty 2,005 column left the table for the sentence |
| Lab | Act 1 | kept | Same section, new voice |
| Lab | Act 2 prediction about a one-sample slip on a real voice | changed | It asked about something not yet taught. Now: how much echo is left of words the click never tested |
| Rule named | Convolution, the sum, Σ, k over all integers, loop, star | kept | Its name is convolution. Read aloud, with one small number |
| Rule named | Column view, table at 2,002, flip and slide, figure | kept | One output sample at a time. Added: the reader slides to 2,003 |
| Lesson 1 system | Smoother, h = 0.5, 0.5, tone table, n = 0, figure | kept | Not only for echoes. Table turned upright for phones |
| Lesson 1 system | Booster counter-case, figure | kept | Not only for echoes, as a bet |
| One click | Derivation, figure | kept | Why one click is enough. Exact theorem and steps in a fold, now with its condition (finitely many nonzero samples) |
| One click | x * h = h * x, two-term reading, figure | kept | Main path states it, fold proves it |
| Catching | Earpiece equations, canceller, D, a, b, code, figure, linearity, drift | kept | Catch the echo. Added: time-invariance, adaptive filter link |
| Your turn (old) | Act 2 lab and its two steps | moved | Into Catch the echo, as soon as the reader has what it takes |
| Your turn (old) | Slip the delay, 133% and 59% | moved | The lab’s own messages and the slip lab |
| How exact | Echo meter definition | moved | Before the lab, which needs it |
| How exact | Why the meter squares: negative samples count like positive ones, big ones count more | moved | With the definition, before the lab |
| How exact | Sizes 10% low, 1% | kept | How exact must your guess be? |
| How exact | “hi” one sample late, table and figure, 133% | kept | The table is dropped: the figure shows the same numbers |
| How exact | Guess: does the steady tone do better or worse than “hi” | dropped | The lab’s prediction now comes first and already settles it. Replaced by the 8-samples-late bet in the new lab |
| How exact | Tone table, 59% | moved | Into the fold with the formula |
| How exact | Slip by pitch, figure and table | kept | Figure only; the table repeated it |
| How exact | “A large error ruins it everywhere”, 20 samples, 0 to 400%, about 200% | changed | “Everywhere” was false: 400, 800, 1,200 Hz and so on leave 0% |
| How exact | Real voice lands near the slow end, about 25% | kept | Said from the recording itself (more than 90% below 1,333 Hz), not from “phone engineers know”. Open to read, since the lab now asks a different question |
| Wrong | x[n] × h[n] predicts no echo, NumPy, np.convolve, figure | changed | Inside Its name is convolution. NumPy refuses arrays of 4 and 2,002; only the padded word gives zeros |
| Recap | Six points | kept | Recap, five points |
| Next | Muffled, through a wall | kept | Next on the line |
| new | A talk with the box, two bets, slip lab, proof of 2 − 2 cos(ωk), three guesses, spot the bug, three exercises, start and finished files, broccoli, cauliflower | added | Through the lesson |

## Where a newcomer got lost in the first version

- “Linear, because we ran the tests” right after lesson 1 said tests can’t prove it.
- The answer to “make a guess” about the echo sat in the next paragraphs.
- Three tables and two figures in a row around the one-sample slip.
- The echo meter was used by the lab before most readers had reached its definition.
- The nine-column tone table ran wide on a phone.
