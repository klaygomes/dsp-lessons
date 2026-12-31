# The Ghost in the Sweep

## A ghost on the wideband line

Remember lesson 5’s wideband line, with its phones that take 16,000 samples per second? Before one of its calls can reach yours, you have to throw away every second sample, and before you do that, a filter is supposed to remove everything above 4,000 Hz. A test engineer has just checked it by playing a tone that climbs from 4,000 all the way up to 8,000 Hz. You should hear nothing at all on your side, and instead there’s a faint ghost of her tone, sliding *down* through the voices.

A filter like that, which passes the low tones and removes the high ones, is called a **low-pass** filter, and a tone that glides steadily from one pitch to another is a **sweep**. Hers takes ten seconds. It begins with a short chirp at the very top of your line, at half the sweep’s strength, which you could shrug off as something happening right at the edge. But then the ghost keeps coming. On its way down it swells, fades to nothing and swells again, a little more than a second apart. The biggest of these swells has 9% of the sweep’s strength and sits at 3,500 Hz, but they don’t stop there: it’s still 5% at 3,000 Hz, where voices live, and 2% even down at 1,000 Hz.

And there’s something odder. On real calls, the top of a wideband voice, around 3,500 Hz, arrives on your side 9% *louder* than it left.

You can already explain why the ghost slides downward. Lesson 5 showed that dropping every second sample turns a tone between 4,000 and 8,000 Hz into an alias at 8,000 minus that pitch, so a rising sweep comes out falling. But why does anything get through the filter at all? Why does it come in waves? And how can a filter that only multiplies and adds make a tone louder than it was?

The filter is the 31-number one from the bridge team’s shelf. Lesson 5 told you where its numbers came from, a recipe for a perfect cliff at 4,000 Hz, cut off after that many, and it said the recipe could wait. It can’t wait any longer, so let’s build that filter again from scratch.

## The wheel, twice as fast

In lesson 3 a tone became a dot going round a wheel, 360° × tone ÷ 8,000 per sample, and lesson 6 put every tone on that wheel at once and called it the unit circle. On the wideband line only one number changes. There are 16,000 samples per second, so the dot turns half as far between two of them, 360° × tone ÷ 16,000. That makes 4,000 Hz a quarter turn, 90°, at the top of the wheel, and 8,000 Hz, as high as this line can carry, a half turn, at the far left.

So our filter has an easy wish to put into words: keep the top-right quarter of the wheel, and remove the top-left one. The bottom half you can ignore, because it only holds lesson 6’s mirror arrows. (A real tone is two half-size arrows turning opposite ways, and the one in the bottom half tells you nothing new.)

[[diagram:wheel16k]]

It helps to draw the same wish as a curve, lesson 3’s frequency response. Tones run along the bottom from 0 to 8,000 Hz, and the height is the gain, so 1 means a tone gets through whole and 0 means it’s gone. What we want is a step: flat at 1 up to 4,000 Hz, a sheer cliff, and then flat at 0. Lesson 4 called the tone where a filter switches from keeping to removing its **cutoff**. In this lesson we’ll measure it where the gain is one half, halfway down the cliff, so ours is at 4,000 Hz.

[[diagram:cutoff]]

## The perfect filter

A low-pass that did exactly that, with a gain of exactly 1 for every tone below the cutoff and exactly 0 for every tone above it, is called the **ideal low-pass**. It’s exactly what lesson 5’s bridge needed. What would it look like as a program?

A filter without feedback is just a list of numbers. You multiply the newest sample by the first one, the sample before it by the second, and so on, and add it all up. Lesson 9 called those fixed numbers coefficients (lesson 5 had called them weights), and we’ll write them h[0], h[1], h[2], where h[n] multiplies the sample from n samples ago. The letter h is no accident. Send in a single click, and what comes out, one sample at a time, is the list itself, so these coefficients are lesson 2’s impulse response.

A filter like that is an **FIR filter**. The letters stand for finite impulse response, because without feedback there’s nothing to keep an echo going: the list comes out, and then it stops.

[[diagram:fir]]

The figure counts from the first coefficient, with the middle one at h[2]. From here on it’s handier to count from the middle instead, so the middle coefficient is h[0], the ones after it are h[1] and h[2], and the ones before it are h[−1] and h[−2]. It’s the same list with new labels.

Now, which numbers make the perfect cliff? Here’s the recipe for a cutoff of 4,000 Hz at 16,000 samples per second, on trust for a little while (we’ll derive it further down). It measures angles in lesson 6’s radians, where a full turn is 2π, so π/2 is a quarter turn. The sin in it is the sine: the height of the dot on the wheel after it has turned that far.

