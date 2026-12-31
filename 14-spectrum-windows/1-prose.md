# The Keys That Blur

## A loud 4, thrown out

You lowered the detector’s bar from 25% to 12% so that faint callers could get in, and for a week all was well. Then people who press 4 loudly start being ignored, because the row of 7 clears the new bar along with 4’s own row, and two rows at once means no key at all.

The faint callers on the long rural line still aren’t getting in either. What’s odd is that you can see their keys on the engineers’ spectrum screen (a spectrum is how much of each tone is in there), which draws the match at every bin, not only at the eight the keypad needs.

[[diagram:spectrum-screen]]

So you reach for the same knob again and cut the bar in half. The rural keys come through, and now every loud press in the top three rows gets thrown out, along with plenty from the bottom one. You raise it back, and the rural line goes quiet.

On paper nothing is wrong. Every keypad tone has a bin of its own. So why does a key in one row light up a bin that belongs to another?

## Four samples you can walk yourself

Let’s shrink the problem until you can do it with a pencil. Take a block of only four samples. Its bins are 0, 2,000 and 4,000 Hz, and a full match is what you got in lesson 12 for a tone sitting on its bin: half as many steps as there are samples, so 2 steps here.

A 2,000 Hz tone, 1, 0, −1, 0, behaves itself. Its own wheel walks 2 steps, so 100%, and the other two bins read 0%.

Now play 1,000 Hz, halfway between the first two bins. Its dot turns only 45° a sample, so the four samples are 1, 0.71, 0 and −0.71.

::: guess
Of the three bins, 0, 2,000 and 4,000 Hz, how many read zero?
- One, the far one: 4,000 Hz is a long way from 1,000 Hz, so it feels safe. Walk it and see.
- All three: There’s a tone in the list, so at least one bin has to hear it.
+ None of them: Every one catches something, even the far one.
---
Start with bin 0, whose wheel never turns, so you only add: 1 + 0.71 + 0 − 0.71 is 1 step. That’s half of a full match, 50%, at 0 Hz, where nothing is playing.
:::

::: pencil
Now walk the other two. Bin 1’s wheel (2,000 Hz) points right, down, left, up. Bin 2’s (4,000 Hz) points right, left, right, left. How far from the start does each walk end?

:::: answer Check your answer
**Bin 1:** 1 step right, then 0.71 down, then nothing, then −0.71 along “up”, which is another 0.71 down. That’s 1 right and 1.41 down, and Pythagoras makes it 1.73 steps: **87%**.

**Bin 2:** 1 − 0.71 + 0 + 0.71 is 1 step: **50%**.

[[diagram:four-walks]]
::::
:::

So a single tone has reached all three bins, and not one of them reports it properly.

::: /guess

## The same thing with eight samples

With eight samples there are five bins, 1,000 Hz apart, from 0 to 4,000. A 1,000 Hz tone sits on one of them, and the five matches come out 0, 100, 0, 0 and 0%. Move the tone halfway to the next bin, 1,500 Hz, and they come out 25, 60, 70, 30 and 25%.

[[diagram:leakage]]

You met this in lesson 12, where we called any overflow into other bins spill, and said its usual name would come back. **Leakage** is the part that matters to us here: what a tone leaves in bins beyond the one or two nearest it. It happens because the block ends partway through a turn.

You can see that last part if you watch the two dots. In eight samples, the 1,000 Hz dot makes exactly one turn and is back where it started. The 1,500 Hz dot makes one and a half, so the block stops while the dot is on the far side.

[[diagram:mid-turn]]

But why should it matter to a bin where a tone happens to stop? Let’s look at what a bin does with a tone that isn’t finished.

## The arrow that’s left over

A real tone is two half-size arrows turning opposite ways: one going counter-clockwise, and its **mirror arrow** going clockwise, as in lesson 6. Their up-down parts cancel, and their left-right parts add up to the sample you hear.

[[diagram:two-arrows]]

A bin takes its test wheel and turns both arrows back, sample by sample. Then it lays the turned arrows tip to tail. That’s lesson 12’s walk, done once for each arrow. We’ll call the counter-clockwise arrow’s walk the **chain**, and the other one the **mirror chain**.

