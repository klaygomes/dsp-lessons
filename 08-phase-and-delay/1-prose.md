# The Fax That Smears

## A fax that never gets through

Nobody hears the *tink* anymore, and the next ticket is about a fax machine. A notary’s office has been trying to send one page all morning. They’ve tried seventeen times, and every time the machine prints a slip that says ERROR.

You’ve sent its tones through once already, but the notch is still the first suspect. You moved its poles in to 0.85, so it’s wider than it was. Maybe it removes some of the tones the fax needs? They lie between 1,000 and 1,800 Hz, so you measure them again, one by one. They all arrive: 1,000 Hz at 98.7% of its size, 1,500 Hz at 93%, and even 1,800 Hz, the one closest to the notch, at 70%. That’s plenty for a fax machine, so the sizes aren’t the problem.

Here’s the rule that’s running on your line, the one with the pole radius at 0.85:

```
output[n] =
    0.861 × (input[n] + input[n - 2])
    - 0.7225 × output[n - 2]
```

(0.7225 is 0.85 × 0.85, and 0.861 is (1 + 0.7225) ÷ 2, which keeps 0 Hz at 100%.)

What else does a fax need? The manual tells you. It sends its page as short **bursts** of tone, one after another, and it needs every tone in its band to arrive **within 1.5 samples of every other**. That’s about 0.19 milliseconds. The gap between the latest tone and the earliest one we’ll call the **spread**, and the 1.5 samples that the fax allows is its **tolerance**.

So you record what comes out at the far end. The bursts went in one right after the other, without touching. The ones near the bottom of the band come out almost on time. The ones near the top come out late, with their tails lying across the next burst. Where two overlap, the receiving machine can’t tell where one ends and the next begins. That’s **the smear**.

[[diagram:smear]]

Lesson 3 told you that a linear, time-invariant line does two things to each tone: it scales it, and it delays it. You’ve checked the sizes. Now it’s time to check the delays.

## Ask the wheel what time it is

You have the tool for this already. A tone is a dot turning counter-clockwise, 360° × tone ÷ 8,000 per sample, and the sample is the dot’s left-right position. That’s 45° for every 1,000 Hz, so 1,800 Hz turns 81° per sample.

A filter sends the same tone back out, turning at the same speed, with two changes. The **gain** shrinks or grows the wheel. The **phase** sets the dot back: it’s how many degrees the output’s dot trails the input’s. Older is clockwise, so a late output sits clockwise behind the fresh one.

[[diagram:wheel-phase]]

At 1,800 Hz your notch’s dot trails by 45.5°, and one sample of turning is 81°. So the wave is running 45.5 ÷ 81 = 0.56 samples behind. In general, for a steady tone,

> samples late = phase ÷ turn per sample.

