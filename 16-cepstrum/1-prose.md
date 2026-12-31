# The Echo With No Address

## Every word, twice

You’ve beaten an echo before. A caller kept hearing their own voice come back, so you sent a click down the line, saw how late it returned, and subtracted a copy of what they’d said. That’s why the new tickets don’t worry you much at first, even though they sound bad: “The other person says everything twice.” “It’s like talking to somebody inside a cathedral.”

The tickets started when your line signed a deal with a partner network across the sea. You pull a recording of one of those calls, and there it is: each word, then a fainter copy of it, a little later. But this time the echo happens somewhere inside the partner’s network, and what reaches you is already mixed, the far person’s voice with its own echo baked in. You’ve got no clean copy to predict it from, and no way to send a click into their equipment.

It gets worse, because calls take different routes through the partner, and every route has its own delay. Your canceller still has the old delay built in. When a call’s echo arrives sooner or later than that, it subtracts at the wrong moment and adds a second echo of its own.

So all you have is one recording, with voice and echo tangled together, and nobody to tell you how late the copy is. Can the recording tell you that itself? It can. You take the call’s spectrum (how much of each tone is in it, the size of every bin), you take the logarithm of that, and then you take a spectrum of the result. Yes, a spectrum of a spectrum. Let’s get there from something small enough to do with a pencil.

## An echo small enough for a pencil

Make the echo absurdly short, 4 samples late, and half as big as the original. Every sample comes out, and 4 samples later half of it comes out again:

```text
heard[n] = call[n] + 0.5 × call[n − 4]
```

The 0.5 is the echo’s **strength**: how big the copy is compared with the original. And lesson 3 told you what a linear, time-invariant line can do to a steady tone: scale it and delay it, nothing else. So let’s ask how much this one scales.

::: guess
The echo adds half a copy of every tone. Does every tone come out 1.5 times as tall?
- Yes, half a copy more: It would, if the copy always lined up with the original. Think about where a tone was 4 samples ago.
+ No, some taller and some shorter: Yes. It depends on where the tone was 4 samples ago.
- No, all of them shorter: Some do shrink. But take a tone that repeats every 4 samples, and see where its copy lands.
---
Start with the 2,000 Hz tone, which goes 1, 0, −1, 0 and repeats every four samples. Four samples ago it was exactly where it is now, so the copy lands right on top:

```text
tone     1    0   −1    0
copy    0.5   0  −0.5   0
heard   1.5   0  −1.5   0
```

Once the echo has started, that tone comes out 1.5 times as tall.
:::

::: pencil
Now the 1,000 Hz tone, which takes eight samples to repeat. Its samples 4 to 7 are −1, −0.71, 0 and 0.71, and four samples earlier it was at 1, 0.71, 0 and −0.71. What do you hear at samples 4 to 7?

:::: answer Check your answer
Add half of the older list to the newer one: −0.5, −0.35, 0 and 0.35. Four samples ago this tone was on the opposite side, so the echo pulls against it, and it comes out at half height.

[[diagram:echo-samples]]
::::
:::

Try a few more. After the first four samples, 0, 2,000 and 4,000 Hz come out at 1.5, then 1,000 and 3,000 Hz come out at 0.5, and 500 Hz lands in between at 1.12. Plot the gain for every tone and you get a curve that keeps going up and down:

[[diagram:gain-ripple]]

::: /guess

## The echo on the wheel

Lesson 3’s wheel shows where those numbers come from. A tone is a dot turning on a wheel of radius 1, and between two samples it turns 360° × tone ÷ 8,000, which is 45° for every 1,000 Hz. The echo is the same dot, 4 samples behind, so it sits back by four of those turns.

For 2,000 Hz that’s 4 × 90° = 360° behind, a full lap, so the echo is right back on top and the two arrows add up to 1.5. For 1,000 Hz it’s 4 × 45° = 180°, the opposite side of the wheel: an arrow of length 1, with an arrow of length 0.5 pointing straight back, leaves 0.5.