Follow the chain first. When the tone sits on the bin, the test wheel takes away exactly as much turn as the tone adds, so the arrow stands still and all its copies line up straight. A straight chain is a full match, the 100% that every match is measured against.

Off the bin, the arrow doesn’t stand still. It keeps turning at the difference between the two speeds, and we’ll call it the **leftover arrow**. In your four-sample walk, the tone turned 45° a sample and bin 1’s wheel turned 90° back, which leaves 45° a sample, clockwise. Four arrows fanning out like that can’t reach as far as four in a straight line.

Now take eight samples of 1,500 Hz against the 1,000 Hz bin. The tone turns 67.5° a sample and the wheel takes 45° back, so the leftover arrow turns 22.5°. Over eight samples that’s half a turn.

[[diagram:leftover]]

The chain fans out and stops 64% as far as a straight one. The second chain in the figure, for a 2,000 Hz tone, is lesson 12’s octagon: its leftover arrow makes one whole turn, so it walks all the way round and ends where it began.

**When the leftover arrow makes a whole number of turns in the block (at least one, and fewer than one a sample), its chain closes and adds nothing. When it doesn’t turn at all, you get a full match. A part of a turn leaves something behind.**

::: pencil
Eight samples again, and the 3,000 Hz bin, whose wheel turns back 135° a sample. Does the counter-clockwise chain close for a 1,000 Hz tone? For a 1,500 Hz tone?

:::: answer Check your answer
1,000 Hz turns 45° a sample, so the leftover is 90° clockwise. Eight samples make 720°, two whole turns: it closes. 1,500 Hz turns 67.5°, so the leftover is 67.5° clockwise, and 540° is one turn and a half: it doesn’t.
::::
:::

A tone that sits on a bin makes whole turns in the block, so against every other bin its chains close, both of them. That’s why it leaks nowhere.

## The mirror chain

The mirror arrow builds its chain too. After the test wheel it usually spins fast, so its arrows mostly cancel and the chain comes out short. At the 1,000 Hz bin, for our 1,500 Hz tone, the chain is 64% and the mirror chain 15%.

The bin’s match is the two laid end to end. Point the mirror chain the same way as the other and you’d get 79%, point it straight back and you’d get 49%. Which way it points depends on where the dot was when the block began.

For our start it points partly backward at the 1,000 Hz bin, and partly forward at the 2,000 Hz bin. That’s why the two nearest bins read 60% and 70%, although their chains are both 64%.

[[diagram:two-chains]]

So when you look at a bin between 0 and 4,000 Hz, the chain tells you roughly how big the leak is, and the mirror chain pushes it up or down a little, depending on the start. Close to those two ends it’s a big push, and at the end bins themselves the two are equally long, as in your four-sample bin 0.

Now move things yourself: the tone, where it starts, and how long the block is.

[[lab]]

## One curve behind every bin

As you drag the tone from one bin to the next, the matches don’t jump around at random. Leave the mirror chain aside for a moment, and the chain follows a single smooth curve, centered on the tone. The bins only read it wherever they happen to sit.

There’s a reason for the zeros. A bin that’s d bins away from the tone sees a leftover arrow that makes d turns in the block. So one bin away it makes one turn, two bins away two turns, and the curve has to touch zero at each of them.

In the middle, around the tone, is a shape you’ve met. In lesson 10 it was the response of a plain cut through a filter’s list, and your block is a plain cut through the sound, adding up the same turning arrows. Its usual name is the **main lobe**: the hump of matches around a tone, out to the first zero on each side. With the block as it is, cut off plainly at both ends, it reaches one bin each way, which in a 256-sample block is 31.25 Hz.

[[diagram:main-lobe]]

Between the other zeros the curve comes back up, again and again. Those are lesson 10’s side lobes: each **side lobe** is a smaller hump beyond the main lobe, carrying leakage to bins far from the tone. The first reaches 22% of a full match, about one and a half bins out, and the later ones shrink slowly.

[[diagram:side-lobes]]

You can write the whole curve in one line. Call d the distance from the tone to the bin, counted in bins, and N the block length, as before. The angles are in lesson 6’s radians, where π is half a turn.

