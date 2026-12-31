# The Whistle That Changed Its Mind

## Good news from the clinic

The east route sounds crisp again, and for a couple of weeks nobody complains about anything. Then comes news from a hearing clinic, which runs check-ups over your line. The patient sits at home with headphones on, the clinic plays pure test whistles, one pitch at a time, and the patient says “yes, I hear it” or “no”. This week the audiologist calls you herself, and she sounds delighted.

“Every patient hears the 5,000 Hz whistle,” she says. “Even Mr. Duarte, and he hasn’t heard his own doorbell in years!”

That sounds a bit too good. Many people lose the high tones first as they get older, so you ask her to check. This time she gives each patient a tone generator: turn the knob until it matches what you heard. They all stop at the same place, and it isn’t 5,000. It’s **3,000 Hz.**

It isn’t a fuzzy 5,000, or a faint 5,000 with some crackle on it. It’s a clear, steady 3,000. So Mr. Duarte, who may not be able to hear 5,000 Hz at all, has just passed a test on it. A line that drops a tone is bad enough. Yours swaps it for another one, and nobody notices.

Who did it? The clinic’s whistle really is 5,000 Hz, and a meter on the generator says so. Your boost box from lesson 3 is linear and time-invariant, so once it settles it can’t turn one pitch into another. Neither can anything else on the line that keeps those two promises.

But look at where the promises start. They’re about systems that take in a list of numbers and give one back. Before any of them gets a turn, something takes a *sound* and makes the list. Nobody has looked at that step yet.

## Between two samples, nobody’s watching

Sound in the air is a smooth wobble of pressure. The clinic’s speaker makes one, and the phone’s microphone picks it up. That sound, the one that went into the phone before sampling, we’ll call **the true tone**. It’s what the patient is supposed to get.

The phone doesn’t hold on to a wobble. You know what it holds from lesson 1: each sample is one measurement of the sound at one moment. The number of samples in one second is the **sampling rate**, and on your line it’s 8,000. So there’s 1 ÷ 8,000 of a second from one look to the next, which is 125 microseconds. What does the sound do in between? The phone has no idea. It isn’t looking. (The part that does the looking is called the sampler.)

[[diagram:sampler]]

What’s left at the end is a list of numbers. That list is what the phone **stores**, and nothing else survives sampling. Every box you’ve built works on the list. So does every program you’ll ever write for this line. None of them has met the true tone.

::: guess
Could two different true tones ever hand the phone the very same list, sample for sample?
- No, never: It sounds like it should be impossible! But the phone sees nothing between samples. Could two waves disagree only in the gaps?
- Only at different volumes: A louder tone gives bigger numbers, so its list differs. Think about pitch instead.
+ Yes, they can: You have a suspicious mind, and that’s the right one to bring to this job.
---
Two waves that agree at every sample and differ only in the gaps give the same list, and the phone never sees the gaps. The two can be far apart in pitch, too. Let’s go looking.
:::

## Round up the suspects

You have everything you need from lesson 3. A tone is a dot turning counter-clockwise on a wheel, 360° × tone ÷ 8,000 per sample, and the sample is the dot’s left-right position, far right +1, far left −1. (In lesson 1’s words, it’s the cosine of the dot’s angle.) That’s 45° for every 1,000 Hz.

You’ve met this pair before: in lesson 1, the booster’s 5,000 Hz tone hid at 3,000 Hz, and you had to take my word for it. Now you can see why. So let’s take the suspect, the 5,000 Hz whistle, and put beside it a 3,000 Hz tone like the one the patients matched. Both dots start at the right.

::: pencil
Write down samples 0 to 4 of each tone. The whistle turns 225° per sample, the 3,000 Hz tone 135°, and the only awkward number you need is cos 45° = 0.71.

:::: answer Check your answer
| n | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 5,000 Hz | 1 | −0.71 | 0 | 0.71 | −1 |
| 3,000 Hz | 1 | −0.71 | 0 | 0.71 | −1 |

The same list. Carry on as long as you like: they never part. (Run a computer through ten thousand samples and it does find a difference, around the eleventh decimal place. That’s its own rounding.)
::::
:::

