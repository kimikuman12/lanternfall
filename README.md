# lanternfall

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/kimikuman12/lanternfall/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/kimikuman12/lanternfall/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**LANTERNFALL — the river that runs uphill at night.** At dusk the river
turns around: water climbs the falls, and 96 species swim up it toward
lantern light. Your lantern's colour decides which fish rise. Cast far,
read the bobber's dip, strike, then hold and ease through the surges —
mashing snaps the line. Sail 12 waters from Home Reach to The Uphill,
fill the catch log, work 48 contracts, buy rods, prism lanterns and
barges in the lantern shop, and face 6 river bosses on your way to
First Lantern. 7 modes: Story Night, Free Drift, Lantern Trials, Boss
Hunt, Contract Board, Endless Uphill and the seeded Daily Lantern.

## Run it

```sh
python3 -m http.server -d game 8080
# then open http://localhost:8080
```

Hold SPACE or mouse to charge a cast, release to throw, strike on the
dip, hold/ease to reel. Keys 1–4 change lantern colour, M opens the
twelve-waters map, L the catch log and shop, B the boss hunt, arrows
sail between unlocked waters, E ends the night. No build step, no
network: the game is plain static files under `game/`.

Handing in (what the grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game's own painting code
(`game/index.html?shot=hero|map|log|boss&seed=1` in a browser, or
`node tools/render-shots.mjs` headlessly).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