(Textbooks call this the [phase delay](https://en.wikipedia.org/wiki/Group_delay_and_phase_delay). There’s one catch, which you met in lesson 3: a single tone can’t tell you about whole turns, because 90° behind and 450° behind look alike. So we always count the phase from 0 Hz upward, sliding the tone slowly, and never let it jump by a lap.)

So a 90° phase means one sample late at 2,000 Hz, and two samples late at 1,000 Hz, where the dot turns half as fast. Keep hold of this rule. It’s true, and before long it’ll give you a completely misleading answer about the fax.

## Everybody three samples late

Before the notch, try it on filters where you already know the answer. The simplest is `output[n] = input[n - 3]`, which only waits. While it waits, each tone’s dot moves on three steps, so the output trails by three steps of turning:

| Hz | turn | phase | phase ÷ turn |
|---|---|---|---|
| 500 | 22.5° | 67.5° | 3 |
| 1,000 | 45° | 135° | 3 |
| 2,000 | 90° | 270° | 3 |

The phase isn’t the same for all of them, and it shouldn’t be. Double the tone, double the phase. That’s what “everyone three samples late” looks like on the wheels.

Now an old friend, lesson 6’s average, `(input[n] + input[n - 1]) / 2`. You read its phase at 500 Hz off a midpoint: 11.25°, and that tone turns 22.5° per sample. At 1,500 Hz it’s 33.75° out of 67.5°, and at 3,000 Hz it’s 67.5° out of 135°. Half a sample, every time.

Plot either filter’s phase against the tone and you get a straight line through zero. That has a name. A filter with **linear phase** has a phase that grows in proportion to the tone, and that’s the same as saying it delays every tone by the same number of samples. It may still change sizes (the average certainly does), but it never pulls tones apart in time. A fax would have nothing to complain about.

::: cauliflower
One footnote, which you can skip for now. Where a filter’s gain passes through zero, its phase can jump by 180°: the tone comes out upside down from there on. A straight line with such jumps still counts as linear phase, because the pieces on both sides climb equally steeply. (Why that’s what counts comes further down.)
:::

## The phase, read off the lines

Your notch has no steps you can count. So how do you get its phase?

You already draw the right picture for its gain: lines from the tone’s point on the unit circle to every zero and every pole. Lesson 6 compared their **lengths**. The very same lines give the phase, through their **directions**. Stand on the pole or zero, look at the tone’s point, and measure the angle counter-clockwise from “pointing right”. Then

> phase = the pole lines’ directions added up, minus the zero lines’ directions added up.

Poles count with a plus, zeros with a minus. Your notch has poles at radius 0.85 straight up and straight down, and zeros at the top and bottom of the circle. Here are all four lines, looking at 1,000 Hz, which lives at 45°.

[[diagram:phase-lines]]

| line from | direction | adds |
|---|---|---|
| pole, up | −11.4° | −11.4° |
| pole, down | +65.6° | +65.6° |
| zero, top | −22.5° | +22.5° |
| zero, bottom | +67.5° | −67.5° |
| phase | | 9.2° |

So 1,000 Hz trails by 9.2°.

::: fold Why directions give the phase
Lesson 6 wrote a filter as a number times one factor for each zero, divided by one factor for each pole. For your notch,

\[ H(z) = 0.861 \cdot \frac{(z - j)(z + j)}{(z - 0.85j)(z + 0.85j)} \]

*Proof.* Take z at your tone’s point on the circle.

::: steps
Each factor, such as \(z - j\), is the arrow from that zero or pole to the tone’s point.
Why: it’s what you add to j to get to z.

The angle of H is the zero arrows’ angles added up, minus the pole arrows’ angles added up.
Why: when you multiply points, their angles add, and when you divide, they subtract. The 0.861 is a positive number, at angle 0.

The phase counts how far the output trails, so it’s the angle of H with its sign flipped: poles minus zeros.
Why: an angle of H is counter-clockwise, and “trailing” is clockwise.
:::

That’s the rule. \(\blacksquare\) Whole turns may need adding or taking away, so that the phase starts at 0° at 0 Hz and never leaps by a lap. It’s the whole rule for the notch, and for the all-pass further down. A plain delay, or the average, also has poles at the very center, and their lines count too.
:::

Do the same across the fax’s band and you get the notch’s phase table:

| Hz | turn | phase | phase ÷ turn |
|---|---|---|---|
| 1,000 | 45° | 9.2° | 0.20 |
| 1,250 | 56.25° | 13.6° | 0.24 |
| 1,500 | 67.5° | 21.3° | 0.31 |
| 1,650 | 74.25° | 29.7° | 0.40 |
| 1,750 | 78.75° | 39.0° | 0.50 |
| 1,800 | 81° | 45.5° | 0.56 |

Put all three filters on one plot and the difference shows at once. The delay and the average are ruler straight. The notch creeps along and then heads for the ceiling.

[[diagram:linear-phase]]

Not linear, then. But look at the size of the problem. The last column runs from 0.20 samples to 0.56. That’s about a third of a sample, 0.045 milliseconds, and the fax allows one and a half. So the notch is innocent?

Send one burst at a time through it and see. Before the lab sends a burst, it wants to know how late you expect a burst at 1,650 Hz to be.

[[lab]]

## What the table left out

The table didn’t see that coming. A burst at 1,000 Hz comes out 0.31 samples late, a bit more than its wave’s 0.20. A burst at 1,800 Hz comes out **3.24 samples late**. Not 0.56. Almost six times that.

So which is it? Is 1,800 Hz half a sample late, or three?

Both, and they’re measuring different things. The wiggles inside the burst really are only 0.56 samples behind. But a burst also has a **shape**: it rises, holds and dies away. The fax reads that shape to find where each burst begins and ends. And the shape travels on its own timetable.

So is a burst at 1,800 Hz simply “a 1,800 Hz tone”? Not quite. A tone is one dot on one wheel, going on forever. Something that starts and stops is made of that tone plus its neighbors, a little above and a little below, and the shorter the burst, the wider that crowd. (That’s a claim we’ll take on trust today.)

[[diagram:burst-tones]]

So each burst is a whole crowd of close tones, and the notch gives every one of them its own phase. To see what that does to the shape, take the smallest crowd there is: two.

## Two tones make a swell

Play 1,700 Hz and 1,800 Hz together. Sometimes they line up and add, sometimes they pull opposite ways and cancel, so the sum gets loud, then quiet, then loud. (Guitar players [tune by listening for this](https://en.wikipedia.org/wiki/Beat_%28acoustics%29).) We’ll call that rising and falling shape the **swell**. It’s the smallest burst you can build: a shape riding on top of wiggles.

On the wheel it’s a chase. The 1,700 Hz dot turns 76.5° per sample and the 1,800 Hz dot turns 81°, so every sample the faster one gains 4.5°. When they point the same way, that’s the peak of a swell. After 80 samples the faster dot is a full lap ahead (80 × 4.5° = 360°), and they line up again. So the swells come every 80 samples, and one of them is at sample 1,600.

Now send the pair through the notch:

| through the notch | 1,700 Hz | 1,800 Hz |
|---|---|---|
| phase | 33.9° | 45.5° |
| wave late, samples | 0.44 | 0.56 |

::: pencil
The notch has set the two dots back by different amounts. At the far end, where is the swell’s peak that used to be at sample 1,600? You have both phases, and you know the faster dot gains 4.5° per sample.

:::: answer Check your answer
At sample 1,600 the input dots line up. The output dots don’t: the 1,800 Hz dot has been set back 45.5° − 33.9° = 11.6° more than its partner. It has to make up those 11.6° before the two can line up:

\[ 11.6° \div 4.5° \text{ per sample} = 2.58 \text{ samples} \]

So the swell’s peak arrives 2.58 samples late, while each wave inside it is only about half a sample late. Run the filter sample by sample and there it is: the peak lands at 1,602.58.
::::
:::

[[diagram:catch-up]]

Try the same far from the notch, with 1,000 and 1,100 Hz. Their phases are 9.2° and 10.7°, only 1.5° apart, and the faster dot again gains 4.5° per sample. That swell is just 0.34 samples late. Down there the shape keeps good time.

::: fold The notch shrinks the two tones differently. Does that move the peak?
No, and here’s why. Seen from the slower dot, the faster one goes round once every 80 samples. The sum is longest when they point the same way, whatever their lengths.

After the notch the lengths are 0.83 and 0.70, and the angle between the dots at sample n is 4.5°·n − 11.6°. The sum of two arrows of fixed length is longest when that angle is 0, so at n = 2.58 (and every 80 samples after). Unequal lengths only mean that the quiet part of the swell no longer drops all the way to zero.
:::

## Group delay: how steeply the phase climbs

The swell’s lateness comes from one division: a difference in phase by a difference in turn. On the phase plot, that’s how steeply the curve climbs between 1,700 and 1,800 Hz. Slide the two tones closer together, and the straight line through their two points tilts until it only touches the curve. Its steepness there is the number you want.

It has a name, and you can [look it up](https://en.wikipedia.org/wiki/Group_delay_and_phase_delay) under it. The **group delay** of a filter at one tone is how many samples late a burst made of tones near it arrives. It equals how steeply the phase climbs there: the phase difference between two very close tones, divided by their turn difference.

[[diagram:group-delay]]

::: pencil
Some filter has a phase of 40° at 1,000 Hz and 49° at 1,100 Hz. Roughly how late is a burst at 1,050 Hz, and how late are its wiggles if the phase there is 44.5°?

:::: answer Check your answer
The turns are 45° and 49.5°, 4.5° apart, so the burst is about 9 ÷ 4.5 = 2 samples late. The wave at 1,050 Hz turns 47.25° per sample, so it’s 44.5 ÷ 47.25 = 0.94 samples late. Same filter, same tone, two honest answers.
::::
:::

::: romanesco
Phase ÷ turn tells you when the wiggles arrive. How steeply the phase climbs tells you when the shape arrives. For a plain wait the two agree, and that’s why it’s so easy to mix them up.
:::

One word of care: “a burst arrives this late” is exact in the limit, and very good for a long, smooth burst. “Long” means that its crowd of tones is narrow enough for the gain to stay level and the phase line straight across it. The test bursts in both labs are 240 samples, and in the first one the shapes land within a few hundredths of what the climb says.

::: fold How long is “long enough”?
Here’s where the shape of an 1,800 Hz burst comes out of your notch, measured at its highest point, for several burst lengths:

| burst, samples | 30 | 40 | 80 | 240 |
|---|---|---|---|---|
| its peak arrives | 0.74 early | 1.97 late | 3.22 late | 3.24 late |

At 80 samples (10 ms) and up, it’s the group delay. A 30-sample burst is made of tones reaching so far apart that the notch gives its parts very different sizes, and the shape comes out bent: its peak even lands early, while the bulk of it is still late. Group delay is the right number for bursts whose tones stay close together, and a rough guide for the rest.
:::

::: fold The same argument in symbols
Write \(\omega\) for a tone’s turn per sample and \(\varphi(\omega)\) for its phase. Two tones \(\omega_1\) and \(\omega_2\) line up where their dots point the same way. After the filter each is set back by its phase, so they line up when

\[ \omega_2 n - \varphi_2 = \omega_1 n - \varphi_1 \]

give or take whole laps. Solve for the n nearest 0, and call it \(\tau\):

::: formula
\[ \tau = \part{ratio}{\frac{\part{phases}{\part{second}{\varphi_2} - \part{first}{\varphi_1}}}{\part{turns}{\omega_2 - \omega_1}}} \]

```python
import cmath, math

def turn(tone):
    return 2 * math.pi * tone / 8000

def phase(tone):
    ago = cmath.exp(-2j * turn(tone))
    H = 0.86125 * (1 + ago) / (1 + 0.7225 * ago)
    return -cmath.phase(H)

up = <<phases|<<second|phase(1800)>> - <<first|phase(1700)>>>>
across = <<turns|turn(1800) - turn(1700)>>
print(round(<<ratio|up / across>>, 2))
```

```text
2.58
```

- first: How far the notch sets the slower dot back.
  Here: 33.9° at 1,700 Hz. (The program counts in radians, but the units cancel at the end.)
- second: How far it sets the faster one back.
  Here: 45.5° at 1,800 Hz.
- phases: So this is how much the faster dot has to catch up.
  Here: 11.6°.
- turns: And this is how much it gains with every sample.
  Here: 81° − 76.5° = 4.5°.
- ratio: Divide, and you know how many samples it takes.
  Here: 11.6 ÷ 4.5 = 2.58.
- all: How much the phase climbs, divided by how much the turn climbs. That’s the steepness of the phase curve between the two tones.
:::

As the two tones move together, the ratio becomes the steepness of the curve at one tone, which calculus writes as a derivative:

\[ \tau_g(\omega) = \frac{d\varphi}{d\omega} \]

Oppenheim and Schafer, *Discrete-Time Signal Processing* (1989), the book this course follows, defines group delay this way in chapter 5. It measures the angle counter-clockwise, so it writes a minus sign in front. For a plain wait of D samples, \(\varphi = D\omega\), and \(\tau_g = D\) at every tone.
:::

Now here’s your notch across the fax’s band, with the sizes beside the delays.

| tone | 1,000 Hz | 1,250 Hz | 1,500 Hz | 1,650 Hz | 1,800 Hz |
|---|---|---|---|---|---|
| gain | 98.7% | 97.2% | 93.2% | 86.8% | 70.1% |
| group delay, samples | 0.31 | 0.49 | 0.96 | 1.65 | 3.24 |

Measured finely across the whole band, the earliest and latest tones are 2.92 samples apart, 0.37 milliseconds. The tolerance is 1.5. That’s why the page never got through.

## Same delay for everybody, at a price

If linear phase delays every tone alike, can a filter that removes 2,000 Hz have it? You’ve built one already. Lesson 6’s two-back filter, the one that talked through a sock, was `(input[n] + input[n - 2]) / 2`. Its weights are 1/2, 0, 1/2: the same read forwards and backwards.

[[diagram:symmetry]]

Take the middle sample as “now”. The newest sample is one step ahead of it on the wheel, the oldest one step behind, by exactly the same angle, and both count 1/2. Added together, they point straight along the middle dot. So whatever the tone, the output is some size times the middle sample, and the middle sample is one sample old. **Weights that read the same backwards, with no feedback, give linear phase.** The delay is the distance to the middle.

::: fold The proof, for any symmetric list of weights
Let a filter without feedback be \(y[n] = \sum_k h[k]\,x[n-k]\), with weights \(h[0]\) to \(h[M]\) that satisfy \(h[k] = h[M-k]\).

*Proof.* Feed it a steady tone at turn \(\omega\), and picture the sample M ÷ 2 steps back, the middle. (For an odd M it falls between two samples, and the dot is simply halfway.)

::: steps
The copy at k and the copy at M − k sit the same angle, \(\omega(M/2 - k)\), on either side of the middle dot.
Why: one is that many samples newer than the middle, the other that many older.

Their arrows have the same length, so their sum lies along the middle arrow, with length \(2h[k]\cos\omega(M/2 - k)\).
Why: the parts across the middle arrow cancel, and the parts along it are equal.

So the whole output is the middle dot times one plain number, \(A(\omega)\), the sum of those lengths (plus \(h[M/2]\) itself, when there is a middle weight).
Why: every pair does the same.
:::

A plain number can stretch a dot but not turn it, so the output trails by exactly M ÷ 2 samples. \(\blacksquare\) Where \(A(\omega)\) is negative, the output is upside down: that’s the 180° jump, and it leaves the delay alone.
:::

The catch is the sizes. That little filter keeps 71% of 1,000 Hz, 38% of 1,500 Hz and 16% of 1,800 Hz. The fax would be perfectly punctual and nearly mute.

A symmetric filter can cut a gap as narrow as you like, but only by getting longer. Here’s one design that keeps every tone up to 1,800 Hz at 91% or better: 49 weights. Its middle sits 24 samples back, so it holds the whole call back 3 ms. Even written cleverly it takes 13 multiplications per sample, against your notch’s 2. (Other designs trade length for evenness.)

So: keep the cheap notch, and repair only its timing?

## A filter that only makes you wait

For that you’d need an unusual filter, one that leaves every tone at exactly 100% and changes nothing but its phase.

Lesson 6’s rule says how much of a tone gets out: the distances to the zeros, divided by the distances to the poles, compared with the same number at 0 Hz. So you need a zero and a pole whose distances to a point **keep the same ratio wherever the point goes** around the circle. Then every tone gets out by the same share as 0 Hz does.

Here’s a pair that does it. Put a pole inside the circle, at radius 0.65, at the angle of 1,200 Hz: 360° × 1,200 ÷ 8,000 = 54°. (Why there? Patience.) Then put a zero on the same line from the center, *outside*, at radius 1 ÷ 0.65 = 1.54.

[[diagram:all-pass]]

At every tone, the zero is 1.54 times as far away as the pole. The two shaded triangles show why. Both have one corner at the center, and they share the angle there. In one, the two sides at that corner are 0.65 (to the pole) and 1 (to the tone). In the other they’re 1 (to the tone) and 1.54 (to the zero). Both pairs of sides are in the ratio 0.65 to 1, so the triangles have the same shape, one 1.54 times the other. Their third sides, the two distances, must be in that ratio too.

A real tone is two arrows, the top one and its mirror below, so the pole gets a mirror at −54° and the zero does too. Each pair keeps its own 1.54, and the product is as constant as its parts.

A filter that passes every tone at 100% and changes only its phase is called an **all-pass**. Each of its poles sits inside the unit circle, with a zero on the same line from the center, at one over the pole’s radius, outside.

Lesson 6 multiplied out a pair of zeros on the circle. Pull the pair to radius r, and the same multiplying gives \(1 - 2r\cos\theta\, z^{-1} + r^2 z^{-2}\). The poles, at radius 0.65, give the bottom of the all-pass’s H(z): \(1 - 0.764\, z^{-1} + 0.4225\, z^{-2}\), because 2 × 0.65 × cos 54° = 0.764 and 0.65 × 0.65 = 0.4225. The zeros, at radius 1.54, give the top in the same way: \(1 - 1.81\, z^{-1} + 2.37\, z^{-2}\). Multiply that top by 0.4225, so that 0 Hz stays at 100%, and it becomes \(0.4225 - 0.764\, z^{-1} + z^{-2}\). Together they turn into a program:

```
output[n] = 0.4225 × input[n]
            - 0.764 × input[n - 1]
            + input[n - 2]
            + 0.764 × output[n - 1]
            - 0.4225 × output[n - 2]
```

Look at the two sides. The input side is 0.4225, −0.764, 1. The bottom of its H(z) is 1, −0.764, 0.4225 (in the program those two feedback numbers have flipped signs, having crossed the equals sign). The same three numbers, read backwards. That’s how you spot an all-pass in somebody’s code.

Its poles are inside, so it’s stable: starting at rest, the leftovers of the start die away, and then every tone comes out at exactly its own size.

You’d expect these two to fight, since a pole boosts the tones near it and a zero weakens them. But when a tone is close to the pole, it’s also fairly close to the zero outside, and when it’s far from one it’s far from the other, always in the same proportion. So the sizes don’t change at all. What does change is the timing, and that’s next.

## Where an all-pass holds tones back

Time to watch the clocks. Group delay is how fast the phase climbs, and the phase comes from the lines’ directions. So what matters is how fast the lines **swing** as the tone moves. Start with one line, the pole’s.

Stand at the roadside and watch a car pass. While it’s far off, your head hardly turns. As it passes right in front of you, your head whips round. The pole is you, and the tone’s point is the car. Move the tone up 100 Hz near the pole, around 1,200 Hz, and the pole’s line swings 12.8°. Do it far away, around 1,800 Hz, and it swings only 7.2°.

Now the zero, out beyond the road. It watches the car from the other side, so its line swings the opposite way. Zero lines count with a minus, so an opposite swing **adds** to the phase too.

[[diagram:swing]]

Last, the mirror pair, across the circle and far from the road. Its two lines swing the same way, one counting plus and one minus (+3.0° and −1.5° near 1,200 Hz), so only a small share is left over. Here’s everything each part adds, for 100 Hz of tone:

| adds to the phase | near 1,200 Hz | near 1,800 Hz |
|---|---|---|
| pole’s line | 12.8° | 7.2° |
| zero’s line | 8.3° | 2.7° |
| mirror pair | 1.5° | 1.1° |
| phase climb | 22.6° | 11.0° |
| ÷ 4.5°, samples | 5.0 | 2.4 |

So an all-pass holds back the tones near its pole’s angle the most. It’s a bump of delay, and you get to choose where to put it. Your notch made the top of the band late. Put the bump at the bottom, and the early tones can wait for the late ones. That’s the 54°.

::: fold Why an all-pass only ever makes tones wait
Take one pole p at radius r < 1, with its zero at \(1/r\) on the same line, and let T be the tone’s point on the circle. Turns are in radians.

*Proof.*

::: steps
As the tone climbs, the line from a point q to T swings by the part of T’s motion that runs across the line, divided by the line’s length d. That comes to
\[ \text{swing rate} = \frac{1 - r_q\cos\delta}{d^2}, \]
where \(r_q\) is q’s radius and δ the angle between q and T, seen from the center.
Why: T moves along the rim, at right angles to its own arrow. The share of that motion across the line equals the share of T’s arrow along the line, which is \((T - q)\) projected on T, \(1 - r_q\cos\delta\), divided by d.

For the pole that’s \((1 - r\cos\delta)/d^2\). For the zero, whose distance is \(d/r\), it’s \((r^2 - r\cos\delta)/d^2\).
Why: put 1/r in place of \(r_q\), and use the distance ratio from the triangles.

Pole minus zero is
\[ \frac{1 - r^2}{d^2} > 0. \]
Why: the cosines cancel, and r is below 1.
:::

So the group delay is positive at every tone, and largest where d is small, near the pole. \(\blacksquare\) Several pairs simply add. With \(d^2 = 1 - 2r\cos\delta + r^2\), your all-pass peaks at 5.03 samples and never drops below 0.53.
:::

Why 0.65? The angle said *where* the bump sits. The radius says what it looks like: nearer the circle, taller and narrower.

::: guess
The notch’s spread is far too big for the tolerance. Somebody suggests a taller bump: move the all-pass pole from 0.65 out to 0.8. What happens to the spread of the whole line?
- It gets even smaller: A taller bump does add more delay at its peak. But it gets narrower too, and only the tones right under it get the extra.
- It stays about the same: The radius is the strongest knob the bump has. Something will move.
+ It gets much worse: Yes. The bump becomes a new smear of its own.
---
Here are three radii, all with the pole at 1,200 Hz:

| pole radius | 1,000 Hz | 1,800 Hz | spread of the line |
|---|---|---|---|
| 0.5 | 3.39 | 2.47 | 2.00 samples |
| 0.65 | 4.52 | 2.43 | 0.95 samples |
| 0.8 | 6.22 | 1.81 | 5.25 samples |

(The middle columns are the all-pass alone.) At 0.5 the bump is too flat to make up for the notch. At 0.8 it’s a tall thin spike: tones near 1,200 Hz wait and wait. Moving the angle away from 1,200 Hz hurts as well: the spread is 1.88 at 900 Hz and 3.89 at 1,500 Hz.
:::

::: /guess

So here’s the whole line, notch then all-pass:

| tone, Hz | all-pass | notch | both |
|---|---|---|---|
| 1,000 | 4.52 | 0.31 | 4.84 |
| 1,200 | 5.03 | 0.44 | 5.48 |
| 1,500 | 3.92 | 0.96 | 4.88 |
| 1,600 | 3.37 | 1.35 | 4.72 |
| 1,800 | 2.43 | 3.24 | 5.67 |

(Group delays in samples. Each is rounded on its own, so a row may look off by 0.01.)

[[diagram:delay-fix]]

Every tone from 1,000 to 1,800 Hz now arrives between 4.72 samples late (near 1,600 Hz) and 5.67 (at 1,800 Hz). That’s a spread of 0.95, inside the tolerance, and not one size has changed. You add the five new lines of code. The notary’s office tries once more. This time the slip says **OK**.

The price is in the last column. Everything now arrives about five samples late, where the low tones used to be nearly on time. You didn’t take away the notch’s extra delay. You gave everybody else the same.

## Fix the print shop’s fax

A print shop down the road has been watching. Their fax is older and talks from 800 to 1,800 Hz, with the same 1.5-sample tolerance. The lab shows your line’s group delay across their band, a gain meter for the all-pass, and a test page that their far end tries to print.

1. Turn on the all-pass.
2. Drag its pole. The angle sets which tones wait longest, and the radius how sharply.
3. You’re done when the curve fits inside the tolerance and the test page prints clean.

[[lab-act2]]

::: broccoli
Page still garbled? Read the message under the plot: it says whether the angle or the radius is off, or that the two don’t fit together yet. The angle says where the bump sits, and the radius how tall it is.
:::

## The earliest a filter can be

The faxes print, so this part is for the curious. It starts with the print shop, who phone to say thank you, and then: “Only, everything arrives a bit later now. Why didn’t you make the late tones early instead?”

Try it on the smallest delay there is, a filter that waits one sample. Send it 3, 5, 2 and you get 0, 3, 5, 2. To undo that, a second filter would have to say 3 at the moment when the 3 is only just going in, one sample before it comes out. Its rule is `output[n] = input[n + 1]`: it needs tomorrow’s sample, and on a live call tomorrow hasn’t arrived. Your all-pass is a fancier kind of waiting, and undoing it runs into the same wall.

::: fold Undoing the all-pass, and what goes wrong
Undoing a filter means swapping its poles and zeros. So the zero at 1.54 becomes a pole at 1.54, **outside** the circle, and you know what lives out there: echoes that grow.

[[diagram:inverse]]

There is a second way to run the same swapped filter that doesn’t blow up, but it works backwards in time, from the newest sample to the oldest, so it needs the call to be over.
:::

So is there a floor, a least delay for a given set of sizes? Here are two tiny filters:

```
A: output[n] =
     input[n] - 0.5 × input[n - 1]
B: output[n] =
     -0.5 × input[n] + input[n - 1]
```

::: pencil
Work out what each gives back for one click. Then find each one’s size at 0 Hz (send 1, 1, 1, …) and at 4,000 Hz (send 1, −1, 1, …).

:::: answer Check your answer
The clicks: A answers 1, then −0.5. B answers −0.5, then 1. At 0 Hz, A gives 1 − 0.5 = 0.5 and B gives −0.5 + 1 = 0.5. At 4,000 Hz, A gives a size of 1.5 and so does B (upside down). Same sizes, different clocks: A puts the big part first, B puts it late.
::::
:::

It isn’t only those two tones. A and B have the same size at every tone, 1.118 at 2,000 Hz for instance. On a gain meter they’re twins.

[[diagram:minimum-phase]]

A has its zero at 0.5, inside the circle. B has its zero at 2, outside, on the same line. In fact B is exactly A followed by an all-pass with its pole at 0.5 and its zero at 2. That all-pass makes a slow burst near 0 Hz wait 3 samples more, and one near 4,000 Hz a third of a sample more.

A filter whose poles and zeros all sit inside the unit circle is called **minimum phase**. Of all the stable filters that give every tone the same gain and start at rest, it delays the least, at every tone. Each of the others is the minimum-phase one followed by some all-pass (a plain wait is an all-pass too), and perhaps with its sign flipped.

::: fold Why, in full
This is for filters with finitely many coefficients, stable, starting at rest, and with no zero exactly on the circle. “Inside” includes the zeros: none of them may be outside, and a filter that begins with a plain wait doesn’t count.

**Flipping a zero keeps the sizes.** A factor \(1 - q z^{-1}\), with q outside the circle, can be written as

\[ (1 - q z^{-1}) = (z^{-1} - \bar q) \cdot \frac{1 - q z^{-1}}{z^{-1} - \bar q} \]

where \(\bar q\) is q’s mirror. The first part has its zero inside, at \(1/\bar q\). The fraction passes every tone at size 1, with its pole at \(1/\bar q\) and its zero at q, one over that radius, on the same line. It’s an all-pass, apart from a fixed number of size 1. That number is \(q / \bar q\). For a real q it’s 1, so the fraction is the all-pass as it stands, as in B, and for a pair q and its mirror the two numbers cancel. So every outside zero can be traded for an inside one and an all-pass, and A and B above are the smallest case.

**There’s only one minimum-phase filter for a set of gains, up to its sign.** *Proof.* Let two such filters have equal gains, and let R(z) be one H(z) divided by the other.

::: steps
On the circle, \(R(z)\,R(1/z) = 1\).
Why: with ordinary numbers as coefficients, \(R(1/z)\) there is the mirror of R(z), of the same size, and the size is 1.

So it’s 1 for every z.
Why: a fraction of polynomials that equals 1 at endlessly many points equals 1 everywhere.

R’s zeros and poles are all inside the circle, so those of \(R(1/z)\) are all outside it.
Why: both filters are minimum phase, and \(z \to 1/z\) swaps inside and outside.

Nothing in one can cancel anything in the other, so R has no zeros or poles left at all: it’s a fixed number, and its square is 1.
Why: the product is 1.
:::

So R is 1 or −1. \(\blacksquare\)

**Putting it together.** Flip all the outside zeros of any filter with these gains, and you get the minimum-phase one. So the filter is that one, followed by all-passes, and each of them adds a delay that’s above zero. A zero exactly on the circle is its own flip, so there’s nothing to trade.
:::

Your notch has its poles inside, but its zeros sit exactly on the circle. That’s the edge case: the [usual definition](https://en.wikipedia.org/wiki/Minimum_phase) wants them strictly inside. Still, flipping such a zero to one over its radius leaves it where it was. So for its sizes, your notch was already as punctual as a filter can be. To please the fax you gave that up on purpose, and that’s your answer for the print shop.

::: fold Can a group delay be negative?
Yes, and filter A has one: −1 sample near 0 Hz. A long, slow, smooth burst comes out with its peak one sample *early*. No crystal ball needed: A leans on how fast the input is changing, and a gentle burst announces where it’s going. B’s is +2 there, the same −1 plus the all-pass’s 3.

That doesn’t help with your notch. A changes the sizes. Keep the sizes as they are, and minimum phase is the floor.
:::

## Recap

::: recap
- The **phase** says how far the output’s dot trails. A steady tone’s wave is late by phase ÷ turn per sample.
- A burst is a crowd of close tones, and its shape is late by the **group delay**: how steeply the phase climbs there. That’s the number for long, smooth bursts.
- **Linear phase** delays every tone alike. Symmetric weights without feedback give it, and a symmetric filter with a narrow gap is long.
- An **all-pass** passes every tone at 100% and only delays, most near its poles: each pole inside, with a zero at one over its radius outside.
- **Minimum phase** (everything inside) is the earliest a filter with its sizes can be. To even out delays, you hold back the early tones.
:::

## Before you go on, take a guess

::: fold A filter’s phase is 90° at 1,000 Hz and 180° at 2,000 Hz. Is it linear phase?
You can’t tell. Both waves are 2 samples late, which fits a straight line, but between and beyond those two tones the curve could do anything. Linear phase is a promise about every tone.
:::

::: fold You put two all-passes in a row. What happens to sizes and delays?
The sizes stay: 100% of 100%. The phases add, so the group delays add too. People chain them like that on purpose, to [repair phase shifts](https://en.wikipedia.org/wiki/All-pass_filter) picked up along the way.
:::

::: fold Another filter delays every tone by exactly 200 samples and changes no size. Does the fax care?
Not at all. Everything is 25 ms late, and the spread is 0. The tolerance compares tones with each other.
:::

## Can you spot the bug?

A friend checks your line, gets a clean bill of health, and wonders why the notary ever complained. What did they miss?

```python
import cmath, math

def late(hz):
    w = 2 * math.pi * hz / 8000
    d = cmath.exp(-1j * w)
    top = 0.86125 * (1 + d**2)
    H = top / (1 + 0.7225 * d**2)
    return -cmath.phase(H) / w

t = [late(f) for f in range(1000, 1801)]
print(max(t) - min(t))
```

::: fold Show me
It prints about `0.36`, comfortably inside 1.5. But `late` computes phase ÷ turn, which is when the wiggles arrive, and the fax reads the shapes. Ask for the climb instead: the phase at `hz + 1` minus the phase at `hz - 1`, divided by the difference of the two turns. Then the spread comes out as 2.92.
:::

## Your turn

1. A filter has a phase of 30° at 1,000 Hz and 48° at 1,100 Hz. How late is a long burst at 1,050 Hz?
2. Take the file you start with, from the top of this page, and run it. A customer you haven’t met has a fax whose band and tolerance are sealed in the file. The program sends it through your notch and an all-pass whose pole is at the center, which does nothing but wait. Move the pole until the spread fits their tolerance.
3. What does `output[n] = (input[n] + input[n - 4]) / 2` do to the fax’s timing, and to its tones?

::: fold Check your answers
**The first one.** The phase climbs 18° while the turn climbs 4.5°, so about 4 samples.

**The file.** Compare yours with the finished one. It uses a pole at radius 0.72, at 1,410 Hz. Yours may differ: many poles fit.

**The third one.** The weights 1/2, 0, 0, 0, 1/2 are symmetric, so every tone that gets out is exactly 2 samples late: perfect timing. But it removes 1,000 Hz completely, the bottom of the fax’s band.
:::

::: fold Build it: let the computer find the all-pass
You can hunt for the pole the dull, reliable way:

```
for r from 0.30 to 0.95, step 0.01:
  for f from 0 to 2000, step 10:
    for tone from 1000 to 1800, step 10:
      delay = notch(tone) + allpass(tone)
    spread = largest - smallest delay
    keep the pole with least spread
```

That’s 66 radii × 201 angles × 81 tones, about a million delays. For `allpass`, its group delay, add \((1 - r^2) / (1 - 2r\cos\delta + r^2)\) twice, with δ the tone’s turn minus the pole’s angle, and then plus it. The challenge: write it, and see which pole wins. Then try two all-passes, and think about why you wouldn’t search for four this way.
:::

## Next on the line

The notary’s fax goes through, and so does the print shop’s. The company is so pleased that it orders ten thousand cheap 8-bit chips to run your filters in every exchange.

The filters have a new job, too. The whine is back, and now it moves between 1,900, 2,000 and 2,100 Hz, depending on how warm the clock chip gets. Your team builds three narrow notches, one for each pitch, and multiplies them into a single rule. On your laptop it works perfectly.

On the 8-bit chip, that same rule starts to hum, and the hum grows until you can’t hear anything else. How can the same rule behave so differently on another machine?
