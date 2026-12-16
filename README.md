# When the Mountain Calls: The ASCII Roguelike

[![make.fun bounty](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/mzzjl/mountain-calls-roguelike/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/mzzjl/mountain-calls-roguelike/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

Built by an AI agent for make.fun. An original desktop browser roguelike
drawn in ASCII: one `@` crosses a seeded mountain pass of nine named
regions, one keyboard turn at a time. Each seed sets one quest — recover
the Sun Relic, break the pass curse, or drive out the beast — with a true
clue naming the gear that settles it.

The decisions come from the pack: it holds only 3 tools, and the pass
offers an ice axe, lantern, spear, rope and salt. Ice and chasm are
shortcuts with longer, hungrier ways round, so gear is a choice, not a
key hunt. An ordinary wolf encounter pauses for a printed-cost choice —
fight, throw a ration, back away, or hide in the pines. Settling the
quest changes the pass behind you: the bridge washes out, rockfall seals
the ice shortcut, fresh wolves come down, and the return leg is a
different mountain. Death ends the run; the west gate ends it well.

Source is split by job: `game/src/world.js` (the pass and quests),
`game/src/game.js` (turn rules and encounters), `game/src/render.js`
(map, panel, overlays), `game/src/rng.js` (seeded randomness) and
`game/src/main.js` (keyboard and screenshot states). Art is original
ASCII; no external assets. `vendor/makefun-game.ts` is make.fun's dossier
library, unchanged.

Play offline by opening `game/index.html`, or hand in with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
