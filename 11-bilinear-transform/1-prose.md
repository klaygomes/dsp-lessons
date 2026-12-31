# The Exchange That Moved

## A cutoff that moved

The old analog exchange in the basement is being switched off, and your boss wants one thing before it goes: the new digital line has to sound just like it did, because that’s the sound your customers are used to. It looks like an easy afternoon. The exchange’s line filter is a low-pass, its manual is still in a drawer with the cutoff written in it, 3,400 Hz, and there’s a textbook recipe that turns a filter like that into a digital one.

A colleague has a script that follows that recipe. So you feed it the manual’s cutoff, install what it hands back, and ask a technician to check your work. The exchange stays connected for a few more days, which means she can play the same tones through the old filter and through yours. The low ones come out almost the same. But the higher she goes, the further your copy falls behind, and when she looks for its cutoff, it isn’t at 3,400 Hz at all. It’s at 2,363.

You typed in the manual’s numbers, and the script did exactly what the recipe says. Still, callers on the new line sound dull, as if somebody had shaved the top off every voice. Where did a thousand hertz go? Her measurements, drawn as two curves, give the first clue: your copy isn’t the exchange’s curve slid sideways. The two sit on top of each other at the bottom and come apart higher up.

[[diagram:overlay-bug]]

## A filter with no samples

Every filter you’ve built so far works on a list of samples. The exchange has never taken a single sample in its life. A call goes through it as a voltage in a wire, changing smoothly from one instant to the next, and its filter is a circuit of capacitors and coils that the voltage flows through. A filter like that, which works on the smooth voltage itself with no samples at all, is an **analog filter**.

We’ll write its frequencies with a capital F, and keep the small f for the digital tones on your line.

[[diagram:analog]]

Like your line in lesson 3, a filter that is linear and time-invariant is completely described by what it does to each frequency. The difference is that here nothing ever stops. Without samples there’s no wheel and no “per sample”, so there’s no 4,000 Hz limit either. The exchange’s filter has a gain at 10,000 Hz, and another one at a million.

The manual even gives that gain as a formula:

\[ \text{gain}(F) = \frac{1}{\sqrt{1 + (F / 3400)^4}} \]

In words: divide the frequency by 3,400, raise that to the fourth power, add 1, take the square root, and turn the result upside down. At 0 Hz you get 1, so everything passes. At 3,400 Hz the part under the root is 2, and 1 ÷ √2 lets 70.7% through. That’s what this manual means by the **cutoff**, and we’ll round it to 71%. (Lesson 10 measured its cutoffs where half gets through, which suited its filters. In its decibels, 71% is −3 dB.)

The analog filter you start from, the one whose response you want to copy into a digital filter, is the **analog prototype**. Yours is the exchange’s.

[[diagram:prototype]]