::: formula
\[ \part{match}{\text{match}} = \part{size}{\left| \frac{\part{top}{\sin(\part{turns}{\pi d})}}{\part{bottom}{N \sin(\pi d / N)}} \right|} \]

```python
import math

N, d = 8, 0.5
x = <<turns|math.pi * d>>
top = <<top|math.sin(x)>>
bottom = <<bottom|N * math.sin(x / N)>>
<<match|print(round(<<size|abs(top / bottom)>>, 2))>>
```

```text
0.64
```

- turns: Half a turn for every bin of distance.
  Here: half a bin, so a quarter turn.
- top: Zero whenever d is a whole number. Those are the zeros of the curve.
  Here: sin of a quarter turn, which is 1.
- bottom: It grows as you move away from the tone, so the side lobes shrink.
  Here: 8 × sin(11.25°), about 1.56.
- size: A match is a length, so the sign goes.
  Here: 1 ÷ 1.56.
- match: The chain alone, with no window, for d other than 0. At d = 0 the match is 1.
  Here: 0.64, your fan of eight arrows.
:::

::: fold Where the formula comes from, in four steps
The book this course follows, Oppenheim and Schafer, *Discrete-Time Signal Processing* (1989), works this out in chapter 11. What we show: with no window, one arrow of a tone d bins from a bin makes a chain whose length, as a share of a full match, is the formula above.

Three reminders from lesson 6. The angle per sample in radians is \(\omega = 2\pi \times \text{tone} / 8000\). The letter \(j\) is a quarter turn counter-clockwise, so \(j \times j = -1\). And \(e^{j\omega n}\) is the dot itself after \(n\) samples.

*Proof.*

::: steps
Take the counter-clockwise arrow at full size, and bin k’s test wheel, which turns back \(\omega_k = 2\pi k / N\) a sample. The bin adds
\[ X[k] = \sum_{n=0}^{N-1} e^{j\omega n} e^{-j\omega_k n} = \sum_{n=0}^{N-1} e^{j\Delta n}, \qquad \Delta = \omega - \omega_k. \]
Why: the two turns add into one, which is the leftover arrow, turning \(\Delta\) a sample.

If \(\Delta\) is not a whole number of full turns (if it is, even a whole circle a sample, every arrow points the same way), then
\[ \sum_{n=0}^{N-1} e^{j\Delta n} = \frac{1 - e^{j\Delta N}}{1 - e^{j\Delta}}. \]
Why: it’s the sum from lesson 12’s proof. The top is the gap between the chain’s start and its end.

For any angle x, \(\left|1 - e^{jx}\right| = 2\left|\sin(x/2)\right|\).
Why: \(1 - e^{jx} = e^{jx/2}\left(e^{-jx/2} - e^{jx/2}\right) = -2j\, e^{jx/2} \sin(x/2)\), and \(-j\) and \(e^{jx/2}\) only turn an arrow.

So the length is \(\left| \sin(N\Delta/2) / \sin(\Delta/2) \right|\). Divide by N, the length of a straight chain of N full-size arrows, and put in \(\Delta = 2\pi d / N\):
\[ \text{match} = \left| \frac{\sin(\pi d)}{N \sin(\pi d / N)} \right| \]
Why: a tone d bins above the bin makes d more turns than the wheel over the block (d below it, d fewer, and the length is the same). A real tone’s arrows and its full match are both half as long, so the share doesn’t change.
:::

\(\blacksquare\)

The mirror arrow gives the same sum with \(-\omega\) in place of \(\omega\): that’s the mirror chain.

Here’s the gap of step two, and the chord of step three.

[[diagram:chain-gap]]

[[diagram:chord]]

For a distance of many bins, though still small next to N, the top swings between 0 and 1 and the bottom is about \(\pi d\). So the side lobes shrink like 1 ÷ (π d): 22% near one and a half bins, still 3% at ten and a half.
:::

## Back to the loud 4

Your blocks are 256 samples, so the bins are 31.25 Hz apart. The keypad’s four row tones are read at bins 22, 25, 27 and 30, and none of them sits on its bin. The 4’s row tone, 770 Hz, is about a third of a bin below bin 25, so it leaks.

