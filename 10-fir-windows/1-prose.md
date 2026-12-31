# The Ghost in the Sweep

## A ghost on the wideband line

Remember lesson 5’s wideband line? Before one of its calls can reach yours, you have to throw away every second sample, and before you do that, a filter is supposed to remove everything above 4,000 Hz. A test engineer has just checked it by playing a tone that climbs from there all the way up to 8,000 Hz. You should hear nothing at all on your side, and instead there’s a faint ghost of her tone, sliding *down* through the voices.

A filter like that is lesson 5’s **low-pass**: it passes the low tones and removes the high ones. A tone that glides steadily from one pitch to another is a **sweep**. Hers takes ten seconds. It starts with a short chirp at the very top of your line, which you could shrug off as something happening right at the edge. The ghost doesn’t stop there, though. On its way down it swells, fades to nothing and swells again, and after that first chirp it reaches up to 9% of the strength of her tone. Real calls show a second symptom: the top of a wideband voice arrives on your side 9% *louder* than it left.

You can already explain why the ghost slides downward. Lesson 5 showed that dropping every second sample turns a tone between 4,000 and 8,000 Hz into an alias at 8,000 minus that pitch, so a rising sweep comes out falling. But why does anything get through the filter at all? Why does it come in waves? And how can a filter that only multiplies and adds make a tone louder than it was?

The filter is one from the bridge team’s shelf. Lesson 5 told you where its numbers came from, a recipe for a perfect cliff, cut off after a while, and it left the recipe for later. So let’s build that filter again from scratch, recipe included.

## The wheel, twice as fast

On the wideband line, lesson 6’s unit circle changes by one number. There are 16,000 samples per second, so a tone’s dot turns 360° × tone ÷ 16,000 between two of them. That puts 4,000 Hz a quarter turn round, at the top, and 8,000 Hz, as high as this line can carry, a half turn, at the far left.

So our filter has an easy wish to put into words: keep the top-right quarter of the wheel, and remove the top-left one. The bottom half you can ignore, because it only holds lesson 6’s mirror arrows. (A real tone is two half-size arrows turning opposite ways, and the one in the bottom half tells you nothing new.)

[[diagram:wheel16k]]

Drawn as lesson 3’s frequency response, with the gain at every tone from 0 to 8,000 Hz, the same wish is a step: flat at 1 up to 4,000 Hz, a sheer cliff, and then flat at 0. Lesson 4 called the tone where a filter switches from keeping to removing its **cutoff**. In this lesson we’ll measure it where the gain is one half, halfway down the cliff, so ours is at 4,000 Hz.

[[diagram:cutoff]]

## The perfect filter

A low-pass with a gain of exactly 1 for every tone below the cutoff and exactly 0 for every tone above it is called the **ideal low-pass**. What would it look like as a program?

A filter without feedback is just a list of numbers. You multiply the newest sample by the first one, the sample before it by the second, and so on, and add it all up. Lesson 9 called those fixed numbers coefficients (lesson 5 had called them weights), and we’ll write them h[0], h[1], h[2], where h[n] multiplies the sample from n samples ago. The letter h is no accident. Send in a single click, and what comes out, one sample at a time, is the list itself, so these coefficients are lesson 2’s impulse response.

That makes it an **FIR filter**, for finite impulse response: with no feedback, the list comes out and then it stops.

[[diagram:fir]]

From here on it’s handier to count from the middle instead: the middle coefficient is h[0], its neighbors are h[1] and h[−1], and so on outward.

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

[[diagram:ideal]]

Every even coefficient apart from the middle one is zero, which saves work. The trouble is that the list runs both ways, so it wants samples that haven’t arrived yet, and it never ends. The odd coefficients shrink like 1 ÷ n, which is slowly: at n = 101 one is still 0.0032, and at n = 1,001 it’s 0.0003. Your perfect filter needs infinitely many multiplications for every sample.

## Cutting it short

So you do what the bridge team did. You keep the 31 coefficients in the middle, from n = −15 to 15, and throw the rest away. Keeping only part of a filter’s list and setting the rest to zero is called **truncation**.

Hearing the future is easy to fix. Delay the whole thing by 15 samples, about 0.94 milliseconds, and since the list reads the same from both ends, every tone is late by the same amount, which is lesson 8’s linear phase.

