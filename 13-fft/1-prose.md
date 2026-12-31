# The Detector That Couldn’t Keep Up

## The digits arrive late

Your key detector doesn’t fall for voices anymore, because it now looks at every bin before it believes in a key. Then you put it on the line’s cheap chip, and something new goes wrong. A caller types a code, the right digits come out, but they come out late, and the longer the call lasts, the later they get.

The reason is plain arithmetic. To look at every bin, the detector needs about 1.65 million multiplications a second, and the chip can do about a million. Nothing is broken. There’s simply more work than time, so each second of sound has to wait in line behind the one before it.

You could buy a faster chip for every exchange. Before you spend the money, though, it’s worth asking whether those are really 1.65 million *different* multiplications.

## Where does the time go?

Let’s see what the chip is busy with. We’ll count **multiplications**, one number times another, and nothing else. On a chip like this one they’re what takes the time, and adding is cheap.

To get one bin, you do lesson 12’s walk. Each sample becomes an arrow that points where the test wheel points, and is as long as the sample (a negative sample points the other way). An arrow has two parts, how far right and how far up, so making one costs two multiplications.

One bin of a 205-sample block is 205 of those arrows. The voice check needs every bin up to 4,000 Hz, bins 0 to 102: a real key press has little away from its two tones, while a voice has energy all over, so the check adds up everything else and compares. So one block costs 2 × 103 × 205, or 42,230 multiplications, and a new block arrives every 25.6 ms.

[[diagram:work-grid]]

The chip gets through about 61% of one block’s grid before the next block is due. The rest goes on the pile.

Now look at that grid with a programmer’s eye. It has a lot of cells, but the wheels in them only ever point in a limited set of directions, and they go round and round. It would be surprising if the chip never did the same sum twice.

## Four samples by hand

Let’s hunt for a repeat in a tiny block, four samples. Bin k’s test wheel makes k turns in the block, so here it turns back k × 90° a sample. (Back means clockwise, as in lesson 12.) Bin 0’s wheel never turns. Bin 2’s turns half a circle at a time.

Take the recording 3, 2, 1, 1, and do both walks:

```text
sample        x[0]  x[1]  x[2]  x[3]
recording        3     2     1     1
bin 0 points right right right right
bin 2 points right  left right  left
```

Bin 0 ends at 3 + 2 + 1 + 1 = 7 to the right. Bin 2 ends at 3 − 2 + 1 − 1 = 1.

Look at what you just added twice. The arrows for x[0] and x[2] are the same in both walks, and together they come to 4. The arrows for x[1] and x[3] come to 3, and the only difference is that bin 2 walks them backward. So add each pair once, and then:

- bin 0 = 4 + 3 = 7
- bin 2 = 4 − 3 = 1

Those two sums get names. The arrows of the samples with even numbers, added up once, are the **even part** (here 4). The arrows of the odd-numbered samples, added up once, are the **odd part** (here 3).

::: pencil
Your walk now. Same recording, 3, 2, 1, 1, bins 1 and 3. Bin 1’s wheel turns back a quarter turn a sample, so it points right, down, left, up. Bin 3’s turns three quarters, which looks like right, up, left, down.

Walk x[0] and x[2] once, then x[1] and x[3] once, and see whether that’s enough for both bins.

:::: answer Check your answer
**Even part:** 3 to the right, then 1 step along “left” (that’s x[2]). You’re 2 to the right. Both wheels agree on it.

**Odd part, bin 1:** 2 down (x[1]), then 1 up (x[3]). You’re 1 down. For bin 3 both arrows are flipped, so it’s 1 up.

So bin 1 is 2 right, 1 down, and bin 3 is 2 right, 1 up: even part plus odd part, and even part minus odd part.
::::
:::

It worked again. Two bins for little more than the price of one.

## Bin 1 meets bin 5

A block of four is a toy. Before we trust the trick, let’s try it on eight samples, where the wheels have more directions to choose from. Bin 1’s wheel turns back 45° a sample. Bin 5’s turns five times as far, 225°.

