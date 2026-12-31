"""A call connects through the notch and leaves a tink. Run it, then listen.

Lesson 7 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import math
import wave

RATE = 8000
R = 0.9  # pole radius: your knob


def notch(x, r):
    """Zeros at 2,000 Hz, poles beside them at radius r. Starts at rest."""
    g = (1 + r * r) / 2
    y = []
    for n, v in enumerate(x):
        old_x = x[n - 2] if n >= 2 else 0.0
        old_y = y[n - 2] if n >= 2 else 0.0
        y.append(g * (v + old_x) - r * r * old_y)
    return y


def passes(hz, r):
    """Share of one tone that gets through, once settled."""
    x = [math.cos(2 * math.pi * hz * n / RATE) for n in range(RATE)]
    y = notch(x, r)
    half = RATE // 2
    return math.sqrt(sum(v * v for v in y[half:])
                     / sum(v * v for v in x[half:]))


def decay_ms(r):
    """Time for the ring to fall to 1% of where it started."""
    return 1000 * math.log(0.01) / math.log(r) / RATE


def call():
    """A relay click, then the cheap chip's whine, one second."""
    x = [0.1 * math.cos(math.pi / 2 * n) for n in range(RATE)]
    x[0] += 0.8
    return x


def save(name, samples):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, s))).to_bytes(2, "little", signed=True)
            for s in samples))


def report(r):
    ring, voice = decay_ms(r), passes(1500, r)
    print(f"pole radius: {r}")
    ms = 3 if 4 < ring < 4.05 else 1
    pct = 1 if 0.895 <= voice < 0.9 else 0
    print(f"ring down to 1% after {ring:.{ms}f} ms (limit 4)")
    print(f"1,500 Hz passes {100 * voice:.{pct}f}% (need 90)")
    print("done!" if ring <= 4 and voice >= 0.9 else "not yet")
    save("call.wav", notch(call(), r))
    print("Saved call.wav, so you can listen to it.")


if __name__ == "__main__":
    report(R)
