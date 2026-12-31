"""The voice underneath. One voice comes in, and one disguised voice goes out.

Lesson 15 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import cmath
import math
import wave

METHOD = "shifter"  # "multiply" or "shifter"
LENGTH = 35  # coefficients: 7, 11, 15, ... 63
DELAY = 17  # samples the cosine path waits
SHIFT = 300  # Hz
RATE = 8000


def coefficients():
    """2 / (pi n) for odd n, faded out by a Hann window."""
    half = (LENGTH - 1) // 2
    h = []
    for n in range(-half, half + 1):
        ideal = 2 / (math.pi * n) if n % 2 else 0.0
        fade = math.cos(math.pi * n / (half + 1))
        h.append(ideal * (0.5 + 0.5 * fade))
    return h


def disguise(x):
    """The call, moved up by SHIFT Hz."""
    w = 2 * math.pi * SHIFT / RATE
    if METHOD == "multiply":
        return [v * math.cos(w * n) for n, v in enumerate(x)]
    taps = [(k, c) for k, c in enumerate(coefficients()) if c]
    y = []
    for n in range(len(x)):
        hat = sum(c * x[n - k] for k, c in taps if n >= k)
        plain = x[n - DELAY] if n >= DELAY else 0.0
        y.append(plain * math.cos(w * n) - hat * math.sin(w * n))
    return y


def size(y, tone, start):
    """How much of one tone is in y. A negative tone turns clockwise."""
    total = sum(v * cmath.exp(-2j * math.pi * tone * n / RATE)
                for n, v in enumerate(y[start:], start))
    return abs(total) / (len(y) - start)


def measure(tone):
    """Send one tone through. Return its wanted copy and its ghost."""
    x = [cmath.exp(2j * math.pi * tone * n / RATE) for n in range(864)]
    y = disguise(x)
    return size(y, tone + SHIFT, 64), size(y, tone - SHIFT, 64)


def voice():
    """A second and a half of buzzy, made-up syllables."""
    out = []
    for n in range(12000):
        t = n / RATE
        loud = math.sin(math.pi * (t * 4 % 1)) ** 2
        out.append(0.25 * loud * sum(
            math.sin(2 * math.pi * 140 * k * t) / k ** 0.5
            for k in range(3, 9)))
    return out


def save(name, samples):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, s))).to_bytes(
                2, "little", signed=True)
            for s in samples))


def report():
    print(f"method: {METHOD}")
    if METHOD == "shifter":
        print(f"{LENGTH} coefficients, delay {DELAY}")
    results = []
    for tone in range(300, 3401, 100):
        wanted, ghost = measure(tone)
        share = ghost / wanted if wanted > 1e-9 else float("inf")
        results.append((share, wanted, tone))
        if tone in (300, 1000, 2000, 3400):
            print(f"ghost at {tone:>4} Hz: {share:.2%}")
    share, _, tone = max(results)
    print(f"worst: {share:.2%} at {tone} Hz")
    good = share < 0.05 and min(w for _, w, _ in results) > 0.9
    print("done!" if good else "still broken")
    save("voice.wav", voice())
    save("disguised.wav", disguise(voice()))


if __name__ == "__main__":
    report()
