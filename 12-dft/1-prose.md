# Which Key Did They Press?

## Press 1 for billing

The old exchange in the basement had one more job, and now it’s yours. A customer calls support, hears “press 1 for billing”, and presses a key, and your line has to work out which one. The trouble is that no key ever reaches you. All that arrives is a short beep, written down as a list of samples, exactly like a voice.

If you hold a phone to your ear and press a key, you hear what sounds like a single note. It’s two notes at once, though. The keys sit in a grid, every row of the grid has its own low tone, every column has its own high tone, and a key plays both of its tones together. So the key 5 is 770 Hz plus 1,336 Hz. This two-tone scheme is called **DTMF**, short for dual-tone multi-frequency.

[[diagram:keypad]]

Why bother with two? A voice or a hum can easily produce one steady tone by accident, but it’s much rarer to hit two at once, one from each of these two groups. (The fourth column, with A to D, is part of the standard, although you’ve probably never held a phone that had it.)

So your job comes down to this: you get a short stretch of samples with two tones hiding in it, and you have to say which two. If you could ask a list of samples about one tone at a time, “is there any 770 Hz in you?”, you’d only have to go through the eight candidates. Let’s find out how to ask.

## Ask the samples one question

We’ll start away from the keypad, with a tone that’s easy to work by hand. Here are eight samples of a 2,000 Hz tone. Its dot turns a quarter of the wheel from each sample to the next, so it reads right, top, left, bottom, and the samples, the dot’s left-right positions, go 1, 0, −1, 0, and round again.

Now pretend you don’t know that. You have the list, and you want to ask it, “is there 2,000 Hz in you?” Here’s the simplest thing that could work. Make your own copy of the tone you’re looking for, which we’ll call a **test tone**, multiply it with the recording sample by sample, and add up the products.

```text
recording   1  0 −1  0  1  0 −1  0
test tone   1  0 −1  0  1  0 −1  0
products    1  0  1  0  1  0  1  0   sum 4
```

It works because the two agree. Where the recording is positive, so is your copy, and where the recording is negative your copy is too, so no product ever comes out below zero and the sum piles up. A copy of the wrong tone would sometimes disagree, and those products would pull the sum back down.

::: guess
Now ask the same eight samples about 1,000 Hz. Its test tone turns 45° a sample and reads 1, 0.71, 0, −0.71, −1, −0.71, 0, 0.71. What do the products add up to?
- 4: That’s what the matching tone got. This one stops agreeing with the recording partway through.
- 2: Look at sample 4 as well as sample 0. The recording is +1 at both.
+ 0: Exactly zero.
- Below zero: Count the positive products against the negative ones. Does either side win?
---
Only two products aren’t zero: +1 at sample 0 and −1 at sample 4. They cancel to nothing.
:::

[[diagram:test-tone]]

Try 0 Hz (a tone that never turns, so 1, 1, 1 and so on), or 3,000 Hz, or 4,000 Hz, and you’ll get zero each time. So far it looks as if you’ve built a perfect tone detector in one line of arithmetic.

::: /guess

## The same tone, a moment later

A keypad doesn’t start its beep when it suits you. Suppose your eight samples had started one sample earlier in the same beep, or, what comes to the same thing, the tone ran a quarter turn behind. In lesson 3’s words, it has a different **phase**. The list now reads 0, 1, 0, −1, 0, 1, 0, −1.

::: guess
It’s still nothing but a 2,000 Hz tone. What does your 2,000 Hz test tone, 1, 0, −1, 0, say about it now?
- 4, as before: The tone is the same, but the list isn’t. Multiply it out sample by sample.
- −4: That would need every sample to sit opposite its copy. Try the product at sample 0.
+ 0: Nothing at all.
---
Every single product is zero, so your detector swears there’s no 2,000 Hz in a list that holds nothing else.
:::

[[diagram:hidden-tone]]

The figure shows why. Wherever the recording is busy, your copy happens to be resting at zero, and the other way round. A detector that only works when the caller presses the key at the right instant isn’t much of a detector.

::: /guess

## Turn it into a walk

