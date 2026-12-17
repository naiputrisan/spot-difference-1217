# spot-difference-1217

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/naiputrisan/spot-difference-1217/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/naiputrisan/spot-difference-1217/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Twin Postcards** — a spot-the-difference game about two postcards that
almost, but never quite, agree. Three hand-painted pairs (a dawn floating market, a rainy
temple garden, a hill observatory at midnight), eight differences hiding in
each, gold numbered rings on the ones you find, a big counter of how many
still hide, streak scoring, three hints per pair, a keyboard lens, and tiny
WebAudio chimes. Every scene is drawn procedurally on canvas from the same
code twice, so the pair is near-identical by construction — the second
painting flips exactly the eight listed details.

## Run it

```sh
# play: open game/index.html in a desktop browser, or serve it
python3 -m http.server 8080 --directory game
# hand in: copy game/ + screenshots/ and write dossier.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: click either postcard to mark a difference · arrow keys move the
lens, Enter marks, Tab switches postcard · H hint · 1–3 choose a pair ·
R restart · M sound.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