::: pencil
Take 1,500 Hz. How far behind does the echo sit, and how long is the sum of the two arrows?

:::: answer Check your answer
The dot turns 67.5° a sample, so four samples put the echo 270° behind, which is a right angle. Pythagoras gives √(1² + 0.5²) ≈ 1.12.
::::
:::

Watch the arrows at three tones:

[[diagram:echo-wheel]]

You can write the gain at any tone in one line. It’s the same Pythagoras, with the echo’s arrow split into its left-right and up-down parts. The strength gets its usual letter, α (“alpha”), and the delay is D samples.

::: formula
\[ \part{gain}{\text{gain}} = \sqrt{\part{lr}{(1 + \alpha \cos \part{behind}{\omega D})^2} + \part{ud}{(\alpha \sin \part{behind}{\omega D})^2}} \]

```python
import math

f, D, a = 1000, 4, 0.5
w = 2 * math.pi * f / 8000
behind = <<behind|w * D>>
lr = <<lr|1 + a * math.cos(behind)>>
ud = <<ud|a * math.sin(behind)>>
gain = <<gain|math.hypot(lr, ud)>>
print(round(gain, 2))
```

```text
0.5
```

- behind: How far back the echo sits. ω is the turn per sample in lesson 6’s radians, where a full turn is 2π.
  Here: an eighth of a turn per sample, four times, so half a turn.
- lr: The original arrow, 1 long, plus the echo’s left-right part.
  Here: 1 − 0.5 = 0.5.
- ud: The echo’s up-down part. The original has none.
  Here: 0.
- gain: The length of the sum.
  Here: 0.5, the 1,000 Hz tone at half height.
:::

Now climb through the tones. Every 1,000 Hz adds 45° to each turn, so it adds 180° to how far behind the echo sits. Every 2,000 Hz the echo completes one more lap, and the pattern starts over. Lesson 10 called a wobbling gain ripple. Here it’s perfectly regular, rising and falling in even steps as you walk up through the tones, so we’ll call the whole pattern a **ripple**. This one has its peaks 2,000 Hz apart, and the 2,000 came from the delay.

::: guess
Make the echo 8 samples late instead of 4. How far apart are the peaks now?
- 4,000 Hz: A longer delay puts the echo further behind at every tone. So does it finish a lap sooner or later as the tone climbs?
- Still 2,000 Hz: 2,000 Hz is a peak again, but try 1,000 Hz. How far behind does the echo sit there?
+ 1,000 Hz: Yes. Twice the delay, so each lap takes half as much climbing.
- 500 Hz: At 500 Hz the dot turns 22.5° a sample, and eight of those make half a turn. That’s a dip.
---
At 1,000 Hz, eight turns of 45° make a full lap. The echo is back on top after half the climb.
:::

**An echo D samples late puts a ripple in the gain that repeats every 8,000 ÷ D Hz.** So a longer delay makes a finer ripple, which is the opposite of what “longer” sounds like. At 40 samples the peaks are 200 Hz apart. At 2,000 samples, your old echo, they’re 4 Hz apart, a thousand of them packed below 4,000 Hz.

[[diagram:delay-vs-ripple]]

::: /guess

## The voice gets in the way

On a real call, what you can look at is its spectrum, the size of every bin, and a voice’s spectrum is anything but flat. Suppose the voice is loud around 700 Hz, size 100, and faint around 3,000 Hz, size 1. The echo multiplies each tone by its gain, so it multiplies the voice’s spectrum by the ripple. Near 700 Hz the spectrum now swings between 150 and 50. Near 3,000 Hz it swings between 1.5 and 0.5. It’s the same ripple, a hundred times taller in one place than in the other, riding on a shape you don’t know.

It would be much easier if the ripple were *added* to the voice instead. There’s a tool that does exactly that, the logarithm. You’ve used it to count decibels. It answers “to what power?”, and powers add when numbers multiply: 100 × 1,000 is 10² × 10³, which is 10⁵. A number below 1 has a negative log, because it takes a negative power to get there. In general:

