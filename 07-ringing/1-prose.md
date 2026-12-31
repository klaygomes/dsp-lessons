# The Bell After the Click

## A tink on every call

The whine on line two is gone, and you could call it a day. But now there’s a small *tink* at the start of every call, as if somebody had tapped a glass. It’s so faint that most people would never mention it. Then one customer does, and once you’ve heard it, you can’t stop hearing it.

Let’s think about what could have changed. Only one thing: the notch filter you put in to remove that whine. Here’s the rule, exactly as it’s running now:

```
out[n] = 0.905 * (x[n] + x[n - 2])
         - 0.81 * out[n - 2]
```

A zero pair sits on the whine, at the top of the unit circle, and a pole pair sits right beside it at radius 0.9.

To find out where the *tink* comes from, you record a call as it connects. Every call on your line starts with a click: a relay closes, and for one sample the line jumps and drops back. A click has a little of every tone in it, all in equal amounts. Once it’s over, there should be nothing left to hear.

The frequency meter from lesson 5 can check that. Back then it measured steady tones. This time you let it listen only to what comes out just *after* the click.

[[diagram:meter]]

But there is something: a sharp spike at exactly 2,000 Hz, on a low floor. A sound goes on after the click is over, and that’s your *tink*. From here on we’ll call this leftover sound the **ring**.

Wait, 2,000 Hz? That’s the one tone your filter is there to remove, and now the filter is **making** it. You’d expect to find a mistake in the code, but there isn’t one. By the end of this lesson you’ll know why a notch this narrow always leaves a ring behind, and you’ll get to choose how long it lasts.

## One click, sample by sample

Lesson 2 showed you how to question a filter: send one click through the notch, a single sample of 1 and then zeros, and write down everything that comes back: the impulse response.

Each output is 0.905 times the input now plus the input two samples ago, minus 0.81 times the output two samples ago. Before the click there’s silence, and the filter starts at rest.

::: guess
The click is over at once, and after n = 2 the input side of the rule has only zeros left to chew on. When does the output stop?

- Right after n = 0: At n = 2 the rule still finds the click, two samples back. And it looks at its own old output, too.
- After n = 2, when the click leaves its memory: The input side does stop there. Now look at the other line of the rule, the one with out in it.
+ It doesn’t, it only gets smaller: Yes. Every output is fed back two samples later, so there’s always a little left to feed.
---
Here are the first samples. The odd ones never get anything, so they’re all 0, and the table leaves them out.

| n | from input | from feedback | out |
|---|---|---|---|
| 0 | 0.905 | 0 | 0.905 |
| 2 | 0.905 | −0.733 | 0.172 |
| 4 | 0 | −0.139 | −0.139 |
| 6 | 0 | 0.113 | 0.113 |
| 8 | 0 | −0.091 | −0.091 |
| 10 | 0 | 0.074 | 0.074 |
:::

The click is long over, and there’s still something coming out. It gets smaller and smaller, but it never quite reaches zero.

[[diagram:click-ring]]

The leftover has a shape. Start at n = 2 and count every sample, the empty ones too: up, nothing, down, nothing, up. That’s 1, 0, −1, 0, a dot turning a quarter turn per sample, which on your line is 2,000 Hz. There’s your tink.

And the sizes? From n = 4 on, the input side is silent, so each output is −0.81 times the one two samples earlier: 0.172 gives −0.139, and that gives 0.113. Over two samples the ring keeps 0.81, which is 0.9 × 0.9. So over one sample it keeps 0.9, the radius of your poles. Lesson 6 said that a pole’s radius is how much an echo keeps per sample. Here it is, caught in the act.

::: /guess

## A spiral and its shadow

You’ve seen this pattern before. In lesson 6 you took the point p = 0.9j, multiplied it by itself again and again, and watched it walk a spiral toward the center: a quarter turn and a shrink to 0.9 at every step.

What you hear is that spiral from the side. Drop a line from the dot straight down, or up, to the horizontal axis. Where it lands is the dot’s **shadow**, its left-right position. You’ve been reading samples off wheels that way since lesson 3, and now the wheel is shrinking under the dot. For a dot at angle θ and distance R from the center, the shadow is R cos θ. It also explains the empty samples: on every other step your dot is straight above or below the center, so its shadow reads zero, however big the spiral still is.