The easiest tone to check for damage is 0 Hz. Feed in 1, 1, 1, 1 and every output is the coefficients added up, which for the ideal list makes exactly 1. Ours has only the ones we kept.

[[predict-zero]]

The very first pair shoots past 1, to 114%. The next one drags the total back under, to 92%, and so it goes on, swinging from one side to the other, each swing smaller than the last. With all 31 in, 0 Hz comes out at 98%.

::: fold The nine totals as a table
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

The totals were added up before rounding, so a line can be off by one in its last digit.
:::

[[diagram:truncation]]

For every other tone we need to see what one pair of coefficients does, and lesson 6 has done most of the work. A tone is a spinning arrow, and we’ll call the angle it turns every sample its **turn**: 45° for 2,000 Hz on this wheel. h[m] works on the input from m samples ago, which is the arrow turned back by m steps. Its partner h[−m] works on the input from m samples ahead, the arrow turned forward. The two coefficients are equal, so together they add an arrow and its mirror. The up-and-down parts cancel, and what’s left lies flat.

[[diagram:pair-cosine]]

How long is the flat part? That takes the cosine, the sine’s partner: the dot’s left-right position, which is 1 before it has turned, 0 after a quarter turn and −1 after a half. The pair gives \(2\,h[m]\cos(m \times \text{turn})\), an ordinary number that can be positive or negative. To get the filter’s gain at a tone, you take the middle coefficient and add what every pair gives.

::: formula
\[ \text{gain} = \part{middle}{h[0]} + \part{sum}{\sum_{m=1}^{15}} \part{pair}{2\,h[m]\,\part{flat}{\cos(m \times \part{turn}{\text{turn}})}} \]

