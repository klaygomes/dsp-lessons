"""A new customer's fax: every tone arrives, and the bursts smear.

Lesson 8 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import base64
import cmath
import json
import math
import wave

RATE = 8000
R = 0.0         # all-pass pole radius: 0 only waits 2 samples
F_POLE = 1200   # all-pass pole angle, as a tone in Hz
# Their fax: lowest tone, highest tone, tolerance in samples.
SEALED = b"WzEzMDAsIDE4NTAsIDEuMl0="
LOW, HIGH, WINDOW = json.loads(base64.b64decode(SEALED))


def turn(hz):
    """Turn per sample, in radians."""
    return 2 * math.pi * hz / RATE


def notch(x):
    y = []
    for n, v in enumerate(x):
        old_x = x[n - 2] if n >= 2 else 0.0
        old_y = y[n - 2] if n >= 2 else 0.0
        y.append(0.86125 * (v + old_x) - 0.7225 * old_y)
    return y


def allpass(x, r, f_pole):
    """Same three numbers on both sides, read backwards."""
    a, b = r * r, 2 * r * math.cos(turn(f_pole))
    y = []
    for n, v in enumerate(x):
        x1 = x[n - 1] if n >= 1 else 0.0
        x2 = x[n - 2] if n >= 2 else 0.0
        y1 = y[n - 1] if n >= 1 else 0.0
        y2 = y[n - 2] if n >= 2 else 0.0
        y.append(a * v - b * x1 + x2 + b * y1 - a * y2)
    return y


def h(hz, r, f_pole):
    """H(z) of the notch followed by the all-pass."""
    d = cmath.exp(-1j * turn(hz))
    a, b = r * r, 2 * r * math.cos(turn(f_pole))
    n = 0.86125 * (1 + d * d) / (1 + 0.7225 * d * d)
    return n * (a - b * d + d * d) / (1 - b * d + a * d * d)


def group_delay(hz, r, f_pole):
    """Phase climb between two close tones, over their turn climb."""
    low, high = h(hz - 0.5, r, f_pole), h(hz + 0.5, r, f_pole)
    return -cmath.phase(high / low) / (turn(hz + 0.5) - turn(hz - 0.5))


def bursts():
    """Six short notes of fax, over and over."""
    step = (HIGH - LOW) / 4
    tones = [LOW, HIGH, LOW + 2 * step, HIGH, LOW, LOW + step]
    x = []
    for hz in tones * 25:
        for m in range(240):
            fade = min(1.0, m / 20, (240 - m) / 20)
            x.append(0.6 * fade * math.cos(turn(hz) * m))
    return x


def save(name, samples):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, s))).to_bytes(2, "little", signed=True)
            for s in samples))


def report(r, f_pole):
    delays = [group_delay(f, r, f_pole) for f in range(LOW, HIGH + 1)]
    spread = max(delays) - min(delays)
    print(f"their fax: {LOW} to {HIGH} Hz")
    print(f"all-pass pole: radius {r} at {f_pole} Hz")
    print(f"delays from {min(delays):.2f} to {max(delays):.2f} samples")
    print(f"spread {spread:.2f} samples (tolerance {WINDOW})")
    print("done!" if spread <= WINDOW else "not yet")
    save("fax.wav", allpass(notch(bursts()), r, f_pole))


if __name__ == "__main__":
    report(R, F_POLE)
