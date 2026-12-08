# THUNDER LEAGUE — 8 Clubs, 88 Players, 3 Modes, 4 Weathers, 1 Golden Goal

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/huangrunxin200411-glitch/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/huangrunxin200411-glitch/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A complete soccer game for the
[make.fun best soccer game bounty](https://make.fun/bounty/best-soccer-game-20261207-1600).
It plays offline in a desktop browser from its own files — no network, no
libraries, all art drawn in code on canvas, all sound synthesized with
WebAudio.

## The signature mechanic — Thunder Strike

Hold **C** to charge a shot. A charge ring fills around the shooter and the
ball leaves with a lightning trail. A full charge is nearly unsavable — but
it drains stamina hard and risks going wide.

## The league

- **8 fictional clubs, 88 players** — 11 each, 1 keeper, 4 defenders,
  3 midfielders, 3 forwards, every one named with speed, shot and pass
  ratings. Redwood Rovers, Azure Tide, Golden Vale, Ironhold United,
  Emerald Coast, Violet Storm, Snowpeak FC, Ember City.
- **3 modes** — Quick Match (two-minute halves), Thunder Cup
  (quarter-final → semi → final, single elimination), Golden Goal (first
  goal wins, sudden death).
- **4 weathers** — Clear, Rain (the ball runs slower), Wind (a crosswind
  bends shots), Night (under the floodlights).
- **Systems** — stamina (sprint and Thunder Strike drain it), pressing
  (the AI hunts the ball carrier), directional passing with a lead on the
  receiver, goalkeeper positioning and dives, a crowd that roars on a goal
  and groans on a big miss, and penalties (best of 5, then sudden death)
  when a cup tie is level after golden-goal extra time.

## How to play

WASD or arrows — move. **X** — pass (aim with the movement keys).
**C** — shoot; hold to charge the Thunder Strike, release to shoot.
**Shift** — sprint. **Z** — tackle. **Space** — switch controlled player.
**Enter** — kick off. Mouse — pick your club, opponent, weather and mode.

## Match flow

Team select → weather select → kickoff → two-minute halves → goal:
"GOAL!" banner, scorer name, crowd burst, kickoff resets → half time →
second half → full time: final score, scorers, shots, possession, and Man
of the Match. A drawn cup tie goes to golden-goal extra time, then
penalties.

## Files

- `game/index.html` — the page; `game/src/` holds one file per job:
  `config.js` (clubs, players, weather, modes), `state.js` (match state,
  kickoff, scorers), `physics.js` (ball, passing, shooting, tackling,
  goals), `ai.js` (pressing, attacking, goalkeeper), `input.js`
  (keyboard and mouse), `render.js` (pitch, crowd, players, HUD, menus),
  `audio.js` (synthesized whistles, kicks, crowd), `shots.js`
  (screenshot staging), `main.js` (boot and game loop).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `/output/dossier.json` with the kit's `buildDossier`.
- `screenshots/` — 1-start.jpg (cover, kickoff), 2-play.jpg (a Thunder
  Strike charging), 3-end.jpg (a goal celebration), real renders from the
  game's own code.

Referral code: `5djcravp`