Where does it leak to? Bin 27, where you read for the row of 7, is a little over two bins away, on the second side lobe.

[[diagram:keypad-leak]]

A loud 770 Hz tone reads 81% in its own bin and 13% in the 7’s. That’s over your bar, all on its own.

::: fold All four row tones at all four row bins
Each tone alone, at full strength, starting at the right of the wheel.

| tone | bin 22 | bin 25 | bin 27 | bin 30 |
|---|---|---|---|---|
| 697 Hz | **86%** | 10% | 5% | 3% |
| 770 Hz | 10% | **81%** | 13% | 6% |
| 852 Hz | 5% | 11% | **89%** | 8% |
| 941 Hz | 2% | 2% | 4% | **98%** |

Bins 22, 25, 27 and 30 are where you read the rows of 1, 4, 7 and *.
:::

A real 4 has its 1,209 Hz column tone too, and each tone starts wherever it starts. Those change the smaller chains, so the leak of a loud 4 into the 7’s bin lands anywhere from 8.9% to 14.6%. Of 256 pairs of starts, spread evenly round the wheel, 204 get the press thrown out: 144 by the 7’s row, and the other 60 by the row of 1.

::: fold Why only sometimes: the chains, one by one
The chain from 770 Hz into bin 27 is 12.2%. Its mirror arrow is about 52 bins away from that bin, so its mirror chain is tiny, 0.6%. The column tone adds a chain of its own, 2.3%, from an unrelated start.

[[diagram:phase-wobble]]
:::

Now put the rural keys on the same scale. They arrive at a tenth of the strength, so their own bins read from 7.7% to 10.2%.

[[diagram:bar-seesaw]]

To hear every rural key, the bar has to sit below 7.7%. To keep every loud 4 out of the 7’s row, it has to sit at 14.6% or higher. **A faint key’s real tone can be weaker than a loud key’s leak**, and then there’s no bar that works. So moving the bar can’t fix this.

## Soften the edges

So the trouble starts at the two ends of the block. The turn is cut off there, and the arrows at the cut are as long as the ones in the middle, so the unfinished part counts in full.

You’ve cured a sharp cut before. In lesson 10, chopping the ideal filter made its gain ripple, and you tapered the chop with a Hamming window. Do the same to the samples: before the FFT, multiply the block by weights that fade in from zero and back out. We’ll use Hamming’s close cousin, the **Hann window**, a single cosine that starts at 0, rises to 1 in the middle and falls back.

A match now needs a new full match to be measured against, because the window has shrunk the arrows. So we divide by half the sum of the weights, and a tone sitting on its bin still reads 100%.

::: formula
\[ \begin{aligned} \part{weight}{w[n]} &= \tfrac12 - \tfrac12 \cos(2\pi n / N) \\ \part{match}{\text{match}} &= \frac{\part{walk}{\left| \sum_{n=0}^{N-1} \part{soft}{w[n]\, x[n]}\, \part{wheel}{e^{-j 2\pi k n / N}} \right|}}{\part{full}{\tfrac12 \sum_{n=0}^{N-1} w[n]}} \end{aligned} \]

```python
import cmath, math

N, k = 256, 27
X = full = 0
for n in range(N):
    a = 2 * math.pi * n / N
    w = <<weight|0.5 - 0.5 * math.cos(a)>>
    x = math.cos(2*math.pi*770*n/8000)
    wheel = <<wheel|cmath.exp(-1j * a * k)>>
    <<walk|X += <<soft|w * x>> * wheel>>
    <<full|full += w / 2>>
<<match|print(round(<<walk|abs(X)>> / full, 3))>>
```

```text
0.027
```

- weight: Half of one minus a cosine: 0 at the start of the block, 1 in the middle, and back toward 0.
  Here: at sample 64, a quarter of the way in, it’s one half.
- soft: Each sample turned down by its weight, one multiplication each.
  Here: the first and last few samples nearly vanish.
- wheel: Bin k’s test wheel at sample n, turning backward.
  Here: bin 27, where you read the row of 7.
- walk: The same walk as ever, over the softened samples, and its length.
  Here: a loud 770 Hz tone.
