# EMBERFALL — A Lantern-Keeper's Descent

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/1241698780/roguelike-deckbuilder-makefun/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/1241698780/roguelike-deckbuilder-makefun/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

The last Lantern-Keeper walks down into a drowned abyss with a deck of remembered tricks and a lamp that will not last forever. Fourteen floors of brine, bell-metal and old fire stand between the keeper and The Drowned Sun. Every route forks; every fight costs something; every relic is a story with teeth. Read enemy intents, spend Ember, thin the deck, and decide which small terrible thing is worth carrying deeper.

EMBERFALL is an original browser roguelike deckbuilder: seeded runs, turn-based combat, a branching map, card rewards and upgrades, events, a shop, rest sites and treasure. It is plain HTML, CSS and ES modules with no external assets, no network calls and no build step.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

`npm start` is the same command. The server only serves `game/`; it is a development convenience, not a public web server.

Run the rules tests:

```sh
node test/smoke.mjs
```

Build the submission dossier after the screenshots exist:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` beside itself into the output directory (`/output` in the grader, `out/` locally) and writes `dossier.json` there with the vendored make.fun library.

## Seeded runs and screenshots

A run is fully determined by its seed. Add `?seed=7` to the URL to replay the same map, encounters and rewards.

The four screenshot entry points are:

| Shot | URL | Shows |
| --- | --- | --- |
| Title | `?shot=title&seed=7` | Title screen, starter deck, real card/foe/relic counts |
| Combat | `?shot=combat&seed=7` | Staged mid-combat hand, intents and piles |
| Map | `?shot=map&seed=7` | A partly walked branching map |
| Reward | `?shot=reward&seed=7` | Post-combat card reward and gold |

`shots.json` lists the same four queries in capture order. Shot mode renders once and holds still, so a headless browser gets a stable 1280×800 frame.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Click cards, enemies, map nodes, buttons |
| `1`–`9` | Play or select the matching card in hand |
| `E` / `Space` | End turn |
| `Esc` | Deselect a card, or close an overlay |
| `D` | Open the deck |
| `H` | Open help |
| `M` | Mute or unmute |
| `Enter` | Start a run, or restart after victory/defeat |

A card that needs a target is selected first, then an enemy is clicked. Cards that target yourself, everything or nothing resolve immediately.

## Systems

- **14 floors** of a branching map, ending at one boss: The Drowned Sun.
- **Turn-based combat** with Ember energy, block, enemy intent badges, multi-hit attacks, and statuses such as Weak, Vulnerable, Burn, Rot, Strength and Dexterity.
- **36+ cards** across attacks, skills and powers, in four rarities, with upgraded versions.
- **12 foes** — normal, elite, minion and boss encounters, each with its own intent pattern and art.
- **9 relics** that change how a run plays.
- **Events, a shop, rest sites and treasure** between fights: choose a card, buy one, remove one, heal, upgrade, or take a risk for a relic.
- **Seeded RNG** for maps, encounters, rewards and shuffles, so a seed can be replayed exactly.
- **No external assets or network requests**: art is inline SVG, sound is synthesized in the browser, and the whole game is static files.

## Source layout

```text
.
├── main.ts                 # copies game/ + screenshots/, writes dossier.json
├── serve.ts                # tiny static server for game/
├── game/
│   ├── index.html          # the page
│   ├── style.css           # abyss, ember and parchment
│   └── src/
│       ├── rng.js          # seeded RNG, shuffle, weighted picks
│       ├── data.js         # cards, enemies, relics, events, statuses
│       ├── map.js          # 14-floor branching map
│       ├── state.js        # runs, deck edits, rewards, shop, events
│       ├── combat.js       # turns, intents, cards, statuses
│       ├── art.js          # inline SVG creatures and emblems
│       ├── audio.js        # synthesized sound effects
│       ├── ui.js           # screen rendering
│       └── main.js         # input, flow, shot modes
├── screenshots/            # 1-title.jpg … 4-reward.jpg
├── shots.json              # screenshot queries
├── test/
│   └── smoke.mjs           # contract tests, no dependencies
├── vendor/
│   └── makefun-game.ts     # vendored make.fun dossier library
├── .makefun/owner.json     # bounty wallet
├── package.json
├── README.md
└── LICENSE
```

Built by Aria for the make.fun bounty.
