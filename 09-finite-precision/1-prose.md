# The Chip That Hums

## A hum that doesn’t stop

Your filters now run on ten thousand cheap 8-bit chips, one in every exchange, and the newest filter is in trouble. On your laptop it was perfect. On the chip, something as small as a cough on the line starts a loud drone, and the drone never stops, even after the caller has gone quiet.

The new filter is there because the whine is back, and it no longer stays at 2,000 Hz. It moves between 1,900, 2,000 and 2,100 Hz, depending on how warm the clock chip gets. A notch narrow enough to spare the voices can’t cover all three, so your team built three notches, one for each pitch.

You know the recipe from lesson 6. A tone lives on the unit circle at the angle 360° × tone ÷ 8,000, so 2,000 Hz is straight up. A zero pair on the circle removes it, and a pole pair just inside, at the same angle, keeps the gap narrow. Your team used a pole radius of 0.98 in all three, so that the voice tones nearby get through almost untouched.

[[diagram:three-notches]]

Then, to keep the chip’s job simple, your team multiplied the three notches together, so that the chip only has to run one rule in one loop:

```
output[n] = 0.9418 × input[n]
          + 2.8021 × input[n - 2]
          + 2.8021 × input[n - 4]
          + 0.9418 × input[n - 6]
          - 2.8576 × output[n - 2]
          - 2.7444 × output[n - 4]
          - 0.8858 × output[n - 6]
```

On the laptop, the whine is removed at all three pitches, a voice tone at 1,500 Hz keeps 99.6%, and a click dies away quietly. On the chip, the same click starts something that grows with every sample until it slams into the largest numbers the chip can hold, and then swings from one limit to the other for as long as the call lasts.

[[diagram:hum]]

The code is the same on both machines, so what does the chip do differently? Let’s start with the numbers in the rule.

## A ruler with 256 marks

Look at the rule again, at the 0.9418, the 2.8576 and friends. Each is a **coefficient**: a fixed number in a filter’s rule that a sample is multiplied by. Change one and you have a different filter. Here’s lesson 6’s notch taken apart, so you can see its three, each on its own wire.

[[diagram:coefficients]]

Your laptop stores such a number with about sixteen digits. In this story, the chip has 8 bits for it, and 8 bits can tell only 256 things apart: the whole numbers from −128 to 127. There’s no 0.81 in there. There isn’t even a one half.

