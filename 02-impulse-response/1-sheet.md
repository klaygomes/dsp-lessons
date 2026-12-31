# Your Own Voice, a Quarter Second Late

Objective: after this, you can measure an LTI system's impulse response with one click, compute its output for any input by convolution (both by rows of shifted copies and by one output sample at a time), and build an echo canceller that subtracts x * h.

Bug: callers hear their own voice come back 0.25 s (2,000 samples) later. The far-end box, where the digital line meets the copper wire, leaks part of the voice back: h[2000] = 0.4, h[2001] = 0.2.
Fix: act 2 of the lab: on today's live call (rerouted, and the box has drifted, so its h is not the textbook one: D = 2,012, a = 0.34, b = 0.17, never printed in the prose), in a quiet moment send a click of 0.1, divide what comes back by 0.1, read the delay and the two sizes, set the canceller echo_guess[n] = a voice[n − D] + b voice[n − D − 1], and subtract it from the earpiece; the echo meter reads 0%. The canceller stays locked until a clean click is measured. b/a = 0.5 as in the textbook h, so a one-sample slip still leaves 133% on "hi" and about 25% on the call.

Key words: impulse (not "delta function", "spike", "pulse"; "click" is the everyday picture of it and is used alongside), impulse response (not "kernel", "transfer function", "echo profile"), convolution / convolve (not "filtering", "correlation", "mixing"), copy (a shifted, scaled copy of h), the echo, the echo path, the echo canceller, the far voice, delay, size (not "gain": lesson 3's term). Reused from lesson 1: signal, system, linear, time-invariant, LTI, sample, tone, the booster, the smoother.

Terms:
- impulse: a signal that is 1 at n = 0 and 0 everywhere else, written δ[n].
- impulse response: what a system gives back when the input is the impulse, written h[n].
- convolution: building the output as a sum of shifted copies of the impulse response, each scaled by one input sample: y[n] = Σ_k x[k] h[n − k], written x[n] * h[n].
- Helper words, not glossary terms: caller and far person (the cast; your equipment sits at the caller's end), echo canceller (a system that computes x * h and subtracts it), the far voice, echo meter (sum of squares of the leftover compared with the echo alone).
- k in the sum runs over all whole numbers; only terms where x[k] and h[n − k] are both nonzero count. Σ is read as "add up". The loop form is in the prose.
- One convention for h: the full list h[0] to h[2001], 2,002 numbers (2,000 zeros, then 0.4, 0.2). "First nonzero number" is used whenever only the 0.4, 0.2 part is meant. The canceller code uses the delay-plus-sizes form, described as skipping the zeros.
- T, x, y: restated from lesson 1 in "What we know about the echo path": the system is T, the input x, the output y, y[n] = T{x[n]}.

Misconception: "Convolution multiplies the input by the impulse response, sample by sample: x[n] × h[n]." (The book's star invites it, and NumPy's `x * h` multiplies sample by sample. With arrays of 4 and 2,002 samples it raises an error; with the word padded to 2,002 it gives all zeros. Convolution is `np.convolve`.) Why wrong: "hi" lives at n = 0 to 3 and h at 2,000 to 2,001, so every product is 0 and it predicts no echo at all; really each input sample launches a whole shifted copy of h.

Worked examples:
1. Echo of "hi" = 0.8, 0.4, −0.6, −0.2 through h = 0.4 at 2,000, 0.2 at 2,001. Copies: 0.32, 0.16 / 0.16, 0.08 / −0.24, −0.12 / −0.08, −0.04. Sum at n = 2,000 to 2,005: 0.32, 0.32, −0.16, −0.20, −0.04, 0. As lists, 4 + 2,002 − 1 = 2,005 numbers, the first 2,000 silent, so 5 sound. Column check shown as a k / x[k] / h[2002 − k] / product table: products 0, 0.08, −0.24, 0, sum −0.16.
2. The smoother from lesson 1 (restated in the prose): click in gives h = 0.5, 0.5. Convolved with the 1,000 Hz tone (restated: repeats every 8 samples, 45° per sample, silent before n = 0), shown to three places: 0.500, 0.854, 0.354, −0.354, −0.854, −0.854, −0.354, 0.354, 0.854, matching lesson 1's two-place row from n = 1 and filling the n = 0 blank lesson 1 left. Counter-case: the ×4 clipping booster answers a click of 1 with 1.0, so convolution predicts 0.1 for a click of 0.1; it really gives 0.4.

Derivation (chapter 2, shortened to one paragraph beside the pile-of-clicks figure): x[n] = Σ x[k] δ[n − k]; Σ x[k] T{δ[n − k]}; time-invariance gives T{δ[n − k]} = h[n − k]; so y = Σ x[k] h[n − k] = x * h. Then renaming the loop variable, m = n − k (count positions in h instead of x), shows x * h = h * x, which reads the echo as 0.4 × voice delayed 2,000 plus 0.2 × voice delayed 2,001.

Deeper idea: earpiece = far voice + x * h, all at the caller's end where your equipment sees x; subtracting x * h needs linearity and a box that does not change while the measurement is used. One measure throughout: sum of squares of the leftover, compared with the echo alone (the lab's echo meter). Sizes 10% low: every leftover sample is a tenth of the echo's, meter 1%. Delay off by one: depends on how sharp the sound is. On "hi" (a zigzag) 133%; on the steady 1,000 Hz tone 59%; for a steady tone at f the leftover is 2 − 2 cos(360° × f ÷ 8,000) of the echo: 300 Hz 5.5%, 1,000 Hz 59%, 2,000 Hz 200%, 3,400 Hz 378%. A delay 20 samples off swings between 0% and 400% across the voice band, about 200% on average. Rule taught: small delay errors hurt the sharp parts of a voice most; large ones wreck most tones but not all (20 samples late leaves 0% at every multiple of 400 Hz); a steady tone can't tell you the delay, so read it off a click. Measuring h: send the click in a quiet moment (start of a call or a pause), because the far voice would land on top of the recording; the lab's line is quiet, so its measurement is exact.

Figures. Nothing moves by itself. impulse-response, word-as-clicks, copies, flip-slide and canceller are stepped with Back and Next, one sentence per step; the rest are stills. The step descriptions below that mention movement describe what each step adds.

- [[diagram:the-line]] (still): the cast. The caller on the left with your company's equipment beside them, the digital line running right to the box on a street corner, and the copper wire into the far person's house. Arrows: the caller's voice going out, the far voice coming back, and a thin leak arrow at the box turning the caller's voice back toward them, labelled "echo, 2,000 samples later". The learner sees who talks, who hears, and where the echo is made.
- [[diagram:impulse]] (still): rows of sample dots. Top: δ[n], one dot at 1 at n = 0 with zeros around it. Middle: δ[n − 3], the same click at n = 3. Bottom, faint: 0.8 δ[n]. Shows the impulse and that it can be shifted and scaled.
- [[diagram:impulse-response]] (animates): the click enters a closed box labelled "echo path, can't open". After a pause, h comes out the other side: a broken axis for 2,000 zeros, then 0.4 and 0.2. Still frame: the click on the left, h on the right, the 2,000-sample gap labelled 0.25 s.
- [[diagram:word-as-clicks]] (animates): the four samples of "hi" (0.8, 0.4, −0.6, −0.2) pull apart into four separate clicks on their own rows, then slide back together into the word. Still frame: the word on top, the four clicks stacked below with plus signs between them.
- [[diagram:copies]] (animates): under each click its copy of h appears, scaled to the click's size and shifted to start at 2,000 + k. The four copies then slide down into one sum row, 0.32, 0.32, −0.16, −0.20, −0.04, with the two copies landing on n = 2,001 highlighted. Still frame: all the rows plus the sum. The learner predicts start, length and peak before the sum appears.
- [[diagram:convolution-rule]] (still): y[n] = Σ x[k] h[n − k] with each part labelled: x[k] "one input sample", h[n − k] "a copy of h starting at k", Σ "add all the copies". Beside it the loop code, with the outer loop tied to "one row of the table". A small note: "* is not multiplication".
- [[diagram:flip-slide]] (animates): h written backwards (0.2, then 0.4) slides along the word. At each stop the aligned pairs light up and their products and sum appear. It stops at n = 2,002: (0.4)(0.2) = 0.08 and (−0.6)(0.4) = −0.24, sum −0.16. Still frame: the n = 2,002 position, with the k, x[k], h[2002 − k], product table.
- [[diagram:smoother-response]] (still): left, a click into the smoother gives 0.5, 0.5. Right, the 1,000 Hz tone's dots and the convolution output's dots (0.500, 0.854, 0.354, ...), with the n = 0 output circled and labelled "(1.000 + 0) / 2".
- [[diagram:booster-fails]] (still): two rows. A click of 1 into the ×4-and-clip booster gives 1.0 (4, clipped at the edge). A click of 0.1: convolution predicts 0.1 (dashed dot) but the booster gives 0.4 (solid dot), and the gap is labelled "4 times off".
- [[diagram:pile-of-clicks]] (still): the derivation as a chain of boxes: the signal as a pile of clicks, into T, linearity splits it (badge: "fails for the booster"), time-invariance names each piece h[n − k], and x * h comes out. Each arrow is labelled with the property it uses.
- [[diagram:two-readings]] (still): the same echo built two ways, side by side: four copies of h (one per word sample) and two copies of the word (one per number of h). Both sums read 0.32, 0.32, −0.16, −0.20, −0.04. Caption: x * h = h * x.
- [[diagram:canceller]] (animates): the caller's voice x splits at your equipment. One branch goes out to the box and returns as the echo, which merges with the far voice on the way to the earpiece. The other branch runs through the canceller (delay 2,000 × 0.4, plus delay 2,001 × 0.2) and meets the incoming line at a minus sign. Animation: a word travels both paths, the echo and the guess reach the minus sign together and vanish, and the far voice passes on. Still frame: both paths drawn, with the earpiece labelled "far voice only".
- [[diagram:off-by-one]] (still): two panels, each with three rows of dots: the echo, the guess one sample late, the leftover. Left: "hi" at n = 2,000 to 2,005, leftover 0.32, 0, −0.48, −0.04, 0.16, 0.04, meter 133%. Right: the 1,000 Hz tone at n = 2,100 to 2,107, leftover −0.259, 0.059, 0.341, 0.424, ..., meter 59%. Under them a small bar chart of the leftover after a one-sample slip for steady tones: 300 Hz 5.5%, 1,000 Hz 59%, 2,000 Hz 200%, 3,400 Hz 378%. The learner predicts, before the right panel appears, whether the tone does better or worse than "hi".
- [[diagram:slip-tones]] (still): split out of off-by-one: the bar chart of what a one-sample slip leaves for steady tones (300 Hz 5.5%, 1,000 Hz 59%, 2,000 Hz 200%, 3,400 Hz 378%), with the 100% line labelled "no canceller". The off-by-one figure keeps only "hi". The prediction (more or less than 133% for the steady tone) is a lab question placed before it, and the tone table and this figure open after it.
- [[diagram:pointwise]] (still): the word at n = 0 to 3 and h at 2,000 to 2,001 on one long broken axis, with a product cell under each n, all reading 0, and the caption "x[n] × h[n] predicts no echo". Beside it, a miniature of the copies picture with the real echo.

Lab:
- [[hi-bet]] and [[booster-bet]]: two predictions in the text (5 sounding samples; the booster gives 0.4) that hold back their working.
- [[slip-lab]]: predict the echo meter for a 1,000 Hz tone with a guess 8 samples late (0%), then move the delay error from 0 to 24 samples on a 400, 1,000 or 2,000 Hz tone. It opens the paragraph on why the delay is read off a click.
- [[lab]] act 1, explore: a "send click" button that plots h (the 2,000 zeros collapsed, then 0.4, 0.2), a click-size slider (a 0.1 click returns 0.04, 0.02), and a word editor (four samples the learner can drag). Before pressing play the learner predicts the echo's start sample, length and first two values. The lab then draws each shifted, scaled copy one at a time and stacks them. The learner can also edit h. A toggle switches to the column view: pick an output sample and the lab shows h flipped and slid to it.
- [[lab-act2]] act 2, fix: a live call with the echo, the click button wired from your equipment, canceller inputs for the delay and two sizes, an echo meter and a far-voice meter. The echo meter shows the sum of squares of the leftover compared with the echo alone: 100% with no canceller, 0% when perfect. The learner predicts the delay and sizes from the click, enters them, and checks that the echo meter reads 0% while the far voice stays at 100%. The click only works in a quiet moment: if the learner clicks while the far person talks, the plotted h is noisy. Optional: sizes 10% low (meter 1%); delay 2,001 on "hi" (133%) and on the 1,000 Hz tone (59%).

Next bug: calls sound muffled, as if through a wall (lesson 3, frequency response).

Checks (computed with python3, standard library; numpy was not importable):
- 0.25 s × 8,000 = 2,000 samples.
- Convolution of "hi" with h: 0.32, 0.32, −0.16, −0.2, −0.04 at 2,000 to 2,004; 5 nonzero samples = 4 + 2 − 1. Copy entries: 0.32, 0.16; 0.16, 0.08; −0.24, −0.12; −0.08, −0.04.
- Quiet copy of the word (0.4 × "hi"): 0.32, 0.16, −0.24, −0.08; 0.2 × "hi" from 2,001: 0.16, 0.08, −0.12, −0.04; sum matches the echo.
- Click of 0.1: returns 0.04, 0.02.
- Smoother: convolution of the 1,000 Hz tone (n = 0 to 8) with 0.5, 0.5: 0.5, 0.854, 0.354, −0.354, −0.854, −0.854, −0.354, 0.354, 0.854; y[3] = −0.354.
- Booster: click 1 gives clip(4) = 1; click 0.1 gives 0.4; convolution predicts 0.1.
- Canceller with 0.36, 0.18: guess 0.288, 0.288, −0.144, −0.18, −0.036; leftover 0.032, 0.032, −0.016, −0.02, −0.004; sum-of-squares ratio 0.0100 (1%).
- Flip table at n = 2,002: h[2002] = 0, h[2001] = 0.2, h[2000] = 0.4, h[1999] = 0; products 0, 0.08, −0.24, 0; sum −0.16.
- Tone and smoother to three places: 1.000, 0.707, 0.000, −0.707, ...; 0.500, 0.854, 0.354, −0.354, −0.854, −0.854, −0.354, 0.354, 0.854.
- One-sample slip on the steady 1,000 Hz tone (h applied, n = 2,100 to 2,107): echo −0.541, −0.483, −0.141, 0.283, 0.541, 0.483, 0.141, −0.283; leftover −0.259, 0.059, 0.341, 0.424, 0.259, −0.059, −0.341, −0.424; ratio 0.5858. Formula 2 − 2 cos ω: 300 Hz 0.0553, 500 Hz 0.1522, 1,000 Hz 0.5858, 2,000 Hz 2.0, 3,400 Hz 3.782. Delay 20 off, 300 to 3,400 Hz: mean 1.959, max 4.0.
- Canceller with delay 2,001: leftover 0.32, 0, −0.48, −0.04, 0.16, 0.04; sum of squares 0.3616 vs echo 0.272, ratio 1.329.
- Pointwise product x[n] h[n] for n = 0 to 3: all 0.

Sources for facts from outside the book (each opened and read):
- Delayed auditory feedback: https://en.wikipedia.org/wiki/Delayed_Auditory_Feedback
- Telephone hybrid and its leak: https://en.wikipedia.org/wiki/Telephone_hybrid
- Echo cancellation: https://en.wikipedia.org/wiki/Echo_suppression_and_cancellation
- Adaptive filter: https://en.wikipedia.org/wiki/Adaptive_filter
- NumPy: https://numpy.org/doc/stable/user/basics.broadcasting.html and https://numpy.org/doc/stable/reference/generated/numpy.convolve.html
- Sum-to-product identity: https://en.wikipedia.org/wiki/List_of_trigonometric_identities#Sum-to-product_identities
- More than 90% of the recorded call's energy is below 1,333 Hz (computed from 3-page/call-8k.wav).

Assumptions:
- The echo path being LTI is an assumption: tests cannot prove it.
- The theorem is stated for inputs with finitely many nonzero samples.
- Lesson 1 taught signal, system, linear, time-invariant (and used the words sample, tone, LTI, the booster, the smoother, the neighbor rule). This lesson reuses them with lesson 1's wording; the smoother and the clipping booster return as examples.
- The echo path's impulse response is two samples (0.4, 0.2) for pencil arithmetic; real echo paths are longer. The near-end sidetone and the far person's own echo are ignored.
- The canceller is fixed (measured once), not adaptive; adaptive cancellers are outside the book's chapter 2.
- Convolution is shown for finite signals; infinite sums and their convergence (stability of h) wait for later lessons.
