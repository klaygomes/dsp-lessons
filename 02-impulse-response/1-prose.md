# Your Own Voice, a Quarter Second Late

## Hello? ...hello.

The buzz is gone. The booster multiplies by 1.6 now instead of 4, the loud callers sound like loud people, and you’re feeling rather good about yourself. Then comes the ticket: “I can hear myself. Every word I say comes back to me, faint, a moment later. It’s like talking in a canyon.”

You ring a test line. “Hello,” you say. And a beat later, right in your own ear, small and a bit blurry: “...hello.” You say, “Who’s there?” It says, “...who’s there?” It’s you, and that isn’t much help.

This isn’t only annoying. Hearing your own voice late trips people up, and some start to stumble over their words. (The effect has a name, [delayed auditory feedback](https://en.wikipedia.org/wiki/Delayed_Auditory_Feedback).) On your recording, the gap is a quarter of a second. At 8,000 samples per second, that’s 0.25 × 8,000 = 2,000 samples. So somewhere far down the line, a part of your voice turns around and comes home, 2,000 samples late.

Here’s who is where.

[[diagram:the-line]]

On the left is the **caller**, with your company’s equipment right beside them. Every sample the caller says goes out through it, and every sample they hear comes in through it. On the right is the **far person**. Your digital line runs to a box on a street corner in another city, and there it hands the call to an old pair of copper wires into the far person’s house. The box isn’t perfect. A little of what arrives from the caller leaks back toward them, and that leak is the echo. (Phone people call such a box a [hybrid](https://en.wikipedia.org/wiki/Telephone_hybrid).)

You can’t open it, and you can’t replace it. But suppose you could say in advance, sample for sample, what echo it will send back for any word the caller says. Then you could simply subtract it.

So, can you predict a box that you’re not allowed to look into?

## The box you can’t open

You can at least ask it some questions.

::: talk
**You:** Hello, box. Are you linear?

**The box:** I’ve passed every test you threw at me. Twice as loud in, twice as loud back.

**You:** And two words at once?

**The box:** The two echoes, added.

**You:** And if I say it ten seconds later?

**The box:** Same echo, ten seconds later.

**You:** So you’re linear and time-invariant.

**The box:** So far, nobody has caught me being anything else.
:::

That last answer is sly, and it’s right. You saw in lesson 1 that no list of tests can prove a promise about *every* input. So we’ll take it as our assumption, a good one for a box like this: the echo path is **linear** (double the input and the output doubles, add two inputs and their outputs add, for every input) and **time-invariant** (delay the input and the output is only delayed). In short, it’s LTI. Everything today stands on that, so if a box ever breaks a promise, all bets are off.

We’ll write it the same way as last time. The system is T, the signal that goes in is x (the caller’s voice), and what comes out is y (the echo). So y[n] = T{x[n]}.

Lesson 1 got one nice thing out of those two promises: once such a system settles, it never adds a tone that wasn’t there. Today they’re worth far more than that. One tiny measurement will tell you what the box will do with any word somebody says into it, for as long as the box stays the same.

## Poke it with an impulse

What would you send down the line to learn the most about that box?

A word is a bad choice. It lasts a while and wiggles, so the echoes of its own samples pile on top of each other. A tone is worse, because it never stops. What you want is the shortest sound there is, a single click: one sample at 1, and every other sample at 0. Its proper name is the **impulse**, a signal that is 1 at n = 0 and 0 everywhere else. It’s written \(\delta[n]\), with the Greek letter delta.

You’ll want to move it around and resize it, too.

[[diagram:impulse]]

Why does “minus 3” push the click *later*? Because \(\delta[n - 3]\) is 1 exactly when \(n - 3 = 0\), and that happens at n = 3. Subtracting inside the brackets means “this happens later”. And \(0.8\,\delta[n]\) is the same click, a bit softer.

Now send the impulse into the box, and record what comes back. What a system gives back when the input is the impulse is called its **impulse response**, and it’s written h[n]. Here’s what your line returns. Step through it.

[[diagram:impulse-response]]

Nothing, for 2,000 samples. Then 0.4. Then 0.2. Then nothing, for good. So a quarter of a second after the click, the box sends back 40% of it, and a further 20% carries over into the very next sample. As a list, h is 2,002 numbers long, from h[0] to h[2001]: two thousand zeros, then 0.4 and 0.2. But all the news is in three numbers, a delay of 2,000 and two sizes.

::: questions
**Do I really have to blast a full-size click into somebody’s ear?** No. Send one of size 0.1, and the box returns 0.04 and 0.02. It’s linear, so a full click would bring back ten times as much. Divide what you got by the size you sent, 0.1, and there’s h again: 0.4 and 0.2.

**What if the far person is talking just then?** Then their voice lands on top of your recording, and your h is nonsense. So you click in a quiet moment, such as the start of a call or a pause. A real line always hisses a little, and dividing by 0.1 makes that hiss ten times bigger, too. The line in today’s lab is perfectly quiet in its pauses, so there your measurement comes out exact.
:::

So you have one delay and two sizes. Can they really tell you the echo of a word that you never sent?

## A word is only a row of clicks

Let’s take a very short word. A real one lasts thousands of samples, but ours is a “hi” of four, so that it fits on the page: 0.8, 0.4, −0.6 and −0.2.

::: guess
The word is four samples long, and h has two numbers that aren’t zero. How many samples of its echo will make a sound?

- 4: That’s what a quieter copy of the word would do. But this box also carries over into the next sample.
+ 5: One more than the word, thanks to the spill.
- 8: Four samples times two sizes does make eight little products. But some of them land on the same sample.
---
Let’s see where those five come from. It’s the best part of the day.
:::

All you know is what the box does with a click. So turn the word into clicks! It already is a row of them.

[[diagram:word-as-clicks]]

The first is a click of size 0.8 at n = 0, the second a click of size 0.4 at n = 1, and so on. Add the four and you have the word back, exactly.

And you know what the box does with each one. Your first click has size 0.8, so it comes back as h times 0.8 (that’s linearity): 0.32 and 0.16, starting at n = 2,000. The next one has size 0.4 and goes in one sample later, so it comes back as h times 0.4, starting one sample later, at 2,001 (that’s time-invariance). Every click launches its own little two-bar **copy** of h. And since the word is those four clicks added up, its echo is those four copies added up. That’s linearity again.

[[diagram:copies]]

Here are the same numbers as a table.

| click | 2,000 | 2,001 | 2,002 | 2,003 | 2,004 |
|---|---|---|---|---|---|
| 0.8 | 0.32 | 0.16 | | | |
| 0.4 | | 0.16 | 0.08 | | |
| −0.6 | | | −0.24 | −0.12 | |
| −0.2 | | | | −0.08 | −0.04 |
| **echo** | **0.32** | **0.32** | **−0.16** | **−0.20** | **−0.04** |

Look at n = 2,001. Two copies land there, 0.4 × 0.4 from the second click and 0.8 × 0.2 from the first, and they add. And 2,005? Nothing lands, so it’s 0.

So the echo starts at exactly 2,000, because h is silent before that. It peaks at 0.32, twice, well under the word’s own 0.8. And it sounds for five samples. As lists, the word has 4 numbers and h has 2,002, so the echo has 4 + 2,002 − 1 = 2,005: the last copy starts at the word’s last sample and runs for the whole length of h. The first 2,000 are silence, which leaves your five.

Did you notice that it isn’t only the word made quieter? A quieter copy would read 0.32, 0.16, −0.24, −0.08. The box has smeared each sample into the next. That’s the blur you heard.

One delay and two sizes, measured with one click, just predicted the echo of a word you never sent.

::: /guess

Now it’s your turn to send a word. The lab gives you a new one, “so”, and asks you to call its echo before it draws anything. After that, drag the samples around, change h, and play the recorded voice with its echo.

[[lab]]

## Its name is convolution

What a row of clicks does in that box has a name. Building the output as a sum of shifted copies of the impulse response, each scaled by one input sample, is called **convolution**. Don’t let the formula scare you. All it says is that every sample launches its own copy of h, scaled to that sample’s size, and the copies add:

::: formula
\[ \part{y}{y[n]} = \part{sum}{\sum_{k}}\, \part{product}{\part{x}{x[k]}\, \part{h}{h[n - k]}} \]

```python
x = [0.8, 0.4, -0.6, -0.2]
h = [0.0] * 2000 + [0.4, 0.2]
n = 2001

y = <<sum|sum(<<product|<<x|x[k]>> * <<h|h[n - k]>>>>
        for k in range(len(x)))>>
print(round(<<y|y>>, 2))
```

```text
0.32
```

- x: Pick one click of the input, the one at position k.
  Here: k = 0 is the first sample of “hi”, 0.8.
- h: Its copy of h started at k. So at n, that copy is n − k samples old, and this is what it’s sending back now.
  Here: n is 2,001, so the first copy is at h[2001], which is 0.2.
- product: Scale the copy to the size of its click.
  Here: 0.8 × 0.2 = 0.16.
- sum: Do that for every click, and add up. The big Σ is a capital sigma, and it only means “add up”.
  Here: The click at k = 1 brings 0.4 × 0.4 = 0.16 as well. The other two copies are still silent.
- y: That’s one sample of the output.
  Here: 0.16 + 0.16 = 0.32, the same number as in the table.
- all: Every sample of the input launches its own copy of h, scaled to its size. At each n, you add up whatever the copies are sending back.
:::

Read it aloud: “the output at n is the input at k, times h at n minus k, added up over every k.” And \(h[n - k]\) is only a copy of h that starts k samples later: the same “minus means later” as the moved click.

“Every k” means every whole number, and that sounds like a lot of work. It isn’t. A term counts only when \(x[k]\) and \(h[n - k]\) are both nonzero. For n = 2,001, that’s k = 0 and k = 1: 0.8 × 0.2 + 0.4 × 0.4 = 0.32.

The program under the formula works out a single output sample. For all of them, you put a second loop around it.

[[diagram:convolution-rule]]

It’s short, and on our lists it spends nearly all its time multiplying by zero. We’ll fix that when we build the real thing.

Now, the star. People write \(y[n] = x[n] * h[n]\). So picture yourself coding this late at night, with two arrays and a formula with a star between them. Of course you type `x * h`. But NumPy reads that star as “multiply sample by sample”. Pad the word with zeros to the length of h, so that [NumPy will take it](https://numpy.org/doc/stable/user/basics.broadcasting.html), and out come 2,002 zeros. The word sits at n = 0 to 3, h’s two numbers sit at 2,000 and 2,001, and they never meet.

[[diagram:pointwise]]

No echo, says your program. “...hello,” says your ear. A longer sound, one that lasts past n = 2,000, would get something out of `x * h`, but only at those two places, and it wouldn’t be the echo. What you want is `np.convolve(x, h)`, NumPy’s [convolution function](https://numpy.org/doc/stable/reference/generated/numpy.convolve.html).

## One output sample at a time: flip and slide

So far we’ve gone one input sample at a time, a whole copy for each. You can also ask about a single output sample: which copies land on n = 2,002?

Write the word along the top, and under each x[k] the number of h that it meets, which is h[2002 − k]:

| k | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| x[k] | 0.8 | 0.4 | −0.6 | −0.2 |
| h[2002 − k] | 0 | 0.2 | 0.4 | 0 |
| product | 0 | 0.08 | −0.24 | 0 |

The products add up to −0.16, and that’s y[2002], the echo at that sample. Now look at the middle row. Each step right in the word is a step *left* in h, so h’s two numbers show up backwards: first 0.2, then 0.4. To get the next output sample, you slide that backwards pair one step to the right. That’s why people say “flip h, slide it, multiply, add”.

[[diagram:flip-slide]]

::: pencil
The caller says something new: 0.5, −0.5 and 1, starting at n = 0. Slide the backwards pair to n = 2,002. Which two samples sit above it, and what’s y[2002]?

:::: answer Check your answer
x[1] and x[2] do: −0.5 × 0.2 = −0.1 and 1 × 0.4 = 0.4. So y[2002] = 0.3.
::::
:::

## Not only for echoes

Is this a trick for echoes, or does it work for any LTI system? Let’s try it on an old friend, the smoother from lesson 1, which gives back the average of each sample and the one before.

It’s linear and time-invariant, so it should have an impulse response. Click it. At n = 0 the average is (1 + 0) / 2 = 0.5, at n = 1 it’s (0 + 1) / 2 = 0.5, and after that both samples are 0. So h = 0.5, 0.5, starting at n = 0. Everything the smoother will ever do is in those two numbers.

Now convolve them with our 1,000 Hz tone, the one that comes round every 8 samples, 45° per step, and is silent before n = 0. Each output sample collects two copies, \(0.5\,x[n] + 0.5\,x[n-1]\):

| n | tone in | out |
|---|---|---|
| 0 | 1.000 | 0.500 |
| 1 | 0.707 | 0.854 |
| 2 | 0.000 | 0.354 |
| 3 | −0.707 | −0.354 |
| 4 | −1.000 | −0.854 |
| 5 | −0.707 | −0.854 |
| 6 | 0.000 | −0.354 |
| 7 | 0.707 | 0.354 |
| 8 | 1.000 | 0.854 |

[[diagram:smoother-response]]

From n = 1 on, that’s the smoother’s row from lesson 1, which was rounded to 0.85, 0.35 and so on. And look at n = 0! Lesson 1 left that cell empty, because the average needed a sample from before the call. Here the tone is silent before n = 0, so the cell gets (1.000 + 0) / 2 = 0.500.

So one click described the echo path, and one click described the smoother. Why stop there? Let’s click the old booster too, the one with ×4 that clipped. A click of size 1 comes out as 4, clipped to 1.0.

::: guess
Take that 1.0 as the booster’s “impulse response”. You now send a click of size 0.1. What comes out of the booster?

- 0.1: That’s what convolution predicts, 0.1 × 1.0. The booster hasn’t read the prediction.
+ 0.4: 4 × 0.1, well inside the range.
- 1.0: Only when 4 times the click reaches the edge. This one is far too small for that.
---
It’s 0.4, four times what convolution predicts. The booster isn’t linear, so its answer to one click tells you nothing reliable about anything else.
:::

[[diagram:booster-fails]]

::: /guess

So “LTI” does real work here. With both promises, one click describes the whole system. Break one, and the click is only a click.

## Why one click is enough

It worked for the smoother. Why does it *have* to work?

**For a linear, time-invariant system, the impulse response and nothing else decides the output, for every input that starts and ends.** The trick has three moves. Any signal is a pile of clicks. Linearity lets you send the clicks through one at a time and add up what comes out. And time-invariance says that a click sent k samples later comes back as h, k samples later. Each promise gets used exactly once.

[[diagram:pile-of-clicks]]

::: cauliflower
The exact statement and its proof are behind the next line. It’s the same three moves with letters for numbers, so if you’re itching to catch that echo, come back to it another day.
:::

::: fold The theorem and its proof, step by step
**Theorem.** Let T be linear and time-invariant, and let h[n] be what it gives back for the impulse δ[n]. Then for every input x with only finitely many nonzero samples, and for every n,

\[ T\{x[n]\} = \sum_{k} x[k]\, h[n - k]. \]

*Proof.*

::: steps
The input is a pile of clicks:
\[ x[n] = \sum_{k} x[k]\,\delta[n - k]. \]
Why: pick any n. Every term has \(\delta[n - k] = 0\), except the one with k = n, and that one is x[n].

T handles the clicks one at a time:
\[ T\{x[n]\} = \sum_{k} x[k]\,T\{\delta[n - k]\}. \]
Why: T is linear. The promise covers two signals and two numbers, and using it again and again covers any finite number of them. (If x is all silence, silence comes out, and both sides are 0.)

Each delayed click gives a delayed h:
\[ T\{\delta[n - k]\} = h[n - k]. \]
Why: T is time-invariant, and h is what δ gives.
:::

Put that into the second step, and there’s the statement.

\(\blacksquare\)

**Why “finitely many”?** Because linearity is a promise about two signals at a time, and that stretches to any *finite* number of them. Infinitely many at once is a further step, and it needs an extra condition on the system. Every call starts and ends, so every call is covered. For the smoother you can also check the formula straight from its rule, tone without end included.
:::

Now here’s a bonus. In the sum, k counts positions in the word. You could just as well count positions in h, and you’d collect the same products in a different order. So **\(x * h = h * x\)**: it doesn’t matter which of the two you call the input.

::: fold Why the order doesn’t matter
Put \(m = n - k\), so \(k = n - m\). As k runs through all the whole numbers, so does m. That turns the sum into

\[ \sum_{k} x[k]\, h[n - k] = \sum_{m} h[m]\, x[n - m], \]

which is \(h * x\) at n. Only finitely many terms are nonzero, so we may add them in any order.
:::

For an echo, that second reading is a gift. h has only two nonzero numbers, so the whole sum shrinks to two terms. The echo is the entire voice, 2,000 samples late and times 0.4, plus the entire voice, 2,001 samples late and times 0.2. Four copies of h, or two copies of the word: your choice.

[[diagram:two-readings]]

## Catch the echo

Back to your angry caller. What arrives in their earpiece? The far person’s voice, which they want, plus their own echo, which they don’t:

\[ \text{earpiece}[n] = \text{far}[n] + (x * h)[n] \]

You can’t touch the far voice. But look at what you *do* have. x is the caller’s voice, and it left through your own equipment, so you’ve seen every sample of it. You can measure h from the very same spot. So work out \(x * h\) yourself, and take it away:

\[ \text{earpiece}[n] - (x * h)[n] = \text{far}[n] \]

That’s an [echo canceller](https://en.wikipedia.org/wiki/Echo_suppression_and_cancellation). Call the delay that you read off the click D, and the two sizes after it a and b. On the line we’ve been measuring, D is 2,000, a is 0.4 and b is 0.2. With the two-term reading, you don’t even have to loop over the zeros:

```
guess = a * voice[n - D]
      + b * voice[n - D - 1]
clean = earpiece[n] - guess
```

[[diagram:canceller]]

It works because the box keeps its promises. If it clipped like the old booster, the echo wouldn’t be \(x * h\), and you’d subtract the wrong thing. And it works as long as the box stays the way you measured it. A real box can drift, with the temperature for instance, and then you measure again. (Cancellers that keep measuring by themselves use an [adaptive filter](https://en.wikipedia.org/wiki/Adaptive_filter).)

One more thing before the lab: how do you know how well you did? The lab has an **echo meter**. It squares every sample of the echo that’s left over, adds the squares, and compares the total with the same total for the echo alone. With no canceller it reads 100%, and when the echo is gone, 0%. Why squares? So that a leftover of −0.3 counts just as much as +0.3, and so that one big leftover counts for more than a few tiny ones.

Today’s ticket is waiting. That call has been rerouted and its box has drifted, so the numbers above are no use there. You’ll have to measure it yourself.

1. Wait for a quiet moment, send a click, and look at what comes back. Read off the delay, and divide the two numbers after the silence by the size of your click.
2. Type them into the canceller, and play the call.

You’re done when the echo meter reads 0%, so that all that’s left in the earpiece is the far person.

[[lab-act2]]

::: broccoli
Meter stuck above 0%? Check three things, in this order. Did you click in a quiet moment? Did you divide what came back by 0.1? And is your delay the n of the *first* sample that isn’t silent?
:::

## How exact must your guess be?

You got to 0% because the lab’s line is kind to you. Real measurements are always a bit off. How much does that cost?

**Sizes a bit off.** Say you measured 0.36 and 0.18, both 10% too small, with the delay right. On “hi”, your guess is 0.288, 0.288, −0.144, −0.18 and −0.036. What’s left is 0.032, 0.032, −0.016, −0.02 and −0.004, a tenth of the echo, sample by sample. By linearity that holds for any word. The meter squares it, so it reads 0.1 × 0.1 = 1%. A faint whisper instead of a canyon. Not bad at all!

**Delay one sample off.** Now the sizes are perfect, but your guess is one sample late.

[[diagram:off-by-one]]

133%. That’s *worse* than doing nothing! Look at what’s left: with the guess one sample late, each leftover is simply the echo’s step from the sample before. And “hi” takes big steps. It jumps from silence to 0.32, and later drops from 0.32 to −0.16. Squared and added up, those steps outweigh the echo itself.

But don’t make a rule out of that yet. A slow wave takes small steps from one sample to the next, so there’s little left over. On the steady 1,000 Hz tone, the same slip leaves 59%. Here’s how it goes across the pitches:

[[diagram:slip-tones]]

So a slip of one sample hurts more the higher the pitch. For a steady tone, anything above about 1,333 Hz then comes out worse than with no canceller at all. (With bigger slips the order gets jumbled, as you’re about to see.)

::: fold Where those percentages come from
Take a steady tone, sizes right, and a guess k samples late, so that guess[n] = echo[n − k]. The echo of a steady tone is a tone of the same pitch (lesson 1), say \(A\cos(\omega n + \varphi)\), where ω is the angle step per sample, 360° × f ÷ 8,000. The identity \(\cos P - \cos Q = -2\sin\frac{P+Q}{2}\sin\frac{P-Q}{2}\), one of the [sum-to-product identities](https://en.wikipedia.org/wiki/List_of_trigonometric_identities#Sum-to-product_identities), gives what’s left:

\[ \begin{aligned} &A\cos(\omega n + \varphi) - A\cos(\omega (n-k) + \varphi) \\ &= -2A\sin\tfrac{\omega k}{2}\,\sin(\omega n + \varphi - \tfrac{\omega k}{2}). \end{aligned} \]

That’s a tone again, \(2\sin\frac{\omega k}{2}\) times as big (never mind the sign). Below 4,000 Hz and over a whole number of repeats, a tone’s sum of squares depends only on its size, not on where in its cycle it starts, and not on whether you call it a sine or a cosine. So the meter reads

\[ 4\sin^2\tfrac{\omega k}{2} = 2 - 2\cos(\omega k). \]

At 4,000 Hz the formula holds too, as you can check with 1, −1, 1, −1. For one sample at 1,000 Hz it gives 2 − 2 cos 45° = 0.586. Here’s that case, sample by sample, well after the echo has begun:

| n | echo | guess | left |
|---|---|---|---|
| 2,100 | −0.541 | −0.283 | −0.259 |
| 2,101 | −0.483 | −0.541 | 0.059 |
| 2,102 | −0.141 | −0.483 | 0.341 |
| 2,103 | 0.283 | −0.141 | 0.424 |
| 2,104 | 0.541 | 0.283 | 0.259 |
| 2,105 | 0.483 | 0.541 | −0.059 |
| 2,106 | 0.141 | 0.483 | −0.341 |
| 2,107 | −0.283 | 0.141 | −0.424 |

(Each number is rounded on its own, so a difference may look off by 0.001.)
:::

So the later your guess, the worse it gets? Try it on a tone, and call your shot first.

[[slip-lab]]

A steady tone can fool you completely: it looks the same again after every repeat, so it can’t tell you whether you’re on time or a whole repeat late. A click can’t fool you like that. It happens once, and where it comes back is where it comes back. That’s why you read the delay off a click.

Get the delay far wrong, say 20 samples, and the leftover of a steady tone lands anywhere between 0% and 400%, depending on its pitch. Averaged evenly over the tones from 300 to 3,400 Hz, it’s about 200%.

And a real voice? It’s mostly slow waves. On the recorded call in the lab, more than 90% of the sound sits below 1,333 Hz, and a one-sample slip leaves only about a quarter of the echo. Try it: once your line is fixed, set the delay one sample late with the meter on the call.

## Recap

::: recap
- An **impulse** is a single click: 1 at n = 0, and 0 everywhere else. The **impulse response** h[n] is what a system gives back for it.
- **Convolution**, \(x * h\), adds up shifted copies of h, one for each input sample, scaled by that sample. The star isn’t multiplication.
- For an LTI system, h gives you the output for every input that starts and ends. For a system that isn’t, like the clipping booster, a click tells you little.
- Your echo is \(x * h\), and you have x. So measure h with a click in a quiet moment, and subtract.
- Sizes a little off leave a little echo. A delay even one sample off hurts, the sharp parts of a voice most.
:::

## Before you go on, take a guess

::: fold What’s the impulse response of “wait 2,000 samples, then send”?
A single 1 at n = 2,000, and zeros everywhere else. That’s \(\delta[n - 2000]\): the click goes in, and 2,000 samples later the same click comes out.
:::

::: fold You convolve a whole call with δ[n] itself. What comes out?
The call, unchanged. Each sample launches a “copy” that is one single bar of its own size, at its own place. The system that does nothing has δ[n] as its impulse response.
:::

::: fold A click of size 0.1 comes back as 0.05 and then −0.01. What’s h after the silence?
0.5 and −0.1. Divide each by the size of the click. A size can be negative: that part of the echo comes back upside down.
:::

## Can you spot the bug?

A friend doesn’t believe in your echo. “I ran the convolution,” they say, “and there’s nothing there.” This is their code. What happened?

```python
word = [0.8, 0.4, -0.6, -0.2]
h = [0.0] * 2000 + [0.4, 0.2]

def convolve(x, h):
    y = [0.0] * len(x)
    for n in range(len(y)):
        for k in range(n + 1):
            y[n] += x[k] * h[n - k]
    return y

print(convolve(word, h))
```

::: fold Show me
It prints four zeros, and every one of them is correct! The output list is only as long as the word, so it stops at n = 3, and the echo doesn’t start until n = 2,000. An echo outlives the word that made it. The full output has `len(x) + len(h) - 1` samples, 2,005 here, and the loop has to skip any pair that falls outside either list.
:::

## Your turn

1. A system has h = 1, 1, starting at n = 0. Send it the two samples 2 and −1. What comes out?
2. Take the file you start with, from the top of this page, and run it. It puts an echo on a call, and its canceller does nothing yet. Make the echo meter read 0% by measuring the box with a click, not by peeking at its numbers.
3. Run the smoother twice, one after the other. What’s the impulse response of the pair?

::: fold Check your answers
**The first one** gives 2, 1, −1. The copies are 2, 2 and then, one sample later, −1, −1.

**For the second one**, compare with the finished file. It sends a click of 0.1, looks for the first sample that isn’t silent, and divides by 0.1.

**The third one** is 0.25, 0.5, 0.25. A click leaves the first smoother as 0.5, 0.5, and the second smoother turns each of those into its own copy of 0.5, 0.5. That’s a convolution again, of h with h.
:::

## Next on the line

The echo is gone. Your caller finishes a whole sentence without arguing with anybody, and thanks you for it.

Then your company opens a new route to the east, and the tickets start: “Everyone sounds muffled, like they’re talking through a wall.” You listen. All the words are there. No buzz, no echo. But the crisp edges have gone soft.

Your line is linear and time-invariant, so it can’t have made anything up. Something has been taken away. What, exactly? And how do you put it back?
