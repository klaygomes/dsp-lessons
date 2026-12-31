"""The boss on your phone line. Run it, then listen to boss.wav.

Lesson 1 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import math
import wave

RATE = 8000
BOOST = 4


def tone(hz, size, seconds=2):
    return [size * math.cos(2 * math.pi * hz * n / RATE)
            for n in range(int(seconds * RATE))]


def add(*signals):
    return [sum(samples) for samples in zip(*signals)]


def booster(signal):
    return [max(-1.0, min(1.0, BOOST * sample)) for sample in signal]


def save(name, signal):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * sample).to_bytes(2, "little", signed=True)
            for sample in signal))


boss = add(tone(200, 0.2), tone(500, 0.18), tone(1100, 0.12))
save("boss.wav", booster(boss))
print("Saved boss.wav. Mind your ears.")