The manual calls it a *second-order [Butterworth](https://en.wikipedia.org/wiki/Butterworth_filter)*. Engineers were designing analog filters long before anybody sampled a sound, and they left behind a catalog of good ones, which is why people copy them. Butterworth is the family that stays as flat as it can near 0 Hz. “Second-order” counts the parts in the circuit that store energy, here two, and the frequency in the formula is raised to twice the order.

::: fold The exchange’s gain, frequency by frequency
| F in Hz | gets through |
|---|---|
| 0 | 100.0% |
| 1,000 | 99.6% |
| 2,000 | 94.5% |
| 3,000 | 78.9% |
| 3,400 | 70.7% |
| 5,000 | 42.0% |
| 10,000 | 11.5% |
:::

## A ruler with no end, half a circle with one

Now you can see what makes copying awkward. The analog frequencies are like a ruler that starts at 0 and goes on forever. Your digital tones live on the top half of lesson 6’s unit circle, with 0 Hz at the right, 2,000 Hz straight up and 4,000 Hz at the far left, and there’s nothing beyond. To copy the exchange, somebody has to decide where on that half circle each mark of the ruler goes.

You already know one way that goes wrong here. You could record the exchange’s echo to a click, take samples of it at your line’s moments, and use those as your filter. But sampling is exactly what folds frequencies. The ruler gets wound round and round the half circle, so that what the exchange does at 5,000 Hz lands on top of what it does at 3,000 Hz. That’s lesson 4’s aliasing, and since the exchange still passes 42% at 5,000 Hz, there’s plenty to pile up.

The other way is to bend the ruler onto the half circle just once. Near 0 Hz you lay it down almost one for one, so 500 Hz on the ruler lands very close to 500 Hz on the circle. Further out you press it tighter and tighter, until the whole endless rest of it has fitted in before the far left. Nothing wraps round, so nothing can alias.

[[diagram:wrap-vs-squeeze]]

That second way is what your textbook recipe does. It’s called the **bilinear transform**: a substitution that turns an analog filter’s formula into a digital filter’s formula, and squeezes all analog frequencies, from 0 to infinity, onto the digital tones from 0 to 4,000 Hz.

## What the recipe does to one tone

“Squeezes” is a big word to take on trust, so let’s catch the recipe doing it, at a single tone, with nothing but arithmetic. Take 2,000 Hz, where your technician measured 94.5% on the exchange and only 87.2% on your copy.

You need to know two things. The recipe works on the exchange’s formula written the way circuit designers write it, with a letter s, and for an analog tone of F hertz, s stands for j × 2πF. Here j is lesson 6’s quarter turn, and 2πF is the number of radians the tone turns in a second. A digital filter is written with z instead, and to ask it about one tone you put z at that tone’s point on the circle. For 2,000 Hz that point is straight up, so z = j.

The recipe itself says: wherever the analog formula has an s, write this.

::: formula
\[ s = \part{twice}{16{,}000} \times \frac{\part{top}{1 - z^{-1}}}{\part{bottom}{1 + z^{-1}}} \]

```python
import math

z = 1j  # 2,000 Hz, straight up
top = <<top|1 - 1 / z>>
bottom = <<bottom|1 + 1 / z>>
s = <<twice|16000>> * top / bottom
print(s, round(s.imag / (2 * math.pi)))
```

```text
16000j 2546
```

- top: Take z⁻¹, the point for one sample back, and subtract it from 1.
  Here: z is j, so z⁻¹ is a quarter turn the other way, −j. And 1 − (−j) is 1 + j.
- bottom: Now add it to 1 instead.
  Here: 1 + (−j) is 1 − j.
- twice: Divide the top by the bottom, and multiply by twice the sampling rate, 2 × 8,000.
  Here: top ÷ bottom is exactly j, because j × (1 − j) gives back 1 + j. So s = 16,000j.
- all: At this tone, the recipe hands the analog formula j times a plain number. That’s exactly what an analog tone looks like.
:::

So which analog tone is it? We need j × 2πF to equal 16,000j, which makes F = 16,000 ÷ 2π, or 2,546 Hz. The digital filter, asked about 2,000 Hz, works out what the exchange does at *2,546 Hz* and answers with that. And if you put 2,546 into the manual’s formula, out comes 87.2%, your copy’s number. You’ve just explained one of the technician’s measurements with a pencil.

::: pencil
Do the same at the two ends of the half circle. 0 Hz is z = 1, and 4,000 Hz is z = −1. Which analog frequency does your copy look up for each of them?

:::: answer Check your answer
At z = 1 the top is 1 − 1 = 0, so s = 0: 0 Hz copies 0 Hz, and everything passes, as it should. At z = −1 the bottom is 0, and you can’t divide by that. As z creeps toward −1, though, s grows past any number you like. So 4,000 Hz copies the far, infinite end of the ruler, where the exchange’s gain has sunk to nothing. Your copy passes 0% at 4,000 Hz, while the exchange still passes 58.6% there.
::::
:::

## And to every other tone

You have three points now, and the pattern is starting to show: each digital tone copies one analog frequency, and apart from 0 Hz, a higher one than itself. To find it for any tone f, put z at that tone’s point, \(e^{j\omega}\), where \(\omega = 2\pi f / 8000\) is the angle per sample from lesson 6. The fraction then comes out as j × tan(ω/2). (The tan of an angle is its sine divided by its cosine: the dot’s height over its left-right position.) The trick is to turn the top into an arrow minus its mirror, which stands upright, and the bottom into an arrow plus its mirror, which lies flat.

::: fold The three moves behind the tan
[[diagram:arrows]]

*Proof.*

::: steps
Multiply the top and the bottom of the fraction by \(e^{j\omega/2}\).
Why: the same factor above and below changes nothing, and it centers both on 0°.

\[ \frac{1 - e^{-j\omega}}{1 + e^{-j\omega}} = \frac{e^{j\omega/2} - e^{-j\omega/2}}{e^{j\omega/2} + e^{-j\omega/2}} \]
Why: multiplying arrows adds their angles, so ω/2 minus ω is minus ω/2.

\[ = \frac{2j\sin(\omega/2)}{2\cos(\omega/2)} = j\tan(\omega/2) \]
Why: an arrow minus its mirror points straight up, and an arrow plus its mirror lies flat (lesson 6).
:::

\(\blacksquare\)
:::

So the recipe says s = j × 16,000 tan(ω/2) at every tone on the circle. Set that equal to j × 2πF, write ω in hertz, and you get the analog frequency your copy looks up:

\[ F = \frac{8000}{\pi}\tan\!\left(\frac{\pi f}{8000}\right) \]

The number in front, 8,000 ÷ π, is 2,546.5. That was your answer at 2,000 Hz, because the tan there, at 45°, is 1. The formula also shows why the recipe uses twice the sampling rate. For a small angle in radians, tan x is almost x, so at low tones F is almost f. The constant was chosen so that the bottom of the ruler copies itself.

::: pencil
The technician measured 29.2% on your copy at 3,000 Hz. Which analog frequency did the copy look up? Check your answer with the manual’s gain formula.

:::: answer Check your answer
π × 3,000 ÷ 8,000 is 1.1781, and its tan is 2.4142. Then 2,546.5 × 2.4142 is 6,148 Hz. The manual’s formula at 6,148 Hz gives 29.2%, which is exactly what she measured.
::::
:::

Often you want to go the other way: here’s a frequency on the ruler, so where does it end up on the circle? Solve the same formula for f. You need arctan, which hands you the angle whose tan you give it.

::: formula
\[ f = \part{scale}{\frac{8000}{\pi}} \, \part{angle}{\arctan\!\big(\part{ratio}{\pi F / 8000}\big)} \]

```python
import math

F = 3400
ratio = <<ratio|math.pi * F / 8000>>
angle = <<angle|math.atan(ratio)>>
f = <<scale|8000 / math.pi>> * angle
print(round(f))
```

```text
2363
```

- ratio: Scale the analog frequency down to a small number.
  Here: π × 3,400 ÷ 8,000 is 1.3352.
- angle: Ask which angle, in radians, has that number as its tan.
  Here: about 0.928.
- scale: Turn the angle back into hertz.
  Here: 2,546.5 × 0.928 is 2,363.
- all: Where the analog frequency F lands among the digital tones. The exchange’s cutoff lands on 2,363 Hz.
:::

There’s your thousand hertz. Feed arctan a small number and you get nearly the same number back, but feed it bigger and bigger ones and the angle creeps toward a quarter turn without ever reaching it. So f creeps toward 4,000 Hz in the same way:

| analog F, Hz | lands on f, Hz |
|---|---|
| 500 | 494 |
| 1,000 | 953 |
| 2,000 | 1,695 |
| 3,400 | 2,363 |

This uneven squeeze of analog frequencies onto digital tones, gentle at the bottom and ever tighter toward 4,000 Hz, is called **warping**.

[[diagram:warping]]

::: fold How far the ruler gets squeezed, all the way out
[[diagram:arctan]]

| analog F, Hz | lands on f, Hz |
|---|---|
| 0 | 0 |
| 3,000 | 2,208 |
| 5,000 | 2,800 |
| 10,000 | 3,365 |
| 20,000 | 3,678 |
| 100,000 | 3,935 |
| 1,000,000 | 3,994 |

Everything from 10,000 Hz up to a million is packed into the 629 Hz between 3,365 and 3,994.
:::

Notice what the recipe never does. At any tone below 4,000 Hz, the digital filter works out the very same formula, with the very same s, as the prototype does at F. So **the bilinear transform never changes a gain, it only moves it to a new tone.** The delay part of the response, the phase, moves along with it. Every gain your copy has is one of the exchange’s gains. It’s just sitting in the wrong place.

Now drag a mark along the analog ruler yourself and watch where it lands. The ruler in the lab is drawn on a log scale, so that 10 Hz and 100,000 Hz fit on one line: each tick is ten times the one before, with 0 squeezed in at the far left. Two questions come first, both about a tone we haven’t worked out.

[[lab]]

## Aim before you squeeze

Once you know where each frequency is going to land, you can stop being surprised by it. You want your copy’s cutoff at 3,400 Hz, and whatever cutoff you give the recipe gets moved down. So give it one that’s higher, by exactly the right amount. Choosing the prototype’s cutoff like that, by running the warping formula backward from the digital tone you want, is called **prewarping**.

::: guess
The manual’s 3,400 Hz landed about a thousand hertz low. What cutoff should the prototype have, so that the copy’s cutoff lands on 3,400 Hz?
- About 4,400 Hz: That adds the lost thousand back. But the squeeze gets stronger higher up, and 4,400 Hz lands at only about 2,660.
- About 6,000 Hz: Closer, and still short. 6,000 Hz lands at about 2,980.
+ About 10,600 Hz: Yes, more than three times the cutoff you’re after.
:::

It’s the backward formula with your target in it:

::: formula
\[ F = \part{scale}{\frac{8000}{\pi}} \, \part{tangent}{\tan\!\big(\part{angle}{\pi \cdot 3400 / 8000}\big)} \]

```python
import math

target = 3400
angle = <<angle|math.pi * target / 8000>>
slope = <<tangent|math.tan(angle)>>
F = <<scale|8000 / math.pi>> * slope
print(round(F))
```

```text
10607
```

- angle: Take half the angle per sample of the tone you want.
  Here: π × 3,400 ÷ 8,000 is 1.3352.
- tangent: Take its tan. This close to a quarter turn, tan is large.
  Here: 4.1653.
- scale: Turn it into hertz on the ruler.
  Here: 2,546.5 × 4.1653 is 10,607.
- all: The analog frequency that lands on your target.
:::

[[diagram:prewarp]]

So you design an analog filter with its cutoff at 10,607 Hz, far above anything your line can carry, precisely so that it arrives at 3,400. It sounds absurd, and it’s only a number you feed to a formula. Nobody has to build that circuit.

::: /guess

## From one number to a program

A cutoff is still not something a chip can run, so let’s finish the job. Written with s, the exchange’s kind of filter looks like this, where \(\Omega_c\) is the cutoff counted in radians per second, 2π × the cutoff in hertz:

\[ H(s) = \frac{\Omega_c^2}{s^2 + \sqrt{2}\,\Omega_c\, s + \Omega_c^2} \]

The highest power of s is 2, which is the second order again. Now put in the prewarped cutoff, replace every s with the recipe’s fraction, and tidy up. What comes out is a fraction in z⁻¹, and lesson 6 taught you to read one of those as a program.

[[diagram:bilinear]]

The word *bilinear* is about that fraction you substituted: a straight-line expression in z⁻¹ divided by another one. Put a fraction like that into a fraction in s and you still get a fraction in z⁻¹, so the recipe always hands you something you can run. Here it is computing your five numbers:

```python
import math

K = 16000
W = K * math.tan(math.pi * 3400 / 8000)
A = K*K + math.sqrt(2)*W*K + W*W
b = W*W / A
a1 = 2 * (W*W - K*K) / A
a2 = (K*K - math.sqrt(2)*W*K + W*W) / A
print(f"{b:.4f} {2*b:.4f} {b:.4f}")
print(f"{a1:.4f} {a2:.4f}")
```

It prints:

```text
0.7157 1.4315 0.7157
1.3490 0.5140
```

The first line goes with the three newest inputs, and the second with the last two outputs, which are subtracted. Check 0 Hz with a pencil: feed in a constant 1, and the output settles where y = 2.8629 − 1.8630 y, which is y = 1.000. It passes whole.

This program has feedback, so it has poles, and lesson 6 warned you what a pole outside the circle does. These sit at a radius of 0.72, safely inside. (The script’s copy had its pair at 0.44.) Send in a click and you get an echo that flips about and dies.

[[diagram:echo]]

That isn’t luck. **The bilinear transform turns every stable analog filter into a stable digital one.** A circuit is stable when its ringing dies out after you tap it, and the recipe keeps that promise.

::: cauliflower
The three folds below are for when you want to see the insides: why s is allowed at all, how the five numbers come out, and why stability survives. The lab needs none of them.
:::

::: fold Where s comes from, and why H(s) is the manual’s formula
A capacitor passes a current proportional to how fast the voltage across it is changing. We take that from physics. Now let the voltage be a spinning arrow, turning F times a second. Its tip moves along a circle, so it moves a quarter turn ahead of where the arrow points, and its speed is 2πF times the arrow’s length. That is, its rate of change is j × 2πF times itself. So for one tone, “how fast it changes” is simply “multiply by s”, with s = j × 2πF. A coil does the same thing the other way round, with its voltage following how fast its current changes. A circuit of resistors, capacitors and coils then gives ordinary equations with s in them, and solving them gives a fraction in s.

[[diagram:two-radians]]

The turning is counted per second here, so it gets a capital omega, Ω = 2πF, to keep it apart from ω, the radians per sample.

For the exchange, write u = F / 3400, so that \(s = j\Omega_c u\). The bottom of H(s) becomes

\[ \Omega_c^2\left[(1 - u^2) + j\sqrt{2}\,u\right] \]

Its length squared is (1 − u²)² + 2u², which is 1 + u⁴. The √2 is exactly what makes the u² terms cancel. So the size of H is 1 over the square root of 1 + u⁴, the manual’s formula.

[[diagram:s-line]]
:::

::: fold The five numbers, by hand
Put s = K (1 − z⁻¹) / (1 + z⁻¹), with K = 16,000, into H(s), and multiply the top and bottom by (1 + z⁻¹)². The top becomes

\[ \Omega_c^2\,(1 + 2z^{-1} + z^{-2}) \]

and the bottom, collected by powers of z⁻¹, becomes

\[ \begin{aligned} & (K^2 + \sqrt{2}\,\Omega_c K + \Omega_c^2) \\ & {} + (2\Omega_c^2 - 2K^2)\,z^{-1} \\ & {} + (K^2 - \sqrt{2}\,\Omega_c K + \Omega_c^2)\,z^{-2} \end{aligned} \]

With \(\Omega_c = 2\pi \cdot 10{,}607\), and everything counted in billions, the top’s \(\Omega_c^2\) is 4.4415 and the three bottom numbers are 6.2055, 8.3711 and 3.1895. Divide everything by the first of them, and as a program it reads

\[ \begin{aligned} y[n] = {} & 0.7157\,x[n] + 1.4315\,x[n-1] \\ & {} + 0.7157\,x[n-2] \\ & {} - 1.3490\,y[n-1] - 0.5140\,y[n-2] \end{aligned} \]

The top, (1 + z⁻¹)², is zero at z = −1, and twice over. That’s a double zero on the far left of the circle, which is why any copy of this filter passes exactly 0% at 4,000 Hz.
:::

::: fold Why a stable circuit gives a stable program
[[diagram:zplane]]

**What we show.** An analog filter rings in shapes \(e^{st}\), one for each pole s, a value that makes the bottom of H(s) zero. With s = a + jb, that’s an arrow turning b radians a second whose length is \(e^{at}\). It dies out only if a is negative. Take a filter whose top has no higher power of s than its bottom, as here. If every analog pole has a negative a, then every digital pole has size below 1.

*Proof.*

::: steps
The digital bottom is zero where the recipe’s s is an analog pole: s = K (z − 1) / (z + 1).
Why: the digital formula is the analog one with that put in place of s.

Solving for z gives z = (K + s) / (K − s).
Why: multiply by z + 1 and collect z. And K − s isn’t 0, since a is negative.

So the size of z is the distance from s to the point −K, divided by the distance from s to the point +K.
Why: the size of K + s is how far s is from −K, and the size of K − s how far it is from K.

With a negative, s is nearer to −K than to +K, so the size of z is below 1.
Why: s is left of the line halfway between the two points.
:::

\(\blacksquare\)

For your prewarped filter the analog poles are at −47,125 ± 47,125j. The two distances are 56,477 and 78,772, and their ratio is 0.717.
:::

## Fix the real rack

So far you’ve copied the manual. But the technician went down to the basement again this morning and measured the exchange itself, and after all these years its capacitors have drifted. It’s the same kind of filter, with its 71% point moved a little, and that’s the filter your customers know.

The lab gives you her measurement and one knob, the cutoff of the analog prototype:

1. Say what you think the fix will cost.
2. Turn the knob until your copy passes 71% where the real rack does, within one percentage point.

[[lab-act2]]

::: broccoli
Stuck short of the target? Check which way you ran the formula. arctan tells you where a frequency lands. You want to know what has to go in so that it lands *there*.
:::

## So does it sound the same now?

That’s what your boss will ask, so let’s have the answer ready. Here are the exchange, the script’s copy and the prewarped copy on one set of axes, using the manual’s 3,400 Hz.

[[diagram:overlay]]

Not quite the same. Your new copy agrees with the exchange at 0 Hz and at the cutoff. In between it passes a little more, never by more than 1.6 dB, which is a factor of about 1.2 in gain, with the widest gap near 3,030 Hz. Above the cutoff it passes less, down to nothing at 4,000 Hz, and that stretch is the margin lesson 10 left empty. The reason it’s flatter is that the prototype’s whole nearly flat stretch, up to 10,607 Hz, has been squeezed in below 3,400.

[[diagram:squeezed-prototype]]

::: fold The prewarped copy, tone by tone
| tone, Hz | exchange | copy |
|---|---|---|
| 1,000 | 99.6% | 100.0% |
| 2,000 | 94.5% | 99.8% |
| 3,000 | 78.9% | 94.8% |
| 3,400 | 70.7% | 70.7% |
| 3,800 | 62.5% | 10.7% |
| 4,000 | 58.6% | 0% |
:::

You could pin a different tone. Say you wanted 3,000 Hz to be exact. That tone copies 6,148 Hz, and the exchange’s gain depends only on frequency ÷ cutoff, so the prototype’s cutoff has to satisfy 6,148 ÷ cutoff = 3,000 ÷ 3,400. That gives about 6,970 Hz. Now 3,000 Hz is perfect, but the copy’s own cutoff has slid to 3,108 Hz, and at 3,400 Hz only 40% gets through. The cutoff is the better tone to pin, because it’s what defines this filter, it’s what the manual promises and it’s what gets measured.

::: questions
**So is there no way to match the exchange everywhere?** Not by moving this one cutoff. It gives you one number to choose, so you can choose one tone to get exactly right. A digital filter designed with more numbers could follow the curve more closely, at the price of more work for every sample.
:::

## Recap

::: recap
- An **analog filter** works on a smooth voltage with no samples, and has a response at every frequency from 0 to infinity. The one you copy is the **analog prototype**.
- The **bilinear transform** replaces s with 16,000 (1 − z⁻¹) / (1 + z⁻¹). It never changes a gain, only moves it, and a stable filter stays stable.
- **Warping:** the tone f copies the analog frequency F = (8,000/π) tan(πf/8,000). Low tones barely move, and infinity lands on 4,000 Hz.
- **Prewarping:** run that formula from the tone you care about, and give the prototype its cutoff there. It pins that one tone, not the whole curve.
:::

## Before you go on, take a guess

::: fold A prototype passes 29.2% at 6,148 Hz. At which tone does its digital copy pass 29.2%?
At 3,000 Hz, the tone that 6,148 Hz lands on. That holds for any analog filter you put through the recipe.
:::

::: fold You copy an analog high-pass, which lets the very highest frequencies through whole. What does the copy do at 4,000 Hz?
It passes 100%. 4,000 Hz copies the infinite end of the ruler, whatever the filter does there.
:::

::: fold Someone wraps the ruler instead of bending it. Where does 7,000 Hz end up?
At 1,000 Hz, its alias: 8,000 − 7,000. Bent once by the recipe, it would get a spot of its own near 3,110 Hz.
:::

## Can you spot the bug?

A colleague prewarps correctly, gets 10,607 Hz, and then writes the recipe with `K = 8000`, “the sampling rate”. This is where her cutoff ends up:

```python
import math

def lands(F, K):
    angle = math.atan(2 * math.pi * F / K)
    return 8000 / math.pi * angle

print(round(lands(10606.85, 8000)))
```

::: fold Show me
It prints 3696 instead of 3400. The recipe’s constant is twice the sampling rate, 16,000, and the backward formula assumes it. Prewarping and substituting have to use the same constant, or you aim with one ruler and shoot with another. With `lands(10606.85, 16000)` you get 3400.
:::

## Your turn

1. Which analog frequency does your copy look up at 1,000 Hz?
2. Where does an analog 8,000 Hz land?
3. Run the file you start with, from the top of this page. It’s the script’s copy, dull cutoff and all. Change one line until it says done.

::: fold Check your answers
**The first one.** 2,546.5 × tan(π ÷ 8) is 1,055 Hz, barely above 1,000.

**The second one.** 2,546.5 × arctan(π) is 3,215 Hz. That analog tone is as high as the sampling rate itself, and it still lands well short of 4,000 Hz.

**The file.** `cutoff` has to be the prewarped one. The finished file works it out from 3,400.
:::

::: fold Build it: a one-capacitor low-pass of your own
The whole method, for the exchange’s kind of filter:

```
function copy(target):
    K = 16000
    F = 8000/pi * tan(pi * target/8000)
    W = 2 * pi * F
    put s = K(1 - 1/z)/(1 + 1/z) into H(s)
    divide by the first bottom number
    return 3 input and 2 feedback numbers
```

Running it costs five multiplications and four additions for each sample.

Now try it on the simplest low-pass there is, one capacitor and one resistor, H(s) = W / (s + W). Put its cutoff on 1,000 Hz. What are your numbers?

The answer: the prewarped cutoff is 1,055 Hz, and the program is y[n] = 0.2929 (x[n] + x[n−1]) + 0.4142 y[n−1]. At 1,000 Hz it passes 70.7%.
:::

## Next on the line

Your line sounds like the old exchange where it counts, and the basement can finally be cleared out. It turns out the exchange was doing one more job that nobody wrote down. When a customer calls support and hears “press 1 for billing”, something has to work out which key they pressed, and that something was down there too.

Now your line has to do it. It never sees a key, only the samples of a short beep, which is really two tones at once. You could build a little filter for every tone a key can make. But is there a way to take a few hundred samples and simply ask them which tones are inside?
