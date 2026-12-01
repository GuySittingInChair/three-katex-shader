---
summary: Swarms of collectors around a star, why they must glow in the infrared, mirrors that hover on sunlight, and a mirror that moves a star.
added: 2026-11-30
tags: astronomy
---

# Dyson spheres, statites and stellar engines

**In one sentence:** a civilization that needs more power than a planet can collect could surround its star
with collectors, and anything that catches a star's light has to give the same energy off again as heat.

**Picture it:** a greenhouse built around a campfire. Glass panels all round catch the fire's warmth and put
it to use. But the panels themselves warm up, and if you stood far away with a thermal camera you'd see the
whole greenhouse glowing, even if the fire inside were hidden. You can use energy, but you can't make it
disappear: in the end it all leaves as heat.

**Why sketches need it:** this is the physics every alien structure on [SIGNAL / ORIGIN](signal-origin.md)
has to obey. It is also why astronomers search for alien engineering in **infrared** light (light with
wavelengths too long for our eyes, which warm things give off): a working Dyson swarm should glow there.

**Where you'll see it:** [SIGNAL / ORIGIN](signal-origin.md): the habitat shells of the Hephaistos
candidates, the cloak of the Vanished Star, the mirrors around Przybylski's Star, and the stellar engine of
Ostra.

## Not a shell: a swarm

Freeman Dyson (1960) suggested that an advanced civilization might eventually catch most of its star's light.
People often picture a solid shell, but a solid shell can't work: it doesn't orbit, nothing holds it centred,
and it would drift until it hit the star. The realistic version is a **swarm**: billions of separate
collectors, each in its own orbit, like a cloud of tiny moons.

## The heat has to go somewhere

A shell or swarm at distance r from a star, catching all of its light, has to give off the star's whole power
from its outside. How hot that makes it follows from the **Stefan–Boltzmann law**: a surface gives off heat in
proportion to its temperature multiplied by itself four times (T⁴). From
`src/games/signalOrigin/physics.js`:

```js
export const shellTemp = (Lsun, rAU) => ((Lsun * L_SUN) / (4 * Math.PI * (rAU * AU) ** 2 * SIGMA)) ** 0.25;
```

In words: the star's power, spread over the area of a sphere of radius r (4πr²), divided by the
Stefan–Boltzmann constant `SIGMA`, then the fourth root (`** 0.25`). For a shell around the Sun at Earth's
distance this gives about 394 K, about 120 °C. At that temperature the glow is brightest at about 7
micrometres, ten times longer than red light: invisible to the eye, clear to an infrared telescope such as
WISE.

**Smaller stars are cheaper.** A red dwarf giving off 1/60 of the Sun's light has its room-temperature
distance about 1/8 as far out, so a shell there needs about 1/60 of the area and the material. Red dwarfs also
glow for over a trillion years. That is why two of the stories on the page are set around red dwarfs.

## The infrared bump

Seen from far away, a star with a partial swarm gives two kinds of light: what gets past the swarm (the star's
own colours, a little dimmer) and what the swarm gives off as heat (a second, much cooler glow far in the
infrared). On the chart this is a second bump on the right. From `src/games/signalOrigin/physics.js`:

```js
const star = (1 - cover) * planck(lamM, Tstar) / peak;
...
const warm = cover * (Tstar / Tw) ** 4 * planck(lamM, Tw) / peak;
```

- Line 1: the starlight that gets through: the share not covered (`1 - cover`), at the star's temperature.
- Line 3: the swarm's glow at its own, much lower temperature `Tw`. The factor `(Tstar / Tw) ** 4` makes the
  total power of that glow equal to the starlight it caught: energy in, energy out.

## Statites: mirrors that hover

Sunlight pushes. The push is tiny, but it never stops, and it weakens with distance in exactly the same way as
gravity does. So a sheet light enough (much lighter than paper: foil a fraction of a micrometre thick) can be
pushed outward exactly as hard as gravity pulls it in. It hovers in one place without orbiting. Robert Forward
named it a **statite**, from "static satellite", in 1989. Around a dim star the sheet has to be lighter still,
because the push is weaker.

## Stellar engines: moving a star

Why move a star? Because you can't take your planets anywhere without it: they are held by its gravity. Move
the star gently and they come along. Reasons a civilization might: to dodge a nearby star that is about to
explode, or to move closer to neighbours so messages take months instead of decades.

A **Shkadov thruster** (Leonid Shkadov, 1987) is a huge curved mirror, a statite, on one side of the star. It
bounces that side's light back past the star, so more light leaves in one direction than the other. Light
carries push, so the star is nudged the other way, and the mirror, held by the star's gravity, comes along.
From `src/games/signalOrigin/physics.js`:

```js
export const shkadovAccel = (Lsun, Msun, share = 0.5) => (share * Lsun * L_SUN / C) / (Msun * M_SUN);   // m/s²
```

In words: the push of light is its power divided by the speed of light (`C`); the mirror redirects a share of
it; divide by the star's mass to get how fast its speed changes. For the Sun, with half its light redirected,
that is about 10 metres per second gained every million years. For the dimmer invented star Ostra, about 3.5.

## Try this

- In `src/games/signalOrigin/systems.js`, find Hephaistos candidate 1's `chart: { kind: 'sed', Tw: 300, cover:
  0.14 }` and change `0.14` to `0.3`. The infrared bump on the right of the chart (the W3 and W4 points and
  the orange line under them) rises to about twice its height, because the extra glow is proportional to how
  much light the shell catches. The visible light on the left drops slightly: less of it gets past.

**Related:** [Technosignatures](technosignatures.md) · [Blackbody colour](blackbody-colour.md) ·
[Climate: the energy balance](climate-energy-balance.md) · [SIGNAL / ORIGIN](signal-origin.md)