Two tones, 2,000 Hz apart, and the phone can’t tell which one it heard. Drawn as waves they look nothing alike. Watch them agree anyway.

[[diagram:same-dots]]

There’s your bug. A tone like that 3,000 Hz one is called an **alias**: a lower, false tone that gives the same samples as a higher, true one.

And why do the patients get the false one, and not the true one? At the far end, the line turns the list back into sound. It gets only the list, so it needs a rule for choosing, and the rule is this: of the tones that could have made these samples, play the low one, no higher than 4,000 Hz. For any tone that really was below 4,000 Hz, that’s the right choice. For the whistle it’s the wrong one.

## More than half a turn

But why do those two lists match at all? Are 5,000 and 3,000 a lucky pair? The wheel knows.

Lesson 3’s wheels stopped at 4,000 Hz, where the dot jumps 180° straight across with every sample. Nobody said a tone has to stop there.

Here’s how far a few tones turn the dot between two samples:

- 1,000 Hz: 45°
- 3,000 Hz: 135°
- 4,000 Hz: 180°, a flip
- 5,000 Hz: 225°
- 7,000 Hz: 315°
- 8,000 Hz: 360°, a full turn

The whistle’s dot turns 225° between two looks. Start at the right, go 225° counter-clockwise, and you land at the lower left. The 3,000 Hz dot turns 135° and lands at the upper left. Draw a horizontal line through the center of the wheel, and the two spots are mirror images across it: one above, one below, exactly as far to the left. A sample only reads left-right. It can’t tell them apart.

And that’s no coincidence, because 360° − 225° = 135°. The whistle’s dot stops 135° *short* of a full turn, so it sits 135° below the start, while the other sits 135° above it. After n samples it’s n × 135° below against n × 135° above. Step through it and watch the two stay partners.

[[diagram:mirror]]

Now look at the whistle’s dot with the phone’s eyes. It shows up 135° clockwise from the start, then 135° clockwise again, and again. **A dot that turns more than half a turn per sample, but less than a full one, looks like a slower dot turning backwards.** And backwards gives the same samples as forwards, because the mirror spots read the same. Lesson 3 chose counter-clockwise because samples couldn’t tell the difference, and warned you that the choice would come back to bite. And here it is.

So the trouble starts where a dot turns more than half a turn. **The limit** (lesson 1 called it the Nyquist frequency) is half the sampling rate, here 4,000 Hz; tones safely below it are stored truthfully. The limit itself is a knife edge, and before the day’s over we’ll go and stand on it.