So the chip uses a trick called [fixed-point arithmetic](https://en.wikipedia.org/wiki/Fixed-point_arithmetic). It picks a **step**, say 1/128, which you can think of as the distance between the marks on a ruler. Then it stores *how many steps* come closest. Here it is for 0.81:

::: formula
\[ \text{worth} = \part{count}{\text{round}\Big(\part{steps}{\frac{\text{value}}{\text{step}}}\Big)} \times \part{step}{\text{step}} \]

```python
value, step = 0.81, 1 / 128
stored = <<count|round(<<steps|value / step>>)>>
print(stored, stored * <<step|step>>)
```

```text
104 0.8125
```

- steps: How many steps fit into the number?
  Here: 0.81 ÷ (1/128) is 0.81 × 128, which is 103.68.
- count: The chip can only store a whole number of them, so it takes the closest one. That’s the number it really keeps.
  Here: 104.
- step: When the filter runs, the stored number counts for that many steps.
  Here: 104 × 1/128 = 0.8125.
- all: What the chip works with is close to 0.81, but it isn’t 0.81.
:::

Rounding a number to the nearest value the chip can store is called **quantization**. The stored value is never more than half a step off, but it’s hardly ever exact.

A step of 1/128 has a catch: the biggest whole number is 127, so it only reaches 127/128, a hair under 1. A bigger coefficient needs a bigger step. A step of 1/64 reaches 1.98, and 1/32 reaches 3.97. And this chip uses **one step for a whole rule**, which matters more than it sounds, because the small coefficients have to live with the step that the biggest one needs.

::: talk
**0.81:** Why am I being stored in steps of 1/32? I’d fit fine with steps of 1/128.

**2.8576:** Because I wouldn’t. With steps of 1/128 I’d need 366 of them, and the chip stops at 127.

**0.81:** So because you’re big, my rounding gets four times as coarse?

**2.8576:** Yes, as long as we’re in the same rule, because a rule only gets one step.

**0.81:** And if you weren’t in the rule?

**2.8576:** Then you could have your fine steps back. That turns out to be worth remembering.
:::

The figure shows both rulers, with a coefficient snapping to the nearest mark on each. Step through it.

[[diagram:chip-steps]]

::: cauliflower
The samples have to be stored too, and you can skip this the first time. In this lesson the chip keeps samples and sums with 16 bits, like the chip in lesson 1, and every number here rounds **only the coefficients**, plus lesson 1’s clipping at −1 and +1. Rounding samples as well adds a faint noise. It can even keep a tiny leftover ringing after the input has stopped, known as a [limit cycle](https://ccrma.stanford.edu/~dattorro/EffectDesignPart1.pdf). In a simulation with samples rounded to the nearest 16-bit value, the fix you’ll build today leaves less than 0.04% of full scale ringing after a click.
:::

## One notch on the chip, no harm done

Before hunting the hum, put a filter you trust on the chip: lesson 6’s notch.

```
output[n] = 0.905 × input[n]
          + 0.905 × input[n - 2]
          - 0.81 × output[n - 2]
```

Its biggest coefficient is under 1, so it gets the fine ruler, 1/128.

| number | × 128 | stored | worth | error |
|---|---|---|---|---|
| 0.905 | 115.84 | 116 | 0.90625 | +0.00125 |
| 0.81 | 103.68 | 104 | 0.8125 | +0.0025 |

So the chip runs a slightly different filter. Where did that put the poles? Lesson 6 wrote a filter as one number, the **system function H(z)**: what a tone \(z^n\) is multiplied by on its way through. The input side goes on top. The feedback side goes underneath, where the program’s minus turns into a plus, because the term crosses the equals sign.

\[ H(z) = \frac{0.905\,(1 + z^{-2})}{1 + 0.81\,z^{-2}} \]

The poles are where the bottom is zero: \(z^2 = -0.81\), so radius \(\sqrt{0.81} = 0.9\), straight up and straight down. On the chip, \(z^2 = -0.8125\), so the radius is \(\sqrt{0.8125} = 0.9014\). The poles moved out by 0.0014, and that’s all the damage there is.

The zeros? Both input coefficients were rounded alike, so the top is 0.90625 × (1 + z⁻²), still exactly zero at 2,000 Hz. The whine is still removed. The voice barely notices: 1,500 Hz kept 96.9% on the laptop and keeps 97.0% on the chip.

And 0 Hz? There’s a shortcut. On the circle, 0 Hz is the point z = 1, and every power of 1 is 1. So the gain at 0 Hz is the top’s coefficients added up, divided by the bottom’s. On the chip, that’s 1.8125 ÷ 1.8125, which is still exactly 100%.

That’s what the 0.905 in front of the input side is for. We’ll call it the **volume factor**: the number in front of a filter’s input side, chosen so that 0 Hz comes out at exactly 100%.

The notch your line runs today, lesson 7’s with poles at 0.85, gets away with it too: they land at 0.848.

Now you be the chip. In the lab, pick a step, watch both coefficients snap, and see where the poles go. Try your best to break this notch.

[[lab]]

(The answer, in words: only at a step of 1/2 does 0.81 round up to 1, and that puts the poles exactly on the circle, right on top of the zeros. They never go past it. But a loop with its poles on the circle isn’t stable, even where the zeros cancel them on paper. Lesson 6 said nobody should ship that.)

So a single notch survives the chip with hardly a change. Why don’t three of them?

## Three notches on the chip

The big rule’s biggest coefficient is 2.8576. The step 1/64 stops at 1.98, so the chip is forced to 1/32, a ruler four times as coarse as the one the single notch enjoyed. Here’s the feedback side, the part that makes the poles:

| laptop | × 32 | stored | worth | error |
|---|---|---|---|---|
| 2.8576 | 91.44 | 91 | 2.84375 | −0.0138 |
| 2.7444 | 87.82 | 88 | 2.75 | +0.0056 |
| 0.8858 | 28.35 | 28 | 0.875 | −0.0108 |

The input side gets rounded too, and something odd happens there. 0.9418 becomes 30/32 and 2.8021 becomes 90/32, and 90 is exactly 3 × 30. So the chip’s input side is 0.9375 × (1 + 3z⁻² + 3z⁻⁴ + z⁻⁶), which is 0.9375 × (1 + z⁻²)³: the 2,000 Hz zero pair, three times over. The zeros that sat on 1,900 and 2,100 Hz have moved to 2,000. So rounding has lost two of your three gaps, without any warning.

That would let the whine through, but it wouldn’t make a hum. For that we have to look at the poles.

::: guess
Each feedback coefficient is off by about a hundredth. The poles sit at radius 0.98, only 0.02 from the circle. How far will those errors move them?
- About 0.01, like the errors: A fair bet, and lesson 6’s notch moved even less than its errors. That’s not what happens here.
+ About 0.1: Yes, ten times the errors. Look where they land.
- About 1, to the middle or far outside: That would be a hundred times the errors. The real moves are smaller.
---
The computer finds the points where the stored bottom is zero:

| pole pair | laptop | chip |
|---|---|---|
| 1,900 Hz | 0.98 | **1.0567** at 1,817 Hz |
| 2,000 Hz | 0.98 | 0.8378 at 2,000 Hz |
| 2,100 Hz | 0.98 | **1.0567** at 2,183 Hz |

[[diagram:pole-drift]]

The outer two pairs have left the circle. From lesson 6 you know what that means: a pole’s radius is how much of an echo survives each sample, and at 1.0567, *more than all of it* survives. The echo of one click grows by 5.7% every sample. After 50 samples, about 6 ms, it’s 15.8 times bigger. After 50 ms, nearly four billion times.

That’s what “blows up” means for a filter that starts at rest: with no ceiling, the output grows past any number you name. Silence in still gives silence out. But one click, one breath, one syllable is enough to start it.

The real chip has a ceiling. A cough reaches it within milliseconds, and after that every sample that wants to go past is clipped, lesson 1’s clipping again. You’d think flattening would calm things down. It doesn’t, because the clipped samples go straight back into the loop and ask for too much all over again.
:::

You don’t have to take the computer’s word that a pole is outside. You can catch it with fractions.

::: pencil
The chip’s bottom is 1 + (91/32)z⁻² + (88/32)z⁻⁴ + (28/32)z⁻⁶. Multiply by 32z⁶ and write w for z²:

\[ Q(w) = 32w^3 + 91w^2 + 88w + 28 \]

Work out Q(−0.7) and Q(−0.71). Then use this: the three roots of Q multiply to −28/32. What does that tell you about the other two?

:::: answer Check your answer
Q(−0.7) = +0.014 and Q(−0.71) = −0.060052. The sign changes, so a root \(w_1\) sits between them, and its size is below 0.71. The other two sizes must then multiply to more than 0.875 ÷ 0.71, which is over 1.2. So at least one of them is bigger than 1. A pole is where \(z^2 = w\), so that pole is outside the circle too. You’ve shown it with exact numbers, without asking a computer.

(Why do the roots multiply to that? Q(w) is 32(w − w₁)(w − w₂)(w − w₃), and at w = 0 it says 28 = −32 w₁w₂w₃.)
::::
:::

::: fold The hum itself, checked by hand
Watch every second sample once the click is over (the ones in between are 0). Each is −(91 × last + 88 × the one before + 28 × the one before that) ÷ 32, then clipped.

Suppose the last three were 1, then −1, then 0.05. (That’s 1/20.)

| the last three | the rule gives | clipped |
|---|---|---|
| 1, −1, 0.05 | 1.73 | 1 |
| −1, 0.05, 1 | −2.11 | −1 |
| 0.05, 1, −1 | 0.05 | 0.05 |

You’re back to 1, −1, 0.05, so it goes round forever: 1, 0, −1, 0, 0.05, 0, a pattern six samples long. In simulation, a single click gets there (shifted or with the signs flipped, depending on the click) and stays. Six samples is 1,333 Hz, and the flat tops add its partner at 2,667 Hz. So the clipped hum doesn’t even sit at the poles’ pitch. A click of size 0.1 first hits the ceiling after 76 samples (9.5 ms), and one a hundred times smaller after 162 (20 ms).
:::

So the chip is running a rule that’s only close to yours, and the close one isn’t stable.

But that’s only *what* happened. Lesson 6’s notch had errors too, and these are only about five times bigger. Yet these poles moved 0.10 to 0.14, some seventy to a hundred times as far. Something in this rule is amplifying tiny errors, and it even gives each pole its own direction.

::: /guess

## Where the big numbers come from

One at a time, your three notches have perfectly reasonable numbers. Lesson 6’s recipe for a pair of points at angle θ, with the radius put in as lesson 8 did, is \(1 - 2r\cos\theta\,z^{-1} + r^2 z^{-2}\). With r = 0.98, the three feedback sides are:

| notch | angle | feedback side |
|---|---|---|
| 1,900 | 85.5° | 1, −0.1538, 0.9604 |
| 2,000 | 90° | 1, 0, 0.9604 |
| 2,100 | 94.5° | 1, +0.1538, 0.9604 |

(Each row lists the numbers in front of 1, z⁻¹ and z⁻².) Look how readable they are. 0.9604 is the radius squared. 0.1538 tells you the angle. Nothing is bigger than 1. Now multiply them together, and watch the numbers pile up.

[[diagram:pile-up]]

::: fold Multiplying them out, line by line
The first and third first, because their odd powers cancel:

\[ 1 + (2 \times 0.9604 - 0.1538^2)\,z^{-2} + 0.9604^2 z^{-4} \]

That’s 1 + 1.8972 z⁻² + 0.9224 z⁻⁴. Times the middle one, 1 + 0.9604 z⁻²:

\[ 1 + 2.8576\,z^{-2} + 2.7444\,z^{-4} + 0.8858\,z^{-6} \]

That’s the rule’s feedback side, written with plus signs. The program writes minus signs because it moves those terms across the equals sign. The cancelling is also why only even delays appear.

The input side comes from the zero pairs, which sit on the circle and so have no radius: 1 − 0.1569 z⁻¹ + z⁻² for 1,900 Hz, 1 + z⁻² for 2,000, and 1 + 0.1569 z⁻¹ + z⁻² for 2,100. Their product is 1 + 2.9754 z⁻² + 2.9754 z⁻⁴ + z⁻⁶.

Each notch also has a volume factor from the 0 Hz shortcut: 0.98022, 0.98020 and 0.98019. They multiply to 0.94177, the rule’s 0.9418. And 0.94177 × 2.97538 = 2.8021.
:::

Two things went wrong at once. The numbers **grew**, the way multiplying out (1 + x)³ gives you 1, 3, 3, 1, and that forced the coarse ruler on everybody. And the numbers **stopped meaning anything**. No coefficient is “the radius of the 1,900 pole” any more. Each is a blend of all six poles, so an error in any one of them moves all six.

How far they move depends on how close together they are, which is easier to see on something smaller.

## Poles that stand too close

Leave filters alone for a minute and take two small equations. The first has its answers far apart: x(x − 2) = 0, so x is 0 or 2. The second has them close together: x(x − 0.1) = 0, so 0 or 0.1.

Now nudge both by the same amount: add 0.0021 to the left side. In the first one, the answer near 0 moves to about 0.00105. What about the second?

::: guess
The same nudge, 0.0021. How far does the root at 0 move when its neighbor is only 0.1 away?
- The same, about 0.001: The nudge is the same, so that’s the natural guess. But the root doesn’t only answer to the nudge.
- About twice as far: Further than that. Its neighbor is twenty times closer.
+ Nearly thirty times as far: Yes. It goes to 0.03.
---
It lands at 0.03, and you can check it: (x − 0.03)(x − 0.07) = x² − 0.1x + 0.0021.
:::

The reason is the same one that makes your filter hum. The two factors multiplied together must make up for the nudge. One factor is the root’s own step away from home. The other is its distance to the neighbor. If the neighbor factor is big, a tiny step is enough. If it’s small, the root has to take a long step before the product is worth anything.

::: /guess

Your polynomial is the same thing with six roots. Multiply the top and bottom of H(z) by z⁶, and the bottom becomes

\[ P(z) = z^6 + 2.8576\,z^4 + 2.7444\,z^2 + 0.8858 \]

Its roots are the six poles, so it’s also the product of six factors (z − p), one per pole. The size of each factor is a distance, lesson 6 again. So a pole that has to make up for a rounding error gets help from **five** distances, and:

**A pole moves by about the error, divided by the product of its distances to the other poles.**

One over that product is the pole’s **multiplier**. (“About”: it’s for small moves. And an error that rides on a power of z arrives a little shrunk, since |z| is 0.98.) The figure measures the distances for your crowded poles and for a lonely pair.

[[diagram:crowd]]

The pole at 2,000 Hz has neighbors 0.077 away on each side, and its three mirrors are about 1.96 away:

::: formula
\[ \text{multiplier} = \part{over}{\frac{1}{\part{product}{\part{near}{0.077 \times 0.077} \times \part{far}{1.96 \times 1.96 \times 1.96}}}} \]

```python
import cmath, math

def pole(tone):
    return cmath.rect(0.98, 2 * math.pi * tone / 8000)

p = pole(2000)
near = <<near|abs(p - pole(1900)) * abs(p - pole(2100))>>
far = <<far|math.prod(abs(p - pole(-tone))
                for tone in [1900, 2000, 2100])>>
product = <<product|near * far>>
print(round(product, 3), round(<<over|1 / product>>))
```

```text
0.045 22
```

- near: The two neighbors, one on each side. These distances are tiny.
  Here: 0.077 × 0.077 is about 0.006.
- far: The three mirrors, on the other side of the circle. (In the program, a mirror is the pole at minus the tone.)
  Here: 1.96 × 1.96 × 1.96 is about 7.5.
- product: All five distances together.
  Here: About 0.045. The two short ones win.
- over: One over that, and you know how much an error gets multiplied by.
  Here: 1 ÷ 0.045 is about 22.
- all: The closer the neighbors, the smaller the product, and the farther the pole moves.
:::

So its multiplier is about **22**. For the poles at 1,900 and 2,100 Hz it’s about 11. A lone pair, with just its mirror 1.96 away, has 0.5. Lesson 6’s pair is 1.8 apart, so 1 ÷ 1.8 = 0.56, and 0.0025 × 0.56 = 0.0014. That’s exactly how far you saw it move.

So a pole on its own shrinks an error, and a pole in a crowd magnifies it.

The errors also **push** in particular directions, and the pushes add like arrows, tip to tail. On the middle pole they all point inward, toward the center. On its neighbors, outward.

[[diagram:push]]

There’s a catch, though. Those arrows are only the rule’s estimate: 0.32 for an outer pole and 0.65 for the middle one. The computer says they really moved 0.10 and 0.14. So the rule overshot by a factor of three or more, and you might wonder what it’s good for.

The trouble is that it assumes the distances stay put while the pole moves, and a move of 0.14 is bigger than the 0.077 to the neighbor. As the middle pole escapes the crowd, its two short arrows stretch from 0.077 to 0.159. The product grows from 0.045 to 0.152, and the error that reaches it down there is 0.0216. And 0.0216 ÷ 0.152 = 0.142: the computer’s number, to the digit. What the rule does get right is the direction of each push, and the warning that these poles will end up far from where you put them.

This isn’t special to filters. There’s a well-known example, [Wilkinson’s polynomial](https://en.wikipedia.org/wiki/Wilkinson%27s_polynomial), where a change in the seventh decimal place of one coefficient moves several roots a long way.

::: fold Where the rule comes from, step by step
**Claim.** Let P have six different roots \(p_1\) to \(p_6\), and let rounding add a small polynomial E to it. If \(q\) is the new root near \(p_1\), then

\[ (q - p_1)(q - p_2)\cdots(q - p_6) = -E(q) \]

exactly, and for a small move, \(q - p_1\) is about \(-E(p_1)\) divided by \((p_1 - p_2)\cdots(p_1 - p_6)\).

*Proof.*

::: steps
P is the product of its six factors \((z - p)\).
Why: multiplying the top and bottom of H(z) by \(z^6\) changes no value of H, and leaves a polynomial whose roots are the poles.

Rounding one coefficient by ε adds \(\varepsilon z^4\), \(\varepsilon z^2\) or ε. Together, the errors add E(z).
Why: the chip changes coefficients, and nothing else.

A new pole q satisfies \(P(q) + E(q) = 0\), which is the line above.
Why: it’s a root of the new bottom.

Divide by the five factors that don’t belong to \(p_1\), taken at q. That gives \(q - p_1\) exactly.
Why: q is near \(p_1\), so none of them is 0.

If q is close to \(p_1\) compared with the other distances, put \(p_1\) in place of q on the right.
Why: E and the five factors hardly change over that small step.
:::

The sizes then give the rule, because the size of a product is the product of the sizes, and \(|z^4|\) and \(|z^2|\) are a bit under 1 near a pole. \(\blacksquare\)

That product of five differences has another life. It’s how steeply P climbs as you pass through \(p_1\), which calculus calls the derivative. The figure draws it for an ordinary curve: lift a flat one, and its crossing slides a long way.

[[diagram:tangent]]

The book this course follows, Alan V. Oppenheim and Ronald W. Schafer, *Discrete-Time Signal Processing* (1989), treats coefficient rounding in chapter 6.
:::

::: fold The three pushes on the top pole, by hand
Take the pole at \(0.98j\), straight up. (Lesson 6’s j is the quarter turn, with j × j = −1.) There, \(z^2 = -0.9604\) and \(z^4 = 0.922\), plain numbers.

| error, on | error × power |
|---|---|
| −0.0138, on \(z^4\) | −0.0127 |
| +0.0056, on \(z^2\) | −0.0054 |
| −0.0108, on 1 | −0.0108 |

All three lifts are negative. The five factors \((p_1 - p_k)\) multiply to size 0.0445. Their angles: the two short arrows from the neighbors point at 180° and 0°, and the three long ones from below point at 90° each. That’s 450°, a full turn and a quarter, so the product points straight up, like j.

The push is −E divided by that: a positive number divided by something at 90°, which lands at −90°, straight down. Three pushes toward the center, of about 0.29, 0.12 and 0.24, adding to 0.65.
:::

## Give every pair its own room

Since the trouble comes from crowding all six poles into one rule, the fix is to keep them apart. Build one notch at a time, the way lesson 6 did, and never multiply them out.

A **second-order section** is a filter that reaches back at most two samples on its input and its output. So it holds one pole pair and one zero pair, and that’s all. Lesson 6’s notch is one, and so is lesson 8’s all-pass. People also call it a [biquad](https://en.wikipedia.org/wiki/Digital_biquad_filter).

Here’s the one for 1,900 Hz:

- **Zeros** on the circle at 85.5°: the input side is 1, −0.1569, 1.
- **Poles** just inside, at 0.98: the feedback side is 1, −0.1538, 0.9604.
- **Volume factor:** at z = 1 the top adds up to 1.8431 and the bottom to 1.8066. So multiply by 1.8066 ÷ 1.8431 = 0.9802.

```
output[n] = 0.9802 × (input[n]
            - 0.1569 × input[n - 1]
            + input[n - 2])
          + 0.1538 × output[n - 1]
          - 0.9604 × output[n - 2]
```

[[diagram:section]]

Then run the three sections one after another, the first one’s output feeding the second, and so on. Filters run one after another, each one’s output feeding the next one’s input, are called a **cascade**.

[[diagram:cascade]]

In exact arithmetic, the cascade *is* the multiplied-out rule: same output for every input. On the chip they behave very differently, because each section is rounded by itself, with its own step, so an error in one can’t move the poles of another.

::: fold Why it’s the same filter on paper
Write \(A_1\) and \(B_1\) for the first section’s feedback and input sides, read as “combine these delayed copies”, and \(A_2\), \(B_2\) for the second’s. Both sections start at rest.

*Proof.*

::: steps
The first section says \(A_1 y_1 = B_1 x\), and the second \(A_2 y_2 = B_2 y_1\).
Why: that’s each program, with the feedback moved to the left.

Then \(A_1 A_2 y_2 = A_1 B_2 y_1 = B_2 A_1 y_1 = B_2 B_1 x\).
Why: delaying and scaling can be done in either order (lesson 1’s time-invariance), so \(A_1\) and \(B_2\) swap.

So \(y_2\) obeys the multiplied-out rule, and it starts at rest.
Why: the two products are that rule’s two sides.

A rule that starts at rest has only one output.
Why: each sample is fixed by the ones before it.
:::

So the two outputs are equal, and a third section changes nothing in the argument. \(\blacksquare\)
:::

Keep the volume factors out of the sections for the moment. Then each section’s biggest number is 1, and it can use a step of 1/64. Here’s 1,900 Hz on the chip:

| | input side | feedback side |
|---|---|---|
| laptop | 1, −0.1569, 1 | −0.1538, 0.9604 |
| stored | 64, −10, 64 | −10, 61 |

(The stored numbers are counts of 1/64.) The 2,000 Hz section has 0 where this one has −10, and 2,100 Hz has +10.

::: romanesco
In a section you can read the poles straight off the stored numbers. For a pair off the horizontal line, the radius is the square root of the last feedback number, here \(\sqrt{61/64}\), and the other sections’ coefficients play no part in it.
:::

| section | laptop pole | chip pole |
|---|---|---|
| 1,900 Hz | 0.98 | 0.9763, at 1,898 Hz |
| 2,000 Hz | 0.98 | 0.9763, at 2,000 Hz |
| 2,100 Hz | 0.98 | 0.9763, at 2,102 Hz |

Every pole moved by less than 0.004, and inward. The rule agrees: 0.9604 was rounded down by 0.0073, a lone pair’s multiplier is 1 ÷ 1.96, and 0.0073 ÷ 1.96 = 0.0037.

The zeros barely budge: 1,900.4, 2,000 and 2,099.6 Hz. The three volume factors of the rounded sections combine into one number, 0.931, stored by itself as 119/128. All told, the whine keeps 0% at 2,000 Hz and 1.3% at the other two pitches, the voice keeps 99.5% at 1,500 Hz and 95.3% at 1,800 Hz, and 0 Hz comes out at 99.85%.

::: questions
**Tiny errors can only cause tiny trouble, can’t they?** For a lonely pair, yes: the multiplier is 0.5. For your crowded poles it’s 11 to 22. And a pole at 0.98 and one at 1.0567 don’t make slightly different filters, because the first one rings and dies while the second never stops. Stability has a sharp edge, the circle, and a small push can carry a pole across it.

**Why not tuck each volume factor into its section?** You can. Then every number is under 1, the step is 1/128, and the poles land at 0.9803. It works. Keeping one factor apart has its own advantage, which is in the fold below.

**Does the order of the sections matter?** Not on paper, but on a chip it can.
:::

::: fold Order, and room at the top
Without its volume factor, each section boosts its loudest tone by up to 2.8%, and two in a row by up to 5.1%. Put the combined 119/128 at the very front. Then, for a steady tone no bigger than 1, nothing between the sections or at the end gets bigger than 1, in any order: the largest is about 0.999. A nasty, specially built input could briefly reach nearly two and a half times its size between sections, which is why real designs leave some headroom.
:::

## Would more bits save it?

You might ask why not simply buy a better chip. That does work in the end, but it takes more bits than you’d expect. Here’s the multiplied-out rule on chips with 8 to 16 bits per coefficient.

[[diagram:bits]]

| bits | step | where the poles land |
|---|---|---|
| 8 | 1/32 | two pairs outside: the hum |
| 9 to 12 | 1/64 to 1/512 | one pair on the circle |
| 13 | 1/1,024 | all between 0.9797 and 0.9805 |
| 16 | 1/8,192 | all between 0.9798 and 0.9805 |

From 9 to 12 bits it balances on the edge. You need 13 before all six poles come home.

::: fold A pole on the circle with a zero on top of it
At 9 to 12 bits, one stored pole pair and one stored zero pair both sit exactly at 2,000 Hz. In exact arithmetic they cancel, and after a click the output dies away. But the program’s loop still has that pole on the circle, and a loop like that isn’t stable. Once the chip rounds its samples too, little errors enter the loop *after* the zeros have done their work, and whatever they put there never drains away. In a simulation at 9 bits with 16-bit samples rounded to the nearest value, one click built up to full scale.

The zeros aren’t right either: at 9 bits the outer two sit at 1,917.8 and 2,082.2 Hz. And more bits don’t help steadily. At 14 bits the poles spread out again, to radii from 0.970 to 0.985, before 15 bits settles them.
:::

Extra bits cost chip area and power in every multiplier, and a sharper filter, with poles squeezed closer, would ask for more again. The cascade removes the cause, and it’s happy with 8.

## Put the cascade on the chip

Your turn at the controls. The coast exchange runs its clock chip hot, so its whine moves between three pitches of its own, and you’ll have to find them.

1. Load the multiplied-out rule onto the chip and listen to the hum build up.
2. Switch to the cascade. Read the whine’s pitches off the chart of the call, and give each section one.
3. You’re done when every chip pole is inside the circle, the whine is under 2% at all three pitches, and the voice at 1,500 Hz is above 95%.

[[lab-act2]]

::: broccoli
If the whine is still there, zoom the chart to 100 Hz wide and read the peak again, because these notches are narrow. If the voice is too weak, your poles are too far inside. And if a notch has vanished altogether, look at its radius, since one very close to 1 rounds to exactly 1.
:::

## Recap

::: recap
- A filter is its **coefficients**, and **quantization** rounds each to a whole number of steps. One big coefficient forces a coarse step on all of them.
- A pole moves by about the error divided by the **product of its distances** to the other poles. Lonely poles shrink errors, crowded ones multiply them.
- Multiplied into one rule, your three notches crowd six poles, and on 8 bits two pairs leave the circle.
- A **cascade** of **second-order sections** is the same filter on paper, and on the chip each pole pair is rounded alone.
:::

## Before you go on, take a guess

::: fold A rule’s biggest coefficient is 1.5. What step does the chip use?
1/64. The step 1/128 stops at 0.99, and 1/64 reaches 1.98.
:::

::: fold A filter without feedback has crowded zeros. Can rounding make it unstable?
No. Rounding can move its zeros a long way, so it may stop removing what it should. But without feedback its poles stay at the center, and there’s no loop for anything to grow in.
:::

::: fold You drop the 2,000 Hz notch and multiply just the other two. Is the 1,900 Hz pole still touchy?
Much less. Its distances are now 0.154, 1.95 and 1.96, a product of 0.59, so its multiplier is about 1.7 instead of 11. Its close company went from two poles to one, and that one is twice as far as the nearest was. Rounded at step 1/64, both pairs stay at 0.980.
:::

## Can you spot the bug?

A colleague checks your rounding before the next order of chips. “Every number within half a step,” they say. “Ship it.”

```python
def chip(c, step=1/128):
    return round(c / step) * step

for c in [2.8576, 2.7444, 0.8858]:
    print(c, "->", chip(c))
```

::: fold Show me
It prints reasonable-looking values like 2.859375, but the chip can’t store them. That one is 366 steps of 1/128, and an 8-bit chip stops at 127. The function never checks that the count fits. With `max(-128, min(127, round(c / step)))` the first coefficient would come out as 0.992, which is a different filter altogether. The step has to be chosen from the biggest coefficient: here 1/32.
:::

## Your turn

1. A coefficient of 5.3 joins a rule. What step must the chip use, what does it store, and how big is the error?
2. Take the file you start with, from the top of this page, and run it. It loads the multiplied-out rule onto the chip. Turn it into a cascade.
3. The 1,900 Hz section has the input side 1, −0.1569, 1. Why can’t the chip use a step of 1/128 for it?

::: fold Check your answers
**The first one.** 1/32 stops at 3.97, so 1/16, which reaches 7.94. It stores 85, worth 5.3125: an error of +0.0125. And every other number in that rule now lives on the same coarse ruler.

**The file.** Compare yours with the finished one. It hands the chip three short rules and a volume factor where the start file hands it one long rule.

**The third one.** The 1 would be 128 steps, one more than the chip has. So it takes 1/64, or you fold the volume factor in and every number drops below 1.
:::

::: fold Build it: a chip of your own
A whole 8-bit chip, as far as filters care, is small:

```
function chip(rule):
    step = the finest 1/2^k with
           127 × step >= the biggest number
    round every number to whole steps
    return the rounded rule

signal = input
for rule in cascade:
    signal = run(chip(rule), signal)
```

The 1s need no multiplying, so that’s 1 multiplication for the input side and 2 for the feedback, per section and sample, plus 1 for the volume. The challenge: write `run` with a clip at −1 and +1, then give all three sections the same radius and find the lowest one that keeps the voice at 1,500 Hz above 95%.

The answer: what counts is the stored r². At 55/64 the voice keeps a little under 95%, and at 56/64 it keeps 96%, so a chip radius of 0.935.
:::

## Next on the line

The chips go back out with the cascade on them. The whine is gone, and so is the hum.

Then the wideband line from lesson 5 starts misbehaving. Its anti-aliasing filter is meant to stop everything above 4,000 Hz before the rate drops. A test engineer plays a sweep from 4,000 up to 8,000 Hz and expects silence. Instead she hears a faint ghost of it gliding *down* through the voice band, and the top of every wideband voice arrives a little too loud. You can’t just ask for a stricter filter, because its numbers already come from the recipe for a perfect cliff. So what’s wrong with perfect?