::: guess
At which samples, from n = 0 to 7, do the two wheels point the same way?
- Only at n = 0: They do start together. Now try n = 2, where bin 1 has turned 90° and bin 5 has turned 450°.
- At n = 0 and n = 4: Both of those work, but you stopped early. Try n = 2.
+ At every even n: All four of them.
- At n = 0, and then never again: They feel too different to meet. Try n = 2, and remember that 450° is a full circle and a quarter.
---
At samples 0, 2, 4 and 6 they point exactly the same way. At 1, 3, 5 and 7 they point exactly opposite. Bin 5 turns 180° a sample further than bin 1. After an even number of samples that extra has piled up into whole circles, which change nothing, and after an odd number there’s half a circle left over.
:::

[[diagram:shared-arrows]]

::: /guess

## Eight samples by hand

Now let’s do bin 1 of an eight-sample block for real, and get bin 5 out of the same work. Take a recording you’ve met before, the clipped tone that your booster made back in lesson 1: 1, 1, 0, −1, −1, −1, 0, 1.

**The even samples** are 1, 0, −1, 0. From one of them to the next is two samples, so bin 1’s wheel moves a quarter turn: right, down, left, up. That’s a four-sample walk, the very one you did in lesson 12, and it ends 2 to the right.

**The odd samples** are 1, −1, −1, 1. They’re two samples apart as well, so walk them the same way, starting from “right”. You end 2 to the right and 2 up.

But that isn’t quite where they belong. Each odd sample arrives one sample after its even neighbor, and in that one sample bin 1’s wheel has turned back another 45°. It’s the same extra 45° for all four, so you don’t have to redo anything. Take the finished walk, and turn the whole of it back 45°, once.

[[diagram:odd-walk]]

::: pencil
The even part is 2 to the right. The odd part, after turning, is 2.83 to the right. Bin 5’s wheel agrees with bin 1’s on the even samples and points the opposite way on the odd ones. What are bin 1 and bin 5?

:::: answer Check your answer
Bin 1 is even part plus odd part: 2 + 2.83 = **4.83**, pointing right. Bin 5’s wheel points the opposite way at every odd sample, so it’s even part minus odd part: 2 − 2.83 = **−0.83**, an arrow of length 0.83 pointing left.
::::
:::

One thing in there costs more than it looks. Making an arrow from a sample was two multiplications, because a sample is a plain number. Turning the odd part meant turning an arrow by another arrow, the wheel’s, and that mixes both parts of one with both parts of the other. It costs four.

[[diagram:multiply-cost]]

Still, you pay those four once, and the result serves two bins. The whole fast method is built from this little move, so let’s name it. A **butterfly** turns the odd part by one arrow of the test wheel, then adds it to the even part for bin k, and subtracts it for bin k + N ÷ 2. (N is still the block length.)

[[diagram:butterfly]]

It isn’t special to bins 1 and 5, or to eight samples. **For any even N, bin k and the bin half a block further on are the sum and the difference of the same two things.** Written down, with X[k] for bin k’s arrow, E[k] and O[k] for the even and odd parts, and \(W_N^k\) for the test wheel’s arrow after k of its N-ths of a turn backward. (In the program below, the odd part is written `2 + 2j`: lesson 6’s j is a quarter turn, so `2j` means 2 up.)

::: formula
\[ \begin{aligned} \part{bin}{X[k]} &= \part{even}{E[k]} + \part{turned}{\part{wheel}{W_N^{k}}\, \part{odd}{O[k]}} \\ \part{partner}{X[k + N/2]} &= E[k] - W_N^{k}\, O[k] \end{aligned} \]

```python
import cmath

N, k = 8, 1
E = <<even|2>>
O = <<odd|2 + 2j>>
w = <<wheel|cmath.exp(-2j * cmath.pi * k / N)>>
T = <<turned|w * O>>
<<bin|print(round((E + T).real, 2))>>
<<partner|print(round((E - T).real, 2))>>
```

```text
4.83
-0.83
```

- even: The even samples’ walk, added up once.
  Here: 2 to the right.
- odd: The odd samples’ walk, before its extra turn.
  Here: `2 + 2j`, which is 2 right and 2 up.