\[ \log(a \times b) = \log a + \log b \]

Here log is the natural one, `math.log` in Python. After the log, the loud spot swings from log 50 = 3.91 to log 150 = 5.01, which is 1.10. The faint spot swings from log 0.5 = −0.69 to log 1.5 = 0.41, which is 1.10 as well, although one was a hundred times the other.

[[diagram:log-spectrum]]

::: pencil
Make the echo stronger, 0.8. The faint spot now swings between 1.8 and 0.2. How big is that swing after the log? And how big is it on the loud spot, without taking any more logs?

:::: answer Check your answer
log 1.8 is 0.59 and log 0.2 is −1.61, so the swing is 2.20. On the loud spot it’s 2.20 too, though you never took its logs. A swing of logs depends only on top ÷ bottom, and that’s 1.8 ÷ 0.2 = 9 whatever the voice is doing. The strength decides it.
::::
:::

Take the log of every bin’s size and you get a new list, the **log spectrum**. In it the voice’s shape and the echo’s ripple are simply added together, and the ripple has the same height everywhere. (On a real recording that’s very nearly true rather than exactly, because a block always cuts a few words off from their copies.) If you could pick the ripple out of that sum, you could read the delay off it: 8,000 ÷ the spacing of its peaks.

## A spectrum of a spectrum

Forget the voice for a moment and go back to the tiny echo, 4 samples late. Write down the log of its gain at 0, 500, 1,000 and 1,500 Hz, and you get 0.41, 0.11, −0.69 and 0.11. Carry on upward and the same four numbers come round again and again. Take 16 tones, 500 Hz apart, and you have the block of four exactly four times.

So now you’ve got a list of numbers that repeats, and you want to know how often. That’s what lesson 12’s test tones are for. A test tone that makes 4 turns in 16 samples reads 1, 0, −1, 0 and round again, so multiply one block of four by it:

```text
log list   0.41  0.11  −0.69  0.11
test tone   1     0     −1     0
products   0.41   0     0.69   0
```

The products add up to 1.10, and the four blocks together give about 4.4. Test tones with 1, 2, 3, 5, 6 or 7 turns get exactly nothing from this list. So the list goes round 4 times. And 4 is the delay.

::: pencil
Here’s the list from another echo, at the same 16 tones: 0.41, 0.34, 0.11, −0.31, −0.69, −0.31, 0.11, 0.34, and then the same eight again. How late is this one?

:::: answer Check your answer
The pattern takes eight entries, so it goes round twice in 16. The test tone with 2 turns would light up, and the echo is 2 samples late.
::::
:::

Why must the number of turns be the delay? Walk up the tones from 0 to 8,000 Hz, which is once round the wheel. One sample late means behind by one of the tone’s turns per sample, and at 2,000 Hz that’s 90°:

```text
tone (Hz)    0 2000 4000 6000 8000
1 late      0°  90° 180° 270° 360°
2 late      0° 180° 360° 540° 720°
4 late      0° 360° 720° 1080° 1440°
```

At 1 sample late the echo falls behind by one whole lap over the walk: on top, then opposite, then on top again, which is one ripple. At 2 samples it falls behind twice as far at every tone, so two laps and two ripples. At 4 samples, four.

[[diagram:lapping-echo]]

**An echo D samples late puts D ripples in the list, and lights up the test tone with D turns.** The number that lights up *is* the delay, counted in samples.

That’s the method, and it has a name. The **cepstrum** is what you get by taking the DFT of the log spectrum and dividing by the number of entries, N. It shows how often the log spectrum repeats, so an echo D samples late puts a peak at position D. (Not every peak is an echo, as you’ll see.) Here’s one entry of it in code. The list reads the same backward as forward, so the up-down parts of the walk cancel, and the left-right sum is all you need. G stands for the gain at tone number k.

