# The Last Lamp — a lighthouse keeper's tale

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/rohmatnur103/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/rohmatnur103/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point and click game that plays offline in a desktop
browser from its own files. Mara the lighthouse keeper must light the lamp
before the storm hits at midnight — oil the brass lantern, unlock the oak
door with the brass key, and light the lamp while Milo the cat watches
(and remembers what you did).

## How to play

- Click a glowing hotspot to look closer: the Brass Lantern, the Sea Chart,
  the Oak Door.
- Click an object in the satchel (bottom right) to pick it up, then click
  the hotspot it belongs to: oil for the lantern, key for the door.
- Keyboard: `1`/`2`/`3` use a hotspot, `O` picks the oil can, `K` picks
  the brass key, `Space` starts.
- The puzzle chain: read the chart → oil the lantern → unlock the door →
  light the lamp. Wrong tools get a gentle refusal from Milo.

## Play it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080 in desktop Chrome
```

Screenshots are staged scenes of the real game (`?shot=start|play|puzzle|win`).

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with
`vendor/makefun-game.ts`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=rohmat-nur-ikhsan&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
