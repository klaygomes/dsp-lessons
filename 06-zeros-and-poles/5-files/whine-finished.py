"""Two notches take both whines off a voice. Run it, then listen.

Lesson 6 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import math
import wave

RATE = 8000
VOICE = [(500, 0.25), (1000, 0.15),
         (1500, 0.1), (3000, 0.1)]
WHINES = [(4000, 0.1), (2000, 0.1)]


def tones(pairs, count=RATE):
    """A list of samples from (pitch in Hz, size) pairs."""
    return [sum(size * math.cos(2 * math.pi * hz * n / RATE)
                for hz, size in pairs)
            for n in range(count)]


def notch(x, hz, r):
    """A zero pair on the tone at hz and a pole pair at radius r.

    Below 4,000 Hz and above 0 Hz. Starts at rest.
    """
    a = -2 * math.cos(2 * math.pi * hz / RATE)
    g = (1 + r * a + r * r) / (2 + a)
    y = []
    x1 = x2 = y1 = y2 = 0.0
    for v in x:
        out = g * (v + a * x1 + x2) - r * a * y1 - r * r * y2
        x2, x1 = x1, v
        y2, y1 = y1, out
        y.append(out)
    return y


def notch_at_limit(x, r):
    """One zero at -1 and one pole at -r: 4,000 Hz is its own mirror."""
    g = (1 + r) / 2
    y = []
    x1 = y1 = 0.0
    for v in x:
        y1 = g * (v + x1) - r * y1
        x1 = v
        y.append(y1)
    return y


def line_filter(x):
    """Two notches, one after the other."""
    return notch_at_limit(notch(x, 2000, 0.9), 0.9)


def passes(hz):
    """Share of one tone that gets through, once settled."""
    x = tones([(hz, 1.0)])
    y = line_filter(x)
    half = RATE // 2
    return math.sqrt(sum(v * v for v in y[half:])
                     / sum(v * v for v in x[half:]))


def save(name, samples):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, s))).to_bytes(2, "little", signed=True)
            for s in samples))


def report():
    for hz, _ in WHINES:
        print(f"whine at {hz:,} Hz passes: {100 * passes(hz):.0f}%")
    for hz, _ in VOICE:
        print(f"voice at {hz:,} Hz passes: {100 * passes(hz):.0f}%")
    save("call.wav", line_filter(tones(VOICE + WHINES, 3 * RATE)))


if __name__ == "__main__":
    report()
