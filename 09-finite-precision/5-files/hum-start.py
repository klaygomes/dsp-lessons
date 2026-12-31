"""The humming chip: one long rule that is fine on a laptop.

Lesson 9 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import math
import wave

RATE = 8000
WHINES = [1900, 2000, 2100]
R = 0.98  # pole radius


def notch(hz):
    """Input side and feedback side of one notch, before rounding."""
    c = math.cos(2 * math.pi * hz / RATE)
    return [1, -2 * c, 1], [1, -2 * R * c, R * R]


def times(p, q):
    """Multiply two lists of coefficients."""
    out = [0.0] * (len(p) + len(q) - 1)
    for i, u in enumerate(p):
        for j, v in enumerate(q):
            out[i + j] += u * v
    return out


def design():
    """A list of rules, run one after another. Here there's only one."""
    big_b, big_a = [1], [1]
    for hz in WHINES:
        b, a = notch(hz)
        volume = sum(a) / sum(b)
        big_b = times(big_b, [volume * v for v in b])
        big_a = times(big_a, a)
    return [(big_b, big_a)]


def chip(b, a):
    """Round one rule to 8 bits, with one step for all of it."""
    biggest = max(abs(v) for v in b + a[1:])
    step = 1 / 1024
    while 127 * step < biggest:
        step *= 2

    def store(v):
        return max(-128, min(127, round(v / step))) * step

    return [store(v) for v in b], [1] + [store(v) for v in a[1:]]


def run(b, a, x):
    """One rule, starting at rest. Samples are clipped to -1 and +1."""
    y = []
    for n in range(len(x)):
        v = sum(c * x[n - i] for i, c in enumerate(b) if i <= n)
        v -= sum(a[i] * y[n - i] for i in range(1, len(a)) if i <= n)
        y.append(max(-1.0, min(1.0, v)))
    return y


def on_chip(x):
    for b, a in design():
        x = run(*chip(b, a), x)
    return x


def tone(hz, size, count):
    return [size * math.cos(2 * math.pi * hz * n / RATE)
            for n in range(count)]


def passes(hz):
    """How much of a steady tone comes out, after the start has died."""
    out = on_chip(tone(hz, 0.5, 4000))
    power = sum(v * v for v in out[-800:]) / 800
    return math.sqrt(2 * power) / 0.5


def save(name, samples):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, s))).to_bytes(2, "little", signed=True)
            for s in samples))


def call():
    """A voice-like tone, with the whine changing pitch every half second."""
    x = tone(500, 0.25, 4 * RATE)
    phase = 0.0
    for n in range(len(x)):
        phase += 2 * math.pi * WHINES[n // 4000 % 3] / RATE
        x[n] += 0.15 * math.sin(phase)
    return x


def report():
    click = on_chip([0.1] + [0.0] * 1999)
    left = max(abs(v) for v in click[-200:])
    print(f"rules on the chip: {len(design())}")
    print(f"after one click, left over: {left:.4f}")
    if left > 0.01:
        print("it hums. not yet")
    else:
        for hz in WHINES:
            print(f"whine at {hz} Hz: {100 * passes(hz):.1f}% gets out")
        print(f"voice at 1500 Hz: {100 * passes(1500):.1f}% gets out")
        done = max(map(passes, WHINES)) < 0.02 and passes(1500) > 0.95
        print("done!" if done else "not yet")
    save("call.wav", on_chip(call()))


if __name__ == "__main__":
    report()
