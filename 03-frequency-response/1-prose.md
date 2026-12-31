# The Wall on the Line

## Did you say sixty, or fifty?

A baker on your line takes an order over the phone. “Sixty rolls for Saturday,” says the voice. She writes down fifty. On Saturday, ten people don’t get a roll.

That ticket isn’t the only one. The echo is gone, but your company has just opened a new route to the east. It runs through old cable and a little smoothing circuit that somebody put in years ago to hide a crackle. Calls on the east route work, and there’s no buzz and no echo. Still, people complain: “My mother sounds like she’s calling from inside a cupboard.” “It’s like talking through a wall.”

You play a recording, and you wince. Every word is there. But the edges are gone, as if somebody had wrapped each voice in a blanket. (Telephones are [already bad at telling an S from an F](https://en.wikipedia.org/wiki/Spelling_alphabet), because they drop the highest sounds. This route is taking more.)

Where do you even start? You can’t dig up the cable. But you know more about this route than you might think. We’ll take it to be **linear** and **time-invariant**, as you did with the echo box: a fair assumption for old cable and a few passive parts, and one that no list of tests could ever prove. Lesson 1 got a promise out of that: once such a system settles, a tone that goes in never comes out with a new pitch beside it. And lesson 2 told you how to question it. Send one click.

## One click down the east route

You send one sample of size 1, then silence, and you record.

[[diagram:click]]

So h is 0.15, 0.70, 0.15. A little of the click comes through at once, most of it one sample late, and a little more two samples late. The circuit smears every sample over its neighbors.

And since the route is LTI, that’s the whole route. Every output is a convolution, with three terms:

```
out[n] = (0.15 * x[n]
          + 0.70 * x[n - 1]
          + 0.15 * x[n - 2])
```

We’ll call that the route’s *click rule*. You could predict any call with it, sample for sample. Now read those three numbers again. Where does it say “muffled”? Where does it say what to turn up? Nowhere. We have a perfect description of the route that’s no help at all, so we need to ask it a different question.

::: fold The click rule, sliding along a signal
[[diagram:convolution]]
:::

## Feed it one tone

A voice is a mess. So let’s send the simplest sound there is, one steady tone, and take 2,000 Hz. At 8,000 samples per second it goes round every four samples: 1, 0, −1, 0, and again.

::: guess
You send 1, 0, −1, 0, 1, 0, −1, 0, on and on, through the click rule above. Once it has settled, what comes out?
- Silence: For that, every share would have to cancel. The neighbors’ +1 and −1 do cancel each other, but the 0.70 in the middle is still standing.
+ The same pattern, smaller and a step later: Yes. Lesson 1 said no new pitch, and here you can watch it keep its word.
- A mushy new pattern, a blend of everything: That’s what “smearing” sounds like. But lesson 1 says an LTI system that settles can’t hand you a new tone.
---
Assume the tone has been playing for a while, so that the two samples before n = 0 exist too (they’re −1 and 0). Three of the outputs, in full:

- n = 1: 0.15 × 0 + 0.70 × 1 + 0.15 × 0 = 0.70
- n = 2: 0.15 × (−1) + 0.70 × 0 + 0.15 × 1 = 0
- n = 3: 0.15 × 0 + 0.70 × (−1) + 0.15 × 0 = −0.70

[[diagram:tone-in-out]]

The same 1, 0, −1, 0, shrunk to 70% and running one sample behind. No mush.
:::

::: /guess

Now the dullest tone of all: 0 Hz, a tone that never wiggles. It’s 1, 1, 1, 1, so every output is 0.15 + 0.70 + 0.15 = 1. It gets through untouched.

How much a system scales one tone is its **gain**: the output’s size divided by the input’s size. At 0 Hz the route’s gain is 1, or 100%.

Size isn’t all there is to measure, though. There’s also *when* the output shows up. For a click, “late” is easy to see. But what does *behind* mean for a thing that only repeats? If a pattern is four samples long, one sample behind looks exactly like three ahead. To talk about this properly, we need a better picture of a tone.

## Put the tone on a wheel

What’s the simplest thing that repeats? Something going round. So picture a dot on the rim of a wheel of radius 1, and watch only how far left or right it is. All the way right reads +1, all the way left reads −1.

Look at 1, 0, −1, 0 again. Start the dot at the right: it reads 1. Move it to the top: 0. To the left: −1. To the bottom: 0. Back home. So the 2,000 Hz tone is a dot that turns a quarter of a full turn, 90°, with every sample.

(Top first, or bottom first? The samples can’t tell, since both read 0. So we choose: dots turn counter-clockwise. Hold on to that small choice. Later on it comes back to bite.)

You’ve met the rule already. In lesson 1, a tone’s angle stepped forward by 360° × tone ÷ 8,000 with every sample, and the sample was the cosine of the angle. The cosine is the dot’s left-right position. (Its up-down position is the sine.) Here’s the whole idea, ready to keep:

**Definition.** A **tone as a wheel** is a dot turning counter-clockwise, 360° × tone ÷ 8,000 per sample, whose left-right position is the sample.

That’s 45° for every 1,000 Hz. A tone’s size is the radius of its wheel, and the angle where it starts is wherever you put the dot at n = 0. Lesson 1’s two knobs, now with something to hold.

::: guess
A 3,000 Hz tone starts with its dot at the right. Where is the dot two samples later?
- At the top, reading 0: That’s where 2,000 Hz is after one sample. How far does 3,000 Hz turn each time?
- At the far left, reading −1: That’s 2,000 Hz after two samples, 2 × 90°. Your dot is quicker.
+ Straight down, reading 0: Yes: 135° per sample, twice, makes 270°.
- Back at the right, reading +1: That’s 4,000 Hz, two half turns. 3,000 Hz turns less than that.
---
Now take the crank and turn it yourself. Every step is one sample, and the three lines of code under it are all it takes to make a tone.
:::

[[crank-lab]]

Did you find the two ends? At 0 Hz the dot never moves. At 4,000 Hz it jumps straight across the wheel every sample, and its samples only flip: +1, −1, +1, −1. Every tone your line carries sits between those two, turning somewhere from 0° to 180° per sample. Here are five of them side by side.

[[diagram:wheel]]

::: /guess

## How far behind, in degrees

On the wheel, “behind” finally makes sense. A tone that runs one sample late is the same dot, turning at the same speed, only one sample’s turn behind. The number of degrees by which the output’s dot trails the input’s is called the **phase**.

[[diagram:phase]]

So the route’s phase at 2,000 Hz is 90°: one sample, and one sample is 90° on that wheel. Would one sample also be 90° at 1,000 Hz?

[[diagram:same-delay]]

No. The same delay in time is fewer degrees for a slower dot.

::: questions
**Can the phase tell me how many samples late the output is?** Not from one tone alone. A dot that is 90° behind could be 90° plus a whole turn behind, or plus five turns, and the samples would look the same. You met this in lesson 2: a steady tone can fool you about a delay, and a click can’t.

**Can an output be ahead?** On the wheel, yes. It isn’t seeing the future: the tone has been turning all along, and “a quarter turn ahead” is the same spot as “three quarters behind”. You’ll meet one in “Your turn”.
:::

## Every tone, one at a time

We have a gain and a phase for 2,000 Hz, and for 0 Hz. A voice has lots of other tones in it, so let’s send them all, one by one. In the lab, one wheel shows what goes into the east route and the other what comes out. Step the dots by hand, move the tone, and listen.

[[lab]]

A gain and a phase, for every tone you care to send: that pair is the most useful thing there is to know about an LTI system. Textbooks call a tone’s pitch in Hz its *frequency*, and that’s where the name comes from.

**Definition.** For a linear, time-invariant system that settles, the **frequency response** is, for every tone, how much the system scales it (the gain) and how far it delays it (the phase).

Here’s the east route’s, at a few tones:

| tone | gain | phase |
|---|---|---|
| 0 Hz | 1.000 | 0° |
| 500 Hz | 0.977 | 22.5° |
| 1,000 Hz | 0.912 | 45° |
| 2,000 Hz | 0.700 | 90° |
| 3,000 Hz | 0.488 | 135° |
| 4,000 Hz | 0.400 | 180° |

(At 4,000 Hz, 180° behind and 180° ahead are the same spot. We say behind, because this route runs one sample late at every tone, and one sample is 180° here.)

[[diagram:response]]

And there’s your wall! Low tones stroll through almost untouched. The higher the tone, the more it loses: 30% at 2,000 Hz, about half at 3,000, and 60% at 4,000. A real wall behaves much the same way: [low sounds get through more easily than high ones](https://commercial-acoustics.com/sound-advice/why-bass-is-hard-to-block/), which is why you hear the neighbor’s bass and not the words.

Now, where does a voice live? A phone line carries it from about [300 to 3,400 Hz](https://en.wikipedia.org/wiki/Voice_frequency). (Why it stops short of 4,000 is a story for later on.) The body of a vowel is down at the low end. The crisp edges of consonants are up at the top, exactly where the route takes the most. And an S is [mostly higher still](https://en.wikipedia.org/wiki/Sibilant), so your line only ever carried the scraps of it. The route is now halving the scraps.

As for the phase, it’s 45° for every 1,000 Hz. That’s one sample’s turn, at every tone: the whole call arrives one sample late, which is an eighth of a thousandth of a second. Nobody will ever notice. (A route that delayed some tones more than others would be another story.) So the delay can stay. The gain is the problem.

## “Can’t you just turn it up?”

Your manager is in the door. “It’s quiet and muddy? Make it louder. There’s a knob for that.”

Before you answer, let’s see what the knob would be turning. A voice is many tones at once, and since the route is linear, each goes through as if it were alone. So we’ll make a crude voice of two: a 500 Hz tone for the body of a vowel, and a 3,000 Hz tone for the edge of a consonant, each of size 0.5, so that even where they pile up, the voice stays inside −1 to +1. The east route keeps 0.977 of the first and 0.488 of the second, and makes both a sample late. So the output is simply this:

```
out[n] = (0.977 * vowel[n - 1]
          + 0.488 * consonant[n - 1])
```

[[diagram:two-tones]]

Look at two moments. At n = 4 the vowel part happens to be 0, so what goes in is pure consonant, −0.50. One sample later the route says −0.244: cut in half. At n = 6 the consonant part is 0, and the pure vowel, −0.35, comes out as −0.345: barely touched.

Think of the voice as a recipe. It went in as one part vowel to one part consonant. It comes out as 0.977 parts to 0.488, so the consonant is now only half as strong as the vowel. Nothing new went in. The proportions changed.

::: fold Check the two tones the long way, sample by sample
Here are the two parts and their sum:

| n | 500 Hz | 3,000 Hz | sum |
|---|---|---|---|
| 0 | 0.50 | 0.50 | 1.00 |
| 1 | 0.46 | −0.35 | 0.11 |
| 2 | 0.35 | 0.00 | 0.35 |
| 3 | 0.19 | 0.35 | 0.54 |
| 4 | 0.00 | −0.50 | −0.50 |
| 5 | −0.19 | 0.35 | 0.16 |
| 6 | −0.35 | 0.00 | −0.35 |
| 7 | −0.46 | −0.35 | −0.82 |
| 8 | −0.50 | 0.50 | 0.00 |
| 9 | −0.46 | −0.35 | −0.82 |

First the hard way, with the click rule on the sum. Each output needs the two samples before it, and both tones started at n = 0, so the settled outputs begin at n = 2: 0.15 × 0.35 + 0.70 × 0.11 + 0.15 × 1.00 = 0.28. The table below does it with unrounded samples, so it shows a third digit.

Then the easy way, with the frequency response: 0.977 times the 500 Hz part one sample back, plus 0.488 times the 3,000 Hz part one sample back.

| n | click rule | 500 Hz part | 3,000 Hz part |
|---|---|---|---|
| 2 | 0.279 | 0.451 | −0.172 |
| 3 | 0.345 | 0.345 | 0.000 |
| 4 | 0.359 | 0.187 | 0.172 |
| 5 | −0.244 | 0.000 | −0.244 |
| 6 | −0.014 | −0.187 | 0.172 |
| 7 | −0.345 | −0.345 | 0.000 |
| 8 | −0.624 | −0.451 | −0.172 |
| 9 | −0.245 | −0.489 | 0.244 |

Add the two parts in any row and you get the click rule’s number. (Each number is rounded on its own, so a last digit may be off by one.)

[[diagram:parts-sum]]
:::

Now turn that knob to 2. The 500 Hz tone comes out at 1.95 times its input, the 3,000 Hz tone at 0.98 times. Louder! And 0.98 ÷ 1.95 is still 0.50. Same recipe, same wall, only bigger. Bigger than the caller ever made it, too, and you remember what the chip does with that.

[[diagram:volume]]

So the answer to your manager is no. One knob treats every tone alike, and the trouble is that the route didn’t.

## Give back what the wall took

What you want is a knob for every tone. That’s a lot of knobs, so you’ll settle for one per **band**: a stretch of neighboring tones looked after by one knob, named by the tone at its middle. Your new boost box sits after the route and has seven knobs, at 500, 1,000, 1,500, 2,000, 2,500, 3,000 and 3,400 Hz.

Each knob sets the boost at its middle tone (very nearly, unless its neighbors are turned to something wildly different), and between two middles the box slides evenly from one knob’s value to the next. (Past the first and last, the end knob’s value simply holds.) Inside, it’s only another click rule, a long one: 65 weights worked out from your seven knobs.

There’s a catch, and it’s a good one. The *west* route, opened last month, has started sending the very same tickets, and its smoothing circuit is one that nobody documented. That’s the one you’re fixing first. Its click is hidden from you, and the east route’s numbers are no use there. You’ll have to measure it.

1. Send a test tone down each band. The meter says how much the route keeps: that’s the gain.
2. Turn each band’s knob until route and boost together keep the band at full strength.

You’re done when all seven are between 95% and 105%, and the caller has stepped out from behind the wall.

[[lab-act2]]

::: broccoli
A band that won’t come right? Look at the volume knob first: it belongs at ×1.0. Then ask what number, *times* what the route keeps, makes 100%.
:::

Here’s the rule your knobs follow, in one line: **boost each band by 1 ÷ its gain.** The east route keeps 70% of 2,000 Hz, so its boost there is 1 ÷ 0.70 = 1.43, and 0.70 × 1.43 is 100% again. Two systems in a row multiply their gains, because the second one scales what the first one already scaled. (Their phases add.) Sound engineers have a name for a row of knobs like yours: an [equalizer](https://en.wikipedia.org/wiki/Equalization_%28audio%29).

[[diagram:cascade]]

| band | route keeps | boost | together |
|---|---|---|---|
| 500 Hz | 0.977 | × 1.02 | 100% |
| 1,000 Hz | 0.912 | × 1.10 | 100% |
| 1,500 Hz | 0.815 | × 1.23 | 100% |
| 2,000 Hz | 0.700 | × 1.43 | 100% |
| 2,500 Hz | 0.585 | × 1.71 | 100% |
| 3,000 Hz | 0.488 | × 2.05 | 100% |
| 3,400 Hz | 0.433 | × 2.31 | 100% |

Hang on. The east route’s top band needs × 2.31, more than the × 2 that your manager wanted. Why doesn’t *that* clip? Because it doesn’t make anything bigger than the caller made it. It only puts back what the route took. With a perfect undo, the call would come out as the caller said it, only late.

Yours isn’t perfect. There are seven knobs and a tolerance, so here and there a tone may come out a few percent bigger than it went in. A real boost box also needs a little time of its own: the one in the lab looks at 65 samples and answers 32 samples late, about four thousandths of a second. Building one well is a craft for later on. A few percent is what headroom is for. Doubling everything doesn’t fit in it.

And there’s one honest cost. The boost makes *everything* at those tones bigger, crackle and hiss included. The crackle on the east route is long gone, so you’re fine. On a noisy cable you’d be trading crisp consonants for crisp noise.

## You had the answer all along

You measured the west route one tone at a time. But lesson 2 said that the click knows everything about an LTI system. So all those gains must be hiding in three numbers, somehow. Where?

Look at what the route does. It adds three copies of the input: a fresh one, one that’s a sample old, and one that’s two samples old. On the wheel, a copy of a tone is the same dot at the same speed, set back a bit. Dots turn counter-clockwise, so **older is clockwise**. At 1,000 Hz the dot that’s one sample old sits 45° clockwise behind the fresh one, and the dot that’s two samples old sits 90° behind it.

Now draw each copy as an arrow from the center, shrunk to its weight, 0.15, 0.70 or 0.15, and add the arrows tip to tail.

[[diagram:arrows-turning]]

All three arrows turn together, so their sum turns with them, at the same speed. A sum can come out longer or shorter, and it can trail. It can’t turn at a different speed, and a different speed would be a different tone. That’s lesson 1’s promise again, and this time you can see it. You can also *read* it: the length of the sum is the gain, and how far clockwise it sits is the phase.

So how long is the sum? No ruler needed. Split every arrow into two moves: how far it goes right, and how far it goes down. It’s the dot’s left-right and up-down again. An arrow of length 0.70 pointing 45° clockwise goes 0.70 × cos 45° = 0.495 to the right, and 0.70 × sin 45° = 0.495 down.

| arrow | right | down |
|---|---|---|
| 0.15 at 0° | 0.150 | 0.000 |
| 0.70 at 45° | 0.495 | 0.495 |
| 0.15 at 90° | 0.000 | 0.150 |
| the sum | 0.645 | 0.645 |

Add up each column, and Pythagoras does the rest: the length is √(0.645² + 0.645²) = 0.912. That’s the gain at 1,000 Hz. The end point is as far down as it is right, so it sits 45° clockwise: that’s the phase. (When the two differ, in Python, `degrees(atan2(down, right))` gives you the angle, clockwise. Both live in `math`, and `atan2` alone answers in another unit.)

Past a quarter turn, the cosine or the sine turns negative all by itself, and that means left or up. And a weight below zero flips its arrow right around, so both of its moves change sign. Had the last weight been −0.15, that arrow would point up, and the sum would go only 0.495 − 0.150 = 0.345 down.

And every number you needed came from the click. So **one click gives you the gain and phase of every tone**, with no test tones at all (as long as the click’s answer comes to an end, as this one does).

For the east route you hardly even need to draw them. The two small arrows sit at the same angle on either side of the big one: one a turn ahead of it, one a turn behind. Their sideways parts cancel. What’s left points along the big arrow, and each gives 0.15 × cos of the turn. So for every tone,

::: formula
\[ \begin{aligned} \part{gain}{\text{gain}} &= \part{big}{0.70} + \part{small}{0.30 \part{cos}{\cos(\part{turn}{\text{turn}})}} \\ \part{phase}{\text{phase}} &= \text{turn} \end{aligned} \]

```python
import math

tone = 1000
turn = <<turn|360 * tone / 8000>>

<<gain|gain>> = (<<big|0.70>>
        + <<small|0.30 * <<cos|math.cos(math.radians(turn))>>>>)
<<phase|phase>> = turn
print(round(gain, 3), phase)
```

```text
0.912 45.0
```

- turn: How far the tone’s dot turns with every sample.
  Here: 1,000 Hz turns 45°.
- cos: How much of a small arrow points along the big one. (Python wants the angle in radians, another unit for turns, and `math.radians` converts it.)
  Here: cos 45° is 0.707.
- small: There are two small arrows of 0.15, so together they give 0.30 times that.
  Here: 0.30 × 0.707 = 0.212.
- big: The big arrow is there at full length, whatever the tone.
  Here: 0.70.
- gain: Add them up, and you have the length of the sum.
  Here: 0.70 + 0.212 = 0.912, the number you worked out with Pythagoras.
- phase: The sum points the same way as the big arrow, and that one is one sample old.
  Here: One sample at 1,000 Hz is 45°.
- all: One cosine gives you the gain, and one multiplication gives you the phase. That covers every tone this route can carry.
:::

The turn is the tone’s turn per sample. The big arrow always wins, 0.70 against at most 0.30, so the sum never flips over, and the phase is exactly one sample at every tone.

::: pencil
What’s the gain at 1,500 Hz? You need one cosine.

:::: answer Check your answer
1,500 Hz turns 67.5° per sample, and cos 67.5° is 0.383. So the gain is 0.70 + 0.30 × 0.383 = 0.815. You got it without sending a test tone. (Go on, send one in the lab, and compare.)
::::
:::

::: talk
**Big arrow:** I’m 0.70. Frankly, I’m the whole show.

**Small arrows:** We’re only 0.15 each, but we take sides.

**Big arrow:** Whose side?

**Small arrows:** Depends on the tone. At 0 Hz we all point the same way, and together it’s 1.00.

**Big arrow:** And if the tone climbs?

**Small arrows:** We spread apart. At 2,000 Hz we point straight at each other, so it’s only you.

**Big arrow:** And at 4,000?

**Small arrows:** Then we both point back at you. 0.70 − 0.30. Sorry.
:::

Here are the three arrows at five tones. Watch the chain curl up as the tone rises.

[[diagram:arrows]]

The shortcut needs a click that reads the same forwards and backwards, as this one does. The arrows work for any click.

::: cauliflower
You already have the recipe: split, add, Pythagoras. The next line proves that it works for any click whose answer comes to an end, and it can wait for a day when a cosine sounds like fun.
:::

::: fold The full recipe, for any short impulse response, in six steps
**Theorem.** Let h have only finitely many nonzero samples, and let a system compute \(y[n] = \sum_k h[k]\,x[n-k]\). Write \(\omega\) for a tone’s turn per sample. If \(x[n] = \cos(\omega n)\) goes in, for all n, then

\[ y[n] = G\cos(\omega n - \varphi), \]

where G is the distance from the center of the point \((A, -B)\), \(\varphi\) is how far clockwise from the right that point sits, and

\[ A = \sum_k h[k]\cos(\omega k), \quad B = \sum_k h[k]\sin(\omega k). \]

*Proof.* The \(\sum_k\) means “add up over every k”. Formulas usually count a full turn as \(2\pi\) instead of 360° (that unit is the [radian](https://en.wikipedia.org/wiki/Radian)), so \(\omega = 2\pi \times \text{tone} \div 8{,}000\). Either unit works below.

::: steps
Put the tone into the click rule:
\[ y[n] = \sum_k h[k]\cos(\omega n - \omega k). \]
Why: the copy from k samples ago is the same wheel, set back by \(\omega k\).

Split each cosine:
\[ \cos(a - b) = \cos a\cos b + \sin a\sin b. \]
Why: it’s one of the [angle difference identities](https://en.wikipedia.org/wiki/List_of_trigonometric_identities#Angle_sum_and_difference_identities), with \(a = \omega n\) and \(b = \omega k\).

Collect what depends on n:
\[ y[n] = A\cos(\omega n) + B\sin(\omega n). \]
Why: finitely many terms can be regrouped freely, and A and B don’t contain n. They’re two fixed numbers, set by h and the tone.

Read A and B off the arrows.
Why: the arrow for copy k has length h[k] and points \(\omega k\) clockwise from the right. (A negative h[k] gives an arrow of length \(-h[k]\) pointing the opposite way.) Its left-right part is \(h[k]\cos\omega k\) and its up-down part is \(-h[k]\sin\omega k\), so the chain ends at \((A, -B)\).

Name the end point by distance and angle:
\[ A = G\cos\varphi, \qquad B = G\sin\varphi. \]
Why: that is what G and \(\varphi\) mean, so \(G = \sqrt{A^2 + B^2}\).

Fold the two waves back into one:
\[ y[n] = G\cos(\omega n - \varphi). \]
Why: the identity of step two, read backwards, turns \(G\cos\varphi\cos\omega n + G\sin\varphi\sin\omega n\) into this. \(\blacksquare\)
:::

So G is the gain and \(\varphi\) is the phase. (If G is 0, nothing comes out, and there’s no angle to read.) A tone that only started at n = 0 gives the same output from the n where every term of the sum has a sample to work on: for the east route, from n = 2.

**Read the angle off the point, not off a ratio.** It’s tempting to say \(\tan\varphi = B / A\) and press the calculator’s button. But the ratio can’t tell the lower left from the upper right, and it breaks when A is 0, as it does for the east route at 2,000 Hz.

[[diagram:point]]

**Try it at 3,000 Hz**, where the button would fool you. The turn is 135°.

- \(A = 0.15 + 0.70\cos 135° + 0.15\cos 270° = -0.345\)
- \(B = 0.70\sin 135° + 0.15\sin 270° = 0.345\)
- The chain ends at \((-0.345, -0.345)\), lower left. That’s a distance of 0.488, and 135° clockwise.

**What textbooks write.** They pack A and B into one [complex number](https://en.wikipedia.org/wiki/Complex_number), where j marks the up-down part, and call it \(H(e^{j\omega})\):

::: formula
\[ \part{response}{H(e^{j\omega})} = \part{sum}{\sum_k}\, \part{product}{\part{weight}{h[k]}\,\part{arrow}{e^{-j\omega k}}} = \part{point}{A - jB} \]

```python
import cmath, math

h = [0.15, 0.70, 0.15]
w = 2 * math.pi * 3000 / 8000

<<response|H>> = <<sum|sum(<<product|<<weight|h[k]>> * <<arrow|cmath.exp(-1j * w * k)>>>>
        for k in range(len(h)))>>
print(<<point|round(H.real, 3), round(H.imag, 3)>>)
print(round(abs(H), 3))
```

```text
-0.345 -0.345
0.488
```

- arrow: An arrow of length 1, turned clockwise by k samples’ worth. Python writes j as `1j`.
  Here: 3,000 Hz turns 135° per sample, so the arrow for k = 1 points 135° clockwise.
- weight: The size of that copy, straight from the click.
  Here: 0.70 for k = 1.
- product: The arrow, shrunk to its weight.
- sum: Add all the arrows, tip to tail.
- point: The place where the chain ends: A to the right, and B down.
  Here: −0.345 and −0.345, the lower left, as you found by hand.
- response: The whole chain in one number. Its size is the gain.
  Here: 0.488. The minus signs say left and down.
- all: The same recipe as in the theorem: split, add, Pythagoras. The complex number only carries both parts at once.
:::

Its size is the gain. Its angle is minus the phase, because that angle is counted counter-clockwise and ours clockwise. Later on you’ll get to know that j properly. For today, the arrows say everything it says.
:::

## Nothing was added

Ask anybody what happened to a muffled voice, and they’ll say it got blurred: the route mixed something into it. It’s a fair guess, since the click really does come out smeared over three samples. But smeared in *time* isn’t the same as new *sound*.

Send the east route a single tone and hunt for any other tone in what comes back. There is none, once it has settled. Every tone that comes out went in. And nothing comes out stronger than it went in: 0 Hz keeps all of itself, and the rest keep less and arrive a sample late. Here’s a voice drawn as one bar per tone, before and after.

[[diagram:tone-bars]]

And a box that does hand you a tone nobody said, after it settles, isn’t linear and time-invariant. You met one. It was called the booster.

## Recap

::: recap
- A **tone** is a dot on a wheel, turning 360° × tone ÷ 8,000 per sample. The sample is its left-right position.
- An LTI system that settles never changes a tone’s pitch. Its **gain** says how much bigger or smaller, and its **phase** how far the dot trails.
- The **frequency response** is both, for every tone. Measure it with test tones, or add arrows from the click: older is clockwise.
- A muffled line keeps less of the high tones. Boost each band by 1 ÷ its gain. A volume knob can’t, since it treats every tone alike.
:::

## Before you go on, take a guess

::: fold A system waits two samples and then sends. What are its gain and phase at 1,000 Hz?
Gain 1, at this and every tone: nothing is scaled. Phase 90°, two samples of 45° each. At 2,000 Hz the same two samples would be 180°.
:::

::: fold A system keeps 0% of some tone. Which boost brings it back?
None. Any number times 0 is 0. The smoother from lesson 1 does this to 4,000 Hz: it averages +1 and −1, and there’s nothing left to turn up.
:::

::: fold A call goes through the east route twice. What happens to 2,000 Hz?
It keeps 0.70 × 0.70 = 0.49 and ends up 90° + 90° = 180° behind. Gains multiply and phases add.
:::

## Can you spot the bug?

A friend measures the gain at 2,000 Hz and reports that the east route swallows that tone whole. Here’s their code. What happened?

```python
import math

tone = [math.cos(math.pi / 2 * n)
        for n in range(12)]

def route(x, n):
    return (0.15 * x[n]
            + 0.70 * x[n - 1]
            + 0.15 * x[n - 2])

gain = route(tone, 4) / tone[4]
print(f"gain: {abs(gain):.2f}")
```

::: fold Show me
It prints `gain: 0.00`, and the arithmetic is right: at n = 4 the input is 1 and the output is 0. But the output trails by a sample, so at n = 4 it’s still showing what the input did at n = 3, which was 0.

A gain compares *sizes*, not two samples from the same moment. Take the square root of this ratio, over a whole number of repeats: the sum of the squared outputs, divided by the sum of the squared inputs. Here it gives 0.70. (Comparing the biggest samples works for this tone too, but not for every tone: remember the top that fell between two dots in lesson 1.)
:::

::: romanesco
Compare sizes, never two samples at the same n. The output is usually late.
:::

## Your turn

1. Lesson 1’s smoother has h = 0.5, 0.5. Back then you were told that its 1,000 Hz output is a bit smaller, 0.92, and half a sample late. Get both numbers yourself, from two arrows.
2. Take the file you start with, from the top of this page, and run it. A route muffles a voice, and the boost knobs all sit at 1. Make every band read 100% by measuring the route with test tones, not by peeking at its numbers.
3. Lesson 1’s other little box was `out[n] = x[n] - x[n - 1]`. What are its gain and phase at 1,000 Hz?

::: fold Check your answers
**The smoother.** One arrow of 0.5 goes 0.5 right. The other points 45° clockwise: 0.354 right and 0.354 down. Together that’s 0.854 right and 0.354 down, so the length is √(0.854² + 0.354²) = 0.92. The two arrows are equal, so the sum points halfway between them, 22.5° clockwise: half of one sample’s 45°.

**The file.** Compare yours with the finished one. It sends each band’s tone, measures the size that comes back, and sets the knob to 1 ÷ that.

**The other box.** A weight of 1 goes 1 to the right. The weight of −1 is an arrow at 45° clockwise, turned right around: 0.707 *left* and 0.707 *up*. The sum goes 1 − 0.707 = 0.293 right and 0.707 up. Its length is √(0.293² + 0.707²) = 0.77, as lesson 1 said, and `degrees(atan2(-0.707, 0.293))` is −67.5: minus clockwise, so *counter*-clockwise. The output’s dot is ahead.
:::

## Next on the line

You set the east route’s knobs from your table as well, and now both routes sound crisp. The baker gets sixty when somebody orders sixty.

Then a hearing clinic, which runs check-ups over your line, files a ticket. They play a pure test whistle at 5,000 Hz, and their patients report a clear, steady tone at 3,000 Hz. It isn’t a blurry 5,000. It’s simply a different tone.

Your wheels stopped at 4,000 Hz, where the dot turns half a turn per sample. What happens to a dot that wants to turn further than that?