The fix is easiest to see as a walk on a map. Take a wheel that turns at the speed you’re asking about, but **backward**, clockwise. We’ll call it the **test wheel**. At 2,000 Hz it points right, then down, then left, then up, and then does it again. At each sample, you take a walk in the direction the wheel points, as far as the sample says. A negative sample means you walk the other way.

Four samples are enough to try it. The recording is 1, 0, −1, 0.

- Sample 0: the wheel points right, and the sample is 1. One step right.
- Sample 1: the sample is 0. Stay put.
- Sample 2: the wheel points left, and the sample is −1. Walking backward along “left” takes you one step right.
- Sample 3: stay put.

You end up 2 steps to the right of where you began.

[[diagram:sample-arrow]]

Look at what those steps are. The right and left ones are the products with your first test tone, 1, 0, −1, 0, because that’s the test wheel’s left-right position. Steps up and down would be the products with a second test tone, the wheel’s up-down position: 0, −1, 0, 1. So a walk is two tests at once, one to say how far right you end up (the **left-right sum**) and one to say how far up (the **up-down sum**, negative when you end up below).

::: guess
Your turn, with the four samples that hid: 0, 1, 0, −1. Same wheel, so it points right, down, left, up. Where do you end up?
- Back where you started: That’s what the first test said. Now take the steps one at a time, up and down included.
+ 2 steps down: Yes.
- 2 steps right: Samples 0 and 2 are zero now, so nothing moves you sideways.
---
Sample 1 is one step down. At sample 3 the wheel points up and the sample is −1, so that’s one more step down. You’ve just caught the tone that hid.
:::

Now let’s go back to eight samples and add a third recording, a tone that starts halfway between the other two, 45° below the right. Its samples are 0.71, 0.71, −0.71, −0.71, and again.

| tone starts | left-right | up-down |
|---|---|---|
| at the right | 4 | 0 |
| 45° below | 2.83 | −2.83 |
| at the bottom | 0 | −4 |

The middle row’s walk goes diagonally, and Pythagoras says how far it got: √(2.83² + 2.83²) is 4. So all three walks end 4 from where they began, each in the direction where its tone’s dot started.

[[diagram:shadows]]

::: /guess

How far a walk ends from its start says how strongly the recording agrees with the test wheel, and we’ll call it the **match**. The direction it ends in tells you the phase, which a keypad decoder can happily ignore.

## Why turn the wheel backward?

The walk works, but a backward wheel is an odd thing to reach for. Lesson 6 explains it. A real tone is two arrows, each half the tone’s height (a tone of height 1 swings between +1 and −1). One half turns forward, its mirror turns backward, and laid tip to tail they always land on the horizontal line, at the sample you hear.

[[diagram:mirror-arrows]]

Your walk multiplies each sample by the test wheel’s arrow, and multiplying arrows adds their angles, so both halves get turned by wherever the test wheel points. Do it once with numbers. Take the 2,000 Hz tone 1, 0, −1, 0 at sample 1. Its forward half, 0.5 long, has turned 90° forward and points up. The test wheel has turned 90° back. Together that’s 0°, so the half points right. Its mirror half points down, and another 90° back leaves it pointing left. Half a step right and half a step left make no step, which is what a sample of 0 should do.

::: pencil
Now sample 2. Both halves have turned 180°, one each way, and so has the test wheel. Which way does each half step?

:::: answer Check your answer
The forward half turns 180° forward and 180° back, so it points right again. The mirror half turns 180° back and 180° back, a whole turn, so it points right too. That’s one step right, the step you walked.
::::
:::

The same thing happens at every sample:

- The **forward half** turns 90° forward, and the test wheel turns it 90° back. It stands still, like a fan under a strobe light that flashes once per turn. All of its little steps point the same way and pile up.
- The **mirror half** was already turning backward, and now it gets turned back even more, 180° a sample. It steps out, steps back, steps out, steps back, and goes nowhere.

[[diagram:unspin]]

