"""The same route, with its wall taken down.

Lesson 3 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import math
import wave

RATE = 8000
BANDS = [500, 1000, 1500, 2000, 2500, 3000, 3400]


def route(signal):
    """The muffling route. No peeking: measure it."""
    past = [0.0, 0.0] + signal
    return [0.12 * past[n + 2] + 0.76 * past[n + 1] + 0.12 * past[n]
            for n in range(len(signal))]


def boost_box(signal, knobs):
    """Seven knobs, one per band. Ready-made: building it comes later."""
    size, middle = 65, 32

    def wanted(hz):
        if hz <= BANDS[0]:
            return knobs[0]
        for i in range(len(BANDS) - 1):
            low, high = BANDS[i], BANDS[i + 1]
            if hz <= high:
                part = (hz - low) / (high - low)
                return knobs[i] * (1 - part) + knobs[i + 1] * part
        return knobs[-1]

    weights = [(wanted(0) + sum(
        2 * wanted(k * RATE / size) * math.cos(2 * math.pi * k * (n - middle) / size)
        for k in range(1, middle + 1))) / size for n in range(size)]
    past = [0.0] * (size - 1) + signal
    return [sum(w * past[n + size - 1 - k] for k, w in enumerate(weights))
            for n in range(len(signal))]


def tone(hz, count, size=0.5):
    return [size * math.cos(2 * math.pi * hz * n / RATE) for n in range(count)]


def size_of(signal):
    return math.sqrt(sum(sample * sample for sample in signal) / len(signal))


def gain(system, hz):
    """Output size over input size, once the system has settled."""
    sent = tone(hz, 400)
    back = system(sent)
    return size_of(back[240:]) / size_of(sent[240:])


def caller(seconds=1.5):
    """A crude voice: a vowel-like swell plus crisp high edges."""
    parts = [(500, 0.25), (1000, 0.15), (2000, 0.12), (3000, 0.12)]
    out = []
    for n in range(int(seconds * RATE)):
        swell = math.sin(math.pi * (n % 2000) / 2000)
        out.append(swell * sum(s * math.cos(2 * math.pi * hz * n / RATE)
                               for hz, s in parts))
    return out


def save(name, signal):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, sample))).to_bytes(2, "little", signed=True)
            for sample in signal))


def find_knobs():
    """Send a test tone down each band, then undo what the route keeps."""
    return [1 / gain(route, hz) for hz in BANDS]


def gain_from_click(h, hz):
    """The same gain with no test tone: add the click's arrows."""
    turn = 2 * math.pi * hz / RATE
    across = sum(weight * math.cos(turn * k) for k, weight in enumerate(h))
    down = sum(weight * math.sin(turn * k) for k, weight in enumerate(h))
    return math.hypot(across, down)


def report(knobs):
    for hz, knob in zip(BANDS, knobs):
        both = gain(lambda x: boost_box(route(x), knobs), hz)
        print(f"{hz:>5} Hz  boost x{knob:.2f}  together {100 * both:.0f}%")
    voice = caller()
    save("muffled.wav", route(voice))
    save("boosted.wav", boost_box(route(voice), knobs))


report(find_knobs())

click = [1.0] + [0.0] * 7
h = route(click)
print("From one click, the gains are:")
for hz in BANDS:
    print(f"{hz:>5} Hz  arrows {gain_from_click(h, hz):.3f}  tone {gain(route, hz):.3f}")
