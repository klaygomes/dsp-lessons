# The Voice Underneath

## A second voice under every caller

The newspaper’s tip line disguises its callers now, and they really do sound like strangers, higher and thinner than themselves. The trouble is that under each disguised voice there’s a second one, saying the same words at the same moment, just as loud, only lower.

The reporters can’t work with that, and you can see their point. What makes it odd is how little your program does. To move every tone in a call up by 300 Hz you did what turns a wheel faster: you multiplied by another wheel. Every sample of the call gets multiplied by the matching sample of a 300 Hz tone, and that’s the whole program. It doesn’t remember anything or play anything twice.

So where does a second voice come from, when all you did was multiply?

## One tone, multiplied by hand

A voice is too much to do by hand, so let’s give your program the simplest caller there is, one steady tone. To keep the arithmetic easy, we’ll also turn the numbers around for a minute. The caller sends 2,000 Hz, you multiply by 1,000 Hz, and you expect 3,000 Hz to come out.

Lesson 3’s dot turns 45° per sample for every 1,000 Hz, and the sample is the dot’s left-right position. So both lists are quick to write down, and so is their product:

| n | caller, 2,000 Hz | times, 1,000 Hz | product |
|---|---|---|---|
| 0 | 1 | 1 | 1 |
| 1 | 0 | 0.71 | 0 |
| 2 | −1 | 0 | 0 |
| 3 | 0 | −0.71 | 0 |
| 4 | 1 | −1 | −1 |
| 5 | 0 | −0.71 | 0 |
| 6 | −1 | 0 | 0 |
| 7 | 0 | 0.71 | 0 |

Is that the 3,000 Hz tone you ordered? Its dot turns 135° per sample, and its samples go 1, −0.71, 0, 0.71, −1, 0.71, 0, −0.71. At sample 1 it says −0.71, and your product says 0. So no.

::: pencil
Something is mixed in with it. Add the 3,000 Hz samples above to the 1,000 Hz samples (the “times” column), one pair at a time, and halve every sum. What list do you get?

:::: answer Check your answer
1, 0, 0, 0, −1, 0, 0, 0. That’s your product, all eight samples of it. At sample 1, for instance, −0.71 and 0.71 cancel. So the product is half a 3,000 Hz tone plus half a 1,000 Hz tone: you asked for one tone and got two.
::::
:::

::: guess
Now your real program. The caller sends a 1,000 Hz tone, and you multiply by 300 Hz. What comes out?
- 1,300 Hz only: That’s what the program was meant to do. The hand case didn’t give just one tone, though.
+ 700 and 1,300 Hz: Yes, half of each.
- 1,000 and 1,300 Hz: The caller’s own pitch didn’t survive the hand case either. Go one shift up and one shift down.
- 300 and 1,300 Hz: 300 Hz is the size of the step, not one of the results. Where do you land, one step each way from 1,000?
---
Check it at sample 1. The call is 0.707 and the 300 Hz tone is 0.972, so the product is about 0.69. A 1,300 Hz tone reads 0.52 there and a 700 Hz tone reads 0.85, and half of each makes 0.69 again. So a voice with one tone in it comes out with two.
:::

**Multiplying by a tone turns every tone in the call into two copies at half size, one the shift above it and one the shift below.** (That’s for a call tone between 300 and 3,700 Hz, which covers your voices. Past either end, a copy bounces back off the edge of the band.)

::: /guess

That explains the reporters. A whole voice is many tones at once, and each gets the same treatment, so they hear two voices. We’ll call the one you were after the **wanted copy** and the other one the **ghost**.

You may remember from lesson 1 that new tones can’t appear. That was for systems that are both linear and time-invariant. Multiplying by a tone keeps the first promise: double the call, or add two calls, and the output follows. It breaks the second one, because the same sample gets multiplied by a different number depending on when it arrives, as with lesson 1’s fader.

## Can’t you filter it out?

That would be the cheap repair: ship the multiplication as it is, and remove the ghost afterwards. So let’s see where everything lands. A voice on your line runs from about 300 to 3,400 Hz. Shifted up by 300, the wanted copy covers 600 to 3,700 Hz. The ghost covers 0 to 3,100 Hz.

Those two stretches lie almost on top of each other. Take one spot, 1,700 Hz. The ghost of a caller’s 2,000 Hz tone lands there, and so does the wanted copy of their 1,400 Hz tone. Lesson 6 showed that a filter treats a tone by where it is, with no idea of how it got there, so whatever you do to the one you do to the other.

