# Pip and the Lighthouse Lamp

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/khyogs13-crypto/pip-lighthouse-lamp/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/khyogs13-crypto/pip-lighthouse-lamp/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point-and-click game, built for make.fun's
"Make the best point and click game" bounty
([best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000), $100, 50 paid places).

## The game

Pip is the keeper's boy in a lighthouse cottage at dusk. The brass lamp
has gone out, and the ship comes in at eight. Light it before then.

- **Click to explore:** the brass lamp, the oil can on the shelf, the
  matchbox on the table, Miso the cat, the round window, the grandfather
  clock — six hotspots, each with its own lines.
- **A small puzzle chain, solved from the story:** take the oil, pour it
  in the lamp, strike a match. The lamp answers differently at each step.
- **An NPC who remembers:** Miso the cat changes what she says as Pip
  picks things up, oils the lamp and brings the light back.
- **Feel:** Pip walks to whatever you click, the cursor and a floating
  label say what answers back, and Tab / Enter / 1 / 2 do the same jobs
  from the keyboard. Sounds are synthesised in the browser (WebAudio) —
  no audio files.
- **Win state:** the lamp wakes up, its beam sweeps the sea, and the ship
  comes safely home. Click to play again.

Everything is drawn in code on one canvas — no images, no fonts, no
network. The whole game is static files under `game/`.

## Files

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.
- `game/index.html` — the page; `game/src/` holds one job per file:
  `config.js` (stage, palette, hotspots), `state.js` (game state),
  `story.js` (dialogue and puzzle logic), `render.js` (the painted scene),
  `audio.js` (synthesised sounds), `input.js` (mouse and keyboard),
  `shots.js` (the staged screenshot moments), `main.js` (game loop).
- `screenshots/` — four real renders of the game in a browser:
  `1-start.jpg` (title), `2-play.jpg` (mid-game, both pockets full),
  `3-cat.jpg` (talking to Miso), `4-win.jpg` (the lamp lit).

## Play it

Serve `game/` with any static server and open `index.html` in a desktop
browser, for example:

```sh
cd game && python3 -m http.server 8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT. See `LICENSE`.