- full: What a tone on its own bin would walk, a full match: half of all the weights.
  Here: 64 steps, in place of 128.
- match: The share of a full match.
  Here: 2.7%, where the plain block read 13%.
:::

[[diagram:hann-taper]]

Look at the two ends of the chains. The plain chain stops with a full-length arrow partway round, and the softened one creeps in and out, so it ends nearly where it started. The first side lobe falls from 22% to 2.7%. The price is 256 multiplications a block, small next to the FFT’s 4,096.

Now try whole keys, every key, both customers, with 256 pairs of starts each. The worst leak is 2.7%, the weakest loud tone reads 92% in its own bin, and the weakest rural one 9.2%. Put the bar at 5% and all 32 keys decode, as long as the block lies wholly inside the press.

::: fold Why Hann and not Hamming
Hamming’s window, 0.54 − 0.46 cos(2πn/N), fixes this keypad as well. Its far side lobes die more slowly, though: ten and a half bins out, Hamming leaks 0.4% and Hann 0.03%. Hann also reaches exactly 0 at the ends, where Hamming stops at 0.08.
:::

## Why not half the wait too?

A colleague likes this a lot. “The leaks are tiny now,” she says, “so let’s use blocks of 128 samples and answer twice as fast.”

::: guess
You keep the Hann window and halve the block. What happens to the leaks?
- They stay tiny: The window still softens the edges, so it sounds safe. But count how far apart the bins are now.
- The far ones grow: The far side lobes are as low as ever. Look closer to home.
+ The near ones explode: Yes, to more than half of the tone itself.
---
A loud 1, at 697 Hz, reads **61%** in the bin you use for 770 Hz. That’s no side lobe. The next row’s tone is now standing inside the main lobe.
:::

A window lowers the side lobes, and it also makes the main lobe wider. Look at where its weight sits: it’s above one half only in the middle half of the block. So the softened block acts roughly like one half as long, and a shorter block has a wider lobe.

[[diagram:effective-length]]

In fact the Hann main lobe reaches exactly twice as far as the plain one, two bins each way.

::: fold Why exactly two bins
The window’s cosine is two mirror arrows, turning one bin’s worth each way over the block. So a Hann chain is three plain chains added as arrows: half the plain one at the tone, minus a quarter of the plain one shifted one bin each way. Each plain curve is zero at every whole bin but its own center, so the sum is zero at every whole bin except the tone’s own and the two beside it.

[[diagram:hann-three-curves]]
:::

At 128 samples, two bins is 125 Hz on each side, and 770 Hz is only 73 Hz from 697. At 256 samples it’s 62.5 Hz, and the neighbor is outside.

[[diagram:window-trade]]

That’s the trade every window makes. Low side lobes let you hear a faint tone far from a loud one, and a narrow main lobe lets you tell two close tones apart. A plain cut has the narrowest main lobe and the worst side lobes, and a window that fades trades one for the other.

::: /guess

## Where the bins land

So you have a window, and the block length is still to settle. There’s a sum that seems to settle it. Keep one side of the Hann main lobe, 2 × 8,000 ÷ N Hz, under the 73 Hz between the closest tones, and you need more than 219 samples.

::: pencil
Before you trust that, try it on 224 samples, which passes. The bins are 8,000 ÷ 224 = 35.7 Hz apart, and you read the row of 1 at bin 20. How many bins is a 770 Hz tone from there?

:::: answer Check your answer
Bin 20 is at 20 × 35.7 = 714.3 Hz. That’s 55.7 Hz from 770 Hz, or **1.56 bins**: well inside the main lobe, where a loud 4 puts 14% into the row of 1. Far too much.
::::
:::

The detector never sees the curve, only the bins. So what counts is how far a neighboring tone is from the bin you actually read, wherever that bin fell. Near its edge the Hann main lobe is already low, so a neighbor doesn’t have to be all the way outside. **With loud keys about ten times as strong as the faint ones, the tone of every neighboring row or column has to be at least about 1.75 bins away from the bin you read.** A hotter line makes taller leaks and needs more room.

