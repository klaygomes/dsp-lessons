"""The ghost in the sweep: the same filter, with a window.

Lesson 10 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import math
import wave

RATE = 16000  # the wideband side


def ideal(n):
    """Coefficient n of the perfect cliff at 4,000 Hz."""
    if n == 0:
        return 0.5
    return math.sin(math.pi * n / 2) / (math.pi * n)


def hamming(n, length):
    """The weight for coefficient n, counted from the middle."""
    return 0.54 + 0.46 * math.cos(2 * math.pi * n / (length - 1))


def design():
    """45 coefficients, faded out at both ends."""
    return [ideal(n) * hamming(n, 45) for n in range(-22, 23)]


def gain(h, hz):
    """The gain at one tone, pair by pair."""
    middle = len(h) // 2
    turn = 2 * math.pi * hz / RATE
    return sum(c * math.cos((i - middle) * turn) for i, c in enumerate(h))


def sweep():
    """Ten seconds, gliding from 4,000 up to 8,000 Hz."""
    out = []
    for n in range(10 * RATE):
        t = n / RATE
        out.append(0.9 * math.sin(2 * math.pi * (4000 * t + 200 * t * t)))
    return out


def downsample(h, x):
    """Filter, then keep every second sample."""
    out = []
    for n in range(0, len(x), 2):
        top = min(len(h), n + 1)
        out.append(sum(h[k] * x[n - k] for k in range(top)))
    return out


def save(name, samples, rate):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(rate)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, s))).to_bytes(2, "little", signed=True)
            for s in samples))


def report():
    h = design()
    band = max(abs(gain(h, f) - 1) for f in range(0, 3401, 10))
    ghost = max(abs(gain(h, f)) for f in range(4600, 8001, 10))
    print(f"coefficients: {len(h)}")
    print(f"voice band strays by up to {100 * band:.2f}%")
    print(f"ghost among the voices: up to {100 * ghost:.2f}%")
    done = band <= 0.01 and ghost <= 0.01 and len(h) <= 47
    print("done!" if done else "there's a ghost. not yet")
    save("sweep.wav", sweep(), RATE)
    save("heard.wav", downsample(h, sweep()), RATE // 2)


if __name__ == "__main__":
    report()