::: formula
\[ \part{c}{c[q]} = \part{avg}{\frac{1}{N}} \part{sum}{\sum_{k=0}^{N-1}} \part{log}{\log G_k}\, \part{test}{\cos(2\pi q k / N)} \]

```python
import math

N, D, q = 16, 4, 4
total = 0
<<sum|for k in range(N):>>
    w = 2 * math.pi * k / N
    lr = 1 + 0.5 * math.cos(w * D)
    ud = 0.5 * math.sin(w * D)
    g = math.hypot(lr, ud)
    test = <<test|math.cos(w * q)>>
    <<sum|total += <<log|math.log(g)>> * test>>
<<c|print(round(<<avg|total / N>>, 2))>>
```

```text
0.27
```

- log: The log of the gain at tone number k. `lr`, `ud` and `g` find that gain, just as you did on the wheel.
  Here: 0.41 at tone 0.
- test: The test tone that makes q turns in N entries.
  Here: q = 4 reads 1, 0, −1, 0.
- sum: Multiply entry by entry and add.
  Here: 4.39.
- avg: Divide by N, so the answer doesn’t grow with the list.
  Here: 4.39 ÷ 16.
- c: One entry of the cepstrum, at position q.
  Here: 0.27 at position 4.
:::

::: fold All 16 tones, and the whole cepstrum
The 16 tones go once round lesson 6’s unit circle, so they’re the 16 bins of a 16-point DFT. The ones above 4,000 Hz are on the bottom half, the mirrors of the ones on top.

[[diagram:tone-circle]]

And here is every entry. Position 12 is the mirror of position 4 (16 − 4), so only the first half says anything new. Position 8 is small and negative, and the next section explains it.

[[diagram:list-dft]]
:::

Now play with all three pictures of one echo at once: its gain, the log of its gain, and its cepstrum. The lab starts with your tiny one and asks you to make a particular ripple.

[[lab]]

## Why are there smaller spikes?

In the lab there was a whole row of little spikes, at 2D, 3D and beyond. There’s only one echo, so what are they?

Look back at the log of the gain. It goes up to 0.41 and down to −0.69. The log squashes big numbers and stretches small ones, so the dips are deeper than the peaks are high, and the ripple isn’t a pure cosine. To describe a lopsided ripple you need the main cosine plus a few faster ones, and each faster one is a small spike further out.

[[diagram:lopsided-log]]

They aren’t extra echoes. They shrink, they flip sign as they go, and they all belong to the tall one. They’re even useful: if you think you’ve found a strong echo at 1,200, look for a dip at 2,400. (For a weak one, the dip is too small to see under the voice.)

::: fold Why the peak is about α ÷ 2 tall: the proof, in five steps
This is the reasoning of chapter 12 in the book this course follows, Oppenheim and Schafer, *Discrete-Time Signal Processing* (1989). **What we show.** For an echo of strength α, with 0 < α < 1, and a delay D of at least 1 sample, the cepstrum of the echo alone, taken over N tones spread evenly round the circle, with N far larger than D, is very nearly α/2 at D, −α²/4 at 2D, α³/6 at 3D and so on, with their mirrors, and 0 at every other position except 0.

Three reminders from lesson 6. The turn per sample in radians is \(\omega = 2\pi \times \text{tone} / 8000\). The letter \(j\) is a quarter turn counter-clockwise, so \(j \times j = -1\). And \(e^{j\theta}\) is the point at angle θ on the unit circle.

*Proof.*

::: steps
The line hears \(y[n] = x[n] + \alpha\, x[n - D]\), so every tone is multiplied by \(H = 1 + \alpha e^{-j\omega D}\), and \(|Y| = |X|\,|H|\).
Why: delaying a tone D samples turns it back by ωD, which is multiplying by \(e^{-j\omega D}\).

So \(\log|Y| = \log|X| + \log|H|\).
Why: the log turns a product into a sum.