[[diagram:split]]

The ghost has to be stopped before it’s made, and for that we need to see what makes it.

## Every tone is two arrows

To see where the ghost comes from, we need two pictures from earlier lessons. A tone is a dot turning counter-clockwise, and the line carries only its left-right position, which is its **shadow**. And in lesson 6, a real tone turned out to be two half-size arrows turning opposite ways. We’ll call the counter-clockwise one the **top arrow**, because one sample after they set off from the right it’s above the line. The other one, below the line and turning clockwise, is its **mirror arrow**. Their up-down parts cancel, and their shadows add up to the sample you hear.

A dot turning clockwise is called a **negative tone**: −1,000 Hz turns −45° per sample. On the line it sounds the same as +1,000 Hz, and if the two dots start at mirrored spots their shadows match sample for sample. A mirror arrow, then, is a negative tone at half size.

[[diagram:negative-tone]]

Now multiply in arrows. Multiplying two arrows adds their turns, the way points on lesson 6’s circle do. The 300 Hz tone you multiply by is two arrows as well, one turning +13.5° per sample and one turning −13.5°.

Take the +13.5° one first. The call’s top arrow turns 45° per sample, so the product turns 45 + 13.5 = 58.5° per sample. That’s 1,300 Hz, your wanted copy.

::: guess
Now the call’s mirror arrow, which turns −45° per sample, times the same +13.5° arrow. Where does the product’s shadow sound?
- At 1,300 Hz: That would need it to turn 58.5° per sample one way or the other. Add +13.5 to −45.
+ At 700 Hz: Yes.
- At 1,000 Hz: The multiplication does change how fast it turns. Add +13.5 to −45.
- Nowhere, it cancels: Nothing here is added to anything yet. Multiplying only adds the turns.
---
−45 + 13.5 = −31.5° per sample. It still turns clockwise, only more slowly: a negative tone, −700 Hz, whose shadow sounds at 700 Hz. That’s the ghost, and **it comes from the call itself.** Every tone in a voice carries a mirror arrow. Your shift pushes all arrows counter-clockwise, which speeds up the top ones and slows down the mirrors. So a multiplier made of a single arrow wouldn’t save you.

[[diagram:ghost-arrows]]

The multiplier’s other arrow, at −13.5°, turns the call’s two arrows into +700 and −1,300 Hz. Those are the missing partners. The +700 and −700 Hz arrows make one 700 Hz tone, and +1,300 and −1,300 Hz make one 1,300 Hz tone. Each of the four arrows is a quarter of the size (a half times a half), so each tone comes out at half size.
:::

::: /guess

Could a chip even multiply by one arrow? Yes. An arrow is two numbers, its left-right part and its up-down part, and inside the chip you may keep as many numbers per sample as you like. Only what goes out on the line has to be a single number, the shadow. Turning the line’s one number into an arrow’s two is the part we still have to work out.

[[diagram:chip-boundary]]

Have a go at this in the lab. It asks one question first, then hands you the shift and lets you watch the arrows move. (A phone line carries nothing below 300 Hz, so both labs cut that off the recorded voice before anything else.)

[[lab]]

## A voice with no mirror arrows

If the mirror arrows make the ghost, then we want a version of the call that has none. It’s called the **analytic signal**: a version of the signal made only of positive tones, with every mirror arrow removed.

For a single tone, that’s the top arrow alone at full size, which is simply the dot itself. You already store its left-right part, the cosine. What you’re missing is its up-down part, the sine. For a 1,000 Hz tone:

| n | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| cosine (stored) | 1 | 0.71 | 0 | −0.71 |
| sine (needed) | 0 | 0.71 | 1 | 0.71 |

Look at the second row. It’s the first row, two samples late: the same numbers, a quarter turn behind.

[[diagram:analytic]]

So suppose you had a filter that turns a tone back a quarter turn. Because the chip would run it with ordinary numbers, lesson 6 says what it does to the mirror arrow: the reflection of whatever it does to the top one. A turn clockwise, seen in a mirror, is a turn counter-clockwise, so the mirror arrow gets turned forward.