- wheel: The test wheel’s arrow, turned back k of the N places round the circle.
  Here: one place of eight, so 45° back.
- turned: One arrow times another. This is where the four multiplications go.
  Here: 2.83, pointing right.
- bin: Add, and you have bin k.
  Here: bin 1.
- partner: Subtract, and you have the bin half a block on.
  Here: bin 5. No new multiplications at all.
- all: Two bins from one even part, one odd part and one turn.
:::

::: fold Why it works for every even N and every k, in five steps
**Statement.** Let N be even, and let E and O be the DFTs of the even-numbered and the odd-numbered samples, each N ÷ 2 long. Then for every k from 0 to N ÷ 2 − 1:

\[ \begin{aligned} X[k] &= E[k] + W_N^{k} O[k] \\ X[k + N/2] &= E[k] - W_N^{k} O[k] \end{aligned} \]

First the notation. Lesson 6 gave you \(e^{j\theta}\), the point at angle θ on the unit circle, with angles in radians: 2π is a full turn, so 45° is 2π ÷ 8. One N-th of a turn backward is \(W_N = e^{-j2\pi/N}\).

[[diagram:back-wheel]]

*Proof.*

::: steps
The DFT is
\[ X[k] = \sum_{n=0}^{N-1} x[n]\, W_N^{kn}. \]
Why: it’s lesson 12’s walk, one arrow per sample.

Sort the terms into even samples, \(n = 2r\), and odd ones, \(n = 2r + 1\), where r runs from 0 to N ÷ 2 − 1:
\[ \begin{aligned} X[k] &= \sum_r x[2r]\, W_N^{2rk} \\ &\quad + \sum_r x[2r+1]\, W_N^{(2r+1)k} \end{aligned} \]
Why: every sample is one or the other, and order doesn’t matter in a sum.

Take the extra turn out of the second sum:
\[ \begin{aligned} X[k] &= \sum_r x[2r]\, W_N^{2rk} \\ &\quad + W_N^{k} \sum_r x[2r+1]\, W_N^{2rk} \end{aligned} \]
Why: \(W_N^{(2r+1)k} = W_N^{2rk}\, W_N^{k}\), and \(W_N^{k}\) is the same in every term.

Both sums are DFTs of half the length, so \(X[k] = E[k] + W_N^{k} O[k]\).
Why: two places round an N-place circle are one place round an (N ÷ 2)-place circle, \(W_N^2 = W_{N/2}\).

Half a block further on, \(E\) and \(O\) come round again, and \(W_N^{k}\) flips: \(X[k + N/2] = E[k] - W_N^{k} O[k]\).
Why: in an (N ÷ 2)-sample DFT, bin k + N ÷ 2 turns one whole extra circle per sample, so it equals bin k. And \(W_N^{k+N/2} = -W_N^{k}\), because N ÷ 2 places are half a circle.
:::

\(\blacksquare\)

Here’s that “comes round again” for a four-sample wheel:

[[diagram:wrap-wheel]]

The book this course follows, Alan V. Oppenheim and Ronald W. Schafer, *Discrete-Time Signal Processing* (1989), does this in chapter 9. It writes G[k] and H[k] for our E[k] and O[k].
:::

## Now you split one

Time to get your hands on the samples. The lab starts with one question, and the rest of it opens once you’ve answered. Get three right at the first try and you’ve got the butterfly. (Further down, the row “All eight bins by:” counts what happens if you keep splitting, which is our next stop.)

[[lab]]

## Why stop at one split?

Time to count what you’ve saved. Done the plain way, all eight bins of eight samples cost 8 bins × 8 samples × 2, or 128 multiplications.

Split once, and you have two four-sample DFTs, one for the even samples and one for the odd ones, at 2 × 4 × 4 = 32 each. On top come four butterflies at 4 each. That’s 32 + 32 + 16 = 80. It’s better, but not by much.

Now notice what those two smaller things are. A four-sample DFT is a DFT, so you can split it too. In fact you already have: that was 3, 2, 1, 1. It leaves two-sample DFTs, which split once more into single samples. And the DFT of one sample is that sample, so it costs nothing.