So only the forward half travels, half a step per sample. In four samples that’s 2, and in eight it’s 4, just what you walked. **A tone of height 1 that fits a whole number of turns into the N samples of your recording gets a match of N ÷ 2 from its own test wheel**, wherever its dot started. A wheel that turned forward would have frozen the mirror half instead, which works too, and backward is simply the choice everybody made.

There are two odd ones out. A tone at 0 Hz never turns, and one at 4,000 Hz just flips, so each is its own mirror and both halves pile up. They can reach N, but only if they start at the right or the left. Start them a quarter turn off and every sample is zero.

## Which test wheels?

You could build a test wheel for any tone you like, 1,000 Hz, 1,001 Hz, 1,001.5 Hz. Which ones are worth building? Your own guess from earlier has the clue. The 1,000 Hz test didn’t just give a small number on that 2,000 Hz tone. It gave exactly zero.

Watch it as a walk. A 1,000 Hz test wheel turns back 45° a sample, against a forward half that turns 90°, which leaves 45° a sample. Over eight samples that’s exactly one whole turn, so the eight little steps point in eight evenly spread directions. Tip to tail they draw an octagon, and you finish where you started. The mirror half is left with 135° a sample to turn, which makes three whole turns, so it gets home too.

[[diagram:polygon]]

That works whenever the tone and the test wheel make **different whole numbers of turns** in the recording, each no more than N ÷ 2 (4 turns in eight samples, which is 4,000 Hz): the walk closes, and the match is zero. So the natural set of test wheels is the one where each makes a whole number of turns, and a tone that sits on one of them leaves the others silent. (Past 4,000 Hz there’s a twist, and it’s coming.)

We’ll call the number of samples you test together a **block**, and its length N. The wheel that makes k turns in a block turns k × 360° ÷ N a sample, which is the tone k × 8,000 ÷ N Hz. For N = 8 that’s 0, 1,000, 2,000, 3,000 and 4,000 Hz.

[[diagram:bin-wheels]]

Each of these gets a numbered slot, called a **bin**. Bin k is for the wheel that makes k turns in a block.

::: pencil
Your recording is N = 16 samples long. Which tone is bin 3, and which bin is 2,000 Hz?

:::: answer Check your answer
Bin 3 is 3 × 8,000 ÷ 16 = 1,500 Hz. And 2,000 Hz makes 4 turns in 16 samples, so it’s bin 4.
::::
:::

Walk the block against bin k’s wheel and draw one arrow from the start to the end of the walk. That arrow is written X[k], and its length is the bin’s match. The list of the arrows X[0] to X[N − 1], one for each of the N bins, is the **DFT**, the discrete Fourier transform.

Here’s one walk as a program:

::: formula
\[ \begin{aligned} \part{lr}{\text{left-right}} &= \sum_{n=0}^{N-1} x[n] \part{cos}{\cos\part{angle}{(2\pi k n / N)}} \\ \part{ud}{\text{up-down}} &= -\sum_{n=0}^{N-1} x[n] \part{sin}{\sin(2\pi k n / N)} \\ \part{match}{\text{match}} &= \sqrt{\text{left-right}^2 + \text{up-down}^2} \end{aligned} \]

```python
import math

x = [0, 1, 0, -1, 0, 1, 0, -1]
N, k = 8, 2
lr = ud = 0
for n in range(N):
    angle = <<angle|2 * math.pi * k * n / N>>
    <<lr|lr += x[n] * <<cos|math.cos(angle)>>>>
    <<ud|ud -= x[n] * <<sin|math.sin(angle)>>>>
match = <<match|math.hypot(lr, ud)>>
print(round(match, 2))
```

```text
4.0
```

- angle: How far the test wheel has turned by sample n. The code counts a full turn as 2π, lesson 6’s radians.
  Here: with k = 2 and N = 8, a quarter turn per sample.
- cos: The wheel’s left-right position.
  Here: 1, 0, −1, 0, your first test tone.
- sin: How far down the wheel points, since it turns clockwise.
  Here: 0, 1, 0, −1.
- lr: Add up the right and left steps.
  Here: every product is zero, so 0.
- ud: Add up the up and down steps. The minus sign makes “down” negative.
  Here: −4.
