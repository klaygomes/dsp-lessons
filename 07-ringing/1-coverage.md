# Coverage: lesson 7

Every point of the first version, and where it went.

| Old section | Point | Status | Where, or why |
|---|---|---|---|
| A tiny bell | Notch live, whine gone, the rule, zero pair and pole pair at 0.9 | kept | Your telephone strikes one |
| A tiny bell | Tickets about a faint tink on every call | changed | Same section, opened by a man who repairs chiming clocks |
| A tiny bell | Relay click, frequency meter, one thin spike at 2,000 Hz; meter figure | kept | Same section; the word “ring” is defined here, before the first guess |
| A tiny bell | “Not a bug; you can’t have the notch without it” | changed | Now “a notch this narrow”: zeros alone remove 2,000 Hz with no lasting ring |
| One click | Impulse, the rule, table n = 0 to 12 | kept | One click, sample by sample (rows to n = 10; 12 is in the figure) |
| One click | Prediction question (was a small lab) | changed | A `::: guess` in the text; `predict-ring.html` removed |
| One click | Sample 0 is the click plus the ring, 1.1173 and −0.2123; split figure | moved | A spiral and its shadow, where the reader finds it with a guess |
| One click, The spiral | Why every other sample reads zero | kept | A spiral and its shadow |
| One click | Up, nothing, down; 1, 0, −1, 0; keeps 0.81, so 0.9; click-ring figure | kept | One click; now said from n = 2 and n = 4 |
| The spiral | Turn and shrink; shadow, R cos θ; angle sets pitch, radius decay | kept | A spiral and its shadow; builds on lesson 6’s walk instead of teaching it again |
| The spiral | Pole on the circle never dies, outside grows | dropped | Lesson 6 taught it |
| Decay time | Definition, 0.9^10, 0.9^20, 43.7 samples, 5.5 ms, 11 swings; figure | kept | How long does it ring?, with the line of Python |
| Decay time | 0.98 prediction, table of radii, halving the gap; pole-gaps figure; lab 1 | kept | Same section; “doubles” is now “about doubles”, with 2.05 and 2.01 |
| Whine on | Table, n = 0 to 10, figure, needs time to settle | kept | When the whine switches on, as a guess, with a talk between the two sides of the rule |
| Whine on | Both at once; 0.905 of the whine’s height | kept | Same section; added that the two rings add or partly cancel, and a fold for any start angle |
| Width | Two jobs of the radius, definition of bandwidth, why 71%, 266 Hz and 51 Hz, product table, curve | changed | How narrow is narrow?; the table and curve leave out 0.95 and 0.98, which answer lab 1 |
| Why the ring is the notch | Step one, feedback alone, shadow solves it; half-turn figure | kept | A spiral and its shadow |
| Step one | “The book shows the same for any pole pair”, on trust | added proof | Fold, five steps |
| Step two | Partial fraction, h = click minus spiral, check at 2,000 Hz, figure | kept | The ring is the notch; the algebra is a fold |
| Step two | “Subtract the peak from a flat line” | changed | The arrows subtract, not the sizes; new small lab to find this by hand |
| Step three | Decay ≈ 4.6 ÷ (1 − r) | kept | Why you can’t have both, with errors in a fold |
| Step four | Radians, distance rule, 0.95 factor, triangle, 71% at a = 1 − r, (1 − r) × 8,000 ÷ π; triangle figure | kept | Same; the 0.95 bookkeeping moved to the fold, with the general factor |
| Step four | Radians introduced again; distance rule restated in full | dropped | Lesson 6 taught both; one line recalls them |
| new | Exact bandwidth of this notch, 8,000/π × arctan((1 − r²)/(1 + r²)), proved | added | Fold |
| Bells | Telling close tones apart takes time; drift figure; bell and clap | kept | The reason is now also said in The ring is the notch; the rest at the end of Why you can’t have both, bell and clap together; “no filter can single one out before 10 ms” replaced by the 2,050 Hz example; Q factor link |
| Your turn | Support lead’s requests, 90% about one bandwidth, ninety figure, lab 2, 1,500 Hz compromise, radius strip, 0.85 | kept | Two requests from the support lead (renamed: “Your turn” is the exercises now) |
| What people get wrong | The tink is not a glitch to patch | kept | End of the requests section |
| Recap | Four points | kept | Recap, five points |
| Next | Tink hidden in the click; fax tones smeared | changed | The tink hidden in the click moved to the locked fix paragraph; the end has the clock man and the fax |
| new | Three end guesses, spot the bug, three exercises, build it, two questions, start and finished files, code line in the labs | added | Through the lesson |

## Mistakes found in the first version

- “From n = 2 on, each one is −0.81 times the one two samples earlier”: at n = 2 it isn’t (−0.81 × 0.905 = −0.733, the sample is 0.172). True from n = 4.
- “Subtract that peak from a flat line and you’ve taken a narrow bite out of it”: gains don’t subtract as sizes. At 1,900 Hz, 1.117 − 0.897 = 0.22, while the notch passes 0.60.
- “You can’t have the notch without it” and “a filter that removes 2,000 Hz”: the zeros alone remove it with a two-sample ring. The claim holds for a narrow notch.
- “The decay time doubles” when the gap halves: about, 2.05 from 0.9 to 0.95, 2.12 from 0.8 to 0.9.
- “Between 1.42 and 1.47 … for every radius you’d actually use”, “≈ 1.46 everywhere”: needs radius 0.8 or more (1.36 at 0.7, 1.14 at 0.5).
- Bandwidth figure and text printed 1,974 to 2,026 Hz beside “51 Hz”: the printed edges give 52.
- “No filter can cleanly single one of them out” before 10 ms: too strong; a zero removes 2,050 Hz at once, it only can’t spare the neighbor.
- Lab 1 said “past this plot” at radius 0.995, where the 1% mark is still on the plot.
- The footer named the next lesson.

## Where a newcomer got lost in the first version

- Sample 0’s two parts were given “for now, take the split as given”.
- The spiral was said to make “exactly this sound” before the shadow was compared with any number.
- Four dense steps in a row, with radians, the distance rule and two approximations in one screen.
- “Your turn” held the main lab, so the story ended with homework.