::: formula
\[ h[n] = \part{share}{\frac{\part{sine}{\sin\big(\part{angle}{\pi n / 2}\big)}}{\pi n}} \]

```python
import math

n = 3
angle = <<angle|math.pi * n / 2>>
h = <<share|<<sine|math.sin(angle)>> / (math.pi * n)>>
print(round(h, 4))
```

```text
-0.1061
```

- angle: Count one quarter turn for every step away from the middle.
  Here: n is 3, so that’s three quarter turns, 270°.
- sine: Take the height of the dot after that turn.
  Here: at 270° the dot is at the very bottom, so it’s −1.
- share: Divide by π times n, which makes the coefficients further out smaller.
  Here: −1 ÷ 9.42 is −0.1061.
- all: That’s the coefficient n places after the middle. The one n places before it comes out the same.
:::

There’s one place where the recipe breaks. At n = 0 it asks for 0 ÷ 0, so the middle coefficient gets a value of its own, h[0] = 0.5. That’s the average height of the step, since half the tones pass.

::: pencil
Work out h[1], h[2] and h[5] from the recipe.

:::: answer Check your answer
h[1] is 1 ÷ π, or 0.3183. h[2] is 0, because after two quarter turns the dot has height 0. After five quarter turns it’s at the top again, so h[5] is 1 ÷ (5π), or 0.0637.
::::
:::

Here’s the whole list, as far out as it fits on the screen.

[[diagram:ideal]]

Every even coefficient apart from the middle one is zero, which saves work. Two other things are trouble. The list runs both ways, so the filter wants to know samples that haven’t arrived yet. And the list never ends. The odd coefficients shrink like 1 ÷ n, which is slowly: at n = 15 one is still 0.0212, at n = 101 it’s 0.0032, and at n = 1,001 it’s 0.0003. Your perfect filter needs infinitely many multiplications for every single sample.

## Cutting it short

So you do what the bridge team did. You keep the 31 coefficients in the middle, from n = −15 to 15, and throw the rest away. Keeping only part of a filter’s list and setting the rest to zero is called **truncation**.

What about hearing the future? That part has an easy way out. You delay the whole thing by 15 samples, so the output arrives about 0.94 milliseconds late. And because the list reads the same from both ends, every tone is late by those same 15 samples, which is lesson 8’s linear phase, free of charge.

The question is how much damage the cut does. The easiest tone to check is 0 Hz, a constant. Feed in 1, 1, 1, 1 and every output is simply the coefficients added up, and for the ideal list that sum is exactly 1. Ours has only the ones we kept. So start with the middle one, add h[1] and h[−1], then h[3] and h[−3], and watch the total. Before you look, what do you expect?

[[predict-zero]]

| coefficients kept | pair added | running total = gain at 0 Hz |
|---|---|---|
| 1 (n = 0) | | 0.5000 |
| 3 (up to ±1) | +0.6366 | 1.1366 |
| 7 (up to ±3) | −0.2122 | 0.9244 |
| 11 (up to ±5) | +0.1273 | 1.0517 |
| 15 (up to ±7) | −0.0909 | 0.9608 |
| 19 (up to ±9) | +0.0707 | 1.0315 |
| 23 (up to ±11) | −0.0579 | 0.9737 |
| 27 (up to ±13) | +0.0490 | 1.0226 |
| 31 (up to ±15) | −0.0424 | 0.9802 |

The very first pair shoots past 1, to 114%. The next one drags the total back under, to 92%, and so it goes on, swinging from one side to the other, each swing smaller than the last. With all 31 in, 0 Hz comes out at 98%. (The totals were added up before rounding, so a printed line can be off by one in its last digit.)

[[diagram:truncation]]

That was one tone. To get all of them, we need to see what one pair of coefficients does to a tone, and lesson 6 has already done most of the work. A tone is a spinning arrow that turns by the same angle every sample. Let’s call that angle its **turn**: 90° for 4,000 Hz on this wheel, 45° for 2,000 Hz. Now h[m] works on the input from m samples ago, which is the arrow turned back by m steps. Its partner h[−m] works on the input from m samples ahead, the arrow turned forward. The two coefficients are equal, so together they add an arrow and its mirror. The up-and-down parts cancel, and what’s left lies flat.

[[diagram:pair-cosine]]