[[diagram:split-tree]]

All that’s left is butterflies, in columns. A **layer** is all the butterflies that combine small DFTs of one size into DFTs twice that size.

[[diagram:butterfly-network]]

::: pencil
Now go on without a picture. How many layers does a block of 16 samples take, how many butterflies are in each, and how many multiplications is that? And 32 samples? Compare with the plain DFT, 2 × 16 × 16 and 2 × 32 × 32.

:::: answer Check your answer
16 can be halved once more than 8, so four layers of 8 butterflies, 32 in all. That’s 128 multiplications, against 512. For 32 it’s five layers of 16, 80 butterflies, so 320 multiplications, against 2,048.
::::
:::

The pattern holds for any block you can halve all the way. Every layer puts out N numbers, and each butterfly puts out two of them, so a layer is N ÷ 2 butterflies. And there are as many layers as times you can halve N before you reach 1, which mathematicians write log₂ N. For 256, say, that’s 8.

This has a name you’ve surely heard. **When N is a power of two, split into even and odd samples again and again until only butterflies are left, and you have the FFT**, the fast Fourier transform. It takes (N ÷ 2) × log₂ N butterflies. We count four multiplications for every one, although real programs skip the turns by 0° and 90°, which are free.

So far the savings are modest. Let N grow, though.

[[diagram:growth]]

