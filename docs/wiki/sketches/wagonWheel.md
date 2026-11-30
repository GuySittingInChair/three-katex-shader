---
summary: A wheel filmed at 6 snapshots a second seems to freeze and turn backwards: aliasing, and the Nyquist limit.
added: 2026-11-30
---

# The Wagon-Wheel Effect: in plain English

File: `src/sketches/wagonWheel.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Waves

**What you see:** two wheels with eight spokes. The white one on the left is the real wheel, speeding up and
then slowing down. The gold one on the right, framed like a strip of film, is the same wheel filmed by a camera
that takes 6 snapshots a second. At first the two agree. Then, as the real wheel speeds up, the filmed one slows,
stops, turns *backwards*, stops again, and lurches forwards. A chart below plots the filmed speed against the
real speed: a sawtooth, with a green dot for now.

**The idea behind it:** a camera doesn't watch; it takes separate pictures (see [Sampling and
aliasing](../sampling-and-aliasing.md)). An eight-spoked wheel looks exactly the same after every eighth of a
turn, so from one snapshot to the next all you can tell is where the spokes are, not which spoke is which. Your
eye, like the film, assumes each spoke moved the shortest way.

So if the wheel turns slightly *less* than an eighth of a turn between snapshots, each spoke seems to have moved
slightly backwards: the wheel turns backwards on film. Exactly an eighth, and every snapshot looks identical:
frozen. That is why stagecoach wheels spin backwards in old westerns, and why helicopter rotors sometimes hang
still in videos.

The rule underneath is the *sampling theorem* (Harry Nyquist, 1928; Claude Shannon, 1949): taking F snapshots a
second, you can only faithfully record things that repeat fewer than F/2 times a second, the *Nyquist limit*.
Anything faster is *aliased*: it shows up disguised as something slower, or backwards. Digital audio is sampled
44,100 times a second for exactly this reason: to record sounds up to 22,050 vibrations a second, a little above
the highest pitch people can hear.

**Where the data comes from:** no data: a wheel with a set speed and a camera with a set rate.

**How it's built:**
- The real wheel's speed rises steadily from 0 to 1.6 turns a second and back over 48 seconds; `wheelAngle` adds
  up how far it has turned.
- The filmed wheel is drawn at the angle the real wheel had at the camera's latest snapshot, and held there
  until the next one.
- The camera runs at 6 snapshots a second of the sketch's (slowed) time. A real camera takes 24 a second; at
  real speeds the effect would happen too fast for the screen itself, which samples at about 60 frames a second.

## The equation

- **s_seen = s − F · round(s / F):** s is how many spokes pass a fixed point each second (8 × the turns a
  second), F the snapshots a second. "round" is the nearest whole number. Whatever s is, s_seen comes out between
  −F/2 and +F/2: the only speeds the camera can show.
- **Nyquist limit F/2 = 3 spokes a second:** below it, s_seen = s and the film is right.
- **real, filmed:** live, in turns a second; negative means backwards.

## A tour of the file

The camera's snapshot, in `motion()`:

```js
const shot = Math.floor(t * F) / F;                    // the time of the camera's latest snapshot
```

- Rounding the time down to a multiple of 1/6 of a second: between snapshots, the time the camera shows stands
  still.

```js
drawWheel(g, xR, y, R, wheelAngle(m.shot), '#ffd54a');
```

- The filmed wheel is the real wheel's angle at that moment.

The formula, in `seenSpeed()`:

```js
const s = SPOKES * turnsPerSecond;
return (s - F * Math.round(s / F)) / SPOKES;
```

- Subtract whole multiples of F until the spoke rate is as close to zero as possible, then turn spokes a second
  back into turns a second.

## Numbers worth knowing

Checked with the sketch's own code in Node, against what the snapshots actually show (the smallest spoke move
between two pictures):

- **0.75 turns a second:** the first frozen speed, 6 spokes a second, one spoke per snapshot. Frozen again at
  1.5.
- **0.5 turns a second → −0.25:** half way between, it turns backwards at half its real speed.
- **0.375 turns a second:** the Nyquist limit, 3 spokes a second. Below it the film is faithful.
- **44,100:** samples a second on a CD, for sounds up to 22,050 Hz.

**Try this:** change `const F = 6;` to `const F = 8;`. With eight snapshots a second, the first freeze moves to
1 turn a second (8 spokes a second, one per snapshot), and the faithful range grows to half a turn a second. Or
change `const SPOKES = 8;` to `const SPOKES = 5;`: the first freeze moves to 1.2 turns a second, because a
five-spoked wheel has to turn further before it looks the same.

**Words on this page:** [sampling rate](../glossary.md#sampling-rate), [aliasing](../glossary.md#aliasing),
[Nyquist limit](../glossary.md#nyquist-limit), [frequency](../glossary.md#frequency)