```python
import math

def h(m):
    if m == 0:
        return 0.5
    top = math.sin(math.pi * m / 2)
    return top / (math.pi * m)

turn = <<turn|2 * math.pi * 3500 / 16000>>
gain = <<middle|h(0)>>
<<sum|for m in range(1, 16):>>
    <<sum|gain += <<pair|2 * h(m) * <<flat|math.cos(m * turn)>>>>>>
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
- middle: The middle coefficient has no partner. It works on the sample in the middle, so there’s nothing to turn, and it counts once, as it is.
  Here: 0.5.
- all: The gain at any tone is the middle coefficient plus one cosine for every pair.
:::

So there’s your voice that came out too loud: at 3,500 Hz the gain is 1.09.

Each of those cosines, followed across all the tones, is a curve that goes up and down. We’ll call each one a **wiggle**. (These have nothing to do with the wiggles inside lesson 8’s bursts, which were sound.)

One tone is special. At the cutoff, 4,000 Hz, the turn is 90°, and cos(m × 90°) is zero for every odd m. The even coefficients were zero anyway, so only the middle one survives, and the gain is exactly 0.5 at any length. Every filter cut this way lets half of the cutoff tone through, and that’s the chirp at the very start of the sweep.

Now try lengths for yourself. The lab wants a guess from you first, and then its slider and its sweep come alive. The curve is the gain at every tone, and the strip under it draws the engineer’s sweep as it comes out on your side, thicker where it’s louder. You can play it too, with the filter on or off.

[[lab]]

## Above one and below zero

You saw the curve rise above 1 just before the cliff, and dip below 0 just after it. This wobbling around the step is called **ripple** (lesson 5’s filters had it too), and each bump or dip of it is one ripple. A gain below zero sounds like nonsense until you remember that it’s a sum of cosines, and cosines can be negative. A gain of −0.09 means that 9% of the tone gets out, flipped upside down.

Now you can check the engineer’s notes against your filter. She wrote down where each thing was heard and how loud it was, and lesson 5 tells you which input tone lands there:

| heard at | how loud | tone in | gain |
|---|---|---|---|
| 4,000, the chirp | 50% | 4,000 | 0.500 |
| 3,500, top swell | 9% | 4,500 | −0.090 |
| 3,000 | 5% | 5,000 | 0.050 |
| 1,000 | 2% | 7,000 | 0.021 |
| 3,500, voices | 109% | 3,500 | 1.090 |

In every row, the loudness is the size of the gain.

Look at 4,500 Hz, which turns 101.25° per sample. The middle coefficient gives 0.5, and then every single pair pulls the other way, −0.124, −0.118, −0.106 and on down to −0.008, until they’ve used up the 0.5 and gone a little further.

[[diagram:pair-bars]]

And the waves, a little more than a second apart? Between one swell and the next, the gain has to cross zero on its way from positive to negative or back. It does that near 4,306, 4,778 and 5,267 Hz, and so on about every 500 Hz. The sweep climbs 400 Hz each second, so it takes a little over a second to get from one silent spot to the next.

[[diagram:sweep-ghost]]

So all three questions have the same answer. The cut left ripple on the step: above 1 on one side, which makes voices louder, and around 0 on the other, which makes the ghost.

## More coefficients, then?

Cutting less off seemed to work at 0 Hz. Near the cliff, though, you saw the bump move toward the cutoff and get narrower while its height stayed at about 9%.

This stubborn overshoot is the **Gibbs phenomenon**: when you add up only some of the wiggles that make a cliff, the sum overshoots it by about 9% of its height, however many you keep. The exact figure is 8.95%. It’s named after Josiah Willard Gibbs, who described it in 1899, although [Henry Wilbraham had worked it out in 1848](https://en.wikipedia.org/wiki/Gibbs_phenomenon) and nobody much noticed.

[[diagram:gibbs]]

People who design filters don’t usually talk about a 9% leak, though. They count in **decibels**, written dB, which is 20 × log10 of the gain’s size, so without its sign. (The log10 of a number is the power of ten that makes it, so log10 of 0.01 is −2.) Every factor of ten becomes a step of 20: a gain of 10% is −20 dB, 1% is −40 dB and 0.1% is −60 dB. The Gibbs leak comes to about −21 dB.

\[ \text{dB} = 20 \log_{10}(\text{size of the gain}) \]

[[diagram:decibels]]

::: questions
**So a longer filter isn’t a better copy of the ideal one?** It’s right at more tones, because the ripples crowd in toward the cliff and die away sooner. What it can’t do is make the tallest one any shorter.
:::

So what decides the height, if the length doesn’t? To answer that we need to know where the recipe comes from.

## Where the coefficients come from

Here’s what this part gives you: it turns any gain curve you wish for into the (endless) list of coefficients that makes it, so you aren’t stuck with shapes somebody else worked out. The book this course follows, Oppenheim and Schafer, *Discrete-Time Signal Processing* (1989), covers this method in chapter 7. The rule is short: **each coefficient is the average, over all the tones, of the gain you want times that coefficient’s own wiggle.**

\[ h[m] = \text{average of } \big(\text{gain} \times \cos(m \times \text{turn})\big) \]

Try it small, with two wiggles, cos(turn) and cos(3 × turn), and only four tones:

| turn | 22.5° | 67.5° | 112.5° | 157.5° |
|---|---|---|---|---|
| wiggle 1 | 0.92 | 0.38 | −0.38 | −0.92 |
| wiggle 3 | 0.38 | −0.92 | 0.92 | −0.38 |
| 1 × 3 | 0.35 | −0.35 | −0.35 | 0.35 |
| 1 × 1 | 0.85 | 0.15 | 0.15 | 0.85 |

Average the last two rows. Two different wiggles multiplied come to 0, and a wiggle multiplied by itself comes to one half.

::: pencil
A curve is made of some amount A of wiggle 1 and some amount of wiggle 3. At the four tones it reads 4.46, −0.32, 0.32 and −4.46. Multiply it by wiggle 1 and average. What’s A?

:::: answer Check your answer
The products are about 4.10, −0.12, −0.12 and 4.10, and they average to 2. Wiggle 3 averaged away, and wiggle 1 times itself left half of A, so A is 4.
::::
:::

In a filter’s curve the amount of wiggle m is 2 h[m], so the average, which is half the amount, is h[m] itself.

::: cauliflower
The proof for any number of wiggles and all the tones is in the fold. You can skip it today and lose nothing you need for the labs.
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

There’s another way to describe the cut. Keeping 31 coefficients is the same as multiplying the ideal list, number by number, by a second list that says 1 where you keep and 0 where you throw away. A list of weights like that, which you multiply the ideal coefficients by to keep a finite piece of them, is called a **window**. The plain cut uses the bluntest one there is, a rectangle: every weight is 1 out to the ends, and 0 beyond them.

[[diagram:window]]

A window is a list of numbers, so it has a frequency response of its own. Here’s what that response does. To get the cut filter’s gain at a tone, you center the window’s response on the tone and add up whatever part of it lands where the wished-for step is 1. (It’s lesson 2’s convolution, across tones instead of samples.)

Try it on a toy before the real curves. Say a window’s response is just six numbers, with a negative one at each end: −0.1, 0.1, 0.5, 0.5, 0.1, −0.1. Together they make exactly 1. In the lines below, ‖ marks the cliff, and only what’s left of it counts.

**Well clear of the cliff:** −0.1, 0.1, 0.5, 0.5, 0.1, −0.1 ‖

All six count, so the gain is 1.

::: guess
Slide one step, so that the last number hangs over the cliff: −0.1, 0.1, 0.5, 0.5, 0.1 ‖ −0.1. What’s the gain now?
- 0.9: That takes 0.1 away. But look at the sign of the number that fell over.
+ 1.1: Yes. You lost a negative number, so the sum went up.
- Still 1: It would be, if the number you lost were a zero.
---
−0.1 + 0.1 + 0.5 + 0.5 + 0.1 is 1.1. A step closer to the cliff, and the gain went above 1.
:::

**Halfway across:** −0.1, 0.1, 0.5 ‖ 0.5, 0.1, −0.1

Three numbers count, and they make 0.5, the half gain you found at the cutoff.

Now the real thing. The rectangle’s response has a tall **hump** in the middle and smaller bumps and dips on each side, which are called **side lobes**. The first one on each side is negative, about 22% as deep as the hump is tall, and after that they alternate, shrinking slowly. They come from the rectangle’s sharp edges. A window of the same length whose weights fade smoothly from 1 in the middle to almost nothing at the ends is called a **taper**. The one in the figure has a hump about twice as wide, and side lobes too small to see.

[[diagram:rect-response]]

That’s also where the 9% comes from. Center the rectangle’s response well clear of the cliff, and nearly all of it counts, so the gain is close to 1. Slide it until the hump just touches the cliff. Past the cliff now lie the first negative lobe and everything after it, and together they’re worth about −9% of the whole area. Leave out a part worth *minus* 9%, and what you keep is 109%.

Length doesn’t help because a longer rectangle’s response is very nearly the same shape, only squeezed, so the part you leave out is still about −9%.

[[diagram:smear]]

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

So the gain is the step times the window’s response, slid to \(\theta_0\), averaged over the wheel. \(\blacksquare\) And since W itself averages to w[0] = 1, the result is the share of the response’s area that lands where the step is 1.
:::

So the cure isn’t a longer window. It’s a window without sharp edges.

## Where the slope is allowed to live

A taper isn’t free. Its hump is wider, so the cliff turns into a slope, and some tones a little above 4,000 Hz will get through. Whether you can live with that depends on who hears them. A phone line promises to carry voices up to 3,400 Hz, and lesson 4 called everything up to there the voice band. (A real voice on the line starts around 300 Hz. Here we hold everything below 3,400 to the same standard, right down to 0.)

::: guess
Say a bit of a 4,300 Hz tone gets through, and after you drop every second sample it sits at 3,700 Hz. Is that a problem for the voices?
- Yes, it’s a ghost: It got through, all right. But look at where the voices stop.
+ No, it’s above them: Yes. There are no voices up there to disturb.
- Only if it’s loud: Loud or faint, it lands at 3,700 Hz, and ask what else lives there.
---
Phone systems leave the stretch from 3,400 to 4,000 Hz empty on purpose. It’s a margin, with exactly this kind of slope in mind.
:::

That means an input between 4,000 and 4,600 Hz lands in the margin, where it bothers nobody, while an input above 4,600 Hz lands among the voices.

::: /guess

So here’s the job:

1. Pass every tone from 0 to 3,400 Hz within 1%.
2. Remove every tone above 4,600 Hz to below 1%, which is −40 dB.
3. Let the slope live between 3,400 and 4,600 Hz, centered on the cutoff.

[[diagram:spec]]

The plain cut can do this by brute force, by pushing its tallest ripple past 3,400 Hz into the margin. The shortest one that works has 271 coefficients, with its slope running from 3,408 to 4,592 Hz.

Your chip can afford 47. (The bridge has moved to a faster chip than the one in lesson 5, which could manage 31.)

## A window with soft edges

The best-known taper for this is the Hamming window, named after [Richard Hamming](https://en.wikipedia.org/wiki/Window_function), and its weights are a cosine, shrunk and shifted upward. For a list of N coefficients, you multiply each ideal one by a weight:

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

It squashes the little outer coefficients, the ones whose sudden disappearance caused the trouble.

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

Is the taper any good? Look at a tone just past the cutoff, 4,300 Hz, with both filters 31 long. The plain cut lets 0.6% of it through there, and Hamming lets through 22%. That’s the wider hump at work, turning the cliff into a slope. (4,300 Hz happens to sit right beside one of the plain cut’s silent spots, at 4,306 Hz, so this one tone flatters it.)

The slope has an exact name. The **transition band** runs from where the gain first strays more than 1% from whole to where it drops below 1% and stays there. We’ll go on saying slope, and its width is the width of this band. For Hamming with 31 coefficients it runs from 3,191 to 4,809 Hz, about 1,600 Hz, which is too wide for your job, with its room for 1,200. Make the list 89 long and it narrows to about 540 Hz, from 3,729 to 4,271. The plain cut of 31 doesn’t have one. Its ripple is bigger than 1% all the way down to 0 Hz and all the way up to 8,000, so there’s no place where you could say the slope starts or ends.

[[diagram:transition-band]]

::: romanesco
The window’s **shape** sets how tall the ripples are. Its **length and shape together** set how wide the slope is. So if your ripples are too tall, change the window, because length won’t shrink the tallest one. If your slope is too wide, add length, or, once your budget is used up, take a window with a narrower hump. Its cliff is steeper, but its ripples are taller, so that only works for a job that can live with them.
:::

[[diagram:trade]]

Now compare the two at the same length, 45, which your chip can run.

::: fold Tone by tone, both at 45 coefficients
| tone in | plain cut, 45 | Hamming, 45 |
|---|---|---|
| 1,000 | 0.989 | 0.999 |
| 3,000 | 1.023 | 1.001 |
| 3,400 | 0.982 | 0.998 |
| 3,500 | 1.039 | 0.981 |
| 4,300 | −0.073 | 0.125 |
| 4,600 | 0.018 | 0.002 |
| 5,000 | −0.023 | −0.001 |
:::

The plain cut still wobbles by up to 5% in the voice band and leaks up to 5% above 4,600 Hz. Hamming holds the voice band within 0.24% and leaks at most 0.24% above 4,600 Hz, which is −52 dB, and that worst leak is right at 4,600, just the end of the slope.

Why not fewer? At 31 Hamming is too short, and at 41 it scrapes through with 0.93%. The sweep’s first moment still leaks, but it lands in the empty margin, and so does the top of a wideband voice, which now comes out at 98% instead of 109%.

## Build a filter with no ghost

Now you choose the window and the length. Two meters show how far the worst wanted tone strays from whole, and how loud the worst ghost is.

First, though, another customer is in a hurry. The loading-dock intercom prints its own limits and has its own chip, and neither is like yours, so think before you reach for a window. After that it’s your line:

1. Keep the voice band within 1%.
2. Keep the ghost below 1%.
3. Use no more than 47 coefficients.

The length moves in steps of two here, because a Hamming filter changes at every odd length. A plain cut only changes every four, and the readout tells you when two lengths give you the same filter.

[[lab-act2]]

::: broccoli
Meters stuck over the line? Read the sentence under them, which says whether the ripples are too tall or the slope too wide. And if a filter passes both meters but the lab won’t accept it, count your coefficients.
:::

In this lab the two meters always show the same number. That’s no accident, and it saves you work: fix one and you’ve fixed the other.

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
- A window’s shape sets the ripple. Its length and shape together set the **transition band**, from the first stray of more than 1% to where the gain stays below 1%.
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
The length, to about twice as many coefficients. Switching to a plain cut would make the cliff steeper, but it would bring the 9% back.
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
2. Take the file you start with, from the top of this page, and run it. It sends the sweep through lesson 5’s filter. Change `design()` until the ghost is below 1%, with at most 47 coefficients.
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

The ghost in the voices is down below 1%, and your boss has moved on to the basement, where the old analog exchange is being switched off. Its sound comes from a low-pass filter of its own, and customers are used to it, so the new digital line has to sound just the same.

That should be easy. The exchange’s manual describes the filter, with its cutoff at 3,400 Hz, and there’s a textbook recipe that turns an analog filter into a digital one. You run the recipe, install the result, and a technician measures the new cutoff at 2,363 Hz. You copied the filter faithfully, so how did its cutoff move by a thousand hertz?