For \(|u| < 1\), \(\log(1 + u) = u - \tfrac{u^2}{2} + \tfrac{u^3}{3} - \cdots\), and the real part of the log of an arrow is the log of its length.
Why: the series is proven in the next fold. For the length, write the arrow as \(r e^{j\theta}\): its log is \(\log r + j\theta\).

Put in \(u = \alpha e^{-j\omega D}\) and keep the real parts:
\[ \log|H| = \alpha \cos(\omega D) - \tfrac{\alpha^2}{2}\cos(2\omega D) + \tfrac{\alpha^3}{3}\cos(3\omega D) - \cdots \]
Why: u has length α, less than 1, and the left-right part of \(u^k\) is \(\alpha^k \cos(k\omega D)\).

The cosine that makes kD turns round the circle is matched by the test tones at positions kD and N − kD, each taking half of its size. That gives \(c[D] = \tfrac{\alpha}{2}\), \(c[2D] = -\tfrac{\alpha^2}{4}\), \(c[3D] = \tfrac{\alpha^3}{6}\).
Why: lesson 12’s rule. A cosine is two arrows turning opposite ways, and every other test tone gets nothing.
:::

\(\blacksquare\)

With α = 0.5 the spikes are 0.25, −0.0625 and 0.021. With only 16 tones, the spikes and their mirrors land on each other: the spike at 3D = 12 has its mirror at 16 − 12 = 4, right on top of the first one, which is why you got 0.27 rather than 0.25. A list of 64 gives 0.25, −0.0625 and 0.021 at positions 4, 8 and 12.

The voice adds its own \(\log|X|\) and therefore its own cepstrum on top. A real recording is also cut into blocks, which shrinks the peak when the delay is long. So on a real call the peak isn’t exactly α/2. The book’s chapter 12 also keeps the angle θ (that version is called the complex cepstrum, and it can be run backward). Finding a delay only needs the lengths. The book takes the inverse DFT where we took the DFT, but a log spectrum of sizes is its own mirror, and for such a list the two give the same numbers.
:::

::: fold Where the series for log(1 + u) comes from
This one needs a little calculus. We only used the real part, \(\log|1 + \alpha e^{j\theta}|\), so that’s what we’ll prove, for \(0 \le \alpha < 1\).

*Proof.*

::: steps
\(|1 + \alpha e^{j\theta}|^2 = 1 + 2\alpha\cos\theta + \alpha^2\).
Why: Pythagoras on the two parts of the arrow.

The derivative of half its log with respect to α is \((\cos\theta + \alpha) / (1 + 2\alpha\cos\theta + \alpha^2)\), which is the real part of \(e^{j\theta} / (1 + \alpha e^{j\theta})\).
Why: multiply the top and the bottom of that fraction by \(1 + \alpha e^{-j\theta}\).

\(1 / (1 + \alpha e^{j\theta}) = 1 - \alpha e^{j\theta} + \alpha^2 e^{2j\theta} - \cdots\)
Why: it’s the geometric series, and it settles because α is less than 1.

So the derivative is \(\cos\theta - \alpha\cos 2\theta + \alpha^2 \cos 3\theta - \cdots\)
Why: multiply by \(e^{j\theta}\) and keep the real parts.

Integrate from 0, where the log is 0: \(\alpha\cos\theta - \tfrac{\alpha^2}{2}\cos 2\theta + \tfrac{\alpha^3}{3}\cos 3\theta - \cdots\)
Why: for α below 1 the series may be integrated term by term.
:::

\(\blacksquare\)
:::

## The partner’s call

Now for the ticket’s call. Say its route delays the echo by 0.15 s, which is 0.15 × 8,000 = 1,200 samples, at strength 0.5. You don’t know that yet, of course. The ripple repeats every 8,000 ÷ 1,200 ≈ 6.67 Hz, so fine that the whole spectrum just looks fuzzy.

