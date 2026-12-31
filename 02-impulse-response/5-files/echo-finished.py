"""The same call, with the echo measured by one click and taken away.

Lesson 2 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import base64
import json
import math
import wave

RATE = 8000
CLICK = 0.1
SEALED = b"WzIwMDAsIDAuNCwgMC4yXQ=="


def box(signal):
    """The box on the street corner. It is sealed: measure it."""
    delay, a, b = json.loads(base64.b64decode(SEALED))
    out = [0.0] * (len(signal) + delay + 1)
    for n, sample in enumerate(signal):
        out[n + delay] += a * sample
        out[n + delay + 1] += b * sample
    return out


def caller(seconds=2):
    def burst(n, start, hz):
        at = n / RATE - start
        if not 0 <= at < 0.3:
            return 0.0
        return 0.4 * math.sin(math.pi * at / 0.3) * math.sin(2 * math.pi * hz * n / RATE)

    return [burst(n, 0.0, 300) + burst(n, 0.6, 500) + burst(n, 1.2, 400)
            for n in range(int(seconds * RATE))]


def energy(signal):
    return sum(sample * sample for sample in signal)


def save(name, signal):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, sample))).to_bytes(2, "little", signed=True)
            for sample in signal))


def measure():
    """Send one click and read the delay and the two sizes."""
    back = box([CLICK])
    delay = next(n for n, sample in enumerate(back) if sample != 0.0)
    return delay, back[delay] / CLICK, back[delay + 1] / CLICK


def canceller(voice):
    delay, a, b = measure()
    guess = [0.0] * (len(voice) + delay + 1)
    for n, sample in enumerate(voice):
        guess[n + delay] += a * sample
        guess[n + delay + 1] += b * sample
    return guess


delay, a, b = measure()
print(f"The click says: delay {delay}, sizes {a:.2f} and {b:.2f}.")
voice = caller()
echo = box(voice)
guess = canceller(voice)
left = [e - g for e, g in zip(echo, guess)]
save("earpiece.wav", left)
print(f"Echo meter: {100 * energy(left) / energy(echo):.1f}%")