You’ve probably seen all this at the cinema. Film takes [24 pictures a second](https://en.wikipedia.org/wiki/Frame_rate). Say a car wheel turns 23 times a second. Between two pictures it gets through 23 ÷ 24 of a turn, 345°, which is 15° short of the full circle. On screen it [creeps backwards](https://en.wikipedia.org/wiki/Wagon-wheel_effect) by 15° a picture, one lazy turn per second, while the car roars forwards.

[[diagram:cinema]]

The camera didn’t blur anything. It just didn’t look often enough.

## Your hand on the true tone

Now you turn the knob. The lab has a true tone you can drag from 0 to 8,000 Hz, a wheel that shows where the dot is caught at each sample, and a meter for the tone the phone stores. It starts at our whistle.

Before the slider unlocks, call three shots. You have a wheel and a mirror line, which is plenty.

[[lab]]

## Up, then down again

Here’s what the lab shows. The stored tone climbs faithfully with the true one, right up to 4,000 Hz. Then it turns round, and every step *up* in the true tone is a step *down* in the stored one: 4,500 comes out as 3,500, 7,000 as 1,000, and 7,800 as a low hum of 200. At 8,000 Hz the dot makes exactly one turn per look, so it seems not to move at all, and the stored tone has sunk to 0.

::: guess
Before you see it drawn, use the pattern. Where does a 6,000 Hz true tone land?
- 6,000 Hz: Nothing above the limit is stored as itself. Which lower dot lands on the mirror spots?
- 4,000 Hz: The limit is where the stored tone turns round, not where things pile up. How far past it is 6,000?
+ 2,000 Hz: Yes, it’s 2,000 above the limit, so it lands 2,000 below. On the wheel, 270° forwards looks like 90° backwards.
---
Here’s the whole climb and fall in one picture.
:::

[[diagram:turn-round]]

::: /guess

There’s a way to carry that whole tent in your head. Lay the true tones along a strip of paper, and fold the strip at the limit, so that the part above 4,000 comes back underneath. **Every true tone between 4,000 and 8,000 Hz is stored as far below the limit as it really was above it.** The whistle is 1,000 above, so it lands 1,000 below: 3,000.

[[diagram:fold]]

Notice what the fold doesn’t do. It doesn’t smear a tone or weaken it. It picks it up, whole, and puts it down somewhere else.

## Catch the whistle

Time to fix something. What you’d like is a box that lets the voice through and takes the whistle out. That’s called a filter, and you can already describe one: it’s lesson 3’s frequency response, a gain for every tone. Near 100% for the tones you want, near 0% for the ones you don’t. The tone where a filter switches from keeping to removing is its **cutoff**.

No real filter can drop from 100% to 0% between one hertz and the next. It slopes. Yours keeps everything up to 600 Hz below the cutoff, lets half through at the cutoff itself, and lets nothing through from 600 Hz above it.

And the clinic’s call has company. There’s a caller’s voice, which on a phone line goes up to about [3,400 Hz](https://en.wikipedia.org/wiki/Voice_frequency). We’ll call everything up to there the **voice band**. There’s the 5,000 Hz whistle. And a worn fan in the room adds a thin squeal at 4,600 Hz. The squeal is in the whistle’s kind of trouble, and the trouble has a name: a tone between 4,000 and 8,000 Hz **folds**. It’s stored as far below the limit as it really was above it. So 4,600, which is 600 above, is stored at 3,400.

Does that still work when the numbers are ugly? 4,600 Hz turns 207° per sample, and 360° − 207° = 153°, the turn of 3,400 Hz. No tidy 0.71s this time:

| n | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 4,600 Hz | 1 | −0.89 | 0.59 | −0.16 | −0.31 | 0.71 |
| 3,400 Hz | 1 | −0.89 | 0.59 | −0.16 | −0.31 | 0.71 |

Messy, and still the same list. The wheel doesn’t care whether the angles are pretty.

Now you have a choice to make that no formula will make for you. The filter can sit **before** the sampler, working on the sound, or **after** it, working on the list. Try it in both places and slide the cutoff. You’re done when every alias is out of the voice band, and the voice keeps at least 90% of every tone up to 3,400 Hz.

[[lab-act2]]

::: broccoli
Stuck? Check where the filter is before you touch the cutoff. Then read the two meters one at a time: how much of an alias is still stored, and how much of the voice’s highest tone is left. If no cutoff can please both, the cutoff isn’t your problem.
:::

## Why you can’t fix it afterwards

Surely a clever enough program could look at the list, spot the false 3,000, and move it back to 5,000?

So your program looks at the samples of both. A real 3,000 Hz tone gives it 1, −0.71, 0, 0.71, −1, and the sampled whistle gives it exactly the same five numbers. The whistle did have another 2,000 Hz once, but whatever made it different happened between the samples, and nobody wrote that down.

That’s the end of the software idea, and it isn’t that nobody has found the trick yet. A program gets the list and nothing else. Same list in, same answer out. Unless somebody tells it from outside which tone was really there, **the samples alone can never undo an alias.**

::: romanesco
Whatever must not fold has to be gone *before* you sample. Afterwards you can’t tell it from the tone it’s pretending to be.
:::

Here’s what was in the list at the clinic, with no filter anywhere.

[[diagram:voice-aliases]]

That’s why the filter after the sampler couldn’t win. It only meets the aliases, at 3,000 and 3,400 Hz, sitting among the voice’s own tones. To remove the whistle’s alias with your slope, the cutoff has to be 2,400 Hz or lower, and that eats the voice from 1,800 Hz up. Cut near the voice’s upper edge instead, and both aliases stroll through. Anywhere in between costs you some voice and still keeps part of the whistle’s alias.

So the fix has to happen while 5,000 Hz is still 5,000 Hz. You have two ways to do that.

**Sample faster.** At 16,000 samples per second the limit moves up to 8,000 Hz, and the whistle turns only 112.5° per sample, well under half a turn. It would be stored as itself. But every phone and switching center on your line runs at 8,000. That isn’t a change you make this week.

**Filter first.** Put the filter between the microphone and the sampler. There are no numbers there yet, so this one can’t be a program. It’s a small electronic circuit that works on the sound’s voltage. The frequency response still applies to it: it scales and delays each tone, as the east route did. People call it an [anti-aliasing filter](https://en.wikipedia.org/wiki/Anti-aliasing_filter).

It also answers a question that lesson 3 left open: why does a phone line stop short of 4,000 Hz? Because no filter drops off a cliff. It needs a stretch of tones to fall in, and that stretch must not hold any voice. That’s why phone lines carry the voice only up to about 3,400 Hz, and it keeps the voice well away from the knife edge, too. (Whoever built your line kept to the 3,400 and forgot the filter it was for.)

[[diagram:filter-first]]

The cutoff that does the job sits at 4,000 Hz, or a touch under: 3,900 to 4,000 on your slider. Why so narrow a choice? Below 3,900, the slope starts taking more than a tenth of the voice’s highest tone. Above 4,000, a little of what leaks through folds back *below* 3,400, into the voice.

At 4,000, the slope runs from 3,400 to 4,600. So a true tone between 4,000 and 4,600 does leak through, weakened, and folds to somewhere between 3,400 and 4,000, above the voice, where it can’t cover a word. So the stretch between the voice and the limit does double duty: the filter falls through it on the way up, and the leaks land in it on the way back. (It isn’t perfect. A loud 4,200 Hz tone would still come through as a weak, false 3,800. A steeper filter leaks less.)

With the filter in place, the clinic plays 5,000 Hz and the patients hear nothing. That’s the honest answer: your line can’t carry that pitch, and now it says so.

## The fold flips the start

So far every dot has started at the right. A real whistle doesn’t wait for a convenient moment. Lesson 3 let you put the dot anywhere at n = 0, so let’s move both.

::: guess
The 5,000 Hz dot and the 3,000 Hz dot both start at the *top* of the wheel. Do their lists still match?
- Yes, they match: It’s the natural thing to expect. Try sample 1, though. Where are 90° + 225° and 90° + 135°?
+ No, opposite signs: That’s it. The two spots are no longer mirror images of each other. They face each other, left and right.
- No, different pitches: Each list still swings at the same rate, so the pitch hasn’t changed. Look at the sign of sample 1.
---
At n = 1 the whistle’s dot is at 315°, lower right, and the 3,000 Hz dot at 225°, lower left. So one reads 0.71 and the other −0.71.
:::

So starting together isn’t enough. The 3,000 Hz tone that does match the whistle from the top is the one started at the **bottom**:

| n | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 5,000, top | 0 | 0.71 | −1 | 0.71 | 0 |
| 3,000, bottom | 0 | 0.71 | −1 | 0.71 | 0 |

::: /guess

So what does a fold do to a starting point? The same mirror as before tells you. Take any spot on the wheel and reflect it in the horizontal line: it goes from above to below, but its left-right reading doesn’t budge. So you may reflect the whistle’s *entire journey* without changing one sample. Two things happen to it:

- Its turning reverses. 225° counter-clockwise becomes 225° clockwise, which lands on the same spots as 135° counter-clockwise. That’s a 3,000 Hz dot.
- Its starting point is reflected too. A start above the line moves the same distance below it.

Try a start 30° above the right. The whistle’s next sample is at 30° + 225° = 255°. Its partner starts 30° *below* the right and turns 135°, which puts it at 105°. Those two are reflections of each other, and both read −0.26.

So here’s the rule with nothing left out. **A tone between 4,000 and 8,000 Hz is stored as 8,000 minus its pitch, at the same size, with its start angle flipped top to bottom.** Started at the top, it’s stored as if started at the bottom. Far right and far left are their own reflections, which is why you didn’t notice until now.

## Standing on the limit

Now for the knife edge. A true tone at exactly 4,000 Hz turns half a turn per sample. Start it at the right and it stores 1, −1, 1, −1, a clean, full-size flip. Start the very same tone at another moment, and what then? Find out.

[[knife-lab]]

That’s strange behavior for a tone. Same pitch, same loudness, and how much of it reaches the list depends on when the phone happened to look. Half a turn forwards and half a turn backwards are the same jump, so the tone lands on top of its own mirror image, and the two can add up or cancel out.

Above 0 Hz and below the limit, a tone can’t hide like this. Its dot may miss the far ends, and may even keep revisiting the same few spots. But you know how far it turns. So sample 0 gives you the left-right part of its start, and sample 1 then gives you the up-down part. Pythagoras does the rest, as in lesson 3, and there’s its size. Only a jump of exactly half a turn (or none, or a whole one) leaves that second question open.

## All the way up

Why stop at 8,000? A whole turn between two looks is invisible, so take off as many as you like. 9,000 Hz is a lap and 45°, so it’s stored as 1,000. 13,000 Hz is a lap and the whistle’s 225°, so it’s stored as 3,000.

[[diagram:zigzag]]

The climb and the fall repeat forever. The shortcut: the stored pitch is the distance to the nearest multiple of 8,000.

::: formula
\[ \text{stored} = \part{size}{\Big|\, \part{rest}{f - \part{multiple}{8000 \times \part{laps}{\text{round}\big(\part{turns}{\tfrac{f}{8000}}\big)}}} \,\Big|} \]

```python
f = 13000
laps = <<laps|round(<<turns|f / 8000>>)>>
rest = <<rest|f - <<multiple|8000 * laps>>>>
print(<<size|abs(rest)>>)
```

```text
3000
```

- turns: How many turns the dot makes between two samples.
  Here: 13,000 ÷ 8,000 = 1.625 turns.
- laps: Round that to whole turns, because nobody can see those.
  Here: 2.
- multiple: Back to hertz. This is the nearest multiple of 8,000.
  Here: 2 × 8,000 = 16,000.
- rest: What’s left once the whole turns are gone. It may be negative, and then the dot seems to go backwards.
  Here: 13,000 − 16,000 = −3,000.
- size: The pitch is how far away that is, whatever the direction.
  Here: 3,000 Hz.
- all: Take the whole turns away, and what’s left is the tone your phone stores.
:::

The start angle follows from where that multiple is. 9,000 is *above* 8,000: you only took a lap off, and the start stays put. 13,000 is *below* 16,000: it’s going backwards, like the whistle, so the start flips.

And right on a multiple, such as 8,000 or 16,000, every sample repeats the first one. Started at the right, a piercing true tone becomes 1, 1, 1, 1, a constant nobody can hear. Started at the top, it becomes zeros.

## Why the fold is exact

You’ve seen the fold work on a handful of tones. It works on every one, and the proof is short, because it’s only the wheel written down.

::: cauliflower
Two proofs live behind the next two lines. The first is the fold itself. The second shows that below the limit there’s nothing to confuse. Both can wait, if the whistle has worn you out.
:::

::: fold The fold rule, step by step, in the textbook’s letters
**Theorem.** Sample the tone \(A\cos(2\pi f t + \theta)\), with \(f \ge 0\), 8,000 times per second. Let \(8000k\) be a whole multiple of 8,000 nearest to f, and \(r = f - 8000k\). Then, at every n, the samples are those of a tone at \(|r|\) Hz of the same size A, with start angle \(\theta\) if \(r \ge 0\) and \(-\theta\) if \(r < 0\).

The letters follow Alan V. Oppenheim and Ronald W. Schafer, *Discrete-Time Signal Processing* (1989), chapter 3. One full turn is written \(2\pi\) instead of 360°, and t is time in seconds.

*Proof.*

::: steps
Sampling reads the true tone at the moments \(t = nT\), with \(T = 1/8000\) of a second:
\[ x[n] = x_c(nT). \]
Why: that’s what a sample is. The book writes \(x_c\) for the continuous sound, with round brackets, and \(x\) for the list, with square ones.

For our tone this is
\[ x[n] = A\cos(\omega n + \theta), \qquad \omega = 2\pi \times \frac{f}{8000}. \]
Why: put \(t = n/8000\) into \(2\pi f t\). That \(\omega\) is lesson 3’s turn per sample.

Take k whole turns off the turn per sample:
\[ x[n] = A\cos\Big(2\pi \frac{r}{8000}\, n + \theta\Big). \]
Why: what you removed is \(2\pi k n\), and since k and n are whole numbers, that’s a whole number of turns.

If \(r \ge 0\), stop. This is a tone at r Hz with start angle \(\theta\).
Why: it’s already in that shape.

If \(r < 0\), then
\[ x[n] = A\cos\Big(2\pi \frac{|r|}{8000}\, n - \theta\Big). \]
Why: \(\cos(-a) = \cos a\). A wheel turning backwards reads the same as one turning forwards from the reflected start.
:::

A nearest multiple is never more than 4,000 away, so \(|r| \le 4000\): every tone lands between 0 and the limit. (Halfway between two multiples, either one gives the same samples.) \(\blacksquare\)

For the whistle, \(\omega = 5\pi/4\). Taking one turn off gives \(-3\pi/4\), and \(\tfrac{3\pi}{4} \div 2\pi \times 8000 = 3000\) Hz. Here’s the lap you take off, drawn for a 9,000 Hz tone.

[[diagram:full-lap]]
:::

::: fold Why, below the limit, a list belongs to only one sound
The fold says which tones *share* a list. Could two sounds that both stay below the limit share one too? If so, even the filter wouldn’t save you.

**Theorem.** Take two sounds, each a sum of finitely many steady tones with pitches from 0 up to, but not including, 4,000 Hz. If their samples agree at every n, they are the same sound.

*Proof.* The trick is lesson 1’s neighbor rule, used as a sieve.

::: steps
Subtract one sound from the other, and call the difference D.
Why: tones of equal pitch add up to one tone of that pitch (lesson 3’s arrows), so D is a sum of tones with all pitches different, and every sample of D is 0. We have to show that each of those tones is silent.

Pick a tone j in D, with neighbor number \(c_j = 2\cos\omega_j\), and make a new list:
\[ w[n] = D[n+1] + D[n-1] - c_j\, D[n]. \]
Why: D is all zeros, so w is all zeros too.

In w, tone j is gone, and every other tone k is still there, multiplied by \(c_k - c_j\).
Why: by the neighbor rule, a tone’s two neighbors add up to \(c_k\) times its middle sample.

No multiplier \(c_k - c_j\) is 0.
Why: from 0° to 180° the cosine only falls, so different pitches in that range have different neighbor numbers.

Sieve out every tone but one, call it m. What’s left is tone m times a number that isn’t 0, and it’s all zeros. So tone m has nothing but zero samples.
Why: each sieve removes one tone and only rescales the rest.

Then tone m is silent.
Why: above 0 Hz, its samples 0 and 1 say \(A\cos\theta = 0\) and \(A\cos(\omega_m + \theta) = 0\), which leaves \(A\sin\omega_m\sin\theta = 0\). Since \(\sin\omega_m\) isn’t 0, both \(A\cos\theta\) and \(A\sin\theta\) are 0, so \(A = 0\). At 0 Hz the tone is the constant \(A\cos\theta\), and that’s 0.
:::

So D is silence. \(\blacksquare\)

The last step is where 4,000 Hz drops out. There \(\sin\omega\) is 0, and \(A\cos\theta = 0\) says nothing about A: that’s the dot starting at the top.
:::

The idea reaches much further than sums of a few tones. **Keep everything in a sound below half the sampling rate, and its samples, all of them, pin it down.** That’s the [sampling theorem](https://en.wikipedia.org/wiki/Nyquist%E2%80%93Shannon_sampling_theorem). You have the proof for sums of tones. For sounds in general, take it on trust for now.

## A wrong tone, not a blurry one

Think of a photo with too few pixels. You lose detail, and it looks rough. So taking too few samples should make the whistle rough too, or muddy, or quiet, right? It’s a sensible guess, and it’s completely wrong. A lone tone above the limit doesn’t turn into a worse version of itself. It turns into a different tone, perfectly clean, because its samples *are* the samples of a clean one. (At exactly 4,000 Hz, 8,000, 12,000 and so on, the size can change with the start, as you saw, but it still never turns rough.)

That’s what made this bug so nasty. A broken-sounding whistle would have been reported the first morning. This one sounded perfectly good, so nobody had a reason to report it.

## Recap

::: recap
- The **true tone** is the sound before sampling. The phone looks at it 8,000 times a second, the **sampling rate**, and **stores** the list of samples.
- A tone turns the dot 360° × tone ÷ 8,000 per sample.
- **The limit** is half the sampling rate, 4,000 Hz. Tones safely below it are stored truthfully.
- A tone above the limit is stored as an **alias**, at its distance to the nearest multiple of 8,000: 5,000 becomes 3,000.
- Between half a turn and a full turn per sample looks like a slower dot going backwards, so a fold can flip the start angle too.
- The samples alone can’t undo an alias. Filter before you sample.
:::

## Before you go on, take a guess

::: fold Can a true tone ever be stored higher than it really is?
No. The stored pitch is the distance to the *nearest* multiple of 8,000, and 0 is a multiple too. So it’s never more than the distance to 0, which is the true pitch itself.
:::

::: fold A line samples 16,000 times per second. What does it store for an 11,000 Hz tone?
5,000 Hz. The limit is now 8,000, and the tone is 3,000 above it, so it lands 3,000 below. The same fold, on a longer strip.
:::

::: fold A 1,000 Hz and a 7,000 Hz tone, equally loud, both start at the top. The phone stores silence. How?
7,000 Hz is 1,000 short of 8,000, so it’s stored at 1,000 Hz with its start flipped: a 1,000 Hz tone started at the bottom. Every one of its samples is the exact opposite of the real 1,000 Hz tone’s, and they add up to zeros.
:::

## Can you spot the bug?

A friend writes a helper that says where any tone will be stored. It’s right about the whistle. What did they miss?

```python
def stored(hz):
    if hz > 4000:
        return 8000 - hz
    return hz

print(stored(5000), stored(13000))
```

::: fold Show me
It prints `3000 -5000`. The second answer should be 3,000. The helper folds once and never takes off whole turns first. Start with `m = hz % 8000`, and then return `min(m, 8000 - m)`.
:::

## Your turn

1. A 6,600 Hz tone starts with its dot at the top. What’s stored: which pitch, and started where?
2. Take the file you start with, from the top of this page, and run it. A whistle and a squeal land in the voice. Get them out, and keep the voice’s 3,400 Hz tone at 90% or more.
3. The car at the cinema speeds up, and its wheel now turns 25 times a second. What does the screen show?

::: fold Check your answers
**The first one.** 1,400 Hz, because 8,000 − 6,600 = 1,400, and the start flips to the bottom.

**The file.** Compare yours with the finished one. It runs the sound through the filter before the sampler, with a cutoff of 3,950 Hz.

**The wheel.** Between two pictures it now makes 25 ÷ 24 of a turn: one whole turn, which is invisible, and 15° more. It creeps *forwards*, one turn a second.
:::

## Next on the line

The filter goes in. The clinic plays 5,000 Hz, and this time nobody hears it, Mr. Duarte included. The audiologist crosses that whistle off her telephone check-up and asks him to come in and be tested face to face. No answer is much better than a wrong one.

Then the company connects your line to a new wideband line, one that runs at 16,000 samples per second and carries voices with tones up to nearly 8,000 Hz. To join the two, you have to change the sampling rate. You build a bridge between them. On its second day a customer calls: there’s a ghost behind every voice that crosses over, a second one, above 4,000 Hz, where nobody was speaking.

Where does it come from?