There’s a ceiling as well. A key press can be as short as about 40 ms, which is 320 samples, and a block has to be able to fit inside one. Your 256 samples can, and their closest neighbor lands 2.26 bins away.

::: fold Every length from 176 to 336 samples
Near the edge of the main lobe the Hann curve reads about 9% at 1.67 bins and 5% at 1.79. Longer isn’t automatically better.

[[diagram:lobe-vs-length]]
:::

::: fold Couldn’t a longer block do without the window?
Hardly ever. The longest block that fits a press, 320 samples with a plain cut, still leaks up to 10.7%, while the faintest rural key reads 6.8%. Of all the lengths up to 320, exactly one plain block squeaks through, 299 samples: its worst leak is 8.9% and its faintest key 9.0%. A sample more or less and it fails, and so it does with a line a little hotter. The window opens the gap from 2.7% to 9.2%.
:::

## Some presses still go missing

A week later the loud customer is back: “Now and then a quick press just vanishes.” The window is in and the bar is right. What you haven’t looked at is where the blocks fall.

Your detector takes one block after another, a new one every 256 samples, and a press can be as short as 320. When no block lies wholly inside the press, it’s split between blocks, each holding a part. Such a block has the start or the end of the press somewhere in its middle: a sharp edge that the window doesn’t soften. So it leaks, and a loud press gets thrown out. In a simulation of 4,000 loud presses of 40 ms, about a third were never read.

[[diagram:blocks-apart]]

::: pencil
How often does a new block have to start, so that one of them always lies wholly inside a 320-sample press? And can your chip pay for it? It has 32,000 multiplications for every 256 samples, and a block costs 4,096 for the FFT and 256 for the window.

:::: answer Check your answer
Every 320 − 256 = **64 samples**. That’s four blocks where there was one, 4 × 4,352 = 17,408 multiplications, so it fits.

In the same simulation, every loud and every rural press was then read, and none as a wrong key. A key that several blocks report still counts once.

[[diagram:blocks-overlap]]
::::
:::

## Can’t you just add zeros?

Your colleague has one more idea. “Keep the short block,” she says, “and stick a pile of zeros on the end. The FFT gets a longer list, so the bins move closer together.” She’s right about the bins. That’s **zero padding**: adding zeros to the end of a block before the DFT, which puts its bins closer together.

Pad your 256 samples of 770 Hz out to 2,048, and the bins are 3.9 Hz apart. One of them now sits almost on the tone and reads about 100%. But the bin at 843.75 Hz, where you read the 7’s row, reads what it did before.

[[diagram:zero-padding]]

The zeros add no sound, so they can’t change the curve. They only read it in finer steps. **Zero padding never narrows the main lobe.** A 128-sample Hann block of a loud 697 Hz tone still reads 38% at 770 Hz, however far you pad it. To tell close tones apart you need more real samples.

::: fold The same hump with a few dots and with many
[[diagram:padding-myth]]
:::

## Fix your detector

Time to set your detector yourself. A call center has joined the line, with headsets so hot that its keys arrive twice as strong as your loud customer’s. It and the rural customer each press all 16 keys. You choose the window, the block length and the bar.

1. Get all 32 presses to decode.
2. Keep the block inside one 40 ms press.

In the lab every block begins with its press. On your line, blocks that start often enough make sure that one holds it. The lab marks the worst leak of any loud key and the weakest own bin of any rural key on one scale. You’re done when the leak is on the left, the rural key on the right, and your bar between them.

[[lab-act2]]

::: broccoli
A press thrown out? Some leak is over the bar. A press never heard? The bar is over a real key. If no bar can do both, the two marks are the wrong way round, and it’s the window or the length that has to change.
:::

## Recap

::: recap
- **Leakage** comes from the block ending partway through a turn of the **leftover arrow**. A whole number of turns, one or more (fewer than one a sample), closes the chain.
- Each bin builds a **chain** and a **mirror chain**. Between the end bins the chain sets the size of a leak, and the mirror chain nudges it with the start.
- The matches follow one curve: the **main lobe** around the tone, then **side lobes** carrying leakage to far bins.
- A **Hann window** lowers the first side lobe from 22% to 2.7% and doubles the main lobe’s reach, so the block length has to suit where the neighbors’ bins land.
- A live detector also needs blocks that start often enough for one to lie inside the shortest press: every 64 samples here.
- **Zero padding** reads the same curve in finer steps. It never narrows the main lobe.
:::

