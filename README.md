# postmark-ascent

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Alutmoon/postmark-ascent/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Alutmoon/postmark-ascent/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Postmark Ascent** — a sky-post roguelike deckbuilder. You are the last
courier of the sky post: one satchel of cards, thirteen branching stops of
storm sprites, parcel pirates and ink blobs between you and the Grand Censor,
who stamps every letter DENIED. Build your deck as you climb — or keep it
lean and draw your best cards more often.

- **The route:** a branching map of 13 stops — fights, elites (they drop
  keepsakes), floating markets, waystations (heal or upgrade a card),
  mishaps with real choices, and the Grand Censor at the top.
- **Combat:** 3 Energy a turn, a hand of 5, draw/discard/exhaust piles,
  block, Weak / Vulnerable / Stormmark / Strength, tonics, and enemy
  **intents** shown before they land so every turn is a plan.
- **Deckbuilding:** 30 original cards (attacks, skills, powers) with
  upgrades, 8 keepsakes that bend the rules, card rewards after every
  fight, shops that sell cards/keepsakes/tonics and burn the cards you
  regret.
- **Runs differ:** seeded routes (share a seed, replay a run), three
  difficulties (Breeze / Tradewind / Monsoon), best-run record kept.
- Keyboard + mouse (click cards and foes, `1`–`9`, `E` end turn, `Esc`
  pause, `M` mute), synthesised WebAudio paper-and-stamp sound, no library,
  no network, no build step. Original idea, art, sounds and names.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # the hand-in
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build, compete and get paid</sub>
