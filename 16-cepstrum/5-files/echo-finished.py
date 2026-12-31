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
N = 8192  # samples in one block
LENGTH = 8 * 4096 + 4096  # samples in the call


def make_voice():
    """Syllables of buzz, the pitch gliding."""
    noise = random.Random(1)
    x = []
    turn = 0.0
    for n in range(LENGTH):
        pitch = (125 + 40 * math.sin(2 * math.pi * n / 11000)
                 + 20 * math.sin(2 * math.pi * n / 4100))
        turn += pitch / RATE
        buzz = 0.0
        if turn >= 1:
            turn -= 1
            buzz = 1.0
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
    """Average the log spectrum of many blocks,
    then FFT it once."""
    total = [0.0] * N
    starts = range(0, len(samples) - N + 1, N // 2)
    for start in starts:
        soft = [samples[start + n]
                * (0.5 - 0.5 * math.cos(2 * math.pi * n / N))
                for n in range(N)]
        size = [abs(v) for v in fft(soft)]
        floor = max(size) * 1e-6
        for k, v in enumerate(size):
            total[k] += math.log(max(v, floor))
    return [v.real / N / len(starts) for v in fft(total)]


def find_delay(c):
    """The tallest peak beyond the voice."""
    tail = c[100:N // 2]
    return 100 + tail.index(max(tail))


def cancel(heard, delay, strength):
    clean = list(heard)
    for n in range(delay, len(clean)):
        clean[n] -= strength * clean[n - delay]
    return clean


def find_strength(heard, delay, peak):
    """Where does the peak fall to zero?
    Try two strengths and follow the line."""
    old, old_peak = 0.0, peak
    new = 2 * peak
    for _ in range(3):
        clean = cancel(heard, delay, new)
        new_peak = cepstrum(clean)[delay]
        slope = (new_peak - old_peak) / (new - old)
        old, old_peak = new, new_peak
        new = min(0.95, new - new_peak / slope)
    return new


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
    print(f"peak at {delay} samples, {c[delay]:.2f} tall")
    strength = find_strength(heard, delay, c[delay])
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