How long is the flat part? That takes the cosine, the sine’s partner: the dot’s left-right position, which is 1 before it has turned, 0 after a quarter turn and −1 after a half. The pair gives \(2\,h[m]\cos(m \times \text{turn})\), an ordinary number that can be positive or negative. To get the filter’s gain at a tone, you take the middle coefficient and add what every pair gives.

::: formula
\[ \text{gain} = \part{middle}{h[0]} + \part{sum}{\sum_{m=1}^{15}} \part{pair}{2\,h[m]\,\part{flat}{\cos(m \times \part{turn}{\text{turn}})}} \]

```python
import math

def h(m):
    if m == 0:
        return 0.5
    return math.sin(math.pi * m / 2) / (math.pi * m)

turn = <<turn|2 * math.pi * 3500 / 16000>>
gain = <<middle|h(0)>> + <<sum|sum(<<pair|2 * h(m) * <<flat|math.cos(m * turn)>>>>
                  for m in range(1, 16))>>
print(round(gain, 3))
```

```text
1.09
```

- turn: Pick a tone, and find how far it turns per sample. (The code counts a full turn as 2π, because that’s what `math.cos` expects.)
  Here: 3,500 Hz turns 78.75°.
- flat: Coefficient number m looks m samples away, so the arrow has turned m times as far. Take its left-right position.
  Here: for m = 1 it’s cos 78.75°, which is 0.195.
- pair: Weigh it by the coefficient, twice, once for each partner.
  Here: 2 × 0.3183 × 0.195 is 0.124.
- sum: Do that for every pair you kept, and add them up.
  Here: m runs from 1 to 15.
- middle: The middle coefficient has no partner and no delay to speak of, so it counts once, as it is.
  Here: 0.5.
- all: The gain at any tone is the middle coefficient plus one cosine for every pair.
:::

So there’s your voice that came out too loud: at 3,500 Hz the gain is 1.09.

One tone is special. At the cutoff, 4,000 Hz, the turn is 90°, and cos(m × 90°) is zero for every odd m. The even coefficients were zero anyway, so only the middle one survives, and the gain is exactly 0.5 at any length. Every filter cut this way lets half of the cutoff tone through, and that’s the chirp at the very start of the sweep.

Now try lengths for yourself. The lab has one slider, the number of coefficients, from 7 to 255. It moves in steps of four, because that’s what it takes to add one new pair that isn’t zero. The curve is the gain at every tone. Under it, a strip draws the engineer’s sweep as it comes out on your side, thicker where it’s louder. You can also play it, through the filter and then the downsampler, over and over until you stop it, and you can switch the filter off to hear what the downsampler does on its own.

[[lab]]

## Above one and below zero

You saw the curve rise above 1 just before the cliff, and dip below 0 just after it. A gain below zero sounds like nonsense until you remember that it’s a sum of cosines, and cosines can be negative. A gain of −0.09 means that 9% of the tone gets out, flipped upside down. Here’s the 31-coefficient filter near its cutoff, with the pitch you hear on your side:

| tone in | 3,500 | 4,000 | 4,500 | 5,000 | 7,000 |
|---|---|---|---|---|---|
| gain | 1.090 | 0.500 | −0.090 | 0.050 | 0.021 |
| heard at | 3,500 | 4,000 | 3,500 | 3,000 | 1,000 |

Those are the engineer’s numbers, all of them. Look at 4,500 Hz, which turns 101.25° per sample. The middle coefficient gives 0.5, and then every single pair pulls the other way, −0.124, −0.118, −0.106 and on down to −0.008, until they’ve used up the 0.5 and gone a little further.

[[diagram:pair-bars]]

And the waves? Between one swell and the next, the gain has to cross zero on its way from positive to negative or back. It does that near 4,306, 4,778 and 5,267 Hz, and so on about every 500 Hz. The sweep climbs 400 Hz each second, so it takes a little over a second to get from one silent spot to the next.

[[diagram:sweep-ghost]]

That’s all three questions answered. The cut left a filter whose curve wobbles around the step: above 1 on one side, which makes voices louder, and around 0 on the other, which makes the ghost.

## More coefficients, then?

The natural cure is to cut less off. It seemed to work at 0 Hz, where every pair brought the total closer to 1. But you’ve had the slider in your hands, and you saw what happens near the cliff. The bump moves closer to the cutoff and gets narrower, while its height stays put at about 9%. The dip on the other side does the same, upside down.