## Before you go on, take a guess

::: fold A block of 64 samples holds exactly 5 turns of a tone. With no window, what leaks into bin 9?
Nothing. Against bin 9 the leftover arrow makes 4 turns and the mirror one 14, so both chains close.
:::

::: fold A 400-sample block. How many Hz does the Hann main lobe reach on each side?
The bins are 8,000 ÷ 400 = 20 Hz apart, and two bins is 40 Hz. That block lasts 50 ms, though, too long for your keypad.
:::

::: fold A faint tone sits about 10 bins from a loud one that isn’t on a bin. Window or no window?
Window. With none, the side lobes out there still reach about 3% of the loud tone. Hann’s are about a hundred times lower.
:::

## Can you spot the bug?

A colleague adds the Hann window to the detector and tests it on a tone that sits right on bin 32.

```python
import cmath, math

N, k = 256, 32
total = 0
for n in range(N):
    a = 2 * math.pi * n / N
    w = 0.5 - 0.5 * math.cos(a)
    x = math.cos(a * k)
    total += w * x * cmath.exp(-1j * a * k)

full = N / 2
print(round(abs(total) / full, 2))
```

::: fold Show me
It prints 0.5, and it should print 1. She still divides by N ÷ 2, the full match of a plain block, but the window has thrown away half of that. Every match is halved, so at a bar of 5% the faintest rural key, which reads 9.2% when measured properly, reads 4.6% and is never heard. A full match is half the sum of the weights.
:::

## Your turn

1. Eight samples, a 3,500 Hz tone and the 3,000 Hz bin. How much does the leftover arrow turn over the block, and does the chain close?
2. You pad a block to 2,048 samples. How far apart are the bins, and which one is nearest 770 Hz?
3. Run the file you start with, from the top of this page. It presses all 16 keys on both lines, throws out loud ones and never hears faint ones. Change two lines until it says done.

::: fold Check your answers
**The first one.** 157.5° − 135° is 22.5° a sample, so half a turn in all. It doesn’t close.

**The second one.** 8,000 ÷ 2,048 is about 3.9 Hz apart, and the nearest one to 770 is bin 197, at 769.5 Hz.

**The file.** It’s `WINDOW = "hann"`, and a `BAR` above the worst leak and below the weakest faint key, such as 0.05. The 256 samples can stay.

Without a window you’d need `N = 299` and a `BAR` of 0.09, with nothing to spare. Try it, then try 298.
:::

::: fold Build it: your own windowed match
Write `match(x, k)`: a block of samples and a bin number in, the share of a full match out, with a Hann window. The tests use the loud 770 Hz tone from above.

```python
import cmath, math

def match(x, k):
    ...

x = [math.cos(2*math.pi*770*n/8000)
     for n in range(256)]
assert round(match(x, 25), 2) == 0.92
assert round(match(x, 27), 3) == 0.027
```
:::

::: fold One way to write it
```python
import cmath, math

def match(x, k):
    N = len(x)
    total = full = 0
    for n in range(N):
        a = 2 * math.pi * n / N
        w = 0.5 - 0.5 * math.cos(a)
        total += w * x[n] * cmath.exp(-1j*a*k)
        full += w / 2
    return abs(total) / full

x = [math.cos(2*math.pi*770*n/8000)
     for n in range(256)]
print(round(match(x, 25), 2))
print(round(match(x, 27), 3))
```
:::

## Next on the line

The keypad works, and the next request comes from a newspaper. People will call its tip line with stories they shouldn’t be telling, so every voice has to be disguised before a reporter hears it. The plan is to move every tone in the call up by 300 Hz, which keeps the words and loses the owner.

You know how to make a wheel turn faster: multiply by another wheel. So you multiply the call by a 300 Hz tone and ship it. An hour later the reporters ring to say that there’s a second voice under every caller, a little lower, mumbling the same words.

Where did a second voice come from, when all you did was multiply?