- match: Pythagoras, from the start of the walk to its end.
  Here: 4, the tone that hid.
- all: One bin is two sums and a square root.
:::

One thing looks wrong. There are eight bins for N = 8, but bin 6 would sit at 6,000 Hz, beyond the limit. Its wheel turns back 6 × 45° = 270° a sample, and turning back 270° lands exactly where turning forward 90° does. So bin 6 is really a forward 2,000 Hz wheel, and it freezes the mirror half. That’s lesson 4’s alias again. **In a recording of ordinary numbers, bin N − k always matches exactly as strongly as bin k**, so you only need bins 0 to N ÷ 2.

[[diagram:dft-bars]]

Lesson 1 asked you to believe that a voice is lots of tones added together, and promised that you’d see it. This is how you look: give the DFT a block of anybody’s voice, and it lists how much of each tone is in there.

::: fold How the book writes it
The book this course follows, Oppenheim and Schafer, *Discrete-Time Signal Processing* (1989), writes the same walk in one line, in chapter 8. Each sample gets the arrow \(e^{-j 2\pi k n / N}\), and X[k] is where the walk ends. That’s the arrow of the DFT, and the match is its length.

::: formula
\[ \part{end}{X[k]} = \part{sum}{\sum_{n=0}^{N-1}} \part{step}{x[n]\, \part{wheel}{e^{-j 2\pi k n / N}}} \]

```python
import cmath

x = [0, 1, 0, -1, 0, 1, 0, -1]
N, k = 8, 2
X = 0
<<sum|for n in range(N):>>
    w = <<wheel|cmath.exp(-2j * cmath.pi * k * n / N)>>
    <<sum|X += <<step|x[n] * w>>>>
print(round(<<end|abs(X)>>, 2))
```

```text
4.0
```

- wheel: The test wheel’s arrow at sample n. The minus sign is the backward turn.
  Here: right, down, left, up.
- step: That arrow, stretched by the sample, and flipped if the sample is negative.
  Here: at sample 1, a step down.
- sum: Lay the steps tip to tail.
  Here: eight samples.
- end: X[k] is an arrow, and its length, abs(X), is the match.
  Here: 4.
:::
:::

::: fold Why the walk closes, and why the phase doesn’t matter, step by step
**What we show.** For a tone that makes m whole turns in N samples, with m more than 0 and less than N ÷ 2, only bins m and N − m are not zero, and their match is N ÷ 2 wherever the tone’s dot started. The two ends, m = 0 and m = N ÷ 2, come out differently.

*Proof.*

::: steps
A tone starting an angle φ behind is \(\tfrac12 e^{-j\varphi} e^{j 2\pi m n / N} + \tfrac12 e^{j\varphi} e^{-j 2\pi m n / N}\).
Why: it’s the two half arrows, each starting φ away from the right, on opposite sides.

In bin k, the forward half’s steps turn by \(r = e^{j 2\pi (m-k)/N}\) from one sample to the next.
Why: multiplying arrows adds their angles, and the test wheel takes k turns off.

If r = 1, the sum \(1 + r + \dots + r^{N-1}\) is N.
Why: every step points the same way.

Otherwise call that sum S. Then \(S - rS = 1 - r^N\), so \(S = (1 - r^N)/(1 - r)\).
Why: multiplying by r moves every term up one place, and all but two cancel.

Here \(r^N = 1\), so S = 0.
Why: m − k is a whole number, so N steps make whole turns. This is the closed octagon.

The mirror half works the same way with m + k in place of m − k, so it piles up only in bin N − m.
Why: it turns the other way.

With m between 0 and N ÷ 2, bin m therefore holds \(\tfrac12 e^{-j\varphi} N\), whose length is N ÷ 2.
Why: turning an arrow by φ doesn’t change its length. Its direction is where the dot started.

At the two ends, m = 0 or N ÷ 2, both halves land in one bin, and it holds N cos φ, which does depend on φ.
Why: the two half arrows are mirrors, so their up-down parts cancel.

