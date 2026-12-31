"""The exchange that moved: the recipe, aimed before it squeezes.

Lesson 11 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import cmath
import math
import wave

RATE = 8000
MANUAL = 3400  # the exchange's cutoff, in Hz


def cutoff():
    """Prewarped: run the squeeze backward."""
    return RATE / math.pi * math.tan(math.pi * MANUAL / RATE)


def exchange(hz):
    """The analog filter's gain, from the manual."""
    return 1 / math.sqrt(1 + (hz / MANUAL) ** 4)


def design(analog_cutoff):
    """The bilinear transform: the five numbers."""
    k = 2 * RATE
    w = 2 * math.pi * analog_cutoff
    a0 = k * k + math.sqrt(2) * w * k + w * w
    b = w * w / a0
    a1 = 2 * (w * w - k * k) / a0
    a2 = (k * k - math.sqrt(2) * w * k + w * w) / a0
    return [b, 2 * b, b], [a1, a2]


def gain(numbers, hz):
    """The copy's gain at one tone."""
    b, a = numbers
    z = cmath.exp(-2j * math.pi * hz / RATE)
    top = b[0] + b[1] * z + b[2] * z * z
    return abs(top / (1 + a[0] * z + a[1] * z * z))


def run(numbers, x):
    """The copy, one sample at a time."""
    b, a = numbers
    y, x1, x2, y1, y2 = [], 0.0, 0.0, 0.0, 0.0
    for sample in x:
        out = b[0] * sample + b[1] * x1 + b[2] * x2
        out -= a[0] * y1 + a[1] * y2
        x2, x1, y2, y1 = x1, sample, y1, out
        y.append(out)
    return y


def tones(scale):
    """Four tones in turn, each half a second long."""
    out = []
    for hz in (500, 2000, 3000, 3400):
        for n in range(RATE // 2):
            out.append(0.6 * scale(hz) * math.sin(2 * math.pi * hz * n / RATE))
    return out


def save(name, samples):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, s))).to_bytes(2, "little", signed=True)
            for s in samples))


def report():
    numbers = design(cutoff())
    for hz in (1000, 2000, 3000, 3400):
        print(f"{hz} Hz: exchange {100 * exchange(hz):.1f}%, "
              f"copy {100 * gain(numbers, hz):.1f}%")
    at_cutoff = gain(numbers, MANUAL)
    done = abs(at_cutoff - exchange(MANUAL)) <= 0.01
    print("done!" if done else "the cutoff has moved. not yet")
    save("exchange.wav", tones(exchange))
    save("copy.wav", run(numbers, tones(lambda hz: 1)))


if __name__ == "__main__":
    report()
