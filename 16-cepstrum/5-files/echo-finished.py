"""The echo with no address: found and cancelled.

Lesson 16 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import cmath
import math
import random
import wave

RATE = 8000
N = 8192  # samples in the record
LENGTH = 16000  # samples in the call


def make_voice():
    """Syllables of buzz through two resonances."""
    noise = random.Random(1)
    x = []
    for n in range(LENGTH):
        buzz = 1.0 if n % 64 == 0 else 0.0
        hiss = 0.15 * (noise.random() - 0.5)
        loud = 1.0 if n % 2600 < 1700 else 0.02
        x.append(loud * (buzz + hiss))
    for tone in (700, 1200):
        a = 2 * 0.95 * math.cos(2 * math.pi * tone / RATE)
        y = [0.0, 0.0]
        for s in x:
            y.append(s + a * y[-1] - 0.95**2 * y[-2])
        x = y[2:]
    top = max(abs(s) for s in x)
    return [0.6 * s / top for s in x]


def make_call(voice):
    """The partner's network: don't peek."""
    route = random.Random(16)
    delay = route.randrange(600, 2400)
    heard = list(voice)
    for n in range(delay, len(voice)):
        heard[n] += 0.5 * voice[n - delay]
    return heard


def fft(x):
    if len(x) == 1:
        return x
    even, odd = fft(x[0::2]), fft(x[1::2])
    half = len(x) // 2
    turn = -2j * math.pi / len(x)
    t = [cmath.exp(turn * k) * odd[k]
         for k in range(half)]
    return ([e + v for e, v in zip(even, t)]
            + [e - v for e, v in zip(even, t)])


def cepstrum(samples):
    """FFT, log of each size, FFT again."""
    block = samples[-N:]
    soft = [s * (0.5 - 0.5 * math.cos(2 * math.pi * n / N))
            for n, s in enumerate(block)]
    size = [abs(v) for v in fft(soft)]
    floor = max(size) * 1e-6
    logs = [math.log(max(v, floor)) for v in size]
    return [v.real / N for v in fft(logs)]


def find_delay(c):
    """The tallest peak beyond the voice."""
    tail = c[100:N // 2]
    return 100 + tail.index(max(tail))


def cancel(heard, delay, strength):
    clean = list(heard)
    for n in range(delay, len(clean)):
        clean[n] -= strength * clean[n - delay]
    return clean


def save(name, samples):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, s))).to_bytes(2, "little", signed=True)
            for s in samples))


def report():
    voice = make_voice()
    heard = make_call(voice)
    c = cepstrum(heard)
    delay = find_delay(c)
    strength = round(2 * c[delay], 2)
    print(f"peak at {delay} samples, {c[delay]:.2f} tall")
    print(f"first guess at the strength: {strength:.2f}")
    clean = cancel(heard, delay, strength)
    while cepstrum(clean)[delay] > 0.005 and strength < 0.9:
        strength = round(strength + 0.01, 2)
        clean = cancel(heard, delay, strength)
    left = sum((a - b)**2 for a, b in zip(clean, voice))
    echo = sum((a - b)**2 for a, b in zip(heard, voice))
    print(f"delay {delay}, strength {strength:.2f}")
    print(f"echo left: {100 * left / echo:.1f}%")
    if left < 0.01 * echo:
        print("done!")
    else:
        print("not yet")
    save("heard.wav", heard)
    save("clean.wav", clean)


if __name__ == "__main__":
    report()
