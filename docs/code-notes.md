# Code notes

Facts the code can't show. Code carries no comments: `npm run lint` (also part of `npm run build`) runs `app/check-comments.mjs`. Tool directives are allowed. `Game.ts` and `PerfMonitor.ts` are skipped until their pending edits land; then strip them and drop them from `SKIP`.

## Saves (`sim/save.ts`)

- v10 and older are dropped: building positions moved in v11. Anything with `hives[]` is pre-v4.
- Flower claims and lift tweens belong to bees, which are rebuilt on load, so both are reset. A kept tween strands the drop's sprite.

## Rock-drop pile (`sim/systems/rock-drops.ts`, `TUNING` in `sim/state.ts`)

- Goal: piles come to rest in a few frames but still jostle. There is no sleep flag; rest comes from damping, slop and lazy correction. Snapping overlaps shut re-adds bounce energy.
- Settled drops skip integration, or stacks creep down. They act about 20× heavier rather than fixed, so the heap bobs. Lower ratios spread like water.
- Restitution much below 0.25 thuds dead. High friction is deliberate.
- The higher drop takes more of each correction, so piles climb instead of spreading. Walls and floor are re-clamped on every pass.
- Snap-to-rest runs once per frame; per substep it catches drops still moving.
- Removing a drop wakes only neighbours level with or above it, over a wide area, since supports can be off-centre.
- All pairs are checked: at the 250 cap a spatial hash isn't worth it.
- Impact kicks are almost all vertical; a radial kick flattens the heap. Launches go mostly straight up for the same reason.

## Colony rules

- The first worker must be a Forager, or the player can soft-lock without pollen.
- The fertilizer cap is generous, so over-damaging the rock isn't punished.
- A full silo stops flower trips only; foragers still haul drops.
- Cantors hold fire while the site is inactive or the pile is at cap, so no mana is wasted.
- Many bees share a flower while claims stay below its remaining yield.
- Bees never visit their comb cell; it only counts population.
- `state.ts` imports layout lazily to avoid a cycle.

## View

- Impact bumps peak at 1.18 and dip below 1 near 75% of the decay; the undershoot gives the weight.
- Hive cell sizes are fractions of `HEX`, tuned at 26.
- A click outside steps out one layer: cell → hive → overview.