This stubborn overshoot is the **Gibbs phenomenon**: when you add up only some of the wiggles that make a cliff, the sum overshoots it by about 9% of its height, however many you keep. (By *wiggle* we mean one of those cosine terms, seen as a curve across all the tones.) The exact figure is 8.95%. It’s named after Josiah Willard Gibbs, who described it in 1899, although [Henry Wilbraham had worked it out in 1848](https://en.wikipedia.org/wiki/Gibbs_phenomenon) and nobody much noticed.

[[diagram:gibbs]]

People who design filters don’t usually talk about a 9% leak, though. They count in **decibels**, written dB, which is 20 × log10 of the gain. (The log10 of a number is the power of ten that makes it, so log10 of 0.01 is −2.) Every factor of ten becomes a step of 20: a gain of 10% is −20 dB, 1% is −40 dB and 0.1% is −60 dB. The Gibbs leak comes to about −21 dB.

\[ \text{dB} = 20 \log_{10}(\text{gain}) \]

[[diagram:decibels]]

::: questions
**So a longer filter isn’t a better copy of the ideal one?** In some ways it is. It’s right at more tones, because the ripples crowd in toward the cliff and die away sooner. What it can’t do is make the tallest ripple any shorter. Right next to the cliff there’s always a tone that’s off by about 9%.

**Would a chip that could afford a million coefficients be fine, then?** For your ghost, very nearly, since the bad tones would be squeezed into a sliver beside 4,000 Hz. But you’d pay a million multiplications for something you’re about to get for a few dozen.
:::

So what decides the height, if the length doesn’t? To answer that we need to know where the recipe comes from.

## Where the coefficients come from

The idea fits in one sentence: **each coefficient is the average, over all the tones, of the gain you want times that coefficient’s own wiggle.** In symbols:

\[ h[m] = \text{average of } \big(\text{gain} \times \cos(m \times \text{turn})\big) \]

So you write down the curve you wish for, multiply it by the wiggle that belongs to h[m], average, and there’s your coefficient. The book this course follows, Alan V. Oppenheim and Ronald W. Schafer, *Discrete-Time Signal Processing* (1989), starts its chapter 7 on filter design from here.

Why would that work? Because two different wiggles, multiplied together, average to nothing, while a wiggle multiplied by itself doesn’t. So when you multiply the whole curve by one wiggle, everything else averages away and leaves you the one size you were after.

::: cauliflower
The proof is in the fold, with a little trigonometry and no calculus. You can skip it today and lose nothing you need for the labs.
:::

::: fold The proof, step by step, with a pencil check
**What we show.** If a gain curve is made of wiggles, h[0] plus \(2\,h[k]\cos(k\theta)\) for k = 1, 2 and so on, with θ the turn, then averaging the curve times \(\cos(m\theta)\) over all the tones gives h[m].

::: steps
Over 0 to 8,000 Hz the turn θ goes from 0° to 180°, and \(\cos(k\theta)\) makes k half-swings, each from a peak to a trough or back.
Why: cos θ alone makes one, from 1 down to −1, and \(k\theta\) goes k times as far.

For k from 1 up, \(\cos(k\theta)\) averages to zero over all the tones.
Why: every half-swing spends as much above zero as below it, and there’s a whole number of them.

The product of two wiggles is two wiggles: \(\cos(m\theta)\cos(k\theta) = \tfrac12\cos((m-k)\theta) + \tfrac12\cos((m+k)\theta)\).
Why: it’s lesson 1’s identity for two cosines.

So if m and k differ, the product averages to zero.
Why: neither m − k nor m + k is zero, so both halves average away.

If m and k are equal and not zero, the average is one half.
Why: the first half is ½ cos 0, which is always ½, and the second still averages to zero.

Multiply the curve by \(\cos(m\theta)\) and average, and only one term survives: \(2\,h[m] \times \tfrac12 = h[m]\). For m = 0 the average of the curve itself is h[0].
Why: an average of a sum is the sum of the averages.
:::

[[diagram:wiggles]]

[[diagram:average]]

**The ideal low-pass, by pencil.** Its gain is 1 on the first half of the tones and 0 on the rest, so h[0], the average gain, is one half. For the others, take just eight tones, the middles of eight equal slices, at turns of 11.25°, 33.75° and so on up to 168.75°. The first four pass and bring their cosines, and the last four bring nothing:

\[ h[1] \approx \tfrac{1}{8}(0.9808 + 0.8315 + 0.5556 + 0.1951) = 0.3204 \]

The recipe says 0.3183. For h[2] the four cosines are those of 22.5°, 67.5°, 112.5° and 157.5°, which add up to exactly 0. With a thousand tones in place of eight you get 0.5, 0.3183, 0, −0.1061, 0, 0.0637.

**With all the tones, exactly.** Take an even number N of slices, each d = π ÷ N wide, so that N ÷ 2 of them pass. Their middles are at turns \((k + \tfrac12)d\), and for m from 1 up we want \(\tfrac1N\) times the sum of \(\cos(m(k+\tfrac12)d)\) over the passing ones.

::: steps
\(2\sin(md/2)\cos(m(k+\tfrac12)d) = \sin(m(k+1)d) - \sin(mkd)\).
Why: it’s the difference of two sines, \(\sin(a+b) - \sin(a-b) = 2\cos a \sin b\).

Add this up for k from 0 to N ÷ 2 − 1. Everything cancels except \(\sin(m\pi/2)\).
Why: each line’s first sine is the next line’s second one, the very first is sin 0, and \((N/2)\,d = \pi/2\).

So the average is \(\sin(m\pi/2)\) divided by \(2N\sin(m\pi/(2N))\).
Why: divide by \(2\sin(md/2)\), then by N.

As N grows, \(2N\sin(m\pi/(2N))\) gets as close to \(m\pi\) as you like.
Why: for a very small turn in radians, the dot’s height is almost the walk along the rim, so \(\sin x\) is almost x.
:::

That leaves \(h[m] = \sin(m\pi/2) / (\pi m)\), the recipe. \(\blacksquare\)

(One thing we took for granted: that the step, cliff and all, can be built from wiggles at all. It can, with infinitely many of them, everywhere except at the cliff itself, where the sum lands halfway. The word to search for is [Fourier series](https://en.wikipedia.org/wiki/Fourier_series).)

This also shows what truncation does: it keeps the slow wiggles and drops all the fast ones at once. Here are the pairs building the cliff.

[[diagram:gibbs-build]]
:::

## The cut has sharp edges

There’s another way to describe the cut, and it’s the one that cracks the problem. Keeping 31 coefficients is the same as multiplying the ideal list, number by number, by a second list that says 1 where you keep and 0 where you throw away. A list of weights like that, which you multiply the ideal coefficients by to keep a finite piece of them, is called a **window**. The plain cut uses the bluntest one there is, a rectangle: full weight, full weight, full weight, nothing.

[[diagram:window]]

A window is a list of numbers, so it has a frequency response of its own. The rectangle’s is a tall hump in the middle with smaller humps on each side of it, which are called **side lobes**. The first one on each side is negative and about 22% as tall as the main hump, and after that they alternate, shrinking slowly. They come from the rectangle’s sharp edges.

Compare that with a window of the same length whose weights fade smoothly from 1 in the middle to almost nothing at the ends. A window that fades like that is called a **taper**. Its hump is about twice as wide, and its side lobes are too small to see.

[[diagram:rect-response]]

What has the window’s response got to do with your filter? When you multiply the two lists, the two curves combine by lesson 2’s convolution, this time across tones instead of samples. You take the window’s hump, slide it so its center sits on the tone you’re asking about, multiply it by the ideal step, and average. The cliff gets **smeared** into the shape of the hump.

::: fold Why multiplying the lists slides the curves
Call the turn you’re asking about \(\theta_0\), the ideal step G(θ), and the window’s own response \(W(\varphi)\), the sum of \(w[m]\cos(m\varphi)\) for m from −M to M.

*Proof.*

::: steps
The cut filter’s gain at \(\theta_0\) is the sum of \(w[m]\,h[m]\cos(m\theta_0)\) for m from −M to M.
Why: it’s the gain formula, with each pair written as its two equal partners.

Each h[m] is the average over θ, from 0° to 180°, of \(G(\theta)\cos(m\theta)\).
Why: that’s the result of the last section.

So the gain is the average of G(θ) times the sum of \(w[m]\cos(m\theta)\cos(m\theta_0)\).
Why: a sum of averages is the average of the sum.

That sum is \(\tfrac12 W(\theta_0 - \theta) + \tfrac12 W(\theta_0 + \theta)\).
Why: the product of two cosines is half the sum of two others, the same identity as before.

The two halves are one average of \(G(\theta)\,W(\theta_0 - \theta)\) over the whole wheel, from −180° to 180°.
Why: the step is the same for a turn and its mirror, so the second half is the bottom of the wheel.
:::

So the gain is the step times the window’s response, slid to \(\theta_0\), averaged over the wheel. \(\blacksquare\) And since W itself averages to w[0] = 1, the result is the share of the hump’s area that lands where the step is 1.
:::

Now you can see where the 9% comes from. The gain at a tone is the share of the hump’s area that’s still on the pass side of the cliff, counting the negative lobes as negative area. Far from the cliff, nearly all of it counts, and the gain is close to 1. Slide the hump toward the cliff until the main hump just touches it. Past the cliff now lie the first negative lobe and everything after it, and they’re worth about −9% of the total. Leave out a part that’s worth *minus* 9%, and what you keep is 109%. That’s your bump.

It also explains why length didn’t help. A longer rectangle has a narrower hump, but it’s very nearly the same shape, only squeezed. Every lobe gets thinner by the same factor, so each one keeps its share of the area, and the part you leave out is still about −9%.

[[diagram:smear]]

So the cure isn’t a longer window. It’s a window without sharp edges.

## Where the slope is allowed to live

A taper isn’t free. Its hump is wider, so the cliff turns into a slope, and some tones a little above 4,000 Hz will get through. Can you live with that? It depends on where they end up.

::: guess
Say a bit of a 4,300 Hz tone gets through the filter. After you drop every second sample, where is it?
- Still at 4,300 Hz: Your side can’t hold anything above 4,000 Hz, so it has to turn up somewhere lower.
- At 300 Hz: That’s 4,300 minus 4,000. An alias folds back from 4,000, it doesn’t start again at zero.
+ At 3,700 Hz: Yes, 8,000 minus 4,300. Remember that number.
---
It folds back to 8,000 − 4,300, which is 3,700 Hz.
:::

A phone line promises to carry voices up to 3,400 Hz. The stretch from there to 4,000 Hz, at the top of your line, is a margin that phone systems leave empty on purpose, with exactly this kind of slope in mind. We’ll call 0 to 3,400 Hz the **voice band**. (Lesson 3 started the phone range at 300 Hz. Here we hold everything below 3,400 to the same standard, right down to 0.)

So an input between 4,000 and 4,600 Hz lands in the margin, where it bothers nobody, and an input above 4,600 Hz lands in the voice band. That turns “perfect cliff” into a job you can finish:

1. Pass every tone from 0 to 3,400 Hz within 1%.
2. Remove every tone above 4,600 Hz to below 1%, which is −40 dB.
3. Let the slope live between 3,400 and 4,600 Hz, centered on the cutoff.

[[diagram:spec]]

The plain cut can do this job, by brute force. The 9% bump never goes away, but you can push it up past 3,400 Hz and into the margin with everything else. Trying one length after another, the shortest rectangle that works has 271 coefficients. It holds the voice band within 0.93%, and its slope runs from 3,408 to 4,592 Hz.

Your chip can afford 47. (The bridge has moved to a faster chip than the one in lesson 5, which could manage 31.)

## A window with soft edges

So let’s fade the list out instead of chopping it off. The best-known taper for this is the Hamming window, named after [Richard Hamming](https://en.wikipedia.org/wiki/Window_function), and it’s a cosine lifted off the floor. For a list of N coefficients, you keep n from the middle out to half of N − 1 on each side, and multiply each ideal coefficient by a weight:

::: formula
\[ \text{new}[n] = \part{ideal}{h[n]} \times \part{weight}{\big(0.54 + 0.46\cos\part{angle}{(2\pi n / (N-1))}\big)} \]

```python
import math

N, n = 31, 3
<<ideal|top = math.sin(math.pi * n / 2)>>
<<ideal|ideal = top / (math.pi * n)>>
angle = <<angle|2 * math.pi * n / (N - 1)>>
weight = <<weight|0.54 + 0.46 * math.cos(angle)>>
print(round(ideal * weight, 4))
```

```text
-0.0968
```

- angle: Spread one full turn over the whole list, so that the two ends are each a half turn from the middle.
  Here: coefficient 3 of 31 is 36° along.
- weight: The cosine starts at 1 and falls to −1 at the ends. Shrinking it to 0.46 and lifting it by 0.54 makes the weight 1 in the middle and 0.08 at the ends.
  Here: 0.54 + 0.46 × 0.809 is 0.912.
- ideal: The coefficient the recipe asked for.
  Here: −0.1061.
- all: Each ideal coefficient, turned down a little more the further it is from the middle. Here −0.1061 becomes −0.0968.
:::

There’s nothing deep about 0.54 and 0.46: they were picked to keep the side lobes small. Here’s the window laid over the ideal list:

[[diagram:taper]]

It hardly touches the big coefficients in the middle and squashes the little outer ones, the very ones whose sudden disappearance caused the trouble.

::: fold All 31 coefficients’ worth of pencil work
| n | ideal h[n] | weight | new coefficient |
|---|---|---|---|
| 0 | 0.5000 | 1.000 | 0.5000 |
| ±1 | 0.3183 | 0.990 | 0.3151 |
| ±3 | −0.1061 | 0.912 | −0.0968 |
| ±5 | 0.0637 | 0.770 | 0.0490 |
| ±7 | −0.0455 | 0.588 | −0.0267 |
| ±9 | 0.0354 | 0.398 | 0.0141 |
| ±11 | −0.0289 | 0.232 | −0.0067 |
| ±13 | 0.0245 | 0.120 | 0.0029 |
| ±15 | −0.0212 | 0.080 | −0.0017 |

The even ones stay zero, because zero times anything is zero.
:::

Is the taper any good? Look at a tone just past the cutoff, 4,300 Hz, with 31 coefficients each way. The plain cut lets 0.6% of it through there, and Hamming lets through 22%. That’s the wider hump at work, turning the cliff into a slope.

The slope has a name. The **transition band** is the stretch of tones between the last one a filter passes within 1% and the first one it removes to below 1%. For Hamming with 31 coefficients it runs from 3,191 to 4,809 Hz, about 1,600 Hz wide. That’s too wide for your job, which leaves 1,200. Make the list 89 long and it narrows to about 540 Hz, from 3,729 to 4,271. The plain cut of 31 has no transition band by this definition at all, since its ripples never settle within 1%.

[[diagram:transition-band]]

And that’s the trade every filter designer makes with windows.

::: romanesco
The window’s **shape** decides how tall the ripples are. Its **length** decides how wide the slope is. When a filter isn’t good enough, ask which of the two is failing before you turn anything.
:::

[[diagram:trade]]

For a fair fight, put the two at the same length, one that your chip can run.

| tone in | plain cut, 45 | Hamming, 45 |
|---|---|---|
| 1,000 | 0.989 | 0.999 |
| 3,000 | 1.023 | 1.001 |
| 3,400 | 0.982 | 0.998 |
| 3,500 | 1.039 | 0.981 |
| 4,300 | −0.073 | 0.125 |
| 4,600 | 0.018 | 0.002 |
| 5,000 | −0.023 | −0.001 |

The plain cut still wobbles by up to 5% in the voice band and leaks up to 5% above 4,600 Hz. Hamming holds the voice band within 0.24% and leaks at most 0.24% above 4,600 Hz, which is −52 dB, and that worst leak is right at 4,600, just the end of the slope.

Why 45 and not fewer? Hamming with 31 is too short for this job: it passes only 94.7% at 3,400 Hz and leaks 5.3% at 4,600 Hz. At 41 it scrapes through with 0.93%, too close for comfort. At 45 there’s room to spare.

The sweep’s first moment still leaks, fading below 1% by 4,542 Hz, but all of that lands in the empty margin. The top of a wideband voice changes too: 3,500 Hz now comes out at 98% instead of 109%, a touch quieter instead of louder, and also in the margin.

## Build a filter with no ghost

Now it’s your turn to choose. You get a window, a length, and a chip with a budget, and the engineer’s sweep plays through whatever you build. Two meters tell you how you’re doing: how far the worst tone in the voice band strays from whole, and the loudest ghost from above 4,600 Hz.

First, though, another customer is in a hurry. The loading-dock intercom prints its own limits and has its own chip, and neither is like yours, so think before you reach for a window. After that it’s your line:

1. Keep the voice band within 1%.
2. Keep the ghost below 1%.
3. Use no more than 47 coefficients.

The length moves in steps of two here, because a Hamming filter changes at every odd length. A plain cut only changes every four, and the readout tells you when two lengths give you the same filter.

[[lab-act2]]

::: broccoli
One meter or the other stuck? First ask what’s wrong: ripples that are too tall are the window’s job, and a slope that’s too wide is the length’s. And if a filter passes both meters but the lab won’t accept it, count your coefficients.
:::

You may have noticed that the two meters always show the same number. That’s no accident, and it saves you work: fix one and you’ve fixed the other.

::: fold Why the two meters always agree
Take a tone and its mirror image around 4,000 Hz. Their turns are θ and 180° − θ. For every odd m, \(\cos(m(180° - \theta)) = -\cos(m\theta)\), and the even coefficients are zero, window or no window. So all the pairs change sign while the middle 0.5 stays put, and the two gains add up to exactly 1. Whatever one tone in the band is missing, its mirror above the cutoff leaks.
:::

Here’s what done looks like: the curve stays inside the pass and remove zones, and only crosses from one to the other where nobody will hear it.

[[diagram:done]]

## Recap

::: recap
- The **ideal low-pass** passes every tone below its **cutoff** whole and removes every tone above it, and its coefficients never end.
- **Truncation** keeps a finite piece. A plain cut overshoots the cliff by about 9%, about −21 dB, at any length: the **Gibbs phenomenon**.
- A **window** is the list of weights that keeps the piece. The filter’s curve is the ideal step smeared by the window’s own response.
- A window’s shape sets the ripple, and its length sets the **transition band**.
- Before you design, work out where each tone lands. A slope in an empty margin costs you nothing.
:::

## Before you go on, take a guess

::: fold A filter’s gain at some tone is −0.05. What comes out?
5% of the tone, upside down. It sounds just as loud as 5% the right way up.
:::

::: fold Feed lesson 5’s 31 coefficients 8,000 samples per second instead. Where’s the cliff?
At 2,000 Hz. The list only knows turns, and its cliff is at a quarter turn per sample, which at 8,000 samples per second is 2,000 Hz.
:::

::: fold A Hamming filter’s slope is twice as wide as you can afford. What do you change?
The length, to about twice as many coefficients. Switching to a plain cut would narrow the slope too, but it would bring the 9% back.
:::

## Can you spot the bug?

A colleague types the Hamming window in from a textbook and uses it with n counted from the middle.

```python
import math

N = 31
for n in [0, 1, 15]:
    turn = 2 * math.pi * n / (N - 1)
    w = 0.54 - 0.46 * math.cos(turn)
    print(n, round(w, 2))
```

::: fold Show me
It prints a weight of 0.08 for the middle and 1 for the ends, so the window is upside down: it nearly deletes the biggest coefficient and keeps the outer ones whole. Textbooks usually count n from 0 to N − 1, and then the sign is a minus. Counting from the middle, it has to be a plus.
:::

## Your turn

1. Take the plain cut with 7 coefficients. What’s its gain at 8,000 Hz?
2. Take the file you start with, from the top of this page, and run it. It sends the sweep through lesson 5’s filter. Change `design()` until the ghost is below 1%.
3. Hamming with 31 coefficients leaks 5.3% at 4,600 Hz. What’s that in decibels, and how far is it from the job?

::: fold Check your answers
**The first one.** At 8,000 Hz the turn is 180°, so every odd pair’s cosine is −1. That gives 0.5 − 0.6366 + 0.2122, which is 0.0756.

**The file.** Compare yours with the finished one. It differs in the length and in one extra factor on each coefficient.

**The third one.** 20 × log10 of 0.053 is about −25.5 dB. The job asks for −40, so it’s 14.5 dB short, a factor of a bit over five.
:::

::: fold Build it: your own filter designer
The whole method is a few lines:

```
function design(N, window):
    M = (N - 1) / 2
    for n from -M to M:
        h[n] = 0.5 if n is 0,
               else sin(pi*n/2) / (pi*n)
        h[n] = h[n] * window(n, N)
    return h
```

Each output sample costs one multiplication per coefficient that isn’t zero, and since the two partners in a pair are equal, you can add their samples first and multiply once. With 31 coefficients that’s 9 multiplications per output.

The challenge: try the [Blackman window](https://en.wikipedia.org/wiki/Window_function#Blackman_window), whose weights are 0.42 + 0.5 cos(2πn/(N − 1)) + 0.08 cos(4πn/(N − 1)). Its ripples are smaller still. Find the shortest one that does your line’s job, and decide whether you’d ship it.

The answer: it takes 55 coefficients, more than your chip has. It spends length on ripples far below anything you asked for.
:::

## Next on the line

The ghost is gone from the voices, and your boss has moved on to the basement, where the old analog exchange is being switched off. Its sound comes from a low-pass filter of its own, and customers are used to it, so the new digital line has to sound just the same.

That should be easy. The exchange’s manual describes the filter, with its cutoff at 3,400 Hz, and there’s a textbook recipe that turns an analog filter into a digital one. You run the recipe, install the result, and a technician measures the new cutoff at 2,363 Hz. You copied the filter faithfully, so how did its cutoff move by a thousand hertz?
