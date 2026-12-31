"""The keys that blur, fixed. A Hann window and a bar in the gap.

Lesson 14 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import cmath
import math
import random
import wave

WINDOW = "hann"  # "none" or "hann"
N = 256  # samples in one block
BAR = 0.05
RATE = 8000
ROWS = (697, 770, 852, 941)
COLS = (1209, 1336, 1477, 1633)
KEYS = ("123A", "456B", "789C", "*0#D")
CALLS = (("loud", 1.0, "4444"),
         ("rural", 0.1, "5839"))
STARTS = 16  # pairs of starts tried per key


def press(key, size, strength, starts):
    """The two tones of one key, each from its own start."""
    row = next(i for i, keys in enumerate(KEYS) if key in keys)
    col = KEYS[row].index(key)
    return [strength * (math.cos(2 * math.pi * ROWS[row] * n / RATE + starts[0])
                        + math.cos(2 * math.pi * COLS[col] * n / RATE + starts[1]))
            for n in range(size)]


def weights(size):
    if WINDOW == "hann":
        return [0.5 - 0.5 * math.cos(2 * math.pi * n / size) for n in range(size)]
    return [1.0] * size


def decode(block):
    """One key, or ? when the bar rule rejects the block."""
    size = len(block)
    w = weights(size)
    full = sum(w) / 2

    def share(tone):
        k = round(tone * size / RATE)
        total = sum(w[n] * block[n] * cmath.exp(-2j * math.pi * k * n / size)
                    for n in range(size))
        return abs(total) / full

    rows = [i for i, f in enumerate(ROWS) if share(f) > BAR]
    cols = [i for i, f in enumerate(COLS) if share(f) > BAR]
    if len(rows) == 1 and len(cols) == 1:
        return KEYS[rows[0]][cols[0]]
    return "?"


def save(name, samples):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, s))).to_bytes(2, "little", signed=True)
            for s in samples))


def report():
    random.seed(14)
    sound, good = [], True
    print(f"window: {WINDOW}, block: {N} samples, bar: {BAR:.1%}")
    for who, strength, dialed in CALLS:
        right = 0
        for key in "".join(KEYS):
            tries = [[random.uniform(0, 2 * math.pi) for _ in range(2)]
                     for _ in range(STARTS)]
            right += all(decode(press(key, N, strength, starts)) == key
                         for starts in tries)
        print(f"{who:5}: {right} of 16 keys heard every time")
        good = good and right == 16
        for key in dialed:
            tones = press(key, 1600, strength, (0.0, 0.0))
            sound += [0.4 * s for s in tones] + [0.0] * 800
    if N > 320:
        print("the block is longer than a 40 ms press")
    print("done!" if good and N <= 320 else "still broken")
    save("keys.wav", sound)


if __name__ == "__main__":
    report()
