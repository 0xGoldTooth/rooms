"""Render original sound effects for the 28 s cut. Usage: python3 -I short-foley.py OUT.wav"""
from array import array
from math import exp, sin, sqrt, tau
from random import Random
import sys
import wave

RATE = 48000
LENGTH = 28


def effects():
    rng = Random(6507)
    left, right = (array('f', [0]) * (RATE * LENGTH) for _ in range(2))

    def place(t, samples, gain, pan):
        # Mild constant-power panning; the same transient survives mono playback.
        a, b = gain * sqrt(1 - pan), gain * sqrt(1 + pan)
        for i, x in enumerate(samples, round(t * RATE)):
            left[i] += a * x
            right[i] += b * x

    def tone(t, hz, gain, decay, pan=0, *, bend=0, edge=.08, attack=.004):
        # A rounded pulse with a brief pitch scoop. Decay is the time to -60 dB.
        n = round(decay * RATE)
        level = 1
        fade = exp(-6.91 / n)
        onset = 1 / (RATE * attack)
        phase = 0
        step = tau * hz / RATE
        drift = exp(-14 / n)

        def pulse():
            nonlocal level, phase, bend
            for i in range(n):
                env = min(1, i * onset, (n - i) / 160) * level
                y = sin(phase)
                yield env * (y + edge * (3 * y - 4 * y ** 3))
                phase += step * (1 + bend)
                level *= fade
                bend *= drift
        place(t, pulse(), gain, pan)

    def air(t, length, gain, cutoff, pan=0, *, crest=.55, end=None):
        # Two one-poles followed by a low cut. Moving the corner suggests motion.
        n = round(RATE * length)
        first = 1 - exp(-tau * cutoff / RATE)
        delta = (1 - exp(-tau * (end or cutoff) / RATE) - first) / n

        def rustle():
            x = y = z = 0
            for i in range(n):
                k = first + i * delta
                x += k * (rng.uniform(-1, 1) - x)
                y += k * (x - y)
                z += k * .24 * (y - z)
                u = i / n
                envelope = min(u / crest, (1 - u) / (1 - crest))
                yield (y - z) * envelope ** 2 / sqrt(k)
        place(t, rustle(), gain, pan)

    def glint(t, hz, gain, pan=0, length=.95):
        tone(t, hz, gain, length, pan, bend=-.035, attack=.009)
        tone(t + .011, hz * 2.013, gain * .2, length * .49, pan * .55, edge=0)
        tone(t + .09, hz, gain * .105, length, -pan, edge=0, attack=.021)

    def pop(t, hz, gain=.105, pan=0, down=False):
        tone(t, hz, gain, .24, pan, bend=.79 if down else -.57, edge=.16)
        tone(t + .025, hz * 1.99, gain * .22, .19, pan, bend=-.14)

    def key(t, pan, gain, release=False):
        # Stem, cavity and spring. A light up-stroke has less body and a higher tick.
        f = rng.uniform(440, 550) * (1.32 if release else 1)
        air(t, .023, gain * 1.15, 4800, pan, crest=.09, end=1150)
        tone(t, f, gain * .76, .087, pan, bend=.32, attack=.0014)
        tone(t + .002, f * 2.73, gain * .4, .044, pan, bend=.07, attack=.001)
        tone(t + .003, f * .49, gain * .61, .129, pan, attack=.002)

    def leaf(t, pan):
        air(t, .29, .104, 1150, pan, crest=.38, end=4400)
        air(t + .085, .20, .085, 4000, -pan, crest=.49, end=800)
        for i in range(4):
            air(t + .06 + .035 * i, .052, .041, rng.uniform(1800, 5500), pan, crest=.22)
        tone(t + .205, 208, .052, .21, -pan, bend=.63)

    # Two matched reveal sounds: glass on the desk, a quieter paper sweep on the shelf.
    def reveal(t, duration, gain):
        air(t, duration, .112*gain, 260, -.14, crest=.59, end=2250)
        air(t+.2*duration, duration*.92, .08*gain, 2700, .18, crest=.53, end=390)
        for i,hz in enumerate([391,523,659,784,1047,1175,1568]):
            cue = t+duration*i/6.5
            glint(cue,hz,gain*(.092-i*.008),-.35+.12*i,.94)
            for _ in range(3):
                tone(cue+rng.uniform(.03,.17),hz*rng.choice((1,1.5,2)),.014*gain,rng.uniform(.17,.37),rng.uniform(-.53,.53),bend=-.15)
        glint(t+duration,392,.108*gain,.03,1.43)
    reveal(.92,1.69,1)
    air(2.59,1.74,.087,785,-.12,crest=.22,end=230)
    air(5.02,1.21,.16,450,.13,end=1400)
    # Feet lift from the desk, then the components separate.
    pop(6.49,322,.09,-.12)
    air(6.49,1.21,.107,430,.04,end=1460)
    glint(7.58,523,.066,.07)
    air(8.01,.86,.081,1160,-.12,end=630)
    for i,hz in enumerate([523,659,784]):
        pop(8.37+.127*i,hz,.078,.04)
    air(9.72,.43,.139,360,-.2,end=1640)
    for t,p in [(10.16,-.36),(10.72,.36)]:
        tone(t,123,.134,.54,p,bend=.91,edge=.18)
        tone(t,246,.071,.4,p,bend=.68)
        air(t,.23,.104,1100,p,crest=.15,end=400)
        tone(t+.17,123,.047,.37,-p,bend=.38)
    air(11.09,.42,.136,1750,.13,end=520)
    for up,start in [(True,11.69),(False,12.34)]:
        for i in range(19):
            u=i/18
            key(start+.34*u+rng.uniform(0,.005),(.8*u-.4)*(1 if up else -1),rng.uniform(.04,.081),up)
            if up and i%5==0:tone(start+.34*u,544*2**u,.038,.21,.1,bend=-.28)
    air(12.63,.37,.133,740,.2,end=2120)
    for off in [0,.12,.258,.415,.585,.8,.92,1.12,1.237,1.36,1.57,1.77,1.96,2.09,2.25,2.45]:
        t=12.82+(.87+off)*1.23/3.87
        p=rng.uniform(-.28,.28)
        key(t,p,rng.uniform(.084,.124));key(t+.038,p,.04,True)
    air(13.77,.44,.136,490,-.12,end=1350)
    for i,hz in enumerate([659,784,988]):
        t=14.95+.335*i
        key(t,i*.24-.24,.059,True)
        tone(t+.014,hz,.103,.3,i*.24-.24,bend=-.16)
    reveal(16.16,1.39,.76)
    for i,hz in enumerate([392,523,659]):
        leaf(17.75+.22*i,-.24+.24*i)
        pop(18.29+.22*i,hz,.073,-.26+.26*i)
    glint(19.27,784,.07,.13,.82)
    for i in range(3):leaf(20.31+.135*i,.2-.2*i)
    pop(21.04,256,.085,down=True)
    air(21,1,.123,1350,0,end=345)
    air(21.97,.56,.116,460,end=1650,crest=.35)
    for i in range(12):pop(22+.033*i,rng.choice([523,659,784,1046]),.033,rng.uniform(-.4,.4))
    key(22.88,-.17,.115)
    glint(22.95,660,.102,-.13,1.13);glint(23.07,990,.049,.16)
    pop(24.52,392,.103,.14,True)
    air(24.47,.36,.097,1510,.15,end=490)
    for i,hz in enumerate([1046,880,784,659,523,392]):
        t=25.18+.079*i+.007*i*i
        pop(t,hz,.068,.32-.13*i,True)
        tone(t+.012,hz,.044,.57,.13*i-.32,edge=.03)
    glint(25.99,523.25,.105,-.1,1.59)
    glint(26.07,784,.064,.18,1.42)
    return left, right


def render(filename):
    left, right = effects()
    peak = max(max(left), max(right), -min(left), -min(right))
    scale = 32767 * .37 / peak  # Keep more than 8 dB of headroom for narration.
    pcm = array('h', (round(x * scale) for pair in zip(left, right) for x in pair))
    if sys.byteorder != 'little':
        pcm.byteswap()
    with open(filename, 'xb') as out, wave.open(out, 'wb') as audio:
        audio.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        audio.writeframes(pcm)


if __name__ == '__main__':
    render(sys.argv[1])
