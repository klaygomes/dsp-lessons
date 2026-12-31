"""The same call, filtered before it is sampled.

Lesson 4 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import math
import wave

RATE = 8000
WHISTLE = (5000, 0.25)
SQUEAL = (4600, 0.12)
VOICE = [(500, 0.25), (1000, 0.15),
         (2000, 0.1), (3400, 0.1)]


def analog_filter(sound, cutoff):
    """The circuit in front of the sampler.

    A sound is a list of (pitch in Hz, size).
    """
    return [(hz, size * max(0.0, min(1.0, (cutoff + 600 - hz) / 1200)))
            for hz, size in sound]


def sample(sound, count=RATE):
    """What the phone stores: one number every 1/8000 s."""
    return [sum(size * math.cos(2 * math.pi * hz * n / RATE)
                for hz, size in sound)
            for n in range(count)]


def rms(samples):
    return math.sqrt(sum(s * s for s in samples) / len(samples))


CUTOFF = 3950


def phone(sound):
    """Filter first, while 5,000 Hz is still 5,000 Hz. Then sample."""
    return sample(analog_filter(sound, CUTOFF))


def save(name, samples):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, s))).to_bytes(2, "little", signed=True)
            for s in samples))


def report():
    stored = phone(VOICE + [WHISTLE, SQUEAL])
    left = rms(phone([WHISTLE, SQUEAL]))
    top = phone([(3400, 1.0)])
    print(f"voice's 3,400 Hz tone kept: {100 * max(top):.0f}%")
    print(f"whistle and squeal left in the list: {left:.3f}")
    save("call.wav", stored)


report()

whistle = sample([(5000, 1.0)], 5)
alias = sample([(3000, 1.0)], 5)
print([round(s, 2) + 0.0 for s in whistle])
print([round(s, 2) + 0.0 for s in alias])