[[diagram:spiral]]

So the two numbers that say where your pole is also say what you hear. Its **angle** is the turn per sample, so it sets the pitch of the ring. Its **radius** is the shrink per sample, so it sets how fast the ring dies.

The shadow of this spiral runs 1, 0, −0.81, 0, 0.66. Your ring runs 0.172, 0, −0.139, 0, 0.113 from n = 2 on. They look like cousins, so let’s find the family resemblance.

::: guess
From n = 2 on, the ring is the spiral’s shadow times one fixed number. At n = 2 the shadow is −0.81 and the output is 0.172. At n = 0 the shadow is 1. Going by the pattern, what “should” sample 0 have been?

- 0.905: That’s what it was. Divide 0.172 by −0.81 to find the fixed number, and see whether the two agree.
- 0.212: The size is right. Now look at the sign: the shadow was negative at n = 2 and positive at n = 0.
+ −0.212: Yes. 0.172 ÷ (−0.81) is −0.212, and that times 1 is −0.212.
---
But sample 0 came out as 0.905! That’s no rounding slip. Sample 0 is two things on top of each other: the ring, just starting, at −0.212, and the click itself passing straight through, at 1.117. Add them, 1.117 − 0.212, and there’s your 0.905.
:::

[[diagram:split-zero]]

So the notch answers a click with **a click plus a spiral’s shadow**. (That’s a new way of cutting up the same numbers. The table cut them into input and feedback.) Both numbers are written with more care as 1.1173 and −0.2123, and you’ll see where they come from in a little while.

::: /guess

Why should a shrinking shadow obey your program’s rule at all? Look two samples back. The dot was half a turn behind, so its shadow had the opposite sign. And it was farther out, because it hadn’t done its last two shrinks yet.

[[diagram:half-turn]]

So the new shadow is the old one times −0.9 × 0.9, which is −0.81. That’s the feedback line of your program, word for word. The spiral isn’t something that resembles the ring. It’s what the loop does once nothing new comes in.

::: fold Any pole pair rings like this, with the proof
**Theorem.** Take a pole pair at radius r > 0 and angle θ, with θ strictly between 0 and π. Its feedback rule with no input is

\[ y[n] = 2r\cos\theta\; y[n-1] - r^2\, y[n-2]. \]

The lists that obey it are exactly \(y[n] = A\, r^n \cos(\theta n + \varphi)\), one for each size A and start angle φ.

For your notch θ is a quarter turn, so cos θ is 0 and the rule is \(y[n] = -r^2 y[n-2]\).

Here \(e^{j\theta}\) is the point on the unit circle at angle θ, that is, cos θ + j sin θ.

*Proof.* Let \(p = r e^{j\theta}\) be the pole and \(\bar p\) its mirror.

::: steps
The pole satisfies
\[ p^2 = 2r\cos\theta\; p - r^2. \]
Why: \((p - r e^{j\theta})(p - r e^{-j\theta}) = 0\), and multiplied out, the two arrows in the middle add up to 2r cos θ.

So the list \(p^n\) obeys the rule, and so does \(\bar p^{\,n}\).
Why: multiply the line above by \(p^{n-2}\).

So does \(A\, r^n \cos(\theta n + \varphi)\).
Why: it’s the left-right part of \(A e^{j\varphi} p^n\), and the rule’s weights are ordinary numbers, so left-right parts stay left-right parts.

Some A and φ match any two starting samples.
Why: we need \(A\cos\varphi = y[0]\) and \(r A\cos(\theta + \varphi) = y[1]\). The first fixes the right part of the arrow (A, φ), and since sin θ isn’t 0, the second fixes its up part.

Two samples fix all the rest, so every list that obeys the rule is one of these.
Why: lesson 1’s dominoes. \(\blacksquare\)
:::

So a pole pair off the horizontal line, inside the circle and without zeros sitting on top of it, always rings at its own angle and fades by its own radius. What depends on the rest of the filter is how big the ring is and where in its turn it starts. The book this course follows, Alan V. Oppenheim and Ronald W. Schafer, *Discrete-Time Signal Processing* (1989), covers this in chapter 5.
:::

## How long does it ring?

