---
summary: Signs of alien technology we could see from Earth, the Kardashev scale of civilizations, and why every candidate so far has a likelier natural explanation.
added: 2026-11-30
tags: astronomy
---

# Technosignatures and the Kardashev scale

**In one sentence:** a technosignature is any sign of technology we could detect from far away, and the
Kardashev scale ranks civilizations by how much power they use.

**Picture it:** flying over a dark country at night. You can't see the people, but you can see their cities'
lights, the glow of a factory, the flare of a gas well. Some lights could be natural (a forest fire, a
volcano), so you look for patterns no fire makes: straight lines, regular grids, lights that switch on and off
on a schedule.

**Why sketches need it:** [SIGNAL / ORIGIN](signal-origin.md) takes real oddities that people have wondered
about as possible technosignatures and asks what kind of civilization would produce them.

**Where you'll see it:** [SIGNAL / ORIGIN](signal-origin.md): every star on the page, and the Kardashev
number on each "Who are they?" tab.

## Kinds of technosignature

- **Radio and laser signals:** the oldest search (Frank Drake, 1960). Nothing confirmed.
- **Shadows:** large structures crossing a star would dim it in odd ways (Tabby's Star, the Random Transiter).
  See [Transits and light curves](transits-and-light-curves.md).
- **Waste heat:** anything using a lot of energy glows in the infrared (the Hephaistos candidates). See [Dyson
  spheres](dyson-spheres.md).
- **Strange chemistry:** elements that a star shouldn't show, perhaps put there on purpose (Przybylski's Star).
- **Disappearances and movement:** stars that vanish or speed up for no visible reason (the Vanished Star,
  and the invented Ostra).

## Aliens are the explanation of last resort

Astronomers follow a strict rule: before saying "aliens", rule out everything natural. So far every candidate
has turned out to have a likelier natural cause, or no explanation yet: Tabby's Star's dips look like dust
(they are deeper in blue light, as fine dust makes them); at least some Hephaistos stars have distant galaxies
behind them; Przybylski's Star's oddities fit a calm magnetic star that sorts its own elements. "We don't know
yet" is not the same as "aliens". Each star on the page has a box, *Where the story strains against the
data*, that says where its alien story is weakest.

## The Kardashev scale

Nikolai Kardashev (1964) proposed ranking civilizations by power:
- **Type I:** uses all the sunlight reaching its planet (Earth receives about 170,000 trillion watts).
- **Type II:** uses all of its star's light (the Sun gives off about 380 trillion trillion watts).
- **Type III:** uses the light of a whole galaxy.

Carl Sagan (1973) turned it into a smooth number: take the power in watts, count its digits (the logarithm,
log₁₀), subtract 6 and divide by 10. Humanity uses about 19 trillion watts, which gives 0.73. From
`src/games/signalOrigin/physics.js`:

```js
export const kardashev = (watts) => (Math.log10(watts) - 6) / 10;
```

Every ten times more power adds 0.1. The page works out each civilization's power from the share of its star's
light it catches, which is a made-up number for each story. From `src/games/signalOrigin/index.js`:

```js
const CAPTURE = { tabby: 0.03, przybylski: 0.01, heph1: 0.14, heph2: 0.03, random: 0.0006, vanish: 1, engine: 0.5 };
```

- `tabby: 0.03`: the half-built swarm catches about 3 % of Tabby's Star's light. That star is 4.7 times as
  bright as the Sun, so the Ashkari use about 5 × 10²⁵ watts: Kardashev 1.97.
- `vanish: 1`: the cloak catches everything.

## Try this

- In `src/games/signalOrigin/index.js`, change `tabby: 0.03` to `tabby: 0.3`. On Tabby's Star's "Who are
  they?" tab, the Kardashev number goes from 1.97 to 2.07: ten times more power adds 0.1.

**Related:** [Dyson spheres](dyson-spheres.md) · [Transits and light curves](transits-and-light-curves.md)
· [SIGNAL / ORIGIN](signal-origin.md)