So fine, in fact, that you can miss it. You take a block of N samples and its DFT, and the bins are samples of the ripple. Lesson 4 told you what sampling needs: more than two samples in each cycle. Bins sit 8,000 ÷ N Hz apart, so there are N ÷ D of them in one ripple, and **the block must hold more than twice as many samples as the delay: N > 2D.** For this echo that’s more than 2,400.

::: guess
You use 2,048 samples anyway, and there’s no voice, only the echo. Where does the search find the tallest peak?
- At 1,200: The echo is still 1,200 samples late. But are there enough bins to see its ripple?
- Nowhere: A ripple that is sampled too rarely doesn’t vanish. Think of lesson 4’s whistle.
+ At the wrong place: Yes, like an alias.
---
It shows up at 848, which is 2,048 − 1,200, the mirror of the right answer. With 1,024 samples it lands at 176 (1,200 − 1,024), having wrapped round.
:::

[[diagram:bins-vs-ripple]]

::: /guess

Its position in the cepstrum has a name, because it isn’t a frequency. A **quefrency** is a position in the cepstrum, counted in samples or in seconds. A peak at quefrency 1,200 samples means something in the call comes back 1,200 samples, or 0.15 s, later. The two odd words are an old joke. In 1963 Bogert, Healy and Tukey used this trick to find echoes in seismic recordings, and since they were treating a spectrum as if it were a signal, they turned “spec” around into “ceps” and shuffled “frequency” into “quefrency”.

## The voice has peaks too

With a voice on the line, N > 2D is only the minimum, so take blocks of 8,192 samples, about a second, with lesson 14’s Hann window. And there’s a worse problem than size. A voice buzzes at a pitch, and a buzz is a sound that repeats. Anything that repeats in time ripples the spectrum, so the pitch gets a peak of its own: a voice at 125 Hz repeats every 64 samples, and peaks at 64, 128, 192 and so on. In a single block, one of those can stand taller than a weak or late echo.

What tells them apart is the rest of the call. The partner’s equipment doesn’t change while two people talk, but a speaking voice keeps sliding up and down in pitch.

::: guess
You cut the call into 8 blocks, take each one’s log spectrum, and average them. What happens to the peaks in the cepstrum?
- Everything shrinks together: Averaging only shrinks what’s different from block to block. Is everything different?
+ The echo stays, the pitch fades: Yes. One of them is in the same place every time.
- Everything grows: You’re averaging, not adding, so nothing can end up taller than it was in some block.
---
The echo’s peak sits at 1,200 in every block, so its average is as tall as ever. The pitch’s peaks sit somewhere else in each block, so each one gets shared out and sinks.
:::

[[diagram:real-cepstrum]]

::: /guess

That gives the whole recipe. You can average the log spectra and do the second transform once, because it comes to the same thing:

1. Cut the call into blocks of 8,192 samples, each starting halfway through the one before, and window them.
2. Take each block’s DFT (with the FFT, naturally), and the log of each bin’s size.
3. Average those lists, FFT the average, and divide by 8,192.
4. Find the tallest peak between quefrency 100 and half the block, 4,096.

Why start at 100? Below it lives the broad shape of the voice’s spectrum, a few humps and valleys, which is a very slow ripple. And why stop at half? The other half is the mirror.

[[diagram:cepstrum]]

The method has limits. On the made-up voice in this lesson’s file, with 8 blocks, it finds every delay we tried from 200 to 3,000 samples, at strengths from 0.2 to 0.8. It stops working when a very weak echo (0.1 or less) is also very late. And past half a block, 4,096 samples, or below the 100 where the search starts, it doesn’t fail loudly: it names a wrong delay, 3,692 for an echo at 4,500, for instance. And it needs that sliding pitch: a voice that holds one note keeps its peaks in place, and they survive the average.

## Fix the line

You can read the delay now. To remove the echo, you subtract a delayed copy, as before. But a copy of what? Last time you held the clean voice. This time the only recording you have is the one with the echo in it.