So how long does the ring last? On paper it never reaches zero, so we have to agree on when to call it over. The **decay time** is how long the ring takes to shrink to 1% of where it started.

(Room acoustics people do the same with halls, only their [finish line](https://en.wikipedia.org/wiki/Reverberation) is a thousandth instead of a hundredth.)

At radius 0.9 the ring keeps 0.9 per sample, so after n samples it has 0.9ⁿ left. Try a few: 0.9¹⁰ is 0.35, and 0.9²⁰ is 0.12. To hit 0.01 on the nose, ask a logarithm:

```python
import math
print(math.log(0.01) / math.log(0.9))
```

It prints 43.708 and a tail of digits. That’s 43.7 samples, and at 8,000 per second, 5.5 milliseconds. A 2,000 Hz wave fits about 11 swings into that, enough for an ear to catch a pitch.

[[diagram:decay-time]]

Notice what isn’t in that sum: how big the ring was to begin with. A louder click makes a louder ring, and both take the same 5.5 ms to fall to 1% of their own start.

Now, remember where lesson 6 left you? Poles at 0.98 looked like a free upgrade: the voice at 1,900 Hz kept 97% instead of 60%. Before you ship that, the lab has a question about it. Commit to an answer, then use the slider and your ears.

[[lab]]

| pole radius | samples | ms |
|---|---|---|
| 0.80 | 20.6 | 2.6 |
| 0.85 | 28.3 | 3.5 |
| 0.90 | 43.7 | 5.5 |
| 0.95 | 89.8 | 11.2 |
| 0.98 | 228 | 28.5 |
| 0.99 | 458 | 57.3 |

So with 0.98, your *tink* would have become five times longer. And look at the pattern in the gap between pole and circle, 1 − r. From 0.90 to 0.95 the gap halves, from 0.10 to 0.05, and the decay time grows 2.05 times. From 0.98 to 0.99 it halves again, and the time grows 2.01 times. **Halve the gap, and the ring lasts about twice as long**, and the closer to the circle, the closer to exactly twice.

[[diagram:pole-gaps]]

## When the whine switches on

The click isn’t your only suspect. The cheap chip powers up along with the call, so its whine doesn’t fade in politely. It starts, bang, at n = 0, with silence before it: 1, 0, −1, 0, and so on.

::: guess
Your zero pair removes 2,000 Hz exactly. A 2,000 Hz whine of size 1 switches on at n = 0. What comes out?

- Nothing at all, ever: That’s what happens to a whine that has been playing forever. This one has just arrived.
- One short blip, then nothing: A sharp thought, and true for the zeros on their own. Your filter also listens to itself.
+ A 2,000 Hz tone that fades away: Yes. The very thing you’re removing gets out, on its way in.
---

| n | x[n] | from input | from feedback | out |
|---|---|---|---|---|
| 0 | 1 | 0.905 | 0 | 0.905 |
| 2 | −1 | 0 | −0.733 | −0.733 |
| 4 | 1 | 0 | 0.594 | 0.594 |
| 6 | −1 | 0 | −0.481 | −0.481 |
| 8 | 1 | 0 | 0.390 | 0.390 |
| 10 | −1 | 0 | −0.316 | −0.316 |
:::

From n = 2 on, every whine sample is the exact opposite of the one two back, so x[n] + x[n − 2] is zero. The input side does its job perfectly. And the whine still gets out, because the first sample had no partner to cancel against, and feedback has been passing it along ever since.

[[diagram:whine-on]]

The two halves of your rule don’t see it the same way.

::: talk
**The input side:** From n = 2 on, I’ve handed you nothing. A column of zeros. Immaculate work.

**The feedback side:** And I’m still passing round the 0.905 you gave me at the start.

**The input side:** You could drop it.

**The feedback side:** I keep 0.81 of it every two samples. It’s the only thing I know how to do.

**The input side:** So when does the whine stop coming out?

**The feedback side:** When I’ve forgotten how it began. Give me 5.5 milliseconds.
:::

So this is what “once it has settled” was quietly skipping, every time you read it. A notch doesn’t remove its tone from the first sample. It lets the start through and fades it out, over the decay time.

So which of the two is the tink in the tickets, the click or the whine switching on? Both. They arrive together, ring at the same pitch and fade at the same rate, so the meter shows one spike. When the whine starts at a peak, as here, its ring starts at 0.905 of the whine’s own size. That sounds like a lot, but the whine is a faint hum next to the click. (On the line the two rings add, and depending on where the whine is in its swing when it starts, that can make the tink a bit bigger or smaller.) The good news is that one knob shortens both.

::: fold What if the whine starts at another point of its swing?
A 2,000 Hz tone of any start angle begins with two samples, say a and b, and then repeats a, b, −a, −b. Neither a nor b has a partner two samples back. The input side passes 0.905a and 0.905b, and is zero from n = 2 on. The loop then keeps −0.81 of each every two samples. So the even outputs start at 0.905a and the odd ones at 0.905b, and each set is multiplied by −0.81 again and again. Together that’s a spiral’s shadow once more. Its size needs one bit of care: the odd samples start one step late, after the spiral has already shrunk by 0.9 once. So the size is \(0.905\sqrt{a^2 + (b/0.9)^2}\). For a whine of size 1 that’s between 0.905 and 1.006, depending on where in its swing it starts.
:::

::: /guess

## How narrow is narrow?

The pole radius has had two jobs all along. You’ve met both: near the circle the notch is narrow and the voice survives, and near the circle the ring lasts long. To trade one for the other, you need a number for “narrow”, too.

The **bandwidth** is the width of the notch, in Hz, between the two tones on either side of it that the notch passes at 71%.

[[diagram:bandwidth]]

Why 71%, of all numbers? It’s the usual [edge of a band](https://en.wikipedia.org/wiki/Bandwidth_%28signal_processing%29). The energy in a sound goes with the square of its size, and 0.71 × 0.71 is 0.5, so a tone at 71% arrives with half its energy. (You’ve met the number: lesson 6’s average passed 2,000 Hz at 71%.)

At radius 0.9 the two edges are 1,867 and 2,133 Hz, so your notch is 266 Hz wide. Inside it the dent is deep: 1,900 Hz keeps only 60%. At 0.98 the edges are 1,974.3 and 2,025.7 Hz, a bandwidth of only 51 Hz.

Now put the two numbers side by side, with the decay time in seconds. Hz means “per second”, so bandwidth times decay time has no unit left. It’s a plain number.

| radius | bandwidth, Hz | decay, s | product |
|---|---|---|---|
| 0.80 | 550 | 0.00258 | 1.42 |
| 0.85 | 407 | 0.00354 | 1.44 |
| 0.90 | 266 | 0.00546 | 1.45 |
| 0.99 | 25.6 | 0.05728 | 1.47 |

Look at that last column. It hardly moves! The width changes more than twentyfold, the time changes to match, and for this notch with a radius of 0.8 or more the product stays between 1.42 and 1.47. A notch ten times narrower rings about ten times longer.

[[diagram:trade-off]]

::: romanesco
Bandwidth times decay time is about 1.46. You don’t get to choose both, only where on the curve to stand.
:::

::: questions
**What if I put the poles right at the center?** Then there’s no feedback left, and you have lesson 6’s two-back filter, the one that talks like a sock. Its ring is over after two samples, and its bandwidth is 2,000 Hz, half of everything your line carries. It’s the far end of the same trade. (The product rule has long stopped holding down there.)

**Couldn’t a cleverer program notice the click and cut the ring off?** It could try. But then it treats a loud, sudden sample differently from a quiet one, so it isn’t linear anymore, and you know from the kazoo what that can do to a voice. And it has to tell a click from a consonant. Today we stay with filters that keep both promises.
:::

## The ring is the notch

Two questions are left. Why 1.46? And how can a filter that removes 2,000 Hz produce 2,000 Hz? Let’s take the second one, because its answer is lovely.

You found that the notch answers a click with a click plus a spiral. You can write H(z) that way, too:

\[ \frac{0.905\,(1 + z^{-2})}{1 + 0.81\,z^{-2}} = 1.1173 - \frac{0.2123}{1 + 0.81\,z^{-2}} \]

Read it aloud: “the notch is a plain number, minus a loop.” The plain number is the click passing through. The fraction on the right is pure feedback, lesson 6’s loop alone, which answers a click with 1, 0, −0.81, 0, 0.66: the spiral’s shadow. So the impulse response is

::: formula
\[ h[n] = \part{click}{1.1173\,\part{delta}{\delta[n]}} - \part{ring}{0.2123\,\part{shadow}{s[n]}} \]

```python
import math

for n in range(0, 9, 2):
    delta = <<delta|1 if n == 0 else 0>>
    s = <<shadow|0.9**n * math.cos(math.pi / 2 * n)>>
    h = <<click|1.1173 * delta>> - <<ring|0.2123 * s>>
    print(n, round(h, 3))
```

```text
0 0.905
2 0.172
4 -0.139
6 0.113
8 -0.091
```

- delta: Lesson 2’s click: 1 at n = 0, and 0 everywhere else.
- click: The click passes straight through, a bit bigger.
  Here: 1.1173 at n = 0, and nothing after that.
- shadow: The spiral’s shadow: it shrinks to 0.9 with every sample, and turns a quarter turn.
  Here: 1 at n = 0, then −0.81 at n = 2. The odd samples are 0, so the program leaves them out.
- ring: The ring is that shadow, scaled.
  Here: 0.2123 at n = 0, −0.172 at n = 2.
- all: Take the ring away from the click, and you get the numbers from the table at the beginning: 0.905, 0.172, −0.139, and so on.
:::

So one formula gives you the whole table, without any feedback in it.

::: fold Where 1.1173 and 0.2123 come from, exactly
Write the notch’s two numbers as \(c = 0.905\) and \(r^2 = 0.81\), and look for two fixed numbers A and B with

\[ \frac{c\,(1 + z^{-2})}{1 + r^2 z^{-2}} = A - \frac{B}{1 + r^2 z^{-2}}. \]

*Proof.*

::: steps
Put the right side over one denominator:
\[ \frac{(A - B) + A r^2 z^{-2}}{1 + r^2 z^{-2}}. \]
Why: A times the bottom, minus B.

The tops agree for every z when
\[ A r^2 = c, \qquad A - B = c. \]
Why: match the z⁻² terms, then the plain ones.

So A = c ÷ r² = 1.1173 and B = A − c = 0.2123.
Why: 0.905 ÷ 0.81 = 1.11728, and 1.11728 − 0.905 = 0.21228.
:::

That’s the whole split. \(\blacksquare\) The books call it a [partial fraction expansion](https://en.wikipedia.org/wiki/Partial_fraction_decomposition): one fraction rewritten as a sum of simpler ones.
:::

Until now, “ring” has meant a sound that fades. But the thing that makes it, the loop, is a filter like any other, and you can feed it something that doesn’t stop. Give it a steady tone. Its poles are inside the circle, so it settles, and out comes the same tone, scaled and turned. For a steady tone, the loop has an arrow of its own.

How long is it? Remember lesson 6’s swing. At 2,000 Hz every push lands in step with the ringing that’s already there, and they pile up as far as the fading lets them, to 5.3 times the input. At 0 Hz the pushes take turns helping and hindering, and 0.55 times is all you get. Multiply by 0.2123, and that’s the **ring’s arrow**: 1.117 long at 2,000 Hz, 0.117 at 0 Hz.

In a formula it’s \(0.2123 \div (1 + 0.81 z^{-2})\). The click’s arrow is always 1.1173, pointing right, and what comes out of the notch is that arrow **minus** the ring’s. Guess what’s left, then drag the tone around.

[[arrows-lab]]

Did you catch it? Arrows don’t subtract like sizes. Far from the whine the ring’s arrow is short, and takes very little. (At 0 and 4,000 Hz it lies right along the click’s arrow, and in between it leans off at an angle.) As you near 2,000 Hz it grows, swings round, and lines up with the click’s arrow. At 2,000 Hz exactly, z is a quarter turn, so \(z^{-2}\) is a half turn, −1. The ring’s arrow is then 0.2123 ÷ 0.19 = 1.117, the same length and the same direction as the click’s. One minus the other is nothing.

[[diagram:click-minus-ring]]

**The ring isn’t a side effect of the notch. The ring is how the notch removes 2,000 Hz.** To bite out a narrow stretch of tones, the loop has to be big at 2,000 Hz and already small a little way off.

And that’s why the ring is long. What comes out of the loop now is every past input added up, each one weighed by the ring (lesson 2’s convolution). So the ring is the loop’s memory. Now take 2,000 and 2,050 Hz: they stay nearly twins for a while, and need 10 milliseconds to fall half a cycle apart. A loop that forgot everything after half a millisecond would only ever see stretches where the two look alike, so it would have to answer them alike. To treat them differently, it has to remember long enough to notice the difference. Whatever remembers long, rings long.

So while a steady whine plays, the ring’s arrow takes away exactly what the click’s arrow lets through, and you hear nothing. Then something sudden happens, a click, or the whine switching on. For a few milliseconds the balance is off, and you hear it.

## Why you can’t have both

Now the 1.46. The trick is that the ring’s length and the notch’s width are both ruled by the same small number, the gap 1 − r. One is divided by it, the other multiplied by it, and in the product it vanishes.

**The length.** The ring is at 1% when \(r^n = 0.01\), so \(n = \ln 100 \div (-\ln r)\), where ln is Python’s `math.log`. For r just below 1, \(-\ln r\) is close to the gap itself: \(-\ln 0.9 = 0.105\). So

\[ n \approx \frac{4.6}{1 - r} \text{ samples.} \]

At 0.9 that says 46, against the true 43.7.

**The width.** Stand a tone on the rim, a small step past the whine. Call the step a, in radians, so that it’s also the length of the arc. Of your notch’s four points, only the top zero and the top pole are close enough to care. The distance to the zero is about a. The pole sits 1 − r straight below the zero. So the three make, very nearly, a right triangle.

[[diagram:triangle]]

The rule’s ratio, distance to the zero over distance to the pole, is then

\[ \frac{a}{\sqrt{a^2 + (1-r)^2}} \]

Lesson 6’s rule also compares with the same number for 0 Hz. That, together with the two far-away points, only multiplies this ratio by about 0.95 at radius 0.9 (the figure shows the sum), so we treat it as 1.

When a = 1 − r, the two short sides are equal, and the ratio is 1 ÷ √2, our 71%. So the edges of the notch sit about 1 − r radians on each side of the whine. The full width is 2(1 − r) radians, and since 2π radians is 8,000 Hz, that’s

\[ \text{bandwidth} \approx (1 - r) \times \frac{8000}{\pi} \text{ Hz.} \]

At 0.9 that says 255 Hz, against the true 266.

**Multiply.** Turn the samples into seconds by dividing by 8,000:

\[ \frac{4.6}{(1-r) \times 8000} \times \frac{(1-r) \times 8000}{\pi} = \frac{4.6}{\pi} \]

The gap cancels, the 8,000 cancels, and 4.6 ÷ π is 1.46. No radius and no sampling rate left!

::: cauliflower
Those were two approximations, and the next line says how good they are, where the far-away zero and pole went, and what the width is exactly. The tink can be fixed without it.
:::

::: fold How good the two approximations are, and the exact width
| radius | length, too long by | width, too narrow by |
|---|---|---|
| 0.80 | 11% | 7% |
| 0.90 | 5% | 4% |
| 0.95 | 2.5% | 2.4% |
| 0.98 | 1% | 1% |

Both errors shrink toward nothing as r nears 1, at about half the gap. They also lean opposite ways, which is why the product holds up better than either. Far from the circle, don’t trust them.

**The points we ignored.** From a tone near the top, the bottom zero is about 2 away and the bottom pole about 1 + r. The rule also compares with 0 Hz, where the same four distances give \(2 \div (1 + r^2)\). Together they multiply your ratio by \((1 + r^2) \div (1 + r)\), which is 0.95 at r = 0.9 and 0.99 at 0.98. So the true gain at a = 1 − r is a little under 71%, and the true edge sits a little farther out.

**The exact width.** For this notch, with its zeros at 2,000 Hz, there’s no need to approximate at all.

*Proof.* Let \(z = e^{j\omega}\), the point on the unit circle at angle ω, and let \(C = \cos 2\omega\).

::: steps
The size of the gain, squared, is
\[ \frac{(1 + r^2)^2}{4} \cdot \frac{2 + 2C}{1 + r^4 + 2r^2 C}. \]
Why: \(z^{-2}\) is an arrow at \(-2\omega\). Add 1 to it, or add 1 to \(r^2\) times it, and Pythagoras gives these two squared lengths.

Setting that to ½ leaves
\[ C = -\frac{2r^2}{1 + r^4}. \]
Why: multiply out, and nearly everything cancels.

The two edges have 2ω at half a turn minus Δ and half a turn plus Δ, where cos Δ = −C.
Why: cos(π ± Δ) = −cos Δ. So the edges in ω are Δ apart.

The same Δ is
\[ \Delta = 2\arctan\frac{1 - r^2}{1 + r^2}. \]
Why: with t = tan(Δ/2), cos Δ is (1 − t²) ÷ (1 + t²), and \(t = (1-r^2)/(1+r^2)\) makes that \(2r^2/(1+r^4)\).
:::

So the bandwidth is exactly \(\frac{8000}{\pi}\arctan\frac{1 - r^2}{1 + r^2}\) Hz. \(\blacksquare\) At r = 0.9 it gives 266.3, and at r = 0 it gives the sock’s 2,000.
:::

And it isn’t a quirk of your two lines of code. Here are those twins, 2,000 and 2,050 Hz, side by side.

[[diagram:drift]]

With your kind of notch, keeping 2,050 Hz at 90% takes poles at about 0.981, and a ring of 30 ms. Engineers measure this kind of sharpness with a number called the [Q factor](https://en.wikipedia.org/wiki/Q_factor), and the rule of thumb is the same everywhere: the more exactly something picks out one note, the longer it takes to stop sounding it. A good bell is very sure of its note, and in no hurry to finish it. A clap is the opposite: a jumble of pitches, over in an instant.

## Two requests from the support lead

Back to the tickets. The support lead has read all of them, and she has two requests. “Get rid of the tink. Our listening panel says that if the ring is under 1% within 4 ms, it disappears into the relay click and nobody hears a pitch. And while you’re in there, make the voice crisper: keep 1,800 Hz at 90% or more.”

So there’s one limit for the ring and one for the voice, and a single knob for both. The curve talks about bandwidth, which is measured at 71%, and her request talks about 90%. So you need one more number: how far from the whine does a tone climb back to 90%?

[[diagram:ninety]]

**About one bandwidth.** At 0.9 the notch is 266 Hz wide, and 90% is reached 272 Hz from the whine. At 0.95 it’s 130 Hz wide, and 90% is 134 Hz away. For a radius of 0.8 or more the two stay within about 3% of each other.

::: fold Why about one bandwidth, from the triangle
Set \(a \div \sqrt{a^2 + (1-r)^2} = 0.9\) and square both sides: \(a^2 = 0.81\,(a^2 + (1-r)^2)\). That gives \(a = (0.9 \div \sqrt{0.19})(1 - r)\), about 2.06 × (1 − r). The 71% edge sat at 1 − r, so 90% sits about twice as far out, which is the full width of the notch.
:::

The lab has your notch on the curve, and meters for the three things she cares about. Answer before you touch the slider, try your best to please her, and then take what you found back to her.

[[lab-act2]]

You show the lead the curve. 1,800 Hz at 90% costs about 7.5 ms of ring, nearly twice what the panel allows, and no setting of your one knob gets you off the curve. She looks at it for a long while. “Fine,” she says. “Keep 1,500 Hz at 90%, and the ring under 4 ms.” Now that one can be done. Do it in the lab, with the whine still at 0%.

::: broccoli
Can’t get all three meters to pass? A long ring means the poles are too close to the circle. A weak voice means they’re too far from it. And the whine meter isn’t your problem: the zeros never move.
:::

[[diagram:radius-strip]]

Any radius from 0.816 up to just under 0.866 does it. You ship 0.85: the ring is under 1% in 3.5 ms, and 1,500 Hz keeps 93%. The tink is still there, but now it’s over before anybody can tell what note it was, tucked inside the relay’s click.

It’s tempting to think a filter that removes 2,000 Hz can’t also produce it, so the tink must be a glitch that some patch will squash. You’ve just seen why there’s nothing to patch. The ring is the half of the notch that does the removing. What you can choose is how long it lasts, and the price of a short one is a wide notch.

## Recap

::: recap
- A notch answers a click with a click plus a **ring** at the poles’ pitch. It does the same to its own tone when that tone switches on.
- A pole pair in time is a spiral’s **shadow**: the angle sets the pitch, the radius the shrink per sample.
- **Decay time** is the time down to 1%: 5.5 ms at radius 0.9, and about twice as long each time the gap to the circle halves.
- **Bandwidth** is the notch’s width at 71%. Times the decay time it’s about 1.46, so a narrower notch rings longer.
- The ring is how the notch works. You choose its length, and pay in width.
:::

## Before you go on, take a guess

::: fold The relay gets worn, and its click comes out ten times louder. Does the tink last longer?
Not by the decay time’s measure. The notch is linear, so the whole ring is ten times bigger and falls to 1% of its own start after the same 5.5 ms. You might well *hear* it for longer, since it starts so much louder.
:::

::: fold The very same two lines of code run on a line that takes 16,000 samples per second. Where’s the notch, and how long does it ring?
The zeros turn a quarter turn per sample, which is now 4,000 Hz. The ring still needs 43.7 samples, which is now 2.7 ms. The bandwidth doubles to about 533 Hz, and the product stays 1.45.
:::

::: fold A notch has poles at radius 0.99. Roughly how long is its ring, and how wide is it?
About 57 ms and 26 Hz. From 0.9 the gap shrank ten times, so the ring is about ten times longer and the notch about ten times narrower.
:::

## Can you spot the bug?

A friend doesn’t trust logarithms and measures the decay time straight off the impulse response. Their answer: one sample. “No tink there,” they say.

```python
h = [0.0] * 200
for n in range(200):
    x0 = 1.0 if n == 0 else 0.0
    x2 = 1.0 if n == 2 else 0.0
    old = h[n - 2] if n >= 2 else 0.0
    h[n] = 0.905 * (x0 + x2) - 0.81 * old

print(next(n for n in range(200)
           if abs(h[n]) < 0.01 * abs(h[0])))
```

::: fold Show me
It prints `1`. Sample 1 is 0, which is certainly under 1% of anything, but the ring isn’t finished: it’s only passing through the middle. Look for the **last** sample that’s still big, not the first that’s small. Also, h[0] is the click plus the ring, so it isn’t where the ring started. That was 0.2123.
:::

## Your turn

1. A pole pair sits at radius 0.9 and at 45° (and −45°). What pitch does it ring at, and what’s its decay time?
2. Take the file you start with, from the top of this page, and run it. It connects a call through your notch. Change the radius until the ring is under 1% within 4 ms and 1,500 Hz keeps 90% or more.
3. Switch the 2,000 Hz whine on into the zeros alone, `out[n] = (x[n] + x[n - 2]) / 2`. What comes out?

::: fold Check your answers
**The first one.** 45° per sample is 1,000 Hz. The decay time doesn’t care about the angle, so it’s 43.7 samples, 5.5 ms, again.

**The file.** Compare yours with the finished one. It uses 0.85.

**The third one.** 0.5 at n = 0, then nothing for good. (At other start angles it’s the first two samples, each halved.) Nothing rings, because there’s no feedback. And no narrow notch either.
:::

::: fold Build it: measure the width of any notch
You don’t need the triangle to find a bandwidth. You need a way to ask one tone how much of it passes, and halving:

```
function passes(hz):
    z = the point for hz on the unit circle
    return size of H(z)

function edge(low, high, falling):
    repeat 30 times:
        middle = (low + high) / 2
        above = passes(middle) > sqrt(0.5)
        if above == falling:
            low = middle
        else:
            high = middle
    return low

lower = edge(0, 2000, true)
upper = edge(2000, 4000, false)
```

Thirty halvings of a 2,000 Hz stretch pin the edge to about two millionths of a hertz, for thirty evaluations of H. A sweep in 0.01 Hz steps would need 200,000. Below the whine the gain falls as the tone rises, and above it the gain climbs, so the second search has to keep the other half.

The challenge: write it, run it at r = 0.9, and get 266.3 Hz. Then check it against the arctangent in the fold about exact widths.
:::

## Next on the line

With the poles at 0.85, nobody mentions the *tink* anymore.

Then a customer connects a fax machine to your line, and it can’t get a single page through. You test every tone it sends, and they all arrive, loud enough. But the fax sends short bursts of tone, one right after the other, and at the far end they run into each other. It looks as if some tones take longer to get there than others. Can a filter do that?