Here is what to do with it. Run the call through the filter, turn the result one more quarter turn forward (lesson 6’s **j**), and add it to the call. Try it at sample 0, where both of the half arrows point right. The top arrow goes into the filter pointing right and comes out pointing down. The extra quarter turn brings it back to pointing right. Add the original, which also points right, and you have an arrow **twice as long**.

::: guess
Now the mirror arrow, through the same two turns. It starts out pointing right. Which way does it point at the end?
- Right: That’s where the top arrow ended. The mirror starts with a turn the other way.
+ Left: Yes.
- Up: That’s after the filter. There’s still one quarter turn forward to go.
- Down: The filter turns the mirror forward, which is counter-clockwise. Start there, then turn once more.
---
The filter turns it forward, so it points up, and the next quarter turn points it left. The original points right, so the two cancel to **nothing**. It’s the same at every sample, because all the arrows turn together. In numbers, a quarter turn back is times −j:

- top arrow: \(1 + j \cdot (-j) = 1 + 1 = 2\), doubled
- mirror arrow: \(1 + j \cdot (+j) = 1 - 1 = 0\), gone

[[diagram:hilbert]]

The top arrow was half size, so doubled it’s the full dot, and the mirror arrow is gone.
:::

::: /guess

The filter we supposed is the **Hilbert transformer**: an all-pass filter that turns every positive tone back a quarter turn and every negative tone forward a quarter turn. All-pass is lesson 8’s word, so only the phase changes. The two tones at the very ends, 0 and 4,000 Hz, have no direction to tell apart, and the filter gives nothing for them. We’ll write \(\hat x\), “x hat”, for what comes out of it. The analytic signal is then the call plus j times that:

\[ x_a[n] = x[n] + j\,\hat x[n] \]

::: fold The same for one tone in symbols, and where the method is written down
Lesson 6 writes an arrow with left-right part c and up-down part s as c + js. For the tone \(\cos\omega n\), the analytic signal is \(\cos\omega n + j\sin\omega n = e^{j\omega n}\), the dot after n samples. The method is in chapter 10 of Alan V. Oppenheim and Ronald W. Schafer, *Discrete-Time Signal Processing* (1989).
:::

::: guess
The sine was the cosine two samples late. So why not build no filter at all, and just delay the call by 2 samples? Think of what that does to a 2,000 Hz tone.
- A quarter turn behind, too: A 2,000 Hz dot turns twice as fast as a 1,000 Hz one. How far does it get in 2 samples?
+ Half a turn behind: Yes. It turns 90° a sample, so 2 samples are 180°.
- An eighth of a turn: That’s what happens at 500 Hz, where the dot is slow. At 2,000 Hz it’s fast.
---
A delay turns every tone in proportion to its frequency, which is lesson 8’s linear phase. Two samples make a quarter turn at 1,000 Hz, half a turn at 2,000 Hz and an eighth at 500 Hz. No delay, long or short, puts every tone a quarter turn behind.

[[diagram:delay-vs-quarter-turn]]
:::

::: /guess

## Shift it, and keep the shadow

Now the shift is safe. Multiply the analytic signal by one arrow turning +300 Hz. Every top arrow speeds up by 300 Hz, and there are no mirrors to slow down. The line needs a single number per sample, so send out the shadow.

Do sample 1 of the 1,000 Hz tone. Here x is 0.707, \(\hat x\) is 0.707 too, and the shifting arrow has turned 13.5°, so its cosine is 0.972 and its sine is 0.233. The shadow of the product is the call times the cosine, minus the Hilbert output times the sine: 0.69 − 0.17 = **0.52**. That’s what a 1,300 Hz tone reads at sample 1, and the 700 Hz has left no trace.

::: pencil
Now sample 2. There x is 0, \(\hat x\) is 1, the cosine of the shift is 0.891 and its sine is 0.454. What goes out?

:::: answer Check your answer
0 × 0.891 − 1 × 0.454 = **−0.454**. A 1,300 Hz tone has turned 117° by then, and cos 117° is −0.454.
::::
:::

Here’s the rule you’ve been using. Counted in radians, lesson 6’s way, the turn per sample is \(\omega = 2\pi \times \text{tone} / 8000\), and we’ll write \(\omega_0\) for the shift’s own turn, the 13.5° of a 300 Hz tone:

::: formula
\[ \part{y}{y[n]} = \part{plain}{x[n] \part{cos}{\cos\omega_0 n}} - \part{hil}{\hat x[n] \part{sin}{\sin\omega_0 n}} \]

