# Ghosts on the Wideband Line

## Sing something for them, Mum

Monday, your bridge goes live. On one side is your line, 8,000 samples a second. On the other is a new [wideband](https://en.wikipedia.org/wiki/Wideband_audio) line, whose phones take 16,000 samples a second, so they have room for every tone below 8,000 Hz. Your box sits in the middle and passes calls across.

Tuesday, a wideband customer rings you. “Don’t take my word for it,” she says. “Mum’s on your line. Mum, sing something for them.”

Mum, delighted to be asked, sings a scale, low to high. And underneath her, thin and far off, somebody else is singing it too. From high to *low*.

You make her do it again. Mum goes up, the other one goes down. Mum holds a note, and it holds a note. She has one telephone and no backing singers.

What does your bridge do to a voice on its way over? Very little, which is why nobody worried. The wideband side wants two numbers for every one you have, so the engineer before you passed each sample through and put a zero after it:

```
in:   a     b     c     d
out:  a  0  b  0  c  0  d  0
```

That’s the whole program, and it has a name. To **upsample** by 2 is to put one zero between every two samples, so 8,000 samples per second become 16,000. We’ll number your samples with n, as always, and the wideband ones with m, so your sample n lands at m = 2n.

[[diagram:upsample]]

Your samples arrive untouched, each at the right moment. In between there’s nothing but zeros. What could be more harmless?

::: guess
A colleague hums a steady 1,000 Hz into your line. Which tones reach the wideband phone?
- Only 1,000 Hz, a bit quieter: You’re half right about the quieter. But then Mum would be singing alone.
- 1,000 Hz and 2,000 Hz: A second tone, yes. But this one would climb when the hum climbs, and Mum’s partner goes the other way.
+ 1,000 Hz and 7,000 Hz: A bold pick, since your line can’t even store 7,000 Hz. Look.
---
You put the wideband side on a frequency meter, which shows how big each tone is. There’s the hum, at only half its size. And there’s a second tone, exactly as big, at 7,000 Hz. You ask your colleague to slide down to 500 Hz. The second tone slides *up*, to 7,500.
:::

[[diagram:meter]]

So Mum’s partner is real. It sounds thin and far off, yet the meter says it’s as big as what’s left of Mum. Every voice that crosses your bridge brings one.

::: /guess

## A zero is a number too

The zeros look like the innocent party, so let’s hear from one.

::: talk
**A zero:** Don’t look at me. I’m a placeholder. I didn’t say a thing.

**The wideband phone:** You said zero.

**The zero:** Meaning “I wasn’t there, I don’t know.”

**The wideband phone:** I don’t have a number for that. To me, zero means the sound was exactly at the middle right then.

**The zero:** And if the voice was really up at 0.9?

**The wideband phone:** Then you told me it dived from 0.9 to the middle and back, thousands of times a second. I played that. It squeals.
:::

The phone has a point. But hang on. Lesson 1 promised that a linear, time-invariant system, once it settles, never adds a tone. Here’s a box that added one. Which of the two promises did it break?

Think of the true wideband tone, the one a 16,000-a-second phone would have recorded from your colleague. What your bridge sends is that tone with every other sample wiped to 0. Wiping is linear: double the tone and the result doubles, add two tones and the results add. Every input, no exceptions.

But delay the tone by one wideband sample, and the wiping doesn’t move with it. It now hits the samples it spared before. So what comes out isn’t the old output, one sample later. The box is **not time-invariant**, and the promise about new tones was never made for it.

(Count the other way, from your samples to theirs, and it’s the same story: one sample late going in comes out *two* samples late. Lesson 1’s promise asks for one.)

That tells us a new tone is allowed. It doesn’t tell us which one. For that we need the wheel.

## Same tone, half the turn

You know it from lessons 3 and 4: a tone is a dot turning counter-clockwise, and each sample is the dot’s left-right position, cos of its angle. On your line it turns 360° × tone ÷ 8,000 per sample.

The 8,000 in there is the sampling rate. Look twice as often, and the dot gets only half as far between two looks. So on the wideband line a tone turns 360° × tone ÷ 16,000 per sample.

| tone | at 8,000/s | at 16,000/s |
|---|---|---|
| 1,000 Hz | 45° | 22.5° |
| 4,000 Hz | 180°, a flip | 90° |
| 7,000 Hz | 315° | 157.5° |
| 8,000 Hz | 360° | 180°, a flip |

Read the 7,000 Hz row. On your line it goes most of the way round, lands where 45° backwards would, and passes for 1,000 Hz: lesson 4’s alias. On the wideband line it turns less than half a turn, so there it’s a perfectly honest tone of its own. The limit has moved up to 8,000 Hz.

[[diagram:wheel-two-speeds]]

One more thing, and keep it in your pocket. On the wideband line, the hum turns 22.5° and the ghost 157.5°. Add them.

## Add two tones, get a zero

Put a meter on the bridge’s output while the hum goes through, and it reports half a 1,000 Hz tone plus half a 7,000 Hz tone. But you *built* what leaves your bridge: your samples, with zeros in between. Can both be true? There are only a few numbers involved, so let’s catch somebody lying.

::: guess
Half of a 1,000 Hz tone plus half of a 7,000 Hz tone, both at 16,000 samples a second, both starting at the far right. What’s the sum at m = 1?
- 0.92: That’s the true 1,000 Hz tone at m = 1, what a wideband phone would have recorded. Work out each half’s angle after one step.
- 0.46: That’s the hum’s half alone, 0.5 × cos 22.5°. The other half has turned 157.5°, far over on the left.
+ 0: Exactly the zero your bridge put there.
---
At m = 1 the halves are 0.5 × cos 22.5° = 0.46 and 0.5 × cos 157.5° = −0.46. They cancel. Keep going for a few more steps:

| m | half 1,000 | half 7,000 | sum |
|---|---|---|---|
| 0 | 0.50 | 0.50 | 1.00 |
| 1 | 0.46 | −0.46 | 0 |
| 2 | 0.35 | 0.35 | 0.71 |
| 3 | 0.19 | −0.19 | 0 |
| 4 | 0.00 | 0.00 | 0 |

(Row 2 is 0.354 twice, which is 0.707 before rounding.) Now read the sum column: 1, 0, 0.71, 0, 0. That’s your colleague’s samples, 1, 0.71, 0, with a zero after each. Nobody’s lying.
:::

Sit back for a second, because that’s the whole mystery solved by adding five pairs of numbers. **A tone below your limit, with a zero after every sample, *is* two tones, each at half size.** The zeros were never silence. They’re the places where the two halves wipe each other out.

[[diagram:stems]]

It also explains why the hum looked small on the meter. Half of what you sent is still at 1,000 Hz. The other half moved out.

But why do the halves agree on every even m and fight on every odd one? Each step of the 7,000 Hz dot is 157.5°, and that’s a flip (180°) followed by 22.5° *backwards*. After m steps it has made m flips, and turned 22.5° × m the wrong way.

When m is even, the flips pair up into whole turns and vanish. The dot sits at −22.5° × m, on the hum dot’s mirror spot across the horizontal line, lesson 4’s mirror. Mirror spots read the same. When m is odd, one flip is left over and throws it straight to the opposite point of the wheel. Now it reads the exact opposite.

[[diagram:two-dots]]

::: /guess

## Move the hum, watch the ghost

Your turn to drive. The hum is on a slider now, from 0 Hz to your line’s limit. You get both wheels, the samples with their zeros, and the wideband meter, and you can listen.

Two predictions stand between you and the slider. Everything you need is in the last three sections.

[[lab]]

## The mirror at 4,000 Hz

1,000 came with 7,000, and 500 with 7,500. The wheel argument never cared which tone you picked, anywhere from 0 to 4,000 Hz. If your tone turns φ degrees per sample on the wideband line, the second one turns 180° − φ, a flip minus your turn. On that line 180° means 8,000 Hz. So the second tone is always at **8,000 minus your tone**.

Now it gets its proper name. An **image** is a copy of a tone that upsampling creates at the mirror pitch, 8,000 Hz minus the tone.

Which mirror? Picture all the tones laid out on a strip, 0 to 8,000 Hz, and stand a mirror upright at 4,000. A tone and its image are reflections: equally far from the glass, on opposite sides. Walk toward it and your reflection walks toward you. That’s Mum’s duet.

[[diagram:mirror]]

Upsampling is linear, so a voice, which is a sum of tones, comes out as all those tones plus all their images. A phone voice runs from about [300 to 3,400 Hz](https://en.wikipedia.org/wiki/Voice_frequency). Its images therefore fill 4,600 to 7,700 Hz: the whole voice again, upside down.

One detail matters as soon as a tone doesn’t start at the far right. **The image starts at the mirrored angle:** start your tone 60° counter-clockwise from the right, and its image starts 60° clockwise from it. Sizes are still half and half. You met the same top-to-bottom flip in lesson 4’s fold, and it’s no accident.

::: cauliflower
The proof of that, for every tone and every start, is behind the next line. It’s three moves with cosines. The bridge can be fixed without it.
:::

::: fold Why every tone, from any start, gets exactly one image
**Theorem.** Sample the tone \(A\cos(2\pi f t + \theta)\), with \(0 \le f \le 4000\), 8,000 times a second, and upsample by 2. Call the result v. Then at every m,

\[ \begin{aligned} v[m] = {} & \tfrac{A}{2}\cos(\varphi m + \theta) \\ & + \tfrac{A}{2}\cos\big((\pi - \varphi) m - \theta\big), \end{aligned} \qquad \varphi = 2\pi \times \frac{f}{16000}. \]

One full turn is \(2\pi\) here instead of 360°, so a flip is \(\pi\). The first term is your tone at f Hz. The second is a tone at 8,000 − f Hz, with start angle \(-\theta\).

*Proof.* The trick is to write “keep, wipe, keep, wipe” as a formula.

::: steps
On even m, \(v[m] = A\cos(\varphi m + \theta)\), and on odd m it’s 0.
Why: sample n of your line was taken at \(t = n/8000\). It sits at m = 2n, where \(\varphi m\) equals \(2\pi f t\).

One formula covers both cases:
\[ v[m] = \tfrac12\big(1 + (-1)^m\big)\, A\cos(\varphi m + \theta). \]
Why: \((-1)^m\) is 1, −1, 1, −1, so the front part is a switch: 1, 0, 1, 0.

Multiplying by \((-1)^m\) turns the tone into the image:
\[ (-1)^m\cos(\varphi m + \theta) = \cos\big((\pi - \varphi)m - \theta\big). \]
Why: \((-1)^m\) flips the sign on odd m, which is adding m half turns. So the left side is \(\cos(\pi m + \varphi m + \theta)\). A cosine doesn’t change when its angle changes sign, or by whole turns \(2\pi m\). Change the sign, then add \(2\pi m\).
:::

Open the bracket in the second step and use the third on one half. \(\blacksquare\)

At f = 4,000 both terms turn a quarter turn per sample: the tone is its own image. Together they make \(A\cos\theta\cos(\tfrac{\pi}{2} m)\), one tone whose size is that of the flip your line stored, which lesson 4 showed depends on the start.

Here’s the third step on the wheel.

[[diagram:flip]]

Alan V. Oppenheim and Ronald W. Schafer, *Discrete-Time Signal Processing* (1989), treat changing the sampling rate in chapter 3. In their letters, your samples are \(x[n]\), with the square brackets of lesson 1, and the stretched list is \(x_e[m]\), “e” for expanded: \(x[m/2]\) on even m and 0 on odd m.
:::

::: fold Why zeros? Couldn’t I send each sample twice?
You could, and it’s most people’s second idea. It’s the zeros followed by a filter: each output is the zero-filled sample plus the one before, so the impulse response is 1, 1. Lesson 3 finds its gain from two arrows of length 1, φ apart: \(2\cos(\varphi/2)\). Half of that is what’s left of a tone after the zeros halved it, \(\cos(\varphi/2)\).

So 1,000 Hz keeps 98%, and its image at 7,000 Hz still gets 20% through. At 3,000 Hz it’s 83% for the voice and 56% for the image. It helps, but not much. Zeros are the better start: they leave all the deciding to one filter, which you can make as good as you can afford.
:::

## Give back one half, throw out the other

Now you know what’s in the zero-filled signal, you can say what you’d like done to it. Every tone below 4,000 Hz lost half: give it a gain of 2. Everything above 4,000 Hz is image: gain 0.

Lesson 4 would call that a filter with its cutoff at 4,000 Hz. One that keeps the low tones and drops the high ones is a **low-pass** filter. This one runs after the zeros, on numbers at 16,000 a second, so it’s plain code.

The simplest try: leave your samples alone, and fill each zero with the average of its two neighbors. Between 1.00 and 0.71 that gives 0.85. The true tone was at 0.92. Close!

[[diagram:fill]]

How close, for any tone? Written as a convolution, that filter has the impulse response 0.5, 1, 0.5. (It needs the sample *after* the gap, so it answers one sample late.) And lesson 3 taught you to read a gain off a click like that, with three arrows.

::: pencil
The middle arrow is 1 long. The two arrows of 0.5 sit one turn φ ahead of it and behind it, so their sideways parts cancel. What’s the gain at 1,000 Hz and at its image, 7,000 Hz? Use the wideband turns, and cos 22.5° = 0.92.

:::: answer Check your answer
The gain is 1 + 0.5 cos φ + 0.5 cos φ = 1 + cos φ. At 1,000 Hz, φ = 22.5°, so it’s 1.92. At 7,000 Hz, cos 157.5° = −0.92, so it’s 0.08.
::::
:::

Remember that the zeros had already halved both. So the hum ends up at 0.96 of its size on your line, and the ghost at 0.04. From half and half to 96% and 4%, for one addition and a halving per gap. Not bad at all!

Don’t ship it yet. Try 3,000 Hz, up where lesson 3’s consonants keep their crisp edges. It turns 67.5°: the voice keeps 69%, and its image at 5,000 Hz gets 31%, almost half as big as the tone itself.

[[diagram:average-gain]]

The trouble is distance. 1,000 Hz and its image are 6,000 Hz apart, and a lazy slope can tell them apart. 3,000 and 5,000 are only 2,000 apart. The top of the voice, 3,400 Hz, is just 1,200 from its image at 4,600. To split those, the gain has to fall off a cliff at 4,000, and the average only strolls downhill.

A steeper filter looks at more samples. The bridge team has three on the shelf, weighing 7, 15 and 31 samples where the average weighs 3. Their weights come from a recipe for the perfect cliff at 4,000 Hz, cut off after that many. (The recipe can wait until later on.) They have a neat property too: like the average, they leave your own samples exactly as they were and only fill the gaps. Filters like these are called [half-band filters](https://en.wikipedia.org/wiki/Half-band_filter).

[[diagram:gain-curves]]

Look closely at the long ones, though. Their curves overshoot just below 4,000 Hz and ripple just above it. The 15-sample filter lets up to 9.2% of an image through above 4,600 Hz. Doubling to 31 only brings that down to 7.3%. Keep an eye on that ripple.

## Coming back down

The bridge runs both ways. When a wideband caller talks to Mum, 16,000 samples a second must become 8,000, and the obvious program is even shorter: throw every second number away. To **downsample** by 2 is to keep every other sample and drop the rest, so 16,000 samples per second become 8,000.

::: guess
A wideband caller says “sssso”. Part of that hiss sits at 6,000 Hz, which your line can’t carry. You drop every other sample. What arrives?
- Nothing: That would be polite. But the samples you keep still wiggle, and your line hears every wiggle as some tone.
- A quieter 6,000 Hz: Your line holds nothing above 4,000 Hz, at any size.
+ A 2,000 Hz tone: Yes, and Mum is going to hear it.
---
On the wideband line, 6,000 Hz turns 135° per sample. From one kept sample to the next, it turns twice that, 270°. And 270° forwards lands exactly where 90° backwards would, which on your line is 2,000 Hz.

| m | 0 | 2 | 4 | 6 | 8 |
|---|---|---|---|---|---|
| kept | 1 | 0 | −1 | 0 | 1 |

It’s lesson 4’s fold, on the same mirror at 4,000 Hz: 8,000 − 6,000 = 2,000. And nothing shrinks on the way. The hiss arrives at full size, right in the middle of the voice.
:::

[[diagram:downsample]]

The rule is the fold you already own. Keeping every other sample doubles each tone’s turn and leaves its start where it was. So a tone below 4,000 Hz arrives as itself. A tone between 4,000 and 8,000 Hz is stored as 8,000 minus itself, at full size, with its start angle flipped. (At exactly 4,000 Hz you’re on lesson 4’s knife edge, where the size depends on the start.)

::: /guess

And so there’s a new pitch again. Time to check the promises again, with the smallest signal there is. Feed “keep every other” a single click at m = 0: the click is kept, and out it comes. Now send the same click one sample later, at m = 1. It’s dropped. Out comes nothing at all.

A late input should give a late output, and this one gave none. So downsampling isn’t time-invariant either. (It is linear: double the input and what’s kept doubles, add two inputs and what’s kept adds.) A box that can swallow a whole click, depending on when it arrives, is under no obligation to keep your pitches.

So the bridge needs a low-pass filter on the way down too. Should it sit before the drop, or after? Lesson 4 gives you a strong hint. Better still, try both.

## Fix the bridge, both ways

Two jobs wait in the lab. First a warm-up from the bridge team, a small gateway with its own spec. Then your own bridge, with a recorded call in each direction: your colleague going up, and a wideband caller with plenty of “s” coming down.

In each direction you pick the filter: none, the neighbor average, or one from the shelf. There’s also a 47-sample one, which the bridge chip can’t afford. Its budget is 31 weights per output sample. Going down, you also choose where the filter sits.

The meter gives each tone’s size at the output as a share of its size on the line it came from. You’re done when both directions meet this:

- every voice tone from 300 to 3,400 Hz comes out between 90% and 110%;
- going up, every image from 4,600 to 7,700 Hz stays under 8%;
- going down, every wideband tone from 4,600 to 7,700 Hz, which would land in the voice, stays under 8%.

[[lab-act2]]

::: broccoli
Stuck going down? Check where the filter is before you touch its length. Stuck going up? Read the two numbers one at a time, voice first. And the shortest filter that passes the gateway isn’t the one your own bridge needs.
:::

## Why the place matters

Here’s your bridge as it should be: one low-pass filter each way, in two different places.

[[diagram:bridge]]

**Going up, zeros first, then filter.** The images don’t exist until the zeros make them. And the gain is 2, to give back the half that moved out.

**Going down, filter first, then drop.** While the numbers still come 16,000 a second, a 6,000 Hz hiss is still a 6,000 Hz hiss, and a program can remove it. (In lesson 4 this job needed a circuit, since there were no numbers yet.) The gain is 1: nothing was halved.

Do it the other way round and two things go wrong at once. The hiss has already turned into 2,000 Hz, and nothing can tell it from a real 2,000 Hz tone. And the filter itself moves: its cliff sits at a quarter turn per sample, which at 8,000 a second is 2,000 Hz. It chops the top off your voice to chase a hiss it can’t catch.

::: romanesco
Whatever must not fold has to be gone before you drop samples. After the drop it’s going by somebody else’s name.
:::

And here’s your 31-sample filter, laid over the spec.

[[diagram:target]]

::: fold The overshoot and the ripple are the same number
Did you notice 107.3% going one way and 7.3% going the other? For these half-band filters, with a gain of 2 after the zeros, what’s left of a tone and what’s left of its image always add up to exactly 100%. (Count a size as negative when the filter turns the tone upside down.) The average shows it: 96% and 4%, or 69% and 31%.

So at 3,400 Hz the 31-sample filter gives 107.3%, and at its image, 4,600 Hz, it gives −7.3%. The meter drops the minus sign. Here’s why the sum is fixed: the filter leaves your samples exactly as they were. Your tone at half size plus its image at half size made those samples. So after filtering, the tone and the image must still add up to them.
:::

## Two zeros, two ghosts

Why stop at one zero? Put two after every sample and you have 24,000 a second, with a limit of 12,000 Hz. Your hum becomes 1, 0, 0, 0.71, 0, 0, and so on. There’s now more room up there, and it fills up: there are images at 7,000 *and* 9,000 Hz, 8,000 minus the hum and 8,000 plus it. Hum and images each get a third.

[[diagram:triple]]

In general, for a tone between 0 and 4,000 Hz, upsampling by L leaves your tone at 1/L of its size and adds L − 1 images, found at your tone’s distance either side of 8,000, 16,000 and so on, up to the new limit. The low-pass filter still has its cliff at 4,000 Hz, and now needs a gain of L.

::: fold The three tones, added by hand, and why L = 2 had only one image
At 24,000 samples a second, 1,000 Hz turns 15° per sample, 7,000 Hz turns 105° and 9,000 Hz turns 135°. Take a third of each:

| m | 1,000 | 7,000 | 9,000 | sum |
|---|---|---|---|---|
| 0 | 0.33 | 0.33 | 0.33 | 1.00 |
| 1 | 0.32 | −0.09 | −0.24 | 0 |
| 2 | 0.29 | −0.29 | 0.00 | 0 |
| 3 | 0.24 | 0.24 | 0.24 | 0.71 |
| 4 | 0.17 | 0.17 | −0.33 | 0 |
| 5 | 0.09 | −0.32 | 0.24 | 0 |
| 6 | 0.00 | 0.00 | 0.00 | 0 |

(Each number is rounded on its own, so a sum may look off by 0.01.)

With one zero, why no image at 9,000 Hz? At 16,000 a second, 9,000 is above the limit. It turns 202.5°, which is 157.5° backwards. Its samples are those of 7,000 Hz: not a second image, only another name for the first.

[[diagram:by-two]]
:::

## “So it’s wideband now?”

The sales team has noticed that Mum’s voice now arrives as 16,000 samples a second. Twice the data! Tones up to 8,000 Hz! Surely the call sounds richer?

It can’t. Nothing above 4,000 Hz was ever in your samples: lesson 4’s filter took it out before the first one was taken, on purpose. Zeros and filters can’t bring it back. All they can put up there is images, and a perfect bridge puts nothing at all. Mum sounds exactly as much like Mum as she did before.

## Recap

::: recap
- To **upsample** by 2, put a zero between every two samples. To **downsample** by 2, keep every other one. Neither is time-invariant, so both can make new pitches.
- Upsampling gives each tone half its size plus an **image** of the same size at 8,000 Hz minus the tone, mirrored at 4,000.
- Downsampling folds a tone between 4,000 and 8,000 Hz onto that same mirror, at full size.
- Going up: zeros, then a low-pass filter with gain 2. Going down: a low-pass filter with gain 1, then drop. Both cut at 4,000 Hz.
- The nearer a tone is to 4,000 Hz, the nearer its mirror, and the longer the filter must be.
:::

## Before you go on, take a guess

::: fold You upsample by 2 and then at once downsample by 2, with no filter anywhere. What comes out?
Exactly what went in. You add zeros and then drop precisely those zeros.
:::

::: fold Somebody forgets the filter in one direction. Which direction hurts more to forget?
Going down. Images sit above 4,000 Hz, outside the voice, and a low-pass filter on the wideband side could still remove them later. Aliases sit inside the voice, and nothing can remove them afterwards.
:::

::: fold A wideband call carries 2,000 Hz and 6,000 Hz, equally big, both starting at the top. You drop every other sample. What’s left?
Silence. 6,000 Hz is stored at 2,000 Hz with its start flipped to the bottom, so it’s the exact opposite of the real 2,000 Hz tone.
:::

## Can you spot the bug?

A friend writes the upward bridge with the neighbor average. Their test is a steady level of 1, and it comes out wrong. What did they miss?

```python
def apply(x, w):
    c = len(w) // 2
    return [sum(w[i] * x[n + c - i]
                for i in range(len(w))
                if 0 <= n + c - i < len(x))
            for n in range(len(x))]

voice = [1.0] * 8
wide = [0.0] * 16
wide[::2] = voice
print(apply(wide, [0.25, 0.5, 0.25])[8])
```

::: fold Show me
It prints `0.5`. Those weights add up to 1, and the zeros had already halved the level. The upward filter needs a gain of 2, so the weights are 0.5, 1, 0.5. With them it prints `1.0`.
:::

## Your turn

1. A 2,500 Hz tone starts 30° counter-clockwise from the right. It’s upsampled by 2 with no filter. Which two tones come out, how big, and started where?
2. Take the file you start with, from the top of this page, and run it. It builds the bare bridge and measures it. Make both directions meet the spec with filters of at most 31 weights.
3. A wideband tone at 7,000 Hz starts at the top. It goes down to your line with no filter. What does Mum hear, how big, and started where?

::: fold Check your answers
**The first one.** 2,500 Hz at half size, starting 30° counter-clockwise, and its image at 5,500 Hz, also half size, starting 30° *clockwise* from the right.

**The file.** Compare yours with the finished one. It uses 31 weights: after the zeros with gain 2 going up, before the drop with gain 1 going down.

**The last one.** 1,000 Hz at full size, started at the bottom.
:::

::: fold Build it without multiplying by zero
The lazy way runs all 31 weights on all 16,000 outputs a second. Most of that work is multiplying by 0. Going up, an even output is just your sample. An odd output needs only the 16 weights that reach a real sample:

```
for each input sample n:
    out[2n]   = x[n]
    out[2n+1] = 0
    for k in 1, 3, 5, ..., 15:
        near = x[n - (k-1)/2]
        far  = x[n + (k+1)/2]
        out[2n+1] += w[k] * (near + far)
    out[2n+1] *= 2
```

That’s 8 multiplications for each pair of outputs, plus one for the gain. (The weights come in equal pairs, so add first and multiply once.) It looks 8 input samples ahead, so it answers late, by just under a thousandth of a second.

Going down, only work out the outputs you keep: 8,000 a second, not 16,000. The weights an even distance from the middle are still 0, all but the middle one, so each output costs 9 multiplications.

The challenge: write both, and check that they match the lazy way sample for sample.
:::

## Next on the line

The bridge goes quiet above the voice, or nearly: that little ripple is still there, and nobody has complained. Mum is back to being a soloist.

Then your own customers start. “There’s a thin, high whine on every call.” You put a recording on the meter: a steady tone at exactly 4,000 Hz, right on the mirror. A cheap chip somewhere down the line is adding its own tick to the samples. It never went through a microphone or a sampler, so no filter in front of the sampler will ever see it. The whine is born inside your numbers.

And before you’ve finished reading that ticket, another arrives with a second whine, at 2,000 Hz, smack in the middle of the voice. How do you pull one tone out of a list of numbers and leave everything around it alone?