For any recording of ordinary numbers, bin N − k is bin k’s mirror arrow.
Why: its test wheel is bin k’s wheel flipped top to bottom, so every step is flipped too.
:::

\(\blacksquare\)

The book calls one N-th of a turn backward \(W_N = e^{-j 2\pi / N}\), and writes each step as \(x[n]\, W_N^{kn}\). It’s the same arrow.
:::

That’s enough theory to play with. The lab walks the samples for you, one little arrow each, and lets you change the tone, where it starts, the block length and the test wheel. It asks you three things along the way, and the first one unlocks the controls.

[[lab]]

## Tones that fall in the same bin

Now back to the keypad, with the eight samples we’ve been using. Their bins are 1,000 Hz apart, so all four row tones, 697 to 941 Hz, sit closest to bin 1. That bin lights up for any row and can’t say which.

That spacing between neighboring bins, 8,000 ÷ N Hz, is called the **frequency resolution**. A longer block brings the bins closer together. To put it another way, N samples last N ÷ 8,000 seconds, and the longer you listen, the finer you can tell tones apart.

::: guess
Take N = 40, so the bins are 200 Hz apart. Do 770 Hz and 852 Hz, the rows of the keys 5 and 8, get different bins?
- Yes, 82 Hz is enough: Divide each tone by 200 and round to the nearest bin. Where do they land?
+ No, both land on bin 4: Yes. Their keys would look the same.
- Only if they start in phase: Where a tone starts doesn’t move it to another bin.
---
770 ÷ 200 is 3.85 and 852 ÷ 200 is 4.26, so bin 4 at 800 Hz is the nearest for both.
:::

[[diagram:bins]]

::: /guess

The figure shows three block lengths. At 100 samples each row tone has a bin of its own, but the bins are next door to each other. Is it worth going longer, to leave an empty bin between them?

It depends on what a tone does to a bin it isn’t on. Take a tone exactly halfway between two bins. Neither wheel makes the right number of turns, so neither walk piles up fully, and neither one closes. In a long block, and away from 0 and 4,000 Hz, each of the two bins gets about 64% of a full match. We’ll call this overflow into other bins **spill**. It gets weaker further away:

[[diagram:spill]]

::: fold Where the 64%, 21% and 13% come from
Take one forward half arrow and a test wheel that’s d bins off. Over the block, the steps turn through d turns, so they form d turns’ worth of an arc, N steps long. Summing them is step four of the proof above, with \(r^N\) a turn of d × 360° and r a turn of d × 360° ÷ N. The distance between two points of a radius-1 wheel that are an angle θ apart is 2 sin(θ ÷ 2), so as a share of the full N the match is

\[ \frac{|\sin(180^\circ \times d)|}{N \sin(180^\circ \times d / N)} \]

In a long block that gives about 64% at d = 0.5, 21% at 1.5 and 13% at 2.5, and 0 at whole numbers of bins other than 0. The mirror half adds or takes away a percent or so, which is why the text says “about”.
:::

So here’s what an empty bin buys. A tone is never more than half a bin from its nearest bin, so its own bin gets about 64% or more. If the next row’s bin is two or more further on, it’s at least one and a half bins from your tone, and gets at most about 21% of that tone. That’s three to one. With no empty bin, the rival can be much closer. At 100 samples, the key 5 gives its own row bin 77% and the 697 Hz bin next door 48%, which is too close for comfort.

## Silence needs a bar

Most of the time nobody is pressing anything, and “take the strongest row and the strongest column” would still name a key, because in a block of faint hiss some bin is always the strongest. So give the detector a **bar**: a tone counts only when its bin’s match clears it, and a key counts only when exactly one row and exactly one column clear it. Silence clears nothing.

From here on, read every match as a share of a full one, the N ÷ 2 that a tone of height 1 gets when it sits dead on its bin. Where should the bar go? Below what a key’s own bins get, about 64% or more, and above what leaks past an empty bin, about 21%. The key’s other tone adds a few percent of its own on top of that, so **25%** is just high enough to stay clear of the leaks. And since a key’s own bins get so much more, a quiet caller still clears it.