```python
import math

x, xh = 0.7071, 0.7071  # at n = 1
w0 = 2 * math.pi * 300 / 8000
c = <<cos|math.cos(w0)>>
s = <<sin|math.sin(w0)>>
y = <<plain|x * c>> - <<hil|xh * s>>
<<y|print(round(y, 3))>>
```

```text
0.522
```

- cos: The left-right part of the shifting arrow at sample n. The code has n = 1, so ω₀n is ω₀.
  Here: 0.972.
- sin: Its up-down part.
  Here: 0.233.
- plain: The call itself times the cosine. This is your old program.
  Here: about 0.69, half wanted copy and half ghost.
- hil: The Hilbert output times the sine.
  Here: about 0.17. It works out to half the ghost minus half the wanted copy.
- y: Subtract, and the two halves of the ghost cancel while the wanted copy comes to full size.
  Here: 0.522, the 1,300 Hz tone’s sample.
- all: Two multiplications and a subtraction for every sample, on top of the Hilbert transformer’s own work.
:::

::: fold Why the shadow of the product is that, and eight samples of it
Multiply the two arrows out:

\[ (x + j\hat x)(\cos\omega_0 n + j\sin\omega_0 n) \]

\[ = (x\cos\omega_0 n - \hat x\sin\omega_0 n) + j\,(x\sin\omega_0 n + \hat x\cos\omega_0 n) \]

The minus sign is j × j = −1. The first bracket has no j, so it’s the shadow.

For any tone \(\cos\omega n\) whose shifted turn \(\omega + \omega_0\) stays under π (4,000 Hz), the product of the two arrows is \(e^{j\omega n} \cdot e^{j\omega_0 n} = e^{j(\omega + \omega_0)n}\), whose shadow is \(\cos((\omega + \omega_0)n)\): one tone, the shift higher, at full size. A voice is a sum of tones, and every step here keeps sums, so each tone of it moves the same way.

For your 1,000 Hz caller:

| n | x | x̂ | y |
|---|---|---|---|
| 0 | 1.000 | 0.000 | 1.000 |
| 1 | 0.707 | 0.707 | 0.522 |
| 2 | 0.000 | 1.000 | −0.454 |
| 3 | −0.707 | 0.707 | −0.997 |
| 4 | −1.000 | 0.000 | −0.588 |
| 5 | −0.707 | −0.707 | 0.383 |
| 6 | 0.000 | −1.000 | 0.988 |
| 7 | 0.707 | −0.707 | 0.649 |

The last column is cos(58.5° × n), 1,300 Hz.
:::

The copies that plain multiplication makes on either side of a call tone are called its two **sidebands**. A shift that keeps only one of them is called **single sideband**, and here you’ve kept the upper one.

[[diagram:sideband]]

As a circuit, it’s two paths. The call goes down both of them. On the cosine path it gets multiplied by the cosine. On the Hilbert path it goes through the Hilbert transformer and gets multiplied by the sine. At the end you subtract. The cosine path also has a box marked “delay”, which we’ll get to once there’s something to wait for.

[[diagram:shifter]]

## Building the Hilbert transformer

So far we’ve only said what the Hilbert transformer should do. To run it, you need its coefficients, and lesson 2 told you how to find them: they’re what comes out when one click goes in.

What we’re asking of the filter is short to say. In lesson 6’s notation, \(H(e^{j\omega})\) is what a filter does to a tone turning ω per sample, and here it’s \(-j\) for every positive tone and \(+j\) for every negative one:

\[ \begin{aligned} H(e^{j\omega}) &= -j \ \text{ for } 0 < \omega < \pi \\ H(e^{j\omega}) &= +j \ \text{ for } -\pi < \omega < 0 \end{aligned} \]

The coefficients that do this follow a short rule. **Every even one is zero, and every odd one is 2 ÷ (πn):**

| n | 1 | 3 | 5 | 7 | 9 |
|---|---|---|---|---|---|
| h[n] | 0.637 | 0.212 | 0.127 | 0.091 | 0.071 |

For negative n you get the same numbers with a minus sign.

::: fold Where 2 ÷ (πn) comes from
**What we show.** The coefficients of the response above are h[n] = 2/(πn) for odd n and 0 for even n.

*Proof.*

