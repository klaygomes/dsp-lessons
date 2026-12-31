# The Buzz on Loud Calls

## The boss who sounds like a kazoo

Congratulations, you run a phone line now! It turns a voice into numbers, sends the numbers across the country, and turns them back into a voice at the other end. It went live last week. And the complaints are already here.

They come in two piles. The quiet callers are happy: “Clear as a bell.” The loud ones aren’t: “There’s a harsh, raspy buzz on top of my voice.” And then there’s this one: “My boss sounds like he’s yelling through a kazoo.”

So you play a recording of a loud caller, and you wince. It’s true. Under the voice there’s something gritty, like a cheap speaker that somebody turned up too far.

Now that’s strange, isn’t it? Your line runs exactly the same code for everybody. It doesn’t know who’s shouting. Louder should just be louder! Why would it turn a person into a kazoo?

There are sixteen bugs like this waiting for you in this course, and this is the first one. Let’s go and look at what’s really in that wire.

## What’s in the wire?

When you speak, you push air around. A microphone feels that, and turns it into a voltage that wobbles up and down in the same way. Your line measures this voltage 8,000 times per second, and writes down a number each time. One such number is called a **sample**: one measurement of the sound at one moment.

And that’s all there is in the wire. No voice, no boss, only a very long list of numbers.

[[diagram:samples]]

Step through the figure, and keep the last picture in your head: the samples are dots on a smooth wave, and the wave carries on between them. It’ll save you later today.

A list of numbers like this, one per moment, is called a **signal**. We write x[n] for the number at position n. So x[0] is the first sample, x[1] is the next one, and one second of a call goes from x[0] to x[7999]. (Programmers feel at home here. It’s an array, and it even starts at zero.)

A voice is a complicated thing, though. We’d like something simpler to experiment with, and the simplest sound there is comes from a tuning fork. It’s called a **tone**: a steady wave that repeats at a fixed rate. We count the repeats per second in hertz (Hz), and your ear hears that number as **pitch**. More repeats, higher sound.

So where do we get the numbers for a tone? From the cosine, that wave from your math class. Start at an angle of 0°, and with every sample, step forward by

\[ 360° \times \text{the tone in Hz} \div 8{,}000. \]

For 1,000 Hz, that’s 45° per sample. After eight steps you’ve been all the way round, and the pattern starts again.

[[diagram:tone-steps]]

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| angle | 0° | 45° | 90° | 135° | 180° | 225° | 270° | 315° | 360° |
| 1,000 Hz tone | 1.00 | 0.71 | 0.00 | −0.71 | −1.00 | −0.71 | 0.00 | 0.71 | 1.00 |

You’ll see this row of numbers a lot today. A quieter tone is the same list, multiplied by a small number that we call its size. At size 0.2 it goes 0.20, 0.14, 0.00, −0.14, and so on.

::: pencil
How many degrees does a 500 Hz tone step per sample? And after how many samples does it start over?

:::: answer Check your answer
360° × 500 ÷ 8,000 is 22.5° per sample, so it takes 16 samples to get all the way round. Half the pitch, twice the wait.
::::
:::