## Read the account number

The support line asks callers for their four-digit account number, and the digits arrive as four beeps. You don’t know them. Pick a block length, then read each press by choosing the row bin and the column bin that clear the bar, and the lab looks up the key.

Callers aren’t all equally loud, so some presses will match lower than others. In the lab each block begins when its press does. Start at N = 40, where the rows at 770 and 852 Hz share a bin, and lengthen the block until every keypad tone has room.

[[lab-act2]]

::: broccoli
A press won’t read? Look at what’s under each little triangle. Two tones with the same bin number need a longer block, and so does a pair with no empty bin between them. If the lab says the block is too long, shorten it.
:::

## Decoding the key 5

Several lengths work, as you’ve seen in the lab. So why is **205** samples the classic pick for keypad detectors? Nearly every length with an empty bin between the tones tells them apart. But at 8,000 samples a second, 205 also puts all eight tones close to the middle of their bins, where less of them spills (the [MathWorks example](https://www.mathworks.com/help/signal/ug/dft-estimation-with-the-goertzel-algorithm.html) chooses it for that reason). They land on bins 18, 20, 22, 24 and 31, 34, 38, 42, and the block lasts 25.6 ms. A receiver has to accept presses as short as about 40 ms, so that fits.

So let a customer press 5. Your line takes 205 samples of 770 Hz plus 1,336 Hz, each of height 1, both starting at the right of the wheel, and walks them against just the eight bins it cares about. A full match is N ÷ 2 = 102.5.

Bin 20, for 770 Hz, comes out at 90%. Bin 34, for 1,336 Hz, comes out at 92%. None of the other six gets past 13%. Row 770, column 1,336: that’s your 5. If both tones start a quarter turn behind instead, the winners read 88% and 91%, so the phase hardly matters.

Why not 100%? A 770 Hz tone turns about 19.7 times in 205 samples, not a whole number, so it sits a bit off its bin and spills: bin 19 gets 32% and bin 21 gets 20%. (The name for this spill is leakage, and it comes back later on.)

::: fold All eight matches
| tone | bin | share of 102.5 |
|---|---|---|
| 697 Hz | 18 | 13% |
| **770 Hz** | **20** | **90%** |
| 852 Hz | 22 | 12% |
| 941 Hz | 24 | 7% |
| 1,209 Hz | 31 | 8% |
| **1,336 Hz** | **34** | **92%** |
| 1,477 Hz | 38 | 6% |
| 1,633 Hz | 42 | 3% |

The bins’ own tones are 702.4, 780.5, 858.5, 936.6, 1,209.8, 1,326.8, 1,482.9 and 1,639.0 Hz.
:::

At this length, try all sixteen keys, at every phase, at full strength and with no other noise. A key’s own two bins never drop below 86%, and no other keypad bin gets above about 16%. The 25% bar sits between them with room on both sides, so a key can arrive at a third of its full strength, where its bins still read about 29%, and count, as long as the block lies wholly inside the press.

[[diagram:key5-bars]]

::: romanesco
Only the eight keypad bins are ever checked. Bin 19 sits above the bar in that picture, and it can’t do any harm, because nobody asks it.
:::

::: fold What if a block starts in the middle of a press?
A detector on a live line takes one block after another, and it can’t know when a key will go down. A 40 ms press is 320 samples, though, so wherever the blocks fall, at least one of them has 160 or more of the press in it, more than three quarters. A simulation of all sixteen keys at full strength, with 200 random pairs of phases each and a block that holds 160 samples of the press and silence for the rest, reads every one correctly: the key’s own bins stayed at 69% or more, and the other keypad bins at 21% or less.
:::

::: fold The DFT sits on lesson 6’s unit circle
Lesson 6 gave you H(z), the number a tone \(z^n\) is multiplied by. A recording has something similar, the z-transform that lesson 6 mentioned: add up \(x[n]\, z^{-n}\) over its samples. Put \(z = e^{j 2\pi k / N}\), one of N evenly spaced points on the unit circle, and the sum is exactly X[k]. So the bins are N readings around the circle where you placed your zeros and poles.

[[diagram:circle-bins]]
:::

## Recap

::: recap
- **DTMF:** a key is its row’s low tone plus its column’s high tone.
- The **match** is how far you end up when each sample is a step along a backward **test wheel**. For a tone that sits on a bin, it’s the same wherever the dot started.
- **Bin** k uses the wheel that makes k turns in N samples, at k × 8,000 ÷ N Hz. The **DFT** is the list of the N arrows X[k], and their lengths are the matches.
- The **frequency resolution** is 8,000 ÷ N Hz, so close tones need a long block.
- A key counts when exactly one row and one column clear the **bar**.
:::

## Before you go on, take a guess

::: fold A block of 8 samples holds a 3,000 Hz tone of height 1. Which bins are not zero?
Bins 3 and 5, with 4 each. Bin 5 is bin 3’s mirror, 8 − 3.
:::

::: fold The same key arrives half as loud. What happens to its matches?
Every one halves, own bins and spill alike, because the walk’s steps are all half as long. The bar stays where it is, which is why it has to leave room.
:::

::: fold Bin 20 reads 90%. Is the tone at 780.5 Hz?
Not necessarily. The DFT never says where a tone is, only how well the recording matches wheels fixed in advance. A 770 Hz tone matches bin 20’s, at 780.5 Hz, at 89%, and bin 19’s at 32%.
:::

## Can you spot the bug?

A colleague writes the line that finds each tone’s bin. It passes her test, which presses 5.

```python
N = 205
for tone in (697, 770, 852, 941):
    k = int(tone * N / 8000)
    print(tone, "Hz -> bin", k)
```

::: fold Show me
`int` chops instead of rounding, so the four rows get bins 17, 19, 21 and 24 in place of 18, 20, 22 and 24. The key 5 still reads at full loudness, only because bin 19 picks up 32% of the 770 Hz tone, just over the bar. A quieter caller drops below it, and 697 Hz, at 0.86 of a bin from bin 17, never gets near. Use `round`.
:::

## Your turn

1. You want bins 50 Hz apart. How long is the block, and how long does it last?
2. Walk 0, −1, 0, 1 against the 2,000 Hz test wheel. Where do you end up?
3. Run the file you start with, from the top of this page. It dials a number and reads it back with blocks that are too short. Change one line, and find the shortest block that makes it say done.

::: fold Check your answers
**The first one.** 8,000 ÷ 50 = 160 samples, which is 20 ms.

**The second one.** Two steps up. Sample 1 is −1 while the wheel points down, and sample 3 is 1 while it points up.

**The file.** It’s the `N = 40` line, and the shortest that says done is 166. The program asks for the number to read correctly, for an empty bin between neighboring tones, and for a block no longer than a 40 ms press.
:::

::: fold Build it: a keypad decoder of your own
The whole method:

```
function decode(block):
    N = length(block)
    full = N / 2
    for each of the 8 keypad tones:
        k = round(tone * N / 8000)
        share = match(block, k) / full
    if exactly one row and exactly one column share > 0.25:
        return the key where they cross
    return no key
```

One bin costs two multiplications per sample. How many is a block of 205 samples, with eight bins? When you’ve counted, extend your decoder to say how sure it is, and feed it two keys pressed at once.
:::

::: fold The count, for the decoder you built
8 × 205 × 2 = 3,280 multiplications a block.
:::

## Next on the line

The detector reads account numbers, and billing is happy for about a week. Then they report that some callers get transferred in the middle of a sentence. Every so often a voice happens to be strong at a row tone and a column tone at once, and your detector hears a key that nobody pressed.

A real key press has little away from its two tones, while a voice has energy all over, so you can tell them apart if you look at every bin, 0 to 102. Each of those 103 bins takes 2 multiplications for each of 205 samples, which is 42,230 per block, and with about 39 blocks a second it comes to 1.65 million. And here’s the number nobody has needed until today: the cheap chip from lesson 9 can do only about a million multiplications a second.

So it falls further behind with every call. But are those really 1.65 million *different* multiplications?