::: steps
Coefficient n is the average, over all tones from −4,000 to 4,000 Hz, of the response times the arrow \(e^{j\omega n}\).
Why: the response is the sum of every coefficient h[k] turned by \(e^{-j\omega k}\). Times \(e^{j\omega n}\), each term goes round in whole circles and averages to nothing, except k = n, which stands still. (Lesson 10 averaged gain times cosine, which is enough when a tone and its mirror get the same gain. Here they get opposite turns.)

A positive tone and its negative partner contribute \(-j\,e^{j\omega n} + j\,e^{-j\omega n} = 2\sin(\omega n)\).
Why: after the two turns, the up-down parts are opposite and cancel, and the left-right parts are equal and add.

So h[n] is the average of \(\sin(\omega n)\) for ω from 0 to π.
Why: each pair counts two tones and brings twice the sine.

For n above 0, \(\sin(\omega n)\) makes n half-waves in that stretch, alternately up and down, each averaging 2 ÷ π over its own width.
Why: that’s the average height of one hump of a sine, a [fact from calculus](https://en.wikipedia.org/wiki/Sine_and_cosine#Integral_and_antiderivative).

For even n they cancel in pairs, and h[n] = 0. For odd n one upward half-wave is left out of n, so h[n] = (2 ÷ π) ÷ n.
Why: the one left over fills an n-th of the stretch.

h[0] = 0, and h[−n] = −h[n].
Why: \(\sin 0 = 0\), and \(\sin(-x) = -\sin x\).
:::

\(\blacksquare\)

[[diagram:h-sketch]]
:::

There are two snags, and you’ve met both before. The list never ends, since 2 ÷ (πn) shrinks but never reaches zero. And it has values at negative n, which in a filter means using samples that haven’t arrived yet. Lesson 10’s cure works here too. Keep n from −15 to 15, which is 31 coefficients, fade them out with a window, and hand the whole list over 15 samples late so that nothing comes from the future.

For the window we’ll use lesson 14’s Hann for a block of N = 32. Its first weight is zero, so dropping it leaves exactly 31, with the middle at n = 0. That’s why a 16 shows up below. (Putting 31 into lesson 14’s formula gives slightly different weights.)

::: formula
\[ \part{new}{\text{new}[n]} = \part{ideal}{\frac{2}{\pi n}} \times \part{weight}{\left(\tfrac12 + \tfrac12\cos\part{angle}{\frac{\pi n}{16}}\right)} \]

```python
import math

n = 1
ideal = <<ideal|2 / (math.pi * n)>>
angle = <<angle|math.pi * n / 16>>
weight = <<weight|0.5 + 0.5 * math.cos(angle)>>
<<new|print(round(ideal * weight, 4))>>
```

```text
0.6305
```

- ideal: The coefficient the endless list asks for, for odd n.
  Here: 0.6366 at n = 1.
- angle: How far from the middle we are. At n = 16, one step past the end, it would be half a turn.
  Here: a sixteenth of the way there.
- weight: 1 in the middle, sliding down to 0 at n = 16.
  Here: 0.9904.
- new: The coefficient that the chip stores.
  Here: 0.6305.
- all: Each ideal coefficient, turned down more the further it is from the middle.
:::

[[diagram:taps]]

## The box on the cosine path

A list that runs from −15 to 15 gives its answer 15 samples late. So now the Hilbert path of your circuit is late, and the cosine path isn’t, unless you make it wait. That’s the delay box: hold x back by the same 15 samples before the two paths meet. In general a list from −D to D is D samples late, D being the distance from its first coefficient to the middle one.

::: guess
Say you forget the box. Which caller tone now gets the loudest ghost: 500, 1,000 or 2,000 Hz?
- 500 Hz: At 500 Hz, 15 samples are 337.5°, only a little short of a whole turn. The paths are nearly in step.
- 1,000 Hz: 15 samples are 675° here. That’s bad, but one of the others is further out of step.
+ 2,000 Hz: Yes. There the ghost is as loud as the wanted copy.
- All the same: The delay is the same for all of them, but how far the dot turns in that time isn’t.
---
The missing delay puts the Hilbert output further behind by 15 × the tone’s turn per sample, and the two halves of the ghost no longer cancel. It comes back at 20% of the wanted copy for 500 Hz, 41% for 1,000 Hz and 100% for 2,000 Hz. At 3,000 Hz the ghost is 241%, louder than the voice you wanted.

[[diagram:delay-catch]]
:::

::: /guess

::: fold The arrow arithmetic behind those figures
Take the ideal Hilbert transformer, and call the extra turn θ, which is 675° at 1,000 Hz. Its top arrow now sits θ further clockwise and its mirror θ the other way. Build the analytic signal again. The top arrow is

\[ 1 + e^{-j\theta} = e^{-j\theta/2}\left(e^{j\theta/2} + e^{-j\theta/2}\right) = 2\cos(\theta/2)\, e^{-j\theta/2} \]

so its length is \(2\left|\cos(\theta/2)\right|\), by lesson 6’s cosine as two mirror arrows. The mirror arrow is \(1 - e^{j\theta}\), the straight line between two points of the circle, so by lesson 14 its length is \(2\left|\sin(\theta/2)\right|\). After the shift, the first becomes the wanted copy and the second the ghost, so the ghost is \(\left|\tan(\theta/2)\right|\) of the wanted copy: 41% for θ = 675°.
:::

## Disguise the callers

That’s every part of the machine, so let’s build it on a real voice. You choose how long the Hilbert transformer is and how long the cosine path waits, and you can listen to the result.

The newspaper’s target is this: for every tone from 300 to 3,400 Hz, the ghost must stay **below 5%** of the wanted copy. The lab’s **ghost meter** shows the ghost at the worst of those tones. Every coefficient adds to the wait, so use as few as will do.

[[lab-act2]]

## What a short filter can’t do

The newspaper is sure to ask why 31 coefficients missed the target, when the delay was right.

Look again at what we asked of the filter. Just above 0 Hz it must turn a quarter turn one way, and just below 0 Hz a quarter turn the other way. That’s a jump, and lesson 10 showed what a filter of finite length does with a jump: it can’t make one, so it slopes across, in a transition band.

[[diagram:hilbert-response]]

So near 0 Hz the filter doesn’t pass tones at full strength, and a weak answer can’t quite cancel the mirror arrow. Say it passes some tone at 0.9 instead of 1, with the delay box set right. The top arrow is the original 1 plus 0.9 from the filter’s side, so 1.9. The mirror is 1 minus 0.9, so 0.1 survives. The ghost is 0.1 ÷ 1.9 of the wanted copy, about 5%.

::: pencil
Now the filter passes a tone at only 0.8. What are the two arrows, and how big is the ghost?

:::: answer Check your answer
1.8 and 0.2, so the ghost is 0.2 ÷ 1.8, about 11% of the wanted copy.
::::
:::

With G for the gain, whatever it is, that’s:

::: formula
\[ \part{ghost}{\text{ghost}} = \frac{\part{left}{|1 - G|}}{\part{top}{1 + G}} \]

```python
G = 0.9004   # 31 coefficients, 300 Hz
left = <<left|abs(1 - G)>>
top = <<top|1 + G>>
<<ghost|print(f"{left / top:.2%}")>>
```

```text
5.24%
```

- left: How much of the mirror arrow survives. The bars drop the sign, because G can also be a little over 1.
  Here: 0.0996.
- top: What the top arrow comes to, instead of 2.
  Here: 1.9004.
- ghost: The ghost as a share of the wanted copy.
  Here: 5.24%, just over the newspaper’s 5%.
- all: The further the gain is from 1, the more ghost gets through.
:::

The same thing happens near 4,000 Hz, where the other end of the jump sits, but your voice stops at 3,400 Hz and the Hilbert transformer works on the voice before the shift. A longer filter makes the slope at the bottom steeper, which is why the lab needed more than 31.

And the window? Without it, the 31 coefficients leave 6.79% at 300 Hz, lesson 10’s Gibbs phenomenon now leaking ghost into the voice.

::: fold Gains and ghosts for 31 coefficients
| tone | gain, Hann | ghost | gain, none | ghost |
|---|---|---|---|---|
| 100 Hz | 0.3866 | 44.2% | 0.7333 | 15.4% |
| 300 Hz | 0.9004 | 5.24% | 1.1458 | 6.79% |
| 1,000 Hz | 1.0016 | 0.08% | 0.9443 | 2.86% |
| 3,400 Hz | 1.0050 | 0.25% | 0.9644 | 1.81% |

At 100 Hz the list without a window does better, but no voice on your line goes that low.

[[diagram:edges]]
:::

What do the reporters gain from 35 coefficients instead of 31? By ear, next to nothing. The tones that 35 rescues are close to 300 Hz, and their ghosts land close to 0 Hz, where nobody hears them. For every tone from 500 Hz up, both lengths leave under 1%. The 5% target is a promise about every tone in the band, which a meter can check and your ear can’t. What your ear does catch is the plain multiplication, or a forgotten delay box.

## Recap

::: recap
- A real tone is two half-size arrows: a top arrow, and a mirror arrow that’s a **negative tone**.
- Multiplying a call by a tone gives every tone in it a wanted copy above and a ghost below. The ghost comes from the call’s own mirror arrows, which slow down where the top arrows speed up. The copies overlap, and no filter can separate them.
- The **analytic signal**, \(x + j\hat x\), has no mirror arrows. The **Hilbert transformer** makes \(\hat x\) by turning every positive tone back a quarter turn and every negative tone forward.
- **Single sideband**, \(x\cos\omega_0 n - \hat x\sin\omega_0 n\), shifts the voice with one copy and no ghost.
- A real Hilbert transformer is cut and windowed, so it’s only nearly right, and it answers late: the cosine path must wait for it.
:::

## Before you go on, take a guess

::: fold The line adds a small constant to every sample. What do the reporters hear after your shifter?
A faint 300 Hz tone. A constant is a 0 Hz tone, the Hilbert transformer gives nothing for it, and the cosine path multiplies it by the 300 Hz cosine at full size.
:::

::: fold Somebody runs your output through a second shifter, 300 Hz down. What comes out?
The caller, nearly as they were, only late. The first shifter left no ghost, so every tone simply moves back. That’s worth telling the newspaper: this disguise can be undone by anybody who guesses the shift.
:::

## Can you spot the bug?

A colleague writes her own shifter, checks that a 1,000 Hz tone comes out as one clean tone at full size with no second one, and ships it.

```python
import math

w0 = 2 * math.pi * 300 / 8000
w = 2 * math.pi * 1000 / 8000
x = [math.cos(w * n) for n in range(80)]
# a perfect Hilbert output, 15 late
xh = [math.sin(w * (n - 15))
      for n in range(80)]
y = [x[n - 15] * math.cos(w0 * n)
     + xh[n] * math.sin(w0 * n)
     for n in range(15, 80)]
print(round(max(y), 2))
```

::: fold Show me
The plus should be a minus. With a plus, the other sideband survives: a 1,000 Hz tone comes out as a clean 700 Hz, so every voice moves down instead of up. Her test counted tones and never asked which one she got.
:::

## Your turn

1. You shift by 450 Hz. A caller sends 2,000 Hz. What comes out of the plain multiplication, and what out of single sideband?
2. A Hilbert transformer passes some tone at a gain of 0.9443. What share of the wanted copy is the ghost?
3. Run the file you start with, from the top of this page. It still disguises by plain multiplication. Change three lines until it says done.

::: fold Check your answers
**The first one.** Plain: 2,450 and 1,550 Hz at half size each. Single sideband: 2,450 Hz alone.

**The second one.** 0.0557 ÷ 1.9443, which is 2.86%.

**The file.** Set `METHOD = "shifter"`, `LENGTH = 35` and `DELAY = 17`. A longer list works too, with its own delay, half of one less than the length.
:::

::: fold Build it: one sample of the shifter
Write the function that turns one sample of the call, and the matching sample of the Hilbert output, into one sample to send.

```python
import math

def shifted(x, xh, n, hz):
    ...

w = 2 * math.pi * 1000 / 8000
a = shifted(math.cos(w),
            math.sin(w), 1, 300)
assert round(a, 3) == 0.522
b = shifted(math.cos(2 * w),
            math.sin(2 * w), 2, 300)
assert round(b, 3) == -0.454
c = shifted(math.cos(3 * w),
            math.sin(3 * w), 3, 200)
assert round(c, 3) == -0.951
```

One way to fill it in: with `a = 2 * math.pi * hz * n / 8000`, return `x * math.cos(a) - xh * math.sin(a)`.
:::

## Next on the line

The tip line is running, and your line’s next deal is with a partner network on the other side of the sea. Calls through it come back with every word said twice. You know an echo when you hear one, and in lesson 2 you got rid of one by sending a click down the line and subtracting what you measured.

This time the echo is made inside the partner’s network, where your click can’t go. Each route through it has its own delay, and nobody tells you which route a call took. With nothing but the recording of the call, how would you find the delay?