Try the obvious thing on a single click through the tiny echo, which arrives as 1 at sample 0 and 0.5 at sample 4. Subtract half of what you **heard** 4 samples ago. At sample 4 that’s 0.5 − 0.5 = 0, as it should be. At sample 8 you heard nothing, but 4 samples earlier you heard 0.5, so out comes 0 − 0.25. You’ve removed the echo and made a new one, twice as late.

::: guess
Now subtract half of what you have already **cleaned** 4 samples ago instead: `clean[n] = heard[n] − 0.5 × clean[n − 4]`. What comes out at sample 8?
- −0.25 again: That was with what you heard. What did you clean at sample 4?
+ Nothing at all: Yes, then and ever after.
- 0.25: Nothing was heard at sample 8, and the thing you subtract there is half of clean[4]. How big is that?
---
Sample 0 comes out as 1. At sample 4 it’s 0.5 − 0.5 × 1 = 0. At sample 8 it’s 0 − 0.5 × 0 = 0, and so on for good.

[[diagram:canceller]]
:::

So the only clean voice to subtract is the one you’re making. The canceller looks at its own output, which is lesson 6’s feedback:

```text
clean[n] = heard[n] − strength × clean[n − D]
```

With the right D and the right strength, running from the start of the call, it gives back exactly the voice that went into the echo.

::: fold Why that’s exact, and why it can’t blow up
Write the rule as \(\text{Clean}(z)\,(1 + \alpha z^{-D}) = \text{Heard}(z)\), as in lesson 6. The canceller multiplies by \(1 / (1 + \alpha z^{-D})\), and the echo had multiplied by \(1 + \alpha z^{-D}\), so the two make 1.

Its poles sit at radius \(\alpha^{1/D}\), which is about 0.9994 for 0.5 and 1,200: just inside the unit circle for any α below 1, so it’s stable. The canceller that subtracts heard multiplies by \((1 - \alpha z^{-D})\) instead, and \((1 - \alpha z^{-D})(1 + \alpha z^{-D}) = 1 - \alpha^2 z^{-2D}\). There’s your leftover, α² strong, at 2D.
:::

::: /guess

For the strength, the cepstrum gives you a first guess. A peak is about half of α at best, so double it. The guess usually runs low, and more so the longer the delay. A block only shows an echo through sounds it holds twice, once as they were said and once as the copy, D samples later. The longer the delay, the fewer such pairs fit inside one block, and the window turns down whichever of the two sits near an edge. For an echo of 0.5 in blocks of 8,192, the 0.25 you’d hope for is about 0.20 at 1,200 samples and 0.12 at 2,400. So slide the strength up from your guess, watching the peak.

Today’s call is in the lab, a longer recording, with a delay and a strength that nobody has told you.

[[lab-act2]]

::: broccoli
Peak won’t go away? Check that your delay is exactly on it, using the close-up and the −1 and +1 buttons: one sample off and the peak stays. In your own code, a bin of size 0 also makes `log` fail, so give every size a tiny floor.
:::

## Recap

::: recap
- An echo D samples late puts a **ripple** in the gain, repeating every 8,000 ÷ D Hz. Longer delay, finer ripple.
- The **log spectrum** turns voice times ripple into voice plus ripple.
- The **cepstrum**, a DFT of the log spectrum, puts a peak at the **quefrency** D. It’s about half the strength tall when D is much shorter than the block, and shorter when it isn’t.
- Averaging over blocks keeps the echo, which stays put, and fades the voice’s pitch, which doesn’t.
- Cancel with a shifted copy of your own output, never of what you heard.
:::

## Before you go on, take a guess

::: fold A call has two echoes at once, 300 and 700 samples late. What does its cepstrum show?
A peak at each, about half that echo’s strength, so you can read both delays. There are also small spikes that aren’t echoes, at multiples and sums such as 600 and 1,000.
:::

::: fold A caller hums one long note through the partner’s network. Can you still find the echo?
Not reliably. The note repeats too, its pitch doesn’t move, so its peaks survive the average and can be taller than the echo’s. Wait for some ordinary talking.
:::

