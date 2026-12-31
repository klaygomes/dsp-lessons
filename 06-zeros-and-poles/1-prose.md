# The Whine on Line Two

## A note that never stops

There’s a thin, high whine on your line. It’s there while people talk, and it’s there while they don’t. One of your customers tunes pianos, so you even get to know which note it is: “Somewhere between the top B and the top C.”

Your meter agrees. It says 4,000 Hz, which is indeed [between those two keys](https://en.wikipedia.org/wiki/Piano_key_frequencies). Remember the faulty chip at the end of lesson 5, ticking away at the limit? Here it is. It adds its own little tick to the samples, somewhere inside the line. No microphone ever heard it and no sampler ever picked it up, so the filter in front of the sampler can’t touch it.

And line two has a whine of its own, exactly one octave lower. That’s 2,000 Hz, right in the middle of the voice.

Both whines are already mixed into your numbers, together with everything the callers say, and you can’t get at the chip itself. So can a few lines of code take one tone out of a list of numbers, and leave the rest alone?

## The laziest filter in the world

Start with the easy one, at 4,000 Hz. What does it look like in the list? You know from lesson 4 that a 4,000 Hz dot turns half a turn per sample, so its samples can only flip: up, down, up, down, all the same size. The voice is added on top, and a filter that keeps both of lesson 1’s promises treats each tone as if it were alone. So let’s watch the whine alone, at size 1.

Here’s the laziest thing you could try. Give out the average of each sample and the one before it, like the smoother from lesson 1.

```
out[n] = (x[n] + x[n - 1]) / 2
```

::: guess
The whine goes through that line. What’s left of it?
- About half: There’s a divide by 2 in there, all right. But look at which two numbers you’re adding first.
+ Nothing at all: Yes. Every pair is one up and one down.
- All of it, half a sample late: A slow tone does nearly that. This one is as fast as tones get.
---

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| whine in | +1 | −1 | +1 | −1 | +1 | −1 | +1 | −1 |
| out |  | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

Every average is zero. Each sample is cancelled exactly by its neighbor. One line of code, and the whine is gone.

[[diagram:average]]

And that empty box at n = 0? The program asks for a sample from before the call. We’ll do what lesson 2 did, and take it that before n = 0 there’s silence. So the first output is (1 + 0) / 2 = 0.5, one lonely sample of whine that sneaks through.

:::

::: /guess

One habit before we go on. At the very start of a call, a filter that reaches back finds nothing real to reach for, so its first output or two can be odd. So judge a filter once it has **settled**, past that rough start.

Now the other half of the job, the voice. Anybody can get rid of a whine by unplugging the cable, so see what this rule does to everything else. The dullest sound there is, a constant 1, 1, 1, comes out as 1, 1, 1: nothing lost. A voice tone at 500 Hz moves slowly, so neighbors are nearly equal:

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| in | 1.00 | 0.92 | 0.71 | 0.38 | 0.00 | −0.38 | −0.71 | −0.92 | −1.00 |
| out |  | 0.96 | 0.82 | 0.54 | 0.19 | −0.19 | −0.54 | −0.82 | −0.96 |

Same tone, a touch smaller, running half a sample late.

You’ve been saying “filter” since lesson 4, and now you’re writing them, so let’s pin it down. A **filter** is a rule that builds each output sample from input samples, and with feedback also from its own earlier outputs. (Feedback comes later today.) Lesson 5’s weighted sums were filters, and so is this one: a convolution with the impulse response ½, ½.

How much of a tone a filter **passes** is its gain from lesson 3, as a percentage. A tone that gets out at 0% is **removed**.

## Why it works: a point halfway

Why is such a lazy rule so choosy? You already own the picture that answers it: lesson 3’s tone as a wheel. A dot turns counter-clockwise, 360° × tone ÷ 8,000 per sample, and the sample is its left-right position. That’s 45° for every 1,000 Hz.

[[diagram:wheel]]

Now look at what the filter adds up: the fresh dot, and the copy that’s one sample old. Older is clockwise, so the old one sits one step behind. Halve their sum, and you’ve found the point exactly **halfway between the two dots**.

For the whine, the two dots sit on opposite sides of the wheel, and halfway between them is the center. Nothing. A 500 Hz dot turns only 22.5° per sample, so the two dots are close neighbors, and their halfway point is barely inside the rim.

[[diagram:midpoint]]

So the average gives you back the same wheel, a bit smaller (0.98 of the radius) and turned back by half a step (11.25°). That’s the gain and the phase, read straight off a picture: 98% passes, half a sample late. The average’s true top at 500 Hz falls between two samples, like the smoother’s in lesson 1. It *is* lesson 1’s smoother, with a new job.

Now you try it at every other pitch. The lab draws each tone’s two dots, their midpoint, and a curve of how much passes. It wants a guess from you first.

[[lab]]

## Every tone on one wheel

The curve starts at 100%, is still at 92% at 1,000 Hz, then sags, and finally dives to nothing at 4,000 Hz. You can get that whole curve from a single picture, and the picture is worth meeting slowly, because it’ll be with you for the rest of the course.

So far each tone has had a wheel to itself. Take one wheel of radius 1, and give every tone one point on it: the spot its dot reaches after one sample, starting from the right. 0 Hz doesn’t move, so it stays at the right. 2,000 Hz turns a quarter, so it lives at the top. 4,000 Hz turns half, so it lives at the far left. Every tone your line can carry has its own address on the top half. This wheel is called the **unit circle**.

[[diagram:unit-circle]]

Put your finger where 1,000 Hz lives. It turns 45° per sample, so it sits halfway between the start and the top. Every tone has a seat like that. The bottom half stays empty for now, though you’ll need it sooner than you’d think.

## The point where nothing gets out

Back to the average. One spot on the circle is special: the far left, where the filter’s output is nothing at all. A point like that is called a **zero** of the filter. And it doesn’t only decide the fate of the tone that lives there. It decides them all.

**How much of a tone passes is its distance to the zero, compared with the same distance for 0 Hz.**

Distance means the straight line, cutting across the inside of the circle like a shortcut across a lawn. 0 Hz is at the far right, 2 away from the zero, so every tone is measured against 2.

[[diagram:zero]]

Try it. 4,000 Hz lives *on* the zero: distance 0, nothing passes. 2,000 Hz is one unit over and one unit up from it, so by Pythagoras the distance is √2 ≈ 1.41, and √2 ÷ 2 is the 71% you saw in the lab. 500 Hz is 1.96 away, and 1.96 ÷ 2 is the 98%. A tone on a zero is removed, a tone near a zero is weakened, a tone far away sails through.

Why on earth would *distance* know anything about sound? It’s a fair thing to be suspicious of, and you’ll see it proved in a few screens.

First you ship the average, because people are waiting. The 4,000 Hz tickets stop. A couple of callers say line one sounds “a bit muffled, but much better”, and the rule tells you why: it keeps only 56% at 2,500 Hz and 38% at 3,000 Hz. The top of the voice got a haircut. They can live with it for now, and you write it on a sticky note.

Now line two, and its 2,000 Hz whine. The average passes 71% of it, which is to say hardly any help. You need a zero somewhere else: at the top of the circle, where 2,000 Hz lives. On the wheel, that dot turns a quarter turn per sample, so *two* samples make a half turn. Every sample sits opposite the one **two** steps back:

```
out[n] = (x[n] + x[n - 2]) / 2
```

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| whine in | 1 | 0 | −1 | 0 | 1 | 0 | −1 | 0 |
| out |  |  | 0 | 0 | 0 | 0 | 0 | 0 |

Gone, once it has settled. (This time the first two outputs have nothing two steps back.) The same trick, reaching one sample further.

If the distance story is true, this filter has a zero at the top of the circle. To go and check, you need a way to *name* that point, so that you can do arithmetic with it.

## A quarter turn called j

Think of the number 1 as an arrow from the center of the wheel to the right-hand edge. Now invent a number called **j** that means “a quarter turn counter-clockwise”. 1 times j is the arrow pointing straight up, so the top of the circle is called j. Times j again, another quarter turn, and the arrow points left. That’s −1. (If you opened the proof in lesson 3, it’s the same j.)

So j × j = −1. No ordinary number does that, which is why mathematicians call it “the imaginary unit”. That makes it sound much scarier than it is. Here it’s a quarter turn, and two quarter turns make a flip.

[[diagram:j-turn]]

With j you can name any point on the flat plane around the wheel: *how far right, plus j times how far up*. The top is j, the bottom is −j, and the point on the rim halfway between the right side and the top is 0.71 + 0.71j. Adding two points adds their right parts and their up parts, which is lesson 3’s arrows, tip to tail.

Multiplying is where the fun is. You do it like ordinary algebra, and every time j × j turns up, you write −1. Try the point at 45° times itself, with 0.71 standing for 0.7071:

\[ \begin{aligned} &(0.71 + 0.71j)(0.71 + 0.71j) \\ &= 0.5 + 0.5j + 0.5j + 0.5\,j^2 \\ &= 0.5 + j - 0.5 = j \end{aligned} \]

You started at 45° and landed at 90°. The angles added! Try 0.9j times 0.9j: that’s 0.81 × j × j, which is −0.81. Two arrows of length 0.9 at 90° made one of length 0.81 at 180°.

**Multiply two points, and their sizes multiply while their angles add.** (A point’s size is its distance from the center.) Division undoes it: sizes divide, angles subtract.

[[diagram:multiply]]

Now cash it in. At 2,000 Hz the dot turns a quarter turn per sample, so “one sample later” is simply “times j”. Two samples later is times j times j, which is times −1. So wherever the dot is now, two samples ago it was exactly opposite, and x[n] + x[n − 2] comes to 0. You’ve just proved that line two’s filter works, for every sample once it has settled, without filling in a single table.

::: cauliflower
Two examples aren’t a proof. The real one is three lines, behind the next line, and it uses nothing but lesson 3’s kind of identity.
:::

::: fold Why sizes multiply and angles add, for any two points
A point of size r at angle α is \(r(\cos\alpha + j\sin\alpha)\): its right part plus j times its up part. Take a second one, of size s at angle β.

*Proof.*

::: steps
Multiply them out, and replace \(j^2\) by −1:
\[ \begin{aligned} rs\,\big[\,&\cos\alpha\cos\beta - \sin\alpha\sin\beta \\ +\; &j(\sin\alpha\cos\beta + \cos\alpha\sin\beta)\big] \end{aligned} \]
Why: ordinary algebra, plus the one new rule for j.

The two brackets of sines and cosines are old friends:
\[ rs\,\big[\cos(\alpha+\beta) + j\sin(\alpha+\beta)\big]. \]
Why: these are the [angle sum identities](https://en.wikipedia.org/wiki/List_of_trigonometric_identities#Angle_sum_and_difference_identities).
:::

That’s the point of size \(rs\) at angle \(\alpha + \beta\). \(\blacksquare\)
:::

::: questions
**Is j “real”? Does my chip need to believe in it?** Your filters never send a j down the line. The samples are ordinary numbers, and so are the weights. j is scratch paper for working out what a filter will do, the way you might use two coordinates to work out where a ball lands.

**My math teacher called it i.** Same thing. Engineers already spend the letter i on electric current, so they took the next one.
:::

## A filter in one number

At 2,000 Hz, “one sample ago” turned out to be a simple turn. What about a tone that isn’t so tidy? Take 500 Hz, which turns 22.5° per sample. At n = 1 its dot is the point 0.924 + 0.383j, and one sample ago it was at the start, the point 1.

To get from now back to then, turn 22.5° clockwise. Turning is multiplying, so multiply by the point 22.5° *below* the start, 0.924 − 0.383j. Once is luck, so try it three times:

| at sample | dot now | × (0.924 − 0.383j) |
|---|---|---|
| 1 | 0.924 + 0.383j | 1 |
| 2 | 0.707 + 0.707j | 0.924 + 0.383j |
| 3 | 0.383 + 0.924j | 0.707 + 0.707j |

Each answer is the dot of one sample earlier, and the first of them is the start, 1. (The numbers are rounded, so a last digit may be off by one.) **“One sample ago” is the same small turn back, every time.**

Now watch what that does to the average. It takes the dot now, adds the dot before, and halves. The dot before is the dot now, times the turn back, so the dot can step outside the brackets:

\[ \begin{aligned} &\tfrac{1}{2}\big(\text{dot} + \text{dot} \times (0.924 - 0.383j)\big) \\ &= \text{dot} \times (0.962 - 0.191j) \end{aligned} \]

Stop and look at that. For this tone, the whole program is **one multiplication by one fixed point**. Its size is √(0.962² + 0.191²) = 0.98, and it sits 11.25° clockwise. That’s your midpoint: 98% passes, half a sample late. Check it against the 500 Hz table. At n = 1, the left-right part of the product is 0.924 × 0.962 + 0.383 × 0.191 = 0.962, and the table says 0.96.

Now the names. Call the turn that one sample makes **z**. For 500 Hz, z = 0.924 + 0.383j, the tone’s own address on the circle. Turning back the same amount is dividing by z, written \(z^{-1}\), and that’s your 0.924 − 0.383j. After n samples the dot has been turned n times, so it is \(z^n\). The copy that’s one sample old is

\[ z^{n-1} = z^{-1} \times z^n \]

Read it aloud: “the old copy is the fresh dot, times z to the minus one.” This little line is the key to the whole day: **in a filter, every “one sample ago” becomes a factor \(z^{-1}\).**

[[diagram:delay]]

So the average, fed any tone at all, goes like this:

\[ \tfrac{1}{2}\big(z^n + z^{-1}z^n\big) = \underbrace{\tfrac{1}{2}\big(1 + z^{-1}\big)}_{H(z)} \times z^n \]

The same dot comes out, multiplied by one point that doesn’t depend on n. That point is the filter’s **system function**, **H(z)**: the number a tone \(z^n\) is multiplied by when it passes through the filter. At 500 Hz it’s your 0.962 − 0.191j. Multiplying scales and turns, so the size of H(z) is the gain, and its angle says how far the output dot is turned. Clockwise is lesson 3’s phase.

A tone is removed when H(z) = 0. For the average, \(1 + z^{-1} = 0\) means \(z = -1\), the far left. And your two-back filter?

\[ H(z) = \tfrac{1}{2}\big(1 + z^{-2}\big) = 0 \quad\text{when}\quad z^2 = -1 \]

z = j does it, as you found a moment ago. There’s your zero at the top. But a quarter turn the *other* way does it too: z = −j, at the bottom of the circle. You didn’t order that one.

Let the computer check your 500 Hz. There’s one catch: Python doesn’t take angles in degrees, and neither do most people who write filters. They use **radians**, like the `math.radians` in lesson 3’s program. Radians measure a turn by how far you walk along the rim of a wheel of radius 1. All the way round is a walk of 2π, about 6.28. So a full turn is 2π, half a turn is π, and a quarter is π/2. (More on [radians](https://en.wikipedia.org/wiki/Radian).)

[[diagram:radians]]

A tone’s turn per sample, in radians, gets the Greek letter ω (omega):

\[ \omega = 2\pi \times \frac{\text{tone}}{8000} \]

It’s your 360° × tone ÷ 8,000 with 2π in place of 360°. So π means 4,000 Hz, π/2 means 2,000 Hz, and our 500 Hz is π/8. In Python, `cmath.rect(1, w)` is the point of size 1 at angle w:

```python
import cmath, math
w = 2 * math.pi * 500 / 8000
z = cmath.rect(1, w)
H = (1 + 1 / z) / 2
print(abs(H), math.degrees(cmath.phase(H)))
```

It prints 0.981 and −11.25 (and a long tail of digits). Your arithmetic, confirmed.

And now the distance rule, as promised. Write |a| for the size of a. Then |a − b| is the distance from the point b to the point a, the length of the arrow between them. For the average, with z on the circle:

\[ \Big|\tfrac{1}{2}\big(1 + z^{-1}\big)\Big| = \Big|\frac{z + 1}{2z}\Big| = \frac{|z - (-1)|}{2} \]

The sizes of a product multiply, and z has size 1, so \(|2z| = 2\). What’s left on top is literally the distance from your tone to the zero. No magic: it’s the same formula, read as a picture.

::: fold The distance rule for any filter, not only the average
A filter with finitely many weights has an H(z) that is a fraction, and the [fundamental theorem of algebra](https://en.wikipedia.org/wiki/Fundamental_theorem_of_algebra) lets you split its top and bottom into factors:

\[ H(z) = g\,\frac{(1 - q_1 z^{-1})(1 - q_2 z^{-1})\cdots}{(1 - p_1 z^{-1})(1 - p_2 z^{-1})\cdots} \]

Here g is a fixed number, each q is a point where the top vanishes, and each p a point where the bottom does. (If the first weight of the top is 0, there’s also a plain delay in front, which only turns and never scales.)

*Proof.*

::: steps
Look at one factor:
\[ 1 - q z^{-1} = \frac{z - q}{z}. \]
Why: put both terms over z.

On the unit circle its size is
\[ \big|1 - q z^{-1}\big| = |z - q|. \]
Why: sizes divide, and |z| = 1.

So the size of H is |g| times all the distances to the q’s, divided by all the distances to the p’s.
Why: sizes multiply and divide.

Divide by the same expression at z = 1, which is 0 Hz, and g cancels.
Why: it’s the same number top and bottom.
:::

That’s the rule, for every filter of this kind, as long as neither a q nor a p sits at 0 Hz, and no p sits at your tone. It’s a tone’s *gain* when, on top of that, every p is inside the circle, so that the output settles, and when the volume is set to give 100% at 0 Hz. \(\blacksquare\)

The average, written with z’s as \((z + 1) / 2z\), also has a p at the very center. The center is 1 away from every tone, so it changes nothing.

The books call this whole business the z-transform. The one this course follows is Oppenheim and Schafer, *Discrete-Time Signal Processing* (1989), and this is its chapter 4.
:::

## The arrow nobody ordered

So why did the two-back filter come with a second zero at the bottom?

Look at what you actually fed it. The turning dot has an up-down part, and a sample on your line doesn’t: it’s one ordinary number, the left-right part.

Before we fix that, one spelling, because every book uses it. The point at angle θ, which is cos θ to the right and sin θ up, is written

\[ e^{j\theta} = \cos\theta + j\sin\theta \]

So \(z = e^{j\omega}\), and your turning dot is

\[ z^n = e^{j\omega n} \]

Why write a point as a power? Because multiplying points *adds* their angles, so \(e^{j\alpha} \times e^{j\beta} = e^{j(\alpha + \beta)}\), exactly the way exponents add. The spelling can’t lead your algebra astray.

::: fold And why the number e, of all numbers?
You may have met e as the number that \((1 + x/N)^N\) creeps toward, with x = 1, as N grows: interest paid in ever smaller slices. With any ordinary x, that expression creeps toward \(e^x\). So what should \(e^{j\theta}\) mean? Put jθ in for x and see.

Each factor \(1 + j\theta/N\) is the point 1 nudged a little way up. The step goes straight up instead of along the rim, but when it’s this short, the two are nearly the same. So it’s a turn of almost exactly θ/N radians. The step also makes the size a tiny bit bigger than 1, by about \(\theta^2/2N^2\). Do it N times, and the turns add up to θ. The sizes stay harmless: N of those tiny bits come to about \(\theta^2/2N\), and that goes to 0 as N grows. You land on the circle, at angle θ.

```python
N = 1_000_000
print((1 + 1j / N) ** N)
```

It prints, very nearly, 0.5403 + 0.8415j, and those are cos 1 and sin 1. This only works with the angle in radians. The full story is [Euler’s formula](https://en.wikipedia.org/wiki/Euler%27s_formula).
:::

[[diagram:spinning-arrow]]

Now, to keep only the left-right part, call in a second arrow, \(e^{-j\omega n}\), turning just as fast but clockwise. It’s the first one’s reflection across the horizontal line, lesson 4’s backwards dot with the same shadow. Give each arrow half size, and add them. Up and down cancel, left and right add:

\[ \cos(\omega n) = \tfrac{1}{2}e^{j\omega n} + \tfrac{1}{2}e^{-j\omega n} \]

At 1,000 Hz, one sample in: half of 0.71 + 0.71j, plus half of 0.71 − 0.71j, is 0.71. That’s the sample. **A real tone is two half-size arrows turning opposite ways.** The clockwise one is called the **mirror arrow**, and the bottom half of the circle is where all the mirror arrows live. That’s who the bottom half was waiting for.

[[diagram:mirror-arrow]]

A filter is linear, so it takes each arrow separately and multiplies it by H at that arrow’s own address. A zero on the top arrow alone would remove half of your tone and leave the other half spinning. To remove a real tone, you need a zero for each arrow: a **zero pair**.

With ordinary numbers as weights, you get the pair for free. That’s why j and −j showed up together. Only 0 Hz and 4,000 Hz get by with a single zero, since they sit on the horizontal line and each is its own mirror. The average had it easy.

::: fold Why the gain of a real tone is the size of H
Let the weights be ordinary numbers, and let \(z = e^{j\omega}\).

*Proof.*

::: steps
At the mirror address, H gives the mirror answer: \(H(e^{-j\omega})\) is \(H(e^{j\omega})\) with the sign of its j part flipped.
Why: flipping the sign of every j turns z into the mirror point and leaves the weights alone, and sums, products and fractions all survive the flip.

Write \(H(e^{j\omega})\) as size G at angle α. The tone \(\cos(\omega n + \theta)\) is the two arrows \(\tfrac12 e^{\pm j(\omega n + \theta)}\), and they come out as \(\tfrac{G}{2} e^{\pm j(\omega n + \theta + \alpha)}\).
Why: sizes multiply and angles add, and each arrow is scaled by its own H.

Add them:
\[ G\cos(\omega n + \theta + \alpha). \]
Why: the same cancelling of up and down as before.
:::

So the gain is the size of H, and the phase is its angle, counted clockwise. It’s lesson 3’s recipe of arrows in one line. \(\blacksquare\)
:::

## Like talking through a sock

You send the two-back filter out to line two. The whine is gone, once settled, and for about an hour you feel like a genius. Then: “Everybody sounds like they’re talking through a sock.”

The average had only trimmed the top of the voice. This one bites into the middle. A zero doesn’t stop at the tone it sits on. It drags down the whole neighborhood, and the neighborhood of 2,000 Hz is where the crisp edges of consonants hang out.

::: pencil
How much of 1,500 Hz survives? Its address is about 0.38 right and 0.92 up, and the zeros are at j and −j. Find both distances with Pythagoras, multiply them, and compare with the same product for 0 Hz.

:::: answer Check your answer
To j: \(\sqrt{0.38^2 + 0.08^2} = 0.39\). To −j: \(\sqrt{0.38^2 + 1.92^2} = 1.96\). The product is about 0.76. From 0 Hz both zeros are 1.41 away, a product of 2. So 1,500 Hz keeps 0.76 ÷ 2, only 38%.

[[diagram:dull]]
::::
:::

With more than one zero, you **multiply all the distances**, and compare with the same product for 0 Hz. That’s the distance rule for any filter: H has one factor for each zero.

The next whine could turn up anywhere, so let’s get the general recipe. To put a zero on any point q, use the factor \(1 - q z^{-1}\): at z = q it’s 1 − 1 = 0. A pair at the angle θ and its mirror, multiplied out, is

\[ \begin{aligned} &\big(1 - e^{j\theta} z^{-1}\big)\big(1 - e^{-j\theta} z^{-1}\big) \\ &= 1 - 2\cos\theta\; z^{-1} + z^{-2} \end{aligned} \]

(The two middle terms are the two mirror arrows again, adding up to 2 cos θ. In the last one the angles cancel, which leaves a plain 1.) Read each \(z^{-1}\) as “one sample ago”, and it’s a program:

```
out[n] = x[n]
         - 2 * cos(theta) * x[n - 1]
         + x[n - 2]
```

[[diagram:zero-pair]]

At θ = π/2 the middle weight is 0, and you’re back to x[n] + x[n − 2], your two-back filter without its ½. That ½ only set the volume.

So zeros can remove any tone you like. They just can’t do it *politely*. You need something that stands next to a zero and pushes the neighbors back up.

## A filter that listens to itself

So far every filter has looked only at its input. Now let one look at its own past output as well. That’s called **feedback**:

```
out[n] = 0.905 * (x[n] + x[n - 2])
         - 0.81 * out[n - 2]
```

There are two odd numbers in there. The 0.81 is 0.9 × 0.9, and the 0.905 sets the volume. Both will explain themselves shortly.

Feedback needs two more words about the start. With feedback, a trace of the start stays in the loop, smaller and smaller. So *settled* now means that it has become too small to matter, and that can take a while: about 50 samples for this filter.

And where does the loop begin? To compute `out[0]`, the program asks for `out[−2]`. We say the filter **starts at rest**: every input and every output before n = 0 is 0.

[[diagram:feedback]]

What does it do to a tone? Same move as before. Put in \(x[n] = z^n\), and look for an output of the form \(H(z)\,z^n\). Each “two ago” costs a \(z^{-2}\):

\[ \begin{aligned} H(z)\,z^n = {} & 0.905\,\big(1 + z^{-2}\big)\,z^n \\ & - 0.81\,z^{-2}\,H(z)\,z^n \end{aligned} \]

Divide by \(z^n\), bring the two H(z)’s to one side, and out it comes:

::: formula
\[ H(z) = \part{fraction}{\frac{\part{top}{0.905\,(1 + \part{ago}{z^{-2}})}}{\part{bottom}{1 + 0.81\,\part{ago}{z^{-2}}}}} \]

```python
import cmath, math

w = 2 * math.pi * 500 / 8000
z = cmath.rect(1, w)

top = <<top|0.905 * (1 + <<ago|z**-2>>)>>
bottom = <<bottom|1 + 0.81 * <<ago|z**-2>>>>
H = <<fraction|top / bottom>>
print(round(abs(H), 3))
```

```text
0.999
```

- ago: “Two samples ago”, for this tone: the turn back, done twice. It shows up once above and once below.
  Here: 500 Hz turns 22.5° per sample, so this is a turn of 45° clockwise.
- top: The input side of the program: the sample now plus the one two back, times the volume.
- bottom: The feedback side of the program.
- fraction: Divide the two, and you have the one number that this tone gets multiplied by. Its size is the gain.
  Here: 0.999, so 500 Hz passes almost untouched.
- all: The input side goes on top and the feedback side underneath. You can read a filter’s program straight off its H(z), and the other way round.
:::

The input side of the program is on top, as before. The feedback side is new, and it sits **underneath**. (The minus in the program is a plus down there, because the term crossed the equals sign.)

::: fold Does the program’s output really go there?
Finding a solution of the rule isn’t the same as showing that a program which starts at rest ends up on it. Here’s the gap, closed, for a filter that reaches back two samples.

*Proof.* Feed \(z^n\) from n = 0, and let \(d[n] = y[n] - H(z)\,z^n\) be what separates the program from the solution.

::: steps
From n = 2 on, d obeys the filter’s feedback side with no input at all: \(d[n] = -a_1 d[n-1] - a_2 d[n-2]\).
Why: both y and \(H(z)z^n\) obey the whole rule there, so the input cancels when you subtract.

No feedback, \(a_1 = a_2 = 0\): d is 0 from n = 2 on.
Why: then every output is exact as soon as each term has a real sample.

One pole \(p\), as in line one’s filter (\(a_2 = 0\), \(p = -a_1\)): \(d[n] = d[1]\,p^{n-1}\).
Why: each leftover is p times the one before.

Two different poles \(p\) and \(q\), a mirror pair or two points on the horizontal line: \(d[n] = c_1 p^n + c_2 q^n\).
Why: both \(p^n\) and \(q^n\) obey the leftover rule, since a pole solves \(p^2 + a_1 p + a_2 = 0\). Two samples in a row fix all the rest (lesson 1’s dominoes), and with \(p \ne q\) two numbers \(c_1, c_2\) can match any two samples.

One pole twice, \(p = q\): \(d[n] = (c_1 + c_2 n)\,p^n\).
Why: \(n p^n\) obeys the rule too, because \(2p\,(n-1)p^{n-1} - p^2 (n-2) p^{n-2} = n p^n\), and again two numbers match two samples.
:::

If every pole has size below 1, each of these shrinks to nothing. That includes \(n p^n\): from some n on, each step multiplies its size by \(\frac{n+1}{n}|p|\), which stays below a fixed number smaller than 1. So the output settles on \(H(z)z^n\). With a pole of size 1 or more, it needn’t, and then there’s no gain to speak of. A real tone is the left-right part of \(z^n\), and since the weights are ordinary numbers, the same holds for it. \(\blacksquare\)
:::

For filters that reach back further, the idea is the same with more poles, and the general statement is [BIBO stability](https://en.wikipedia.org/wiki/BIBO_stability).

So far z has always been a tone’s address, a point on the rim. But H(z) is only arithmetic, so you may feed it *any* point of the flat plane, inside the rim or outside it. No tone lives there, so why bother? Because the points where the top or the bottom of a fraction turns into 0 shape the whole thing, the rim included, and they needn’t be on the rim.

Where is the bottom of that fraction zero? When \(z^2 = -0.81\), so at z = 0.9j and z = −0.9j: straight up and straight down, but only 0.9 of the way to the rim. Such a point, where the bottom of H(z) is zero, is called a **pole**. A zero makes you multiply by nearly nothing when you’re close. A pole makes you *divide* by nearly nothing, so the response shoots up. And its distance from the center is called its **radius**.

The top and the bottom both split into factors, one for each point:

\[ H(z) = 0.905 \cdot \frac{(z - j)(z + j)}{(z - 0.9j)(z + 0.9j)} \]

Each factor’s size is a distance, so the rule grows one line:

**Multiply the distances to the zeros, divide by the distances to the poles, and compare with the same number for 0 Hz.**

And the 0.905? From 0 Hz, the zero distances multiply to 2 and the pole distances to 1.81. So 0.905 × 2 ÷ 1.81 is exactly 1: it makes 0 Hz come out at 100%, and then the rule’s number *is* the gain.

Here’s a picture of the whole thing. Imagine the size of H as a landscape over the flat plane. Every zero is a pit, every pole a tall spike, and the tones are hikers who never leave the path around the rim.

[[diagram:z-plane]]

Now you can walk it with your own hand. On this test bench a stylus rides the top half of the circle as the tone, with one cord to the zero at 2,000 Hz and one to the pole. Drag the tone, slide the pole in and out along its radius r, and watch the gauge.

[[machine]]

Here’s the trick, and it’s a lovely one. From far away, a zero and the pole beside it look like they’re in the same place. So a distant tone’s two distances are almost equal, and they nearly cancel out of the fraction. Only a tone that comes close can tell them apart.

At 1,500 Hz the zero is 0.39 away and the pole 0.38. The pair at the bottom cancels in the same way, and 1,500 Hz now keeps **97%**, up from 38%. At 2,000 Hz the distance to the zero is exactly 0, and no amount of dividing makes anything out of nothing. The whine is still removed.

[[diagram:notch]]

A filter with this shape, one narrow gap in an otherwise flat response, is called a **notch** ([more about notches](https://en.wikipedia.org/wiki/Band-stop_filter)).

::: talk
**The zero:** I remove 2,000 Hz, all of it.

**The pole:** And I’m standing right behind you, a tenth of the way to the center.

**The zero:** You’re undoing my work!

**The pole:** Only from a distance. Ask 1,500 Hz how far apart we look.

**The zero:** And the whine itself?

**The pole:** It’s standing on you. Nothing I divide by can make your 0 bigger.
:::

Here are your three filters side by side.

[[diagram:gain-curves]]

Move the poles closer to the circle, and the notch gets narrower. With poles at 0.9, a tone at 1,900 Hz, a mere 100 Hz from the whine, keeps 60%. At 0.98 it keeps 97%. Closer is better! So why stop at 0.98? Put them right on the circle. Put them outside!

## How close is too close?

To see what a pole does over time, you need only its own arithmetic. Take the point p = 0.9j and multiply it by itself, again and again. You know what multiplying does to points. Call your shot, then walk the dot, and afterwards try a radius of 1, and more than 1.

[[spiral-lab]]

You’ve drawn a spiral, and it isn’t a doodle. It’s what the feedback side of your filter does all by itself. Take the loop alone, \(y[n] = x[n] - 0.81\,y[n-2]\), send it one click, and it answers 1, 0, −0.81, 0, 0.66, 0, −0.53: the left-right shadow of the spiral, a 2,000 Hz tone fading away. The poles’ angle set its pitch. Their radius, 0.9, is **how much of the sound survives each sample**. After 50 samples, about 6 milliseconds, it’s down to half a percent.

[[diagram:echo]]

At radius 1.1, what’s left of the click grows and grows. After 50 samples it’s 117 times the click, and it isn’t finished. That’s a filter with a pole outside the circle, and it’s as useful as a microphone held against its own loudspeaker.

The interesting one is the fence.

::: guess
Put the poles exactly on the circle: \(y[n] = x[n] - y[n-2]\). A click only rings at size 1 forever. Now send in a steady 2,000 Hz tone of size 1. After 100 samples, how big is the output?
- About 1: The click stayed at size 1, so that’s a kind thought. But here a new push arrives every other sample.
- About 2: The first leftover and the tone do add up to 2. Keep going one more round.
+ About 50, and climbing: Yes. Every push lands in step with the ringing, like pushing a child on a swing.
---
The outputs at every second sample run 1, −2, 3, −4, 5, and at n = 100 you’re at 51. A tone of size 1 goes in, and what comes out grows without end. “It only rings” was never safe.
:::

::: /guess

So here are the exact words. A filter is **stable** when every one of its poles lies strictly inside the unit circle. (If the top and the bottom of H(z) share a factor, cancel it first.) Then, starting at rest, the leftovers of the start fade away, every tone settles to its gain, and an input that stays within bounds gives an output that stays within bounds. Those promises are made for poles strictly inside, and for no others.

What about a filter without feedback? Written with z instead of \(z^{-1}\), the average is \((z + 1) / 2z\), and that bottom is 0 only at z = 0, the center. Any filter without feedback is like that: nothing but z’s underneath. So its poles all sit at the center, 1 away from every tone, where they change no gain, and it’s always stable. Feedback is where you can get hurt.

::: fold Why a pole inside keeps the output within bounds, for the loop
Take \(y[n] = x[n] - r^2\,y[n-2]\) with r below 1, at rest before n = 0, and an input that never exceeds M in size.

*Proof.* We show that \(|y[n]| \le M / (1 - r^2)\) for every n.

::: steps
It holds before n = 0.
Why: there the output is 0.

If it holds two samples back, then
\[ |y[n]| \le M + r^2\,\frac{M}{1 - r^2}. \]
Why: the size of a sum is at most the sum of the sizes.

The right side is \(M / (1 - r^2)\) again.
Why: put both terms over \(1 - r^2\).
:::

So the bound carries over from each sample to the one two later, and covers them all. \(\blacksquare\) With r = 0.9 the output never passes 5.3 times the input’s biggest sample. The same statement for any set of poles inside the circle is [BIBO stability](https://en.wikipedia.org/wiki/BIBO_stability), bounded input, bounded output.
:::

::: romanesco
Poles stay strictly inside the circle. “On” doesn’t count as “inside”.
:::

(The full notch at radius 1 is a curiosity. Its poles land on its zeros and cancel, so by the rule above the filter on paper is stable: it does nothing at all. The loop inside the program still has its poles on the rim, though, and nobody should ship that.)

## Get it off line two

You could type in zeros at ±j and poles at 0.9 and be done with line two. But the repair crew has bad news: faulty chips are turning up all over, and each one whines at its own pitch. So before you ship anything, learn to aim. A test line is waiting, with a whine at a pitch you don’t know.

1. Play the call and listen. Then move the zero pair onto the whine until it’s removed.
2. Move the poles out from the center toward the rim, until the voice is crisp again, and without letting them reach the circle.

The voice meter averages how much of each tone from 300 to 3,400 Hz passes. You’re done when the whine reads 0% and the voice 90% or more.

[[lab-act2]]

::: broccoli
Whine won’t leave? Poles can’t remove anything: move the zeros. Voice still dull? Look where the poles are. At 0 there aren’t any.
:::

Now line two, for real. Zeros at 2,000 Hz, poles at 0.9 right beside them, two lines of code, shipped. The tickets stop.

Except one. A woman on line two whistles to her budgie, a perfect 2,000 Hz, and the budgie hears nothing. That’s not a fault. It’s easy to imagine the filter *hunting* the whine: spotting it, then subtracting it. It does nothing of the kind. It treats every tone by its address on the circle, whoever sent it. It can’t tell whether a tone came from your chip or from somebody whistling.

And line one still has that sticky note: “a bit muffled”. Now you can throw it away. Put a zero at −1 and a pole right beside it at −0.9. One of each is enough, because 4,000 Hz is its own mirror.

```
out[n] = 0.95 * (x[n] + x[n - 1])
         - 0.9 * out[n - 1]
```

The whine is still removed, once settled, and 3,000 Hz now keeps 99% where the average kept 38%.

## Recap

::: recap
- A **filter** builds each output from inputs, and with **feedback** from its own earlier outputs too.
- Every tone has a point on the **unit circle**, at the angle ω = 2π × tone ÷ 8,000. A real tone also has a **mirror arrow** on the bottom half.
- **j** is a quarter turn. Multiplying points multiplies sizes and adds angles, and “one sample ago” becomes \(z^{-1}\).
- How much passes: distances to the **zeros** multiplied, divided by distances to the **poles**, compared with 0 Hz. A zero pair on a whine plus a pole pair just inside makes a **notch**.
- A pole’s radius is how much of a click’s leftovers survives each sample. **Stable** means every pole strictly inside the circle.
:::

## Before you go on, take a guess

::: fold Lesson 1’s box out[n] = x[n] − x[n − 1] swallows a constant. Where is its zero?
At z = 1, since \(1 - z^{-1}\) vanishes there: the far right of the circle, 0 Hz. It has one zero because 0 Hz is its own mirror. It also shows why this box thins the voice. A tone’s gain here is its bare distance to that zero, and low tones live close to it.
:::

::: fold A filter has a zero pair at π/4 and no poles. Which tone does it remove?
1,000 Hz. A full turn, 2π, is 8,000 Hz, so π/4 is an eighth of that.
:::

::: fold You slide a notch’s poles all the way in to the center. What’s left?
The zeros alone, with all their dullness. The center is 1 away from every tone, so dividing by those distances changes nothing.
:::

## Can you spot the bug?

A friend types in your notch and tests it on a constant, which should come out unchanged. What did they get wrong?

```python
x = [1.0] * 200
y = [0.0] * 200
for n in range(200):
    old_x = x[n - 2] if n >= 2 else 0.0
    old_y = y[n - 2] if n >= 2 else 0.0
    y[n] = 0.905 * (x[n] + old_x) + 0.81 * old_y
print(round(y[-1], 2))
```

::: fold Show me
It prints `9.53`. The feedback is added, and it must be subtracted. With the plus, the bottom of H(z) is \(1 - 0.81 z^{-2}\), so the poles moved to 0.9 and −0.9, on the horizontal line, right beside 0 Hz and 4,000 Hz. The zeros still remove the whine, so a test on the whine alone would pass, while the lowest and the highest tones come out booming, and a constant nearly ten times too big.
:::

## Your turn

1. Four samples, averaged: `out[n] = (x[n] + x[n-1] + x[n-2] + x[n-3]) / 4`. Which tones does it remove? (Look for points that make \(1 + z^{-1} + z^{-2} + z^{-3}\) vanish, and try j.)
2. Take the file you start with, from the top of this page, and run it. It puts both whines on a voice, and its filter does nothing yet. Remove both, and keep the voice’s tones at 90% or more.
3. Back in lesson 1, `x[n] - x[n - 1]` left only 16% of a 200 Hz tone, and you were promised better. Add one pole to keep that tone almost whole. Where does it go?

::: fold Check your answers
**The first one.** z = j, −1 and −j all make the sum 0, so it removes 2,000 Hz *and* 4,000 Hz: both tickets in one line. Don’t ship it, though. It keeps only 65% at 1,000 Hz and 27% at 3,000 Hz.

**The file.** Compare yours with the finished one. It runs two notches one after the other, one for each whine.

**The third one.** Right beside the zero, inside the circle: a pole at 0.99, say. Then `out[n] = 0.995 * (x[n] - x[n-1]) + 0.99 * out[n-1]`, which keeps more than 99% of 200 Hz and still removes a constant. (The 0.995 can’t set 0 Hz to 100% here, because 0 Hz is what you’re removing. So it does that for 4,000 Hz.)
:::

::: fold Build it: the notch on the cheap chip
For each sample, the notch at any angle needs very little:

```
a = -2 * cos(theta)          once
for each sample x:
    top = x + a * x1 + x2
    y = g * top - r*a * y1 - r*r * y2
    x2, x1 = x1, x
    y2, y1 = y1, y
```

With r·a and r·r worked out once, that’s four multiplications and four additions per sample, and four numbers of memory, whatever the angle. A filter without feedback that cuts a gap this narrow needs far more weights.

The challenge: find g so that 0 Hz comes out at 100%, for any θ that isn’t 0. Then check it at θ = π/2, r = 0.9.

The answer: at z = 1 the top is 2 + a and the bottom 1 + r·a + r², so g is the bottom divided by the top. At π/2 that’s 1.81 ÷ 2 = 0.905.
:::

## Next on the line

The whine is gone, and the voice is crisp again.

But there’s something new at the start of every call: a faint *tink*, as if somebody had tapped a glass. Nothing else on the line has changed, only your new notch. Can a filter that takes a sound away make one of its own?
