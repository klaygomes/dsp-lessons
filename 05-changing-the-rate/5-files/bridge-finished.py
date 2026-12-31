"""The bridge between your line and theirs.

The bridge fixed: a 31-weight low-pass
after the zeros going up, and before the
drop going down.
"""
import math

VOICE = range(300, 3401, 100)
HIGH = range(4600, 7701, 100)


def tone(hz, rate, count):
    step = 2 * math.pi * hz / rate
    return [math.cos(step * n)
            for n in range(count)]


def size(x, hz, rate):
    """How big the tone at hz is in x."""
    step = 2 * math.pi * hz / rate
    a = sum(v * math.cos(step * n)
            for n, v in enumerate(x))
    b = sum(v * math.sin(step * n)
            for n, v in enumerate(x))
    return 2 * math.hypot(a, b) / len(x)


def recipe(weights):
    """Low-pass for 16,000 samples/s:
    cutoff 4,000 Hz, gain 1, odd length."""
    if weights == 3:
        return [0.25, 0.5, 0.25]
    half = weights // 2
    w = []
    for k in range(-half, half + 1):
        if k == 0:
            w.append(0.5)
        else:
            top = math.sin(math.pi * k / 2)
            w.append(top / (math.pi * k))
    return w


def low_pass(x, weights, gain):
    """3 weights: the neighbor average."""
    w = recipe(weights)
    half = weights // 2
    out = []
    for n in range(len(x)):
        total = 0.0
        for i, weight in enumerate(w):
            j = n + half - i
            if 0 <= j < len(x):
                total += weight * x[j]
        out.append(gain * total)
    return out


def put_zeros(x):
    out = [0.0] * (2 * len(x))
    out[::2] = x
    return out


def bridge_up(x):
    """8,000 in, 16,000 out."""
    return low_pass(put_zeros(x), 31, 2)


def bridge_down(x):
    """16,000 in, 8,000 out."""
    return low_pass(x, 31, 1)[::2]


def middle(x, count):
    """Skip the ends, where the filter is
    still filling up."""
    return x[100:100 + count]


def report(name, values, ok):
    mark = "pass" if ok else "FAIL"
    lo, hi = min(values), max(values)
    print(f"  {name}: {lo:.1%} to "
          f"{hi:.1%}  {mark}")


def in_spec(voice):
    return min(voice) >= 0.9 and max(voice) <= 1.1


def main():
    voice, image = [], []
    for hz in VOICE:
        out = bridge_up(tone(hz, 8000, 300))
        part = middle(out, 320)
        voice.append(size(part, hz, 16000))
        mirror = 8000 - hz
        image.append(size(part, mirror, 16000))
    print("Going up")
    report("voice", voice, in_spec(voice))
    report("image", image, max(image) < 0.08)

    voice, alias = [], []
    for hz in VOICE:
        out = bridge_down(tone(hz, 16000, 600))
        part = middle(out, 160)
        voice.append(size(part, hz, 8000))
    for hz in HIGH:
        out = bridge_down(tone(hz, 16000, 600))
        part = middle(out, 160)
        mirror = 8000 - hz
        alias.append(size(part, mirror, 8000))
    print("Going down")
    report("voice", voice, in_spec(voice))
    report("alias", alias, max(alias) < 0.08)


if __name__ == "__main__":
    main()