::: questions
**But my customers don’t whistle tuning forks at each other. Why test with tones?**
Because a voice turns out to be many tones of different pitches, all added together. That’s a big claim, and you’ll see it with your own eyes later on. For today, please take it on trust. (If you can’t wait, the magic word is [Fourier series](https://en.wikipedia.org/wiki/Fourier_series).)

**Can the line carry any tone I like?**
No, only up to 4,000 Hz, half of the 8,000 samples per second, and right at the limit it’s already a bit shaky. That limit is called the [Nyquist frequency](https://en.wikipedia.org/wiki/Nyquist_frequency), and it’ll cause you some trouble of its own later on.
:::

## A box with one job

Between the microphone and the ear at the far end, your numbers pass through a chain of small programs. Each one takes a signal, does something to it, and hands on another signal. Any rule like that is called a **system**: a signal goes in, and a signal comes out.

[[diagram:system]]

“Multiply every sample by 4” is a system. “Average each sample with the one before” is one, and so is “wait 2,000 samples, then send”. Your whole phone line is a system, too, made of smaller ones.

In formulas, the system is called T, and its output is y[n] = T{x[n]}. That looks more important than it is. T is the rule, x goes in, and y comes out.

One of these boxes makes the kazoo. Which one would you suspect first?

## Meet the booster

The microphone in a cheap phone gives you tiny numbers. The loudest that your test calls ever recorded is 0.5, and that already includes speakerphones, where two people talk into one microphone at once. So early in the chain sits a box that we’ll call the booster. It has one line of code, and it’s very proud of it:

```
output[n] = 4 * input[n]
```

It isn’t the last one to touch the number, though. Right behind it waits the chip that has to store the result, as a 16-bit whole number. And whole numbers with 16 bits end somewhere. The biggest one stands for +1, the smallest one for −1. (To be fussy: the biggest one is a hair under +1. We’ll call it 1.)

::: talk
**Booster:** Here, this one is 1.41.

**Chip:** I don’t have a 1.41. I have 1.

**Booster:** But I calculated it very carefully!

**Chip:** I’m sure you did. My shelf ends at 1, so I wrote down 1. It’s the closest thing I have.

**Booster:** And you didn’t think of telling anybody?

**Chip:** Nobody asked. I do it all day long.
:::

Flattening everything outside the range to the edge is called **clipping**. It happens to every sample that’s too big, for every caller, without an error or a warning. So what the booster really does is “multiply by 4, then clip to the range from −1 to +1”.

Before you read on, place your bet. A quiet caller and a loud one both send a 1,000 Hz tone, one at size 0.2, the other at 0.5.

[[predict-clean]]

Let’s send both of them through, sample by sample. First the quiet one:

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| in | 0.20 | 0.14 | 0.00 | −0.14 | −0.20 | −0.14 | 0.00 | 0.14 |
| × 4 | 0.80 | 0.57 | 0.00 | −0.57 | −0.80 | −0.57 | 0.00 | 0.57 |
| stored | 0.80 | 0.57 | 0.00 | −0.57 | −0.80 | −0.57 | 0.00 | 0.57 |

Nothing leaves the range, so the chip has nothing to cut. It’s the same tone, four times bigger. Lovely. And now the boss:

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| in | 0.50 | 0.35 | 0.00 | −0.35 | −0.50 | −0.35 | 0.00 | 0.35 |
| × 4 | 2.00 | 1.41 | 0.00 | −1.41 | −2.00 | −1.41 | 0.00 | 1.41 |
| stored | 1.00 | 1.00 | 0.00 | −1.00 | −1.00 | −1.00 | 0.00 | 1.00 |

Ouch. Somebody took a round hill and sliced off the top.

[[diagram:clip]]

So loudness does matter, although the code is the same for everybody. The booster asks for numbers that the chip can’t write down, but only when somebody’s loud.

## Is it still the same tone?

How do you find out whether a list of numbers is one pure tone, or something else? There’s a wonderful little test for that, and you only need a pencil.

Take any tone, and pick any sample. Add the one before it and the one after it. You always get the sample in the middle, times a fixed number! For 1,000 Hz that number is 1.414, or 2 × cos 45°. Every pitch has its own number, and it’s always 2 × cos of its step. We’ll call this the **neighbor rule**. (Why does it work? That’s coming, a bit later today.)

Look at the boss’s last row again: 1, 1, 0, −1, −1, −1, 0, 1. It still repeats every eight samples. So maybe it’s still a 1,000 Hz tone, only a bit uglier? Let’s ask the neighbors.

[[diagram:neighbor-rule]]

| which list | neighbors | 1.414 × middle | match? |
|---|---|---|---|
| clean, n = 1 | 1.00 + 0.00 = 1.00 | 1.00 | yes |
| clean, n = 4 | −0.707 − 0.707 = −1.414 | −1.414 | yes |
| clipped, n = 1 | 1 + 0 = 1 | 1.414 | no |
| clipped, n = 4 | −1 − 1 = −2 | −1.414 | no |

Busted. Whatever comes out of the booster, it isn’t a pure 1,000 Hz tone anymore.

Then what is it? Here comes the surprise: it’s *two* tones. The flat list is exactly a 1,000 Hz tone of size 1.207, minus a 3,000 Hz tone of size 0.207. Don’t believe it? Check the first two samples (3,000 Hz steps 135° at a time):

| n | 1.2071 × cos(45° × n) | 0.2071 × cos(135° × n) | first minus second |
|---|---|---|---|
| 0 | 1.207 | 0.207 | 1.00 |
| 1 | 0.854 | −0.146 | 1.00 |

And here are all eight at once:

[[diagram:two-tones]]

(How can one part be 1.207, when the chip stops at 1? Because the small tone pulls down exactly where the big one would poke out.)

There’s your kazoo. Nobody said 3,000 Hz into that phone. The booster made it, out of thin air, about a sixth as big as the voice itself. And the quiet caller never touches the edge, so the quiet caller never gets one.

Now go and listen to the booster yourself. Make the caller louder, bit by bit, and find the spot where it starts.

[[lab]]

## Two promises

So the booster invents tones. Do all systems do that? If we knew which ones *can’t*, we’d know what to build. It turns out that a system only has to keep two promises.

**The first promise is about adding.** Double the input, and the output doubles. Add two inputs, and you get their two outputs, added. A system that always does this is called **linear**. In one line, for any two signals \(x_1\) and \(x_2\) and any two numbers a and b:

::: formula
\[ \part{left}{T\{\part{mix}{a\,x_1[n] + b\,x_2[n]}\}} = \part{right}{a\,\part{one}{T\{x_1[n]\}} + b\,\part{two}{T\{x_2[n]\}}} \]

```python
def T(x):
    return 4 * x

a, b = 2, 1
x1, x2 = 0.2, 0.1

print(<<left|T(<<mix|a * x1 + b * x2>>)>>)
print(<<right|a * <<one|T(x1)>> + b * <<two|T(x2)>>>>)
```

```text
2.0
2.0
```

- mix: Scale the two signals and add them, before the system gets to see anything.
  Here: T is a perfect ×4, with no chip behind it. One sample of each signal will do: 2 × 0.2 + 1 × 0.1 = 0.5.
- left: Send that mix through the system. That’s the left side.
  Here: 4 × 0.5 = 2.
- one: Now start again, and send the first signal through on its own.
  Here: 4 × 0.2 = 0.8.
- two: The second one goes through on its own, too.
  Here: 4 × 0.1 = 0.4.
- right: Only now scale the two outputs and add them. That’s the right side.
  Here: 2 × 0.8 + 1 × 0.4 = 2, the same as on the left.
- all: For a linear system, the two sides are equal for every pair of signals and every a and b. One example that works doesn’t prove it, but one that fails is enough to say no.
:::

Read it as two ways home. On the left, you scale and add first, and then go through the system. On the right, you go through the system first, and then scale and add. **A linear system doesn’t care which way you take.** (People call this line the principle of [superposition](https://en.wikipedia.org/wiki/Superposition_principle).)

[[diagram:superposition]]

Does the booster keep this promise? Give it 0.2, and it writes 0.8. Double that to 0.4, and it should write 1.6. It writes 1. So no. The real booster is not linear. It only behaves like the linear ×4 while its outputs stay inside the range.

**The second promise is about waiting.** Send the same thing later, and the same thing comes out, just as much later. A system like that is called **time-invariant**: its rule works the same at every moment. If x[n] gives y[n], then for any whole number \(n_0\):

\[ x[n - n_0] \to y[n - n_0] \]

Say \(n_0\) is 3. Then everything goes in three samples later, and comes out three samples later. (It may be negative, too. Then everything happens earlier.) The booster does this well. It treats sample 5 exactly like sample 5,000.

[[diagram:time-invariance]]

So the booster keeps one promise and breaks the other. A system that keeps both is linear and time-invariant, or **LTI** for short. You’ll meet those three letters everywhere from now on.

Here are three more boxes that you might find on a phone line. Do they invent tones? Take a guess for each before you look.

[[systems]]

## Four suspects

Let’s question them one at a time, with real numbers.

### The booster and the speakerphone

Two quiet people share a speakerphone, one with a tone of 1,000 Hz, the other with 500 Hz, both at size 0.2. Alone, each of them comes out of the booster at 0.8, clean as can be. So together they’re fine as well, aren’t they?

| n | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| boosted alone, then added | 1.60 | 1.31 | 0.57 | −0.26 |
| added, then boosted | 1.00 | 1.00 | 0.57 | −0.26 |

[[diagram:speakerphone]]

They aren’t. Two voices, each fine on its own, buzz together. And there’s a nasty trap in this. You could test the booster with a hundred quiet callers, one after another, and it would pass a hundred times. “So it’s linear!” No. Linear is a promise about *sums*, for *every* input, and you never tried a sum.

### The smoother

It gives back the average of each sample and the one before:

```
output[n] = (input[n] + input[n - 1]) / 2
```

Double everything, and the average doubles. Add two signals, and their averages add. So it’s linear. And it does the same at every n, so it’s time-invariant. Both promises kept! But look at what it does to our tone. (The first cell is empty, because there was no sample before the call.)

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| in | 1.00 | 0.71 | 0.00 | −0.71 | −1.00 | −0.71 | 0.00 | 0.71 | 1.00 |
| out | | 0.85 | 0.35 | −0.35 | −0.85 | −0.85 | −0.35 | 0.35 | 0.85 |

That doesn’t look like the same tone at all. The biggest number is 0.85, and everything has slipped sideways. Did we catch another kazoo?

::: pencil
Ask the neighbor rule. Take the smoother’s output at n = 2, and then at n = 4. Does it pass?

:::: answer Check your answer
It does. At n = 2, the neighbors are 0.85 and −0.35, together 0.50, and 1.414 × 0.35 is 0.49. At n = 4, they’re −0.35 and −0.85, together −1.20, and 1.414 × −0.85 is −1.20. (The missing 0.01 is only our rounding.) It works at every n from 2 on. It’s still a pure 1,000 Hz tone!
::::
:::

Remember the picture from the beginning, the dots on a smooth wave? Draw the wave through the smoother’s dots, and the mystery is gone:

[[diagram:smoother]]

It’s the same wave, only a bit smaller, and half a sample late. Its top is at 0.92, but it sits right between two dots, so no sample ever shows it.

### The fader

This one is polite. It doesn’t start at full volume, it turns it up over the first 8 samples of a call:

```
output[n] = min(n / 8.0, 1.0) * input[n]
```

Each sample simply gets multiplied by a number of its own. So if you double the input, the output doubles, and if you add two inputs, their outputs add. It’s linear. But sample 1 gets multiplied by 1/8, and sample 8 by 1. It matters *when* you speak, so it isn’t time-invariant. Our tone comes out as 0, 0.09, 0, −0.27, −0.50, −0.44, 0, 0.62, 1.00. At n = 1, the neighbors add up to 0, but 1.414 × 0.09 is 0.13. Not a pure tone.

[[diagram:fader]]

### Adding a constant

“Add 0.1 to every sample.” That sounds harmless, and it even keeps its promise about waiting. But there’s a quick question that catches it: what comes out if you send in silence? Multiply any input by 0, and a linear system has to give you its output times 0. So for a linear system, **silence in means silence out**. This one turns silence into 0.1, 0.1, 0.1. Not linear.

[[diagram:constant]]

It lifts the whole wave off the zero line. And a constant is a tone as well, if you think about it, a very lazy one: 0 Hz. Nobody said that into the phone, either.

So four boxes, and only the one that kept *both* promises left our tone alone. Is that luck? Or is it a law?

## Can’t, not just doesn’t

It’s a law! And that’s good news, because it means you don’t have to test a system with every tone in the world. **Send a tone into an LTI system, let it settle, and the same pitch comes out. It may be bigger or smaller, or even gone, and it may be shifted. But it’s never joined by a new one.**

The proof is a small magic trick, and it goes like this. (Imagine a tone that has been playing forever, so there’s no beginning that could disturb us. A real call does begin somewhere, and the first samples can be different, like the smoother’s empty cell. After that, the system settles, and the law holds. There are a few odd boxes that never settle, such as one that keeps a running total of everything it has ever heard. The word to look for is [stability](https://en.wikipedia.org/wiki/BIBO_stability). Our boxes today are all fine.)

Take three copies of the tone: one a sample early, one a sample late, and one multiplied by minus its own number, −1.414 for 1,000 Hz. Add them up. The neighbor rule says that you get exactly nothing. You’ve built silence out of three tones.

Now send that silence through the system. Silence in, silence out. But the system doesn’t know that it was a trick! It has to treat the three copies as it always does. It keeps its promise about waiting, so the shifted copies come out as shifted outputs. And it keeps its promise about adding, so the three outputs still add up to nothing.

[[diagram:proof]]

But three copies of the *output* adding up to nothing, that’s the neighbor rule again, with the same 1.414. So the output passes the test for a 1,000 Hz tone.

Does everything that passes the test really have to be a tone? Yes, and that’s the second half of the trick. If you know two samples in a row, the rule gives you the next one, and then the next, like falling dominoes:

[[diagram:chain]]

So two numbers decide the whole list. And a 1,000 Hz tone has exactly two knobs, its size and the angle where it starts. Two numbers to hit, two knobs to turn. Try it with the first two numbers of the smoother’s output:

[[knobs]]

Once your wave goes through both dots, the dominoes do the rest. Every other sample has to agree as well. So the output *is* that tone.

And a voice? A voice is a sum of tones, and a linear system treats each of them as if it were alone. So an LTI system can’t add a single tone to a voice that wasn’t in there before. It isn’t that it doesn’t. It *can’t*.

::: cauliflower
The full proof is behind the next line, step by step. If you believe the magic trick, you can skip it today. Nothing later in this lesson needs it.
:::

::: fold The full proof, step by step
**What we show.** Let T be linear and time-invariant, and let it have an answer for a tone without a beginning or an end. If \(x[n] = \cos(\omega_0 n)\) goes in, then \(y[n] = A\cos(\omega_0 n + \varphi)\) comes out, for some size A and some starting angle \(\varphi\). Here \(\omega_0\) is the angle step per sample, 45° for our 1,000 Hz tone.

::: steps
The tone obeys its neighbor rule, with \(c = 2\cos\omega_0\):
\[ x[n+1] + x[n-1] = c\,x[n]. \]
Why: \(\cos(A + B) + \cos(A - B) = 2\cos A\cos B\), with \(A = \omega_0 n\) and \(B = \omega_0\). It’s one of the [product-to-sum identities](https://en.wikipedia.org/wiki/List_of_trigonometric_identities#Product-to-sum_identities). For 1,000 Hz, c is 1.414, and for 2,000 Hz it’s 0.

Move everything to one side, and call it w. It’s 0 for every n:
\[ w[n] = x[n+1] + x[n-1] - c\,x[n] = 0. \]
Why: that’s the first step, rearranged. This is the silence made of three copies.

The two shifted copies come out as shifted outputs:
\[ T\{x[n+1]\} = y[n+1], \qquad T\{x[n-1]\} = y[n-1]. \]
Why: T is time-invariant. Take \(n_0 = -1\) for the first one, because \(x[n - (-1)]\) is \(x[n+1]\), and \(n_0 = 1\) for the second.

So w comes out as
\[ T\{w[n]\} = y[n+1] + y[n-1] - c\,y[n]. \]
Why: w is a sum of scaled signals and T is linear, so its output is the same sum of their outputs.

But w is silence, so that output is 0 for every n, and
\[ y[n+1] + y[n-1] = c\,y[n]. \]
Why: a linear system turns silence into silence. Now y obeys the same neighbor rule, with the same c.

Two samples in a row fix all the others.
Why: written as \(y[n+1] = c\,y[n] - y[n-1]\), the rule builds each sample from the two before it. Turned around, it works backwards as well.

Every wave \(A\cos(\omega_0 n + \varphi)\) obeys that same rule.
Why: the identity in the first step works for any starting angle, and multiplying by A changes nothing.

Some setting of A and \(\varphi\) hits \(y[0]\) and \(y[1]\).
Why: put \(P = y[0]\) and \(Q = (y[1] - P\cos\omega_0) \div \sin\omega_0\). Then \(P\cos(\omega_0 n) + Q\sin(\omega_0 n)\) hits both. And it’s one single wave: let A be the distance of the point \((P, -Q)\) from the origin and \(\varphi\) its angle, so that \(A\cos\varphi = P\) and \(A\sin\varphi = -Q\).

That wave and y have the same two samples and the same rule, so they’re the same everywhere: \(y[n] = A\cos(\omega_0 n + \varphi)\).
Why: the dominoes. Two samples fix all the others. \(\blacksquare\)
:::

**Here are the dominoes with numbers**, starting from the smoother’s 0.854 and 0.354. (We round at every step, so the last digit may be off by one.)

| 1.414 × latest − the one before | result | smoother |
|---|---|---|
| 1.414 × 0.354 − 0.854 | −0.353 | −0.35 |
| 1.414 × −0.353 − 0.354 | −0.853 | −0.85 |
| 1.414 × −0.853 − (−0.353) | −0.853 | −0.85 |

**Two pitches need a word of their own.** At 0 Hz and at 4,000 Hz, \(\sin\omega_0\) is 0, and we can’t divide by it. (Sliding the start only changes the size there, so the two knobs act like one.) But these two are even easier. A constant looks the same after a shift by one sample, so its output has to look the same as well, and that’s a constant. And 4,000 Hz is 1, −1, 1, −1, so a shift by one sample only turns the sign around. The output has to do the same, and that’s a 4,000 Hz tone again.

**Why “without a beginning”?** Take the box with the running total, and start a 1,000 Hz tone of size 1 at n = 0. Out comes a 1,000 Hz tone, plus a constant 0.5 that never goes away. That’s the memory of the start. For a tone without a beginning, this box has no answer at all, because its total never settles on a number. A stable system always has one, and its memory of the start fades away.

**Where do our suspects drop out?** The booster keeps its promise about waiting, so the third step works. It isn’t linear, so the fourth one fails. With the fader it’s the other way round: it’s linear, but the third step already fails. You need both promises. Lose one, and new tones can get in.
:::

## Where the buzz lives

So now you know what went wrong. As long as its outputs stay inside the range, the booster behaves like the linear ×4, and that one can’t invent anything. When an output crosses the edge, that protection is gone.

And where do the new tones land? With a single tone, they’re surprisingly tidy. Our clipped list still repeats every 8 samples. A tone only fits into a pattern like that if it makes a whole number of turns in those 8 samples. So the new ones sit at whole multiples of the pitch: three times, five times, and so on. They have a name, [harmonics](https://en.wikipedia.org/wiki/Harmonic). (That every repeating list is made of such tones is the Fourier series again, so it’s on trust for today.)

Why not two times and four times? Look at the list once more. After half a round, four samples, it has turned upside down: 1, 1, 0 has become −1, −1, 0. So every tone in it has to turn upside down in those four samples, too. The one at three times the pitch makes one and a half turns, so it does. The one at two times makes exactly one whole turn, and it’s back where it was. It can’t be in there.

And where’s the one at five times, 5,000 Hz? The line ends at 4,000 Hz, but the tone doesn’t vanish. It steps 225° per sample, and that lands on the same spots as 135° backwards. So in the samples it looks exactly like 3,000 Hz, and hides there. (That’s called [aliasing](https://en.wikipedia.org/wiki/Aliasing), and it gets a lesson of its own later on.) That’s why 1,000 Hz seemed to give us only one new tone.

A 500 Hz tone has more room below 4,000. Here it is at size 0.5, through the booster:

| tone | size in the clipped output | compared with the 500 Hz |
|---|---|---|
| 500 Hz | 1.212 | 100% |
| 1,500 Hz | 0.266 | 22% |
| 2,500 Hz | 0.059 | 5% |
| 3,500 Hz | 0.005 | under 1% |

But nobody talks in a single tone. Take two, 1,000 Hz and 1,500 Hz, at size 0.25 each. Together they peak at 0.5, and the booster clips them. Then the tidiness is over, because clipping mixes the two. It takes a few times the one pitch, and adds or subtracts a few times the other. These are the four biggest newcomers:

| new tone | size | how it’s mixed |
|---|---|---|
| 500 Hz | 0.085 | 2 × 1,000 − 1,500 |
| 2,000 Hz | 0.125 | 2 × 1,500 − 1,000 |
| 3,500 Hz | 0.165 | 2 × 1,000 + 1,500 |
| 4,000 Hz | 0.130 | 2 × 1,500 + 1,000 |

There’s even one *below* both voices now. This mess is called [intermodulation](https://en.wikipedia.org/wiki/Intermodulation), and it’s what makes a clipped voice sound so rough. A clipped tone is almost pretty next to it.

[[diagram:buzz-bars]]

And here’s the sad part. Say there’s 1,500 Hz in a clipped recording. Did the caller say that, or did the booster make it?

[[diagram:tangled]]

The samples won’t tell you. They only say how much 1,500 Hz there is, and not who brought it. So once the buzz is in there, you can’t reliably pull it out again. You have to stop it from being made.

## Turn it down!

Then let’s stop it. Keep every output inside the range, and the booster always behaves like the linear ×4. Or like a linear times something smaller, because ×4 is obviously too much.

So how much is right? The speakerphone told you what to look at. It isn’t the loudest *person*, it’s the loudest input that the booster ever sees, sums included. On your line that’s 0.5.

You could take ×2, and 0.5 lands exactly on 1. Perfect? For about a day. Then somebody calls at 0.51, and there’s the kazoo again. So people leave some room at the top, for somebody louder than anyone they’ve met so far. That’s called [headroom](https://en.wikipedia.org/wiki/Headroom_%28audio_signal_processing%29). We’ll keep the loudest peak at 0.8, a fifth below the edge. So the booster gets 0.8 ÷ 0.5 = 1.6. And then a caller can go up to 0.625 before anything clips, a quarter louder than the loudest one you’ve ever measured.

[[diagram:fix]]

Now it’s your hand on the knob. Another exchange has just joined your line, and it comes first. After that, you’re back with your own callers: the loud one, the quiet one, and the pair on the speakerphone.

1. Play each of them through the booster, and listen for the buzz.
2. Turn the booster until the loudest input comes out at 0.8. That leaves a little room below the edge. The buzz meter shows how much of the output nobody ever said.

You’re done when the meter says 0% for all three, and you can still hear the quiet caller well.

[[lab-act2]]

You’ll notice that it isn’t free. At ×1.6, the quiet caller comes out at 0.32 instead of 0.80, and the speakerphone pair at 0.64. They’re quieter now, but they’re clean. And quiet can be turned up at the other end. A buzz can’t be taken out.

::: broccoli
Still buzzing? Then play all three again and watch the meter. The one that buzzes last is the one to size the booster for, and it isn’t always the one you’d expect.
:::

::: questions
**Couldn’t the booster turn itself down when somebody shouts?**
It could, and many phones do that. It’s called [automatic gain control](https://en.wikipedia.org/wiki/Automatic_gain_control). But look at it with today’s eyes: how much it multiplies depends on how loud you are. So it isn’t linear, and it’s allowed to invent tones, too. People make it react slowly, and then you hardly hear them.

**Why not store bigger numbers, and forget about the edge?**
Inside the line, you can. Many audio programs calculate with floating-point numbers for exactly this reason. But at the end there’s always a chip or a loudspeaker that can’t go any further. You only move the edge, and somebody still has to look after it.
:::

## Recap

::: recap
- A **signal** is a list of numbers, one per moment. Each of them is a **sample**, and your line takes 8,000 per second.
- A **system** is a rule: a signal goes in, and a signal comes out.
- **Linear** is the promise about adding, for every input, sums included. **Time-invariant** is the promise about waiting.
- Send a tone into an LTI system, let it settle, and the same pitch comes out. Its size and its start may change, it may even vanish, but no new pitch joins it.
- The real booster is not linear. Size it for the loudest input, sums included, and leave some headroom, for somebody louder than anyone so far.
:::

## Before you go on, take a guess

::: fold Two people on a speakerphone, both at size 0.12, and the booster still at ×4. Does it buzz?
No. At worst, both peak at the same moment, and that’s 0.24. Four times that is 0.96, so it just fits. But don’t let a third person into the room!
:::

::: fold A box multiplies each sample by itself. You send in a 1,000 Hz tone of size 1. What do you hear?
2,000 Hz! And not a trace of the 1,000. The square of a cosine is ½ plus half a cosine that’s turning twice as fast. So there’s a 2,000 Hz tone of size 0.5, and a constant 0.5, which is 0 Hz, and you can’t hear that one. Squaring isn’t linear, so all bets are off.
:::

## Can you spot the bug?

A friend has written a test for linear systems. They double each call, and check that the output doubles. The booster passes, buzz and all. “See? Your booster is fine.” What did they miss?

```python
def booster(x):
    return [max(-1.0, min(1.0, 4 * v))
            for v in x]

def is_linear(system, calls):
    for call in calls:
        once = system(call)
        twice = system([2 * v for v in call])
        if any(abs(b - 2 * a) > 1e-9
               for a, b in zip(once, twice)):
            return False
    return True

calls = [[0.1, 0.05, -0.1],
         [0.12, 0.0, -0.08]]
print(is_linear(booster, calls))
```

::: fold Show me
It prints `True`, and it shouldn’t. Two things are missing.

All the test calls are too quiet. The loudest one is 0.12. Doubled, that’s 0.24, and times 4 it’s 0.96, so nothing ever gets near the edge. Add a call with 0.2 in it, and the test says `False`.

And it never adds two calls. Doubling is only half of the promise. A box that gives back the bigger one of each sample and the one before passes every doubling test you can think of, and it still isn’t linear.

No list of examples can ever prove that a system is linear, because the promise is about *every* input. A test like this can only catch a liar.
:::

## Your turn

1. Take “wait 2,000 samples, then send” from the beginning. Does it keep both promises? Say why, in one sentence each.
2. Take the file you start with, from the top of this page, and run it. It builds the boss out of three tones and sends them through the booster at ×4, so you can hear the kazoo on your own computer. Then fix it. (Friendly tip: first let it print the loudest input.)
3. Here’s a new box: `output[n] = input[n] - input[n - 1]`. Is it LTI? Then send it a constant, and after that our 1,000 Hz tone. What happens to each of them?

::: fold Check your answers
**The first one** keeps both promises. It doesn’t change a single number, so sums stay sums and doubles stay doubles. And it makes everything 2,000 samples late, whenever you start.

**For the second one**, compare your program with the finished file. The loudest input is 0.50, so the booster gets ×1.6.

**The third one** is LTI, for the same reasons as the smoother. A constant minus itself is 0, so it swallows the constant completely. The 1,000 Hz tone gets through, as a 1,000 Hz tone, of course, at about 0.77 of its size. So this little line takes a 0 Hz tone out of a call, completely. Remember the box that added 0.1? Here’s a cure. It’s a rough one, though: a 200 Hz tone comes out at only 0.16 of its size, so a voice gets thin. You’ll do better later on.
:::

## Next on the line

The buzz is gone. The boss sounds like a person again, at least on the phone.

It’s quiet for a day. Then there’s a new ticket, and this one’s a little spooky: “I can hear myself. Every word I say comes back to me, faint, about a quarter of a second later.”

So you ring a test line and say “hello”. And there it is: “...hello”. It’s your own voice, as if somebody were standing in a canyon.

Somewhere out there, a part of your voice turns around and comes back. You can’t see where. But your line keeps both promises now, as long as nobody pushes it over the edge. And that’s all you need to catch an echo, with one single click.
