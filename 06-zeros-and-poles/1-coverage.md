# Coverage: lesson 6

Every point of the first version, and where it went.

| Old section | Point | Status | Where, or why |
|---|---|---|---|
| A new complaint | Bridge clean; whine at 4,000 Hz from a clock chip, inside the samples, out of reach of the filter before the sampler; can code remove it | changed | Somewhere between B and C: a piano tuner calls, and both whines arrive as two tickets, as lesson 5 ended |
| The laziest idea | Average with the one before; the whine's table of zeros; average figure | kept | The laziest filter in the world, as a guess |
| new | What happens at n = 0, and "after it has settled" | added | Same section |
| The laziest idea | 0 Hz passes 100%; 500 Hz table; touch smaller, half a sample late | kept | Same section |
| The laziest idea | Definitions of filter, passes, removes | kept | Same section |
| Every tone turns a wheel | Lesson 3's wheel, wheel figure | kept | Why it works: a point halfway |
| Every tone turns a wheel | Backwards dot, same shadow | moved | The arrow nobody ordered, where it is used |
| Every tone turns a wheel | Midpoint: 98%, 11.25°; midpoint figure; lab 1 | kept | Why it works; the lab gains a code block |
| A circle that holds every tone | The curve read aloud: 92% at 1,000 Hz, 71%, 38%, 0 | kept | 92% opens Every tone on one wheel; the others are in the lab and The point where nothing gets out |
| A circle that holds every tone | Unit circle, top half; figure | kept | Every tone on one wheel, labeled in degrees |
| A circle that holds every tone | Radians; ω; 2,000 = π/2 and so on; figure | moved | A filter in one number, where Python first asks for an angle; the figure is a still |
| A circle that holds every tone | Zero; distance rule with one zero; 2 for 0 Hz; √2, 1.96; zero figure | kept | The point where nothing gets out |
| The whine moves | "A bit muffled" (56%, 38%) | kept | Same section; line one |
| The whine moves | A technician swaps the chip and the whine moves to 2,000 Hz | changed | Line two has its own whine from the start (lesson 5 announced both at once) |
| The whine moves | Two-back filter, table | kept | Same section, "once it has settled" |
| The whine moves | j, j × j = −1, points as right plus j times up, j-turn figure | kept | A quarter turn called j |
| Why distance on a circle? | Multiplying points: sizes multiply, angles add; both examples; figure | kept | A quarter turn called j |
| Why distance | The general product rule, on trust | added proof | Fold, with the angle sum identities; two questions about j |
| Why distance, step one | e^{jθ} = cos θ + j sin θ; e^{jωn}; spinning arrow figure | moved | The arrow nobody ordered, as the books' spelling; why e is the number is a fold with a limit argument |
| Why distance, step one | z and z^n | changed | A filter in one number, after a worked 500 Hz example with points only |
| Step two | Delay is z^{-1}, clockwise; figure | kept | Same |
| Step three | H(z) for the average; size is gain, angle is phase; 500 Hz | kept | Same, with five lines of Python |
| Step four | The zero at −1 | kept | Same, together with ±j for the two-back filter (moved from The voice gets dull) |
| Step five | Size, distance, \|H\| = distance ÷ 2 | kept | Same |
| new | The distance rule for any number of zeros and poles, proved; the average's pole at the center; the book named | added | Fold |
| Step six | Mirror arrow, half sizes, linearity, zero pair, 0 and 4,000 Hz; figure | kept | The arrow nobody ordered |
| new | Why the gain of a real tone is the size of H, any start angle | added | Fold |
| The voice gets dull | Sock ticket; 1,500 Hz keeps 38%; dull figure | kept | Like talking through a sock; the reader computes the distances |
| The voice gets dull | Zero factor 1 − q z^{-1}; pair; program; zero-pair figure | kept | Same section |
| Off the rim | H(z) anywhere; landscape; z-plane figure | kept | A filter that listens to itself, after the pole is defined |
| Off the rim | (0.9j)^n spirals inward (and the inset of the relief figure) | moved | How close is too close?, as a new small lab |
| Poles | Feedback program; block figure; derivation of H(z); factoring; poles; rule with division; 0.905 = 1 at 0 Hz | kept | A filter that listens to itself |
| new | Starts at rest | added | Same section |
| new | Why the running program ends up on H(z) z^n | added | Fold, for filters reaching back two samples: no pole, one, two different, or one twice; BIBO link for longer ones |
| Poles | Test bench (2-machine); far-away argument; 97%; notch; notch and gain-curve figures; 60% and 97% at 1,900 Hz | kept | Same section, with the zero and the pole talking |
| Poles | Loop alone: 1, 0, −0.81, ...; radius is echo per sample; 0.5% after 50; r = 1 rings; r = 1.1 gives 117; echo figure; stable; full notch at r = 1 cancels | kept | How close is too close? |
| new | A 2,000 Hz tone into the loop at radius 1 grows without bound; exact definition of stable (cancel common factors; bounded in, bounded out); proof for the loop; a filter without feedback is stable | added | Same section |
| Your turn | Lab 2, whine at an unknown pitch | kept | Get it off line two, now a test line; line two itself then gets zeros at ±j and poles at 0.9 |
| What people get wrong | The filter does not hunt the whine; a sung 2,000 Hz is removed | kept | End of the lab section, as a whistled note |
| new | A notch for 4,000 Hz closes line one's "muffled" ticket (99% at 3,000 Hz) | added | End of the lab section |
| Recap | Five points | kept | Recap |
| Next | Ring at 2,000 Hz when a call starts | kept | Next on the line. The old text named the pole radius as the answer; now only the puzzle is left open |
| new | Three end guesses, spot the bug, three exercises, build it, start and finished files, spiral lab | added | Through the lesson |

## Mistakes found in the first version

- "A technician replaces the cheap clock chip" and the whine moves: lesson 5 had already announced both whines together.
- "0.39 from the zero at j and 1.96 from the zero at −j, a product of 0.77": the printed numbers give 0.76 (unrounded: 0.765).
- "Poles exactly on the circle: one click and the loop rings forever" in lab 2: the lab's filter also has the zeros, at the same angle, so at radius 1 they cancel and a click does not ring.
- Lab 2 with poles outside: "every echo comes back r × r times bigger two samples later" holds only for a whine at 2,000 Hz; in general the envelope grows by r per sample.
- "H(z) ... the number a tone is multiplied by" with no word about the start of a call, or about unstable filters, which never settle.
- "A filter whose poles all sit strictly inside the unit circle is called stable: its echoes always die out", after radius 1 was described only as ringing: a tone at the pole's pitch grows without end there.
- The footer named the next lesson.
- The test bench started a sweep by itself.

## Where a newcomer got lost in the first version

- A guess that asked for a bet in prose and answered it in the next line.
- Radians, unit circle and zero arrived in one screen; then j inside a section about a moved whine.
- A six-step derivation in one block, with the multiplying rule in front of it.
- ±j appeared in the section after the derivation, so the two-back filter's zero was promised and checked far apart.
- The spiral was described twice before anything showed it moving.
- The lab was headed "Your turn", and nothing came after the recap.
