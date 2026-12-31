# The Whistle That Changed Its Mind

Objective: after this, you can predict which tone the phone stores for any true tone at 8,000 samples per second (fold at the limit), explain with the wheel why a tone above the limit gives the same samples as a lower one, and say why the fix must come before sampling.

Bug: a hearing clinic plays a 5,000 Hz test whistle down the line; patients hear a clean, steady 3,000 Hz, so a patient who cannot hear 5,000 Hz still answers "yes".
Fix: act 2 of the lab: put a filter before the sampler (after it fails, as the learner sees). The lab's filter is the filter-first figure's: 100% up to 600 Hz below its cutoff (the half-gain point), falling in a straight line to 0 at 600 Hz above it. A cutoff from about 3,880 to 4,010 Hz (3,900 to 4,000 Hz on the 50 Hz slider) keeps the voice and folds anything that leaks through above 3,400 Hz, so every alias is out of the voice band.

Key words: cinema wheel (not "wagon wheel"), cutoff, squeal (not "hiss": one pitch, not broadband), the true tone (not "the analog signal", "the input"), stores (not "records", "captures", "keeps" as a term), sample (verb and noun; not "measure" as a term, "measurement" only in the definition), sampling rate (not "sample rate", "frequency of sampling"), the limit (not "Nyquist frequency"; the book's name may be mentioned once at most, and it isn't in the prose), alias (not "ghost", "image"; "ghost" and "image" belong to lesson 5), fold (not "mirror" as a verb for the rule; "mirrored" only for the wheel's top-bottom reflection), the wheel and the dot, turns, the whistle, the squeal, filter first.

Terms (glossary wording, unchanged; "sample" is lesson 1's term, reused, not new here):
- the true tone: the sound that went into the phone, before sampling.
- sampling rate: the number of samples in one second, here 8,000.
- stores: what the phone keeps after sampling.
- the limit: half the sampling rate, here 4,000 Hz; tones safely below it are stored truthfully. The limit itself is a knife edge. (New glossary wording, replacing "the fastest tone the line can store".)
- alias: a lower, false tone that gives the same samples as a higher, true one.
- cutoff (small extra term, not in the table): the tone where a filter switches from keeping to removing, here the half-gain point, 4,000 Hz for the prose's filter (lessons 10 and 11 each pin a level for their filters). The prose's filter reaches about 0% by 4,600 Hz.

Reused from earlier lessons: sample (lesson 1), tone as a wheel (lesson 3, canonical wording recapped once, in worked example 1), frequency response and gain (lesson 3, for the filter in front of the sampler), linear, time-invariant (lessons 1 and 3, to rule out the boost as the cause), system.

Misconception: "Sampling too slowly loses detail, so the whistle comes through blurry, rough or quieter." Why wrong: too few samples make a different, perfectly clean tone, because the alias's samples are exactly the samples of a real lower tone.

Worked examples:
1. Samples n = 0..8 of 1,000 Hz (1, 0.71, 0, −0.71, −1, ...), 5,000 Hz and 3,000 Hz (both 1, −0.71, 0, 0.71, −1, 0.71, 0, −0.71, 1): the last two lists are identical.
2. 4,600 Hz (207°) and 3,400 Hz (153°) give the same awkward list 1, −0.89, 0.59, −0.16, −0.31, 0.71, −0.95, 0.99, −0.81; then 8,000 Hz gives 1, 1, 1, ... (0 Hz); 9,000 Hz stores 1,000 Hz; 13,000 Hz stores 3,000 Hz. Edge: 4,000 Hz reads anything from a full flip (1, −1, ...) to all zeros, depending on timing.

Derivation: x[n] = x_c(nT), T = 1/8000; cos(2π f n T) = cos(ωn), ω = 2π f / 8000; take a whole turn off: cos((ω − 2π)n) = cos(ωn), so f and f − 8,000 match; cos(−ωn) = cos(ωn); 5π/4 → −3π/4 → 3π/4 → 3,000 Hz. Stored tone = distance from f to the nearest multiple of 8,000. Sampling theorem stated in words only (Ω symbols and the spectrum-copies picture removed; copies belong to lesson 5's images).

Figures (stepped ones have one sentence per step; nothing moves by itself):
- sampler: a 1,000 Hz true tone, the gaps between samples, the samples, the stored list.
- same-dots: the 5,000 Hz whistle and its nine samples, then a 3,000 Hz wave through the same dots.
- mirror: one wheel, both dots stepping n = 0 to 4 on mirror spots, readings side by side.
- cinema: one-spoke wheel in film pictures, 345° forwards shown as 15° backwards.
- turn-round: the tent, stored against true tone, 0 to 8,000 Hz.
- fold: the strip folded at the limit, after a guess about 6,000 Hz.
- voice-aliases: the two aliases inside the voice.
- filter-first: the gain curve and both chain orders.
- zigzag: stored against true tone, 0 to 16,000 Hz.
- full-lap: inside the proof fold, 9,000 Hz against 1,000 Hz.

Labs:
- [[lab]]: true tone slider 0 to 8,000 Hz after three predictions (4,500, 7,000, 7,800 Hz).
- [[lab-act2]]: a filter before or after the sampler, cutoff 1,000 to 6,000 Hz in steps of 50. Prediction first: a 4,900 Hz squeal is stored at 3,100 Hz. The filter keeps everything up to 600 Hz below the cutoff, falls in a straight line to 0 at 600 Hz above it. It passes before the sampler from 3,900 to 4,000 Hz. Above 4,000 Hz, something that leaks through folds below 3,400 Hz; below 3,880 Hz the voice's 3,400 Hz tone keeps less than 90%.
- [[knife-lab]]: where the 4,000 Hz dot starts, 0° to 355°. The stored flip has size |cos(start)|, zero at 90° and 270°.

Start angle: a tone between 4,000 and 8,000 Hz at start angle θ is stored as 8,000 minus its pitch at start angle −θ. In general, with 8000k the nearest multiple and r = f − 8000k, the samples are those of |r| Hz with start θ if r ≥ 0 and −θ if r < 0.

Outside sources, each opened:
- 300 to 3,400 Hz telephone band: https://en.wikipedia.org/wiki/Voice_frequency
- 24 pictures a second: https://en.wikipedia.org/wiki/Frame_rate
- backwards wheels on film: https://en.wikipedia.org/wiki/Wagon-wheel_effect
- the filter's name: https://en.wikipedia.org/wiki/Anti-aliasing_filter
- the sampling theorem, with its strict inequality: https://en.wikipedia.org/wiki/Nyquist%E2%80%93Shannon_sampling_theorem

Numbers (computed with python3, math module):
- 1 ÷ 8,000 s = 125 µs between samples; a 5,000 Hz tone completes 0.625 of a cycle between samples (225°).
- Turn per sample: 1,000 Hz 45°, 3,000 Hz 135°, 4,000 Hz 180°, 5,000 Hz 225°, 7,000 Hz 315°, 8,000 Hz 360°, 9,000 Hz 405°, 13,000 Hz 585°.
- Stored tones: 4,500 → 3,500; 4,600 → 3,400; 5,000 → 3,000; 6,000 → 2,000; 7,000 → 1,000; 8,000 → 0; 9,000 → 1,000; 13,000 → 3,000.
- Largest difference between the 5,000 Hz and 3,000 Hz sample lists over 10,000 samples: 1.0e−11 (rounding); 7,000 vs 1,000 Hz 1.2e−11; 4,600 vs 3,400 Hz 1.2e−11.
- 4,600 Hz turns 207°, 360° − 207° = 153° = 3,400 Hz.
- 4,000 Hz with timing offsets 0°, 30°, 60°, 90°: flips of size 1, 0.87, 0.5, 0.
- 135° counter-clockwise lands at (−0.71, +0.71), 135° clockwise and 225° counter-clockwise at (−0.71, −0.71): same left-right reading.
- 4,000 Hz as a sine: sin(πn) = 0 for every n.
- Film: 23 turns per second at 24 pictures per second is 345° per picture, 15° short: one turn backwards per second.
- At 16,000 samples per second: limit 8,000 Hz, 5,000 Hz turns 112.5° per sample and is stored as 5,000.
- Derivation: 5π/4 − 2π = −3π/4; 3π/4 ÷ 2π × 8,000 = 3,000 Hz.

Next bug: joining a 16,000 samples per second wideband line puts a ghost copy of every voice above 4,000 Hz (lesson 5: upsampling's images).

Assumptions:
- "sample" is lesson 1's term; this lesson recalls it and does not define it. The glossary entry should cite lesson 1.
- "the limit" now uses the new wording; series.md's glossary entry needs the same change.
- The far end's playback rule ("play the tone below the limit") stands for ideal band-limited reconstruction; sinc interpolation is not needed for the objective.
- The anti-aliasing filter is described by its frequency response (lesson 3) and treated as an analog box in front of the sampler; how to design one is lessons 10 and 11.
- The clinic story replaces the old "whistle" framing but keeps the table's numbers: a 5,000 Hz whistle stored and heard as 3,000 Hz.