At 1,024 samples the plain DFT needs about 2.1 million multiplications and the FFT 20,480, about a hundred times fewer. That gap is why long blocks are done with the FFT. The best-known version is called [Cooley–Tukey](https://en.wikipedia.org/wiki/Cooley%E2%80%93Tukey_FFT_algorithm), after a paper from 1965, although Gauss had the idea around 1805 while working out the paths of asteroids.

::: fold Why the inputs in the network arrive shuffled
Each split sends the even samples up and the odd ones down, so after all the splits the samples are in a new order: 0, 4, 2, 6, 1, 5, 3, 7. There’s a neat rule for it. Number the places in the line from 0, write a place in binary and read it backward. Place 1 is 001, backward 100, which is 4, so sample 4 goes to place 1. It’s called bit-reversed order.

[[diagram:bit-reverse]]
:::

## 205 won’t halve

Back to your line, where there’s a catch. The FFT halves the block, halves it again, and goes on down to 1. Your block is 205 samples, and 205 = 5 × 41. You can’t halve it even once.

So the block has to change. The next power of two is 256. Would that still be a good detector? Lesson 12 tells you what to check. The bins move closer, to 8,000 ÷ 256 = 31.25 Hz apart, and the block lasts 32 ms, still shorter than the shortest key press, about 40 ms.

[[diagram:bins-256]]

Every keypad tone has its own bin, with an empty one between neighbors. With lesson 12’s bar of 25%, all sixteen keys read correctly at every starting phase we tried, on a clean line at full strength, with the whole block inside the press. A key’s own two bins reach at least 77% of a full match, and no other keypad bin passes 15%.

Now the budget. The chip does a million multiplications a second, and a 256-sample block lasts long enough for 32,000 of them. What does a block cost? Stop splitting wherever you like, and count two things:

- every small DFT you haven’t split costs 2 × size × size (a one-sample one costs nothing),
- every split you made added a layer of 128 butterflies, at 4 multiplications each.

One difference from before: from here on we count all 256 bins, mirrors included, while your old detector stopped at bin 102. With no split at all, that comes to 131,072. (Stopping at the mirrors would roughly halve it, to 66,048, which is still twice the budget.)

[[diagram:budget]]

Two splits still miss, at 33,792. Three splits fit, at 17,920. Go all the way down and it’s 1,024 butterflies, 4,096 multiplications, about an eighth of what the chip can do.

## Make it keep up

Here’s your chip with a caller on the line, typing a code. You have the block length and the number of splits. The meter shows what one block costs, on a scale where each labelled mark is ten times the one before, and the dashed line is what the chip can do before the next block arrives.

You’re done when the meter stays inside the line and the digits come out as the caller types them. Other exchanges, with faster and slower chips, are waiting after yours.

[[lab-act2]]

::: broccoli
Still past the line? Check the block length first, because 205 won’t split. Then count the two things in the list above for the number of splits you’re on.
:::

::: questions
**Did going fast cost us any accuracy?** No. The FFT isn’t a rougher DFT. It computes exactly the same N numbers in a smarter order. In one test on 256 random samples, the two differed by about 0.000000000002, which is rounding in the last digits.

**Then does it hear any better?** No again. The bins are still 8,000 ÷ N apart. It just has the answers before the next block arrives.
:::

## Do you even need every bin?

A colleague has been watching. “Your first detector only ever looked at eight bins,” she says. “There are machines that only have to hear keys. Why should they pay for all of them?”

They shouldn’t. On your old 205-sample blocks, walking just eight bins the plain way costs 3,280. And a single bin can be had for about half of that walk, with a filter you nearly know how to build.

Remember lesson 6. A **pole** is a point where the bottom of a filter’s H(z) is zero, and a pole right on the unit circle makes the filter ring forever at that point’s tone. That’s why you kept your poles inside. Now break the rule on purpose: put a pole exactly on bin k’s point, plus its mirror, as a real filter must. A tone on bin k pushes this filter at the very speed it wants to ring, and one close by nearly so, like pushing a swing at the right moment every time, and the ring grows. A tone at another speed pushes against the swing as often as with it.

The figure shows it for bin 20, the bin of 770 Hz, fed the key 5.

[[diagram:goertzel-swing]]

A filter like this isn’t stable, and here that doesn’t matter. Run it for one block, read it, and start again from zero. All you need are its last two outputs.

::: formula
\[ \begin{aligned} s[n] &= \part{new}{x[n]} + \part{cos}{2\cos(2\pi k / N)}\, \part{one}{s[n-1]} - \part{two}{s[n-2]} \\ |X[k]| &= \part{len}{\left| s[N-1] - \part{back}{W_N^{k}}\, s[N-2] \right|} \end{aligned} \]

```python
import cmath, math

N, k = 205, 20
step = 2 * math.pi * k / N
c = <<cos|2 * math.cos(step)>>
s1 = s2 = 0
for n in range(N):
    t = 2 * math.pi * n / 8000
    x = <<new|math.cos(770 * t)>>
    x <<new|+= math.cos(1336 * t)>>
    s = <<new|x>> + c * <<one|s1>> - <<two|s2>>
    s1, s2 = s, s1
back = <<back|cmath.exp(-1j * step)>>
print(round(<<len|abs(s1 - back * s2)>>, 1))
```

```text
91.8
```

- new: The sample that just arrived.
  Here: the key 5, 770 Hz plus 1,336 Hz.
- cos: Twice the left-right position of the pole. It’s one ordinary number, worked out once.
  Here: bin 20 sits 35.1° up, so it’s 1.636.
- one: The output one sample ago, times that number. This is the only multiplication per sample.
  Here: it grows as the ring builds up.
- two: The output two samples ago, subtracted.
  Here: adding and subtracting are free in our count.
- back: After the last sample, one arrow of the test wheel.
  Here: 35.1° backward.
- len: Turn the second-to-last output by it, subtract from the last one, and take the length.
  Here: 91.8, the same match the DFT gets for bin 20.
- all: Ring for one block, then one small step turns the ring into the bin.
:::

That’s the [Goertzel algorithm](https://en.wikipedia.org/wiki/Goertzel_algorithm): a filter with a pole pair on the unit circle at one bin’s point, run for N samples, whose last two outputs give that one bin.

::: fold Where the number 2 cos comes from
Call the point of bin k on the unit circle p, and its mirror \(\bar p\). The bottom of H(z), with a pole at each, is

\[ \left(1 - p\, z^{-1}\right)\left(1 - \bar p\, z^{-1}\right) = 1 - \left(p + \bar p\right) z^{-1} + p \bar p\, z^{-2} \]

In \(p + \bar p\) the up parts cancel and the right parts double, giving \(2\cos\) of the angle. And \(p \bar p\) multiplies two arrows of length 1 at opposite angles, so it’s 1. The bottom is \(1 - 2\cos(2\pi k / N)\, z^{-1} + z^{-2}\). Read as feedback, the way lesson 6 read its notch, that’s the line s[n] above.
:::

::: fold Why the last two outputs give exactly the bin
**What the two poles do.** Every sample that arrives starts two little arrows: one turns forward by p’s angle at each step, the other backward. They’re mirrors, like lesson 6’s, so their up parts cancel and s stays an ordinary number. The DFT’s walk has only one arrow per sample, so we want to get rid of one of the two.

**The smallest case.** Take bin 1 of four samples. The pole is a quarter circle up, 2 cos 90° is 0, and the rule is just s[n] = x[n] − s[n − 2]. Feed it a single 1 and then zeros, and it rings 1, 0, −1, 0.

Now take away from each output the one before it, turned a quarter back (that’s \(\bar p\), pointing down). Call the result y[n] = s[n] − \(\bar p\) s[n − 1]. It comes out right, up, left, down: one arrow, going forward. The backward one is gone.

**Your four samples.** Feed the rule 3, 2, 1, 1 and s is 3, 2, −2, −1. Only the last y is needed: the last s, −1, minus “down times −2”, which is 2 up. That leaves 1 left, 2 down. Bin 1 was 2 right, 1 down. Same length, turned.

**Why it always works.** Since \(p + \bar p = 2\cos\) and \(p \bar p = 1\), the two-pole rule can be rearranged into

\[ y[n] = p\, y[n-1] + x[n] \]

So at each step y turns forward by p’s angle and adds the new sample. After the last one, sample m has turned forward N − 1 − m times. That’s the same as turning it back m times, which is what the DFT does, and then turning the whole walk forward N − 1 times. Turning a whole walk doesn’t change its length.

[[diagram:goertzel-final]]
:::

Count it. One multiplication per sample, because \(2\cos\) is an ordinary number and so is each output, plus two at the end to turn s[N − 2] into an arrow. Eight bins of 205 samples cost 8 × 207 = 1,656, about half the plain walk. (The lab’s detector switch, which appears once your line keeps up, shows it on the same meter.)

It doesn’t beat the FFT for everything, though. Goertzel pays for each bin, and the FFT pays once for all of them. To compare them, we have to move to 256 samples, the length your FFT needs. There a Goertzel bin costs 258, and the FFT 4,096 for the lot.

[[diagram:crossover]]

The lines cross at about 16 bins. Below that, use Goertzel, and many keypad detectors do. (An FFT that uses the fact that samples are ordinary numbers does about half the work, so for that one the lines cross at fewer bins.) Your line wants every bin, to throw out voices, so it runs the FFT. The programs in this lesson leave that voice check out, to stay short, and only read the keys.

## Recap

::: recap
- Bins half a block apart share their work: the **even part** is the same for both, and the **odd part** only changes sign.
- A **butterfly** turns the odd part by one arrow of the test wheel, then adds it for bin k and subtracts it for bin k + N ÷ 2.
- The **FFT** splits all the way down: (N ÷ 2) × log₂ N butterflies. This version of it needs N to be a power of two, and it gives exactly the DFT.
- Your detector went from 205 samples to 256, and from 42,230 multiplications a block to 4,096.
- **Goertzel** gets one bin from a ringing filter, and wins when you need only a few.
:::

## Before you go on, take a guess

::: fold Every odd-numbered sample in an 8-sample block is zero. What can you say about its eight bins?
The odd part is zero for every bin, so bin k and bin k + 4 are both just the even part. The second half of the list repeats the first.
:::

::: fold At 1,024 samples, how many bins does it take before the FFT beats Goertzel?
The FFT costs 20,480. A Goertzel bin costs 1,024 + 2 = 1,026. 20,480 ÷ 1,026 is just under 20, so from 20 bins up the FFT wins.
:::

::: fold Could you run an FFT on a block of 100 samples?
Not this one. 100 halves to 50 and then to 25, and there it stops. You could split twice and do four plain 25-sample DFTs, which already saves a lot, but it isn’t butterflies all the way down. (There are FFTs for other lengths, built on the same idea with other split sizes.)
:::

## Can you spot the bug?

A colleague writes her own FFT, and tests it on a steady signal. It passes.

```python
import cmath

def fft(x):
    N = len(x)
    if N == 1:
        return x
    h = N // 2
    E, O = fft(x[:h]), fft(x[h:])
    w = -2j * cmath.pi / N
    r = range(h)
    T = [cmath.exp(w * k) * O[k]
         for k in r]
    return ([E[k] + T[k] for k in r]
          + [E[k] - T[k] for k in r])

X = fft([1] * 8)
print([round(abs(v), 2) for v in X])
```

::: fold Show me
It splits into the **first half and the second half**, `x[:h]` and `x[h:]`, when the butterfly needs the **even and odd samples**, `x[0::2]` and `x[1::2]`. A steady signal can’t tell the difference, because every sample looks like every other. So it prints 8 for bin 0 and nothing elsewhere, as it should. Feed it a tone and the bins come out wrong. Test a transform on something that changes, and compare it with the slow DFT.
:::

## Your turn

1. Walk the recording 1, 4, 1, 2 for bins 0 and 2. Add the even part and the odd part only once.
2. How many multiplications does an FFT of 2,048 samples need?
3. Run the file you start with, from the top of this page. It dials a number and can’t keep up. Change two lines until it says done, with a block that splits all the way down to single samples.

::: fold Check your answers
**The first one.** The even part is 1 + 1 = 2, the odd part is 4 + 2 = 6. Bin 0 is 8, and bin 2 is −4, so 4 to the left.

**The second one.** 2,048 halves 11 times, so 1,024 × 11 butterflies, at 4 each: 45,056. The plain DFT would need more than 8 million.

**The file.** One answer is `N = 256` with `SPLITS = 8`. Three splits are already enough for this chip. Changing only `SPLITS` does nothing for 205 samples.
:::

::: fold Build it: your own FFT
The whole method:

```
function fft(x):
    if length(x) == 1:
        return x
    E = fft(even samples of x)
    O = fft(odd samples of x)
    for k from 0 to length(x) / 2 - 1:
        T = wheel(k) * O[k]
        X[k] = E[k] + T
        X[k + length(x) / 2] = E[k] - T
    return X
```

It costs (N ÷ 2) × log₂ N butterflies. Now write it in Python. The tests are bins you found by hand: two from the eight samples, and one from the four.

```python
import cmath

def fft(x):
    ...

X = fft([1, 1, 0, -1, -1, -1, 0, 1])
assert round(X[1].real, 2) == 4.83
assert round(X[5].real, 2) == -0.83
Y = fft([3, 2, 1, 1])
assert round(Y[1].real, 2) == 2
assert round(Y[1].imag, 2) == -1
```
:::

::: fold One way to write it
```python
import cmath

def fft(x):
    N = len(x)
    if N == 1:
        return x
    E, O = fft(x[0::2]), fft(x[1::2])
    w = -2j * cmath.pi / N
    T = [cmath.exp(w * k) * O[k]
         for k in range(N // 2)]
    p = list(zip(E, T))
    return ([e + t for e, t in p]
          + [e - t for e, t in p])

X = fft([1, 1, 0, -1, -1, -1, 0, 1])
print(round(X[1].real, 2))
print(round(X[5].real, 2))
```
:::

## Next on the line

The detector keeps up now, live, on the cheap chip. Before it goes out to every exchange, the operations team asks for one small change. Some of their callers are faint, so could the bar come down from 25% to 12%? It sounds harmless, and you say yes.

For a week all is well. Then a loud 4 starts getting thrown away, because another row’s bin clears the new bar along with the 4’s own, and to your detector that’s two keys at once. On a long rural line, meanwhile, faint keys don’t get in at all, although you can see them plainly on a screen that plots every bin.

You’ve met spill before, in lesson 12, and it seemed polite enough. How far can it really reach, and can you make it stop?