## Can you spot the bug?

A colleague writes the search for the peak. Her toy cepstrum has a big value near the start, from the voice, and an echo at position 1,200.

```python
c = [0.0] * 8192
c[3] = 0.9
c[1200] = 0.2

tail = c[100:4096]
print(tail.index(max(tail)))
```

::: fold Show me
It prints 1100. `tail` starts at position 100, so every index into it is 100 short. She needs `100 + tail.index(max(tail))`. A canceller set to 1,100 doesn’t touch the echo at all, and adds one of its own.
:::

## Your turn

1. A route can delay the echo by up to 3,000 samples. What’s the shortest power-of-two block that satisfies the rule, and would you use it?
2. Run the file you start with, from the top of this page. It guesses the old delay, its canceller is off, and it subtracts the wrong thing. Fix all three until it says done.

::: fold Check your answers
**The first one.** You need more than 6,000, so 8,192 satisfies the rule. It works, but barely comfortably: at 3,000 the peak has lost more than half its height. 16,384 gives it room.

**The file.** `find_delay` returns the position of the tallest value from 100 up to N ÷ 2 (the other half is its mirror), `cancel` subtracts `clean[n - delay]`, and `STRENGTH` starts near twice the peak and goes up until it says done. The finished file, next to it, finds the strength by itself.
:::

::: fold Build it: your own canceller
Write `cancel(heard, D, s)`, which returns the clean list. It starts from silence, so before sample D there’s nothing to subtract.

```python
def cancel(heard, D, s):
    ...

heard = [1, 0, 0, 0.5, 0, 0, 0]
assert cancel(heard, 3, 0.5) == [
    1, 0, 0, 0, 0, 0, 0]
heard = [4, 4, 1, 2, 4, 6]
out = cancel(heard, 2, 0.25)
assert out == [4, 4, 0, 1, 4, 5.75]
```
:::

::: fold One way to write it
```python
def cancel(heard, D, s):
    clean = list(heard)
    for n in range(D, len(clean)):
        clean[n] -= s * clean[n - D]
    return clean

print(cancel([1, 0, 0, 0.5, 0], 3, 0.5))
```
:::

## The line you built

That was the last ticket. Before you hang up, think back to the day the loud callers started to buzz, when all you knew about your own line was that a list of numbers went in at one end.

Now you can send one click down a system and know what it’ll do to any voice. You can see why a tone comes out louder or later, or comes back wearing another pitch because nobody filtered before sampling. You can change a call’s sampling rate without leaving copies behind, place a zero where a whine lives, design a filter, copy an old analog one, and watch what rounding does to both. You can tell which key somebody pressed, keep a small chip up with the job, say why a short recording smears one tone over its neighbors, and move a voice up in pitch without its ghost. And today you pulled a delay out of a recording that nobody could tell you anything about.

If you’d like to keep going, the book this course follows is Oppenheim and Schafer’s *Discrete-Time Signal Processing*. In the 1989 edition, the one this course follows, chapter 12 takes today’s trick to the complex cepstrum, which can pull two signals apart as well as time them. (In the third edition it’s chapter 13.) And here are three free places:

- Steven W. Smith’s *The Scientist and Engineer’s Guide to DSP*. [The last part of its audio chapter](https://www.dspguide.com/ch22/7.htm) uses a logarithm to turn signals that were multiplied into signals that are added, then does the same for echoes, and says why real recordings make it harder.
- Allen Downey’s [Think DSP](https://greenteapress.com/wp/think-dsp/), if you like to learn by running Python on real sounds.
- MIT OpenCourseWare’s [6.341](https://ocw.mit.edu/courses/6-341-discrete-time-signal-processing-fall-2005/), Alan Oppenheim’s own course, with problem sets and their solutions. Its lecture notes don’t reach the cepstrum, but they’re fine practice on nearly everything before it.

And the next time a real line buzzes, rings or echoes, have a look at its numbers. You’ll know what to ask them.
