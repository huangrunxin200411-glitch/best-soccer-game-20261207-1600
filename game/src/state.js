// THUNDER LEAGUE — match state: building a fresh match, resetting for
// kickoff, and the small helpers that keep score, clock and stats honest.
import {
  FORMATION, GOAL_HALF, HALF_SECONDS, PITCH, pitchCenter, teamById,
} from './config.js';

export function makePlayer(team, teamObj, i) {
  const def = teamObj.players[i];
  return {
    team, idx: i, name: def[0], pos: def[1],
    spd: def[2], sht: def[3], pas: def[4],
    x: 0, y: 0, vx: 0, vy: 0,
    stamina: 100, controlled: false, hasBall: false,
    goals: 0, aiWait: 0, aiDir: { x: 0, y: 0 },
  };
}

export function placeFormation(players, attackRight) {
  const c = pitchCenter();
  for (let i = 0; i < players.length; i++) {
    const spot = FORMATION[i];
    const fx = attackRight ? spot.x : 1 - spot.x;
    players[i].x = PITCH.x + fx * PITCH.w;
    players[i].y = PITCH.y + spot.y * PITCH.h;
    players[i].vx = 0;
    players[i].vy = 0;
    players[i].hasBall = false;
  }
}

export function createMatch(homeId, awayId, modeId, weatherId) {
  const home = teamById(homeId);
  const away = teamById(awayId);
  const state = {
    screen: 'match',
    mode: modeId,
    weather: weatherId,
    home, away,
    homeScore: 0, awayScore: 0,
    clock: 0, half: 1, extraTime: false,
    players: [],
    ball: { x: 0, y: 0, vx: 0, vy: 0, owner: null, lastTouch: 0, loose: true, thunder: 0 },
    possession: { home: 0, away: 0 },
    shots: { home: 0, away: 0 },
    onTarget: { home: 0, away: 0 },
    scorers: [],
    banner: null, // { text, sub, until }
    crowd: 0.25, // excitement 0..1, decays toward 0.2
    thunder: { charging: false, charge: 0 },
    wind: { x: weatherId === 'wind' ? (Math.random() < 0.5 ? -1 : 1) * (26 + Math.random() * 22) : 0, y: 0 },
    rainDrops: [],
    cupRound: 0, // index into CUP_ROUNDS when mode is cup
    penalties: null,
    motm: null,
    result: null, // 'home' | 'away' | 'draw' once the match ends
    kickoffTeam: 0,
    message: '',
    paused: false,
  };
  for (let i = 0; i < 11; i++) {
    state.players.push(makePlayer(0, home, i));
    state.players.push(makePlayer(1, away, i));
  }
  // The player controls the home side's central midfielder by default.
  // Players are interleaved home/away, so home player 6 sits at index 12.
  state.players[12].controlled = true;
  if (weatherId === 'rain') {
    for (let i = 0; i < 90; i++) {
      state.rainDrops.push({
        x: Math.random() * 1280, y: Math.random() * 800,
        s: 420 + Math.random() * 260,
      });
    }
  }
  resetKickoff(state, 0);
  return state;
}

export function resetKickoff(state, team) {
  const homePlayers = state.players.filter((p) => p.team === 0);
  const awayPlayers = state.players.filter((p) => p.team === 1);
  placeFormation(homePlayers, true);
  placeFormation(awayPlayers, false);
  const c = pitchCenter();
  state.ball.x = c.x;
  state.ball.y = c.y;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.owner = null;
  state.ball.loose = true;
  state.ball.thunder = 0;
  state.ball.lastTouch = team;
  state.kickoffTeam = team;
  // The kickoff taker is the home or away centre forward.
  const taker = team === 0 ? homePlayers[9] : awayPlayers[9];
  taker.x = c.x - (team === 0 ? 26 : -26);
  taker.y = c.y;
  taker.hasBall = true;
  state.ball.owner = taker;
  state.ball.loose = false;
  // Control switches to the kickoff taker when it is the home side.
  for (const p of state.players) p.controlled = false;
  if (team === 0) taker.controlled = true;
  else homePlayers[6].controlled = true;
  state.thunder.charging = false;
  state.thunder.charge = 0;
}

export function minuteOf(state) {
  const total = (state.half - 1) * HALF_SECONDS + state.clock;
  return Math.min(90, Math.floor(total / (HALF_SECONDS * 2) * 90) + 1);
}

export function recordGoal(state, team, scorer) {
  if (team === 0) state.homeScore += 1;
  else state.awayScore += 1;
  scorer.goals += 1;
  state.scorers.push({ name: scorer.name, team, minute: minuteOf(state) });
  state.crowd = 1;
  const teamName = team === 0 ? state.home.name : state.away.name;
  state.banner = {
    text: 'GOAL!',
    sub: `${scorer.name} scores for ${teamName}`,
    until: state.clock + 2.2,
  };
}

export function pickManOfTheMatch(state) {
  let best = null;
  for (const p of state.players) {
    const score = p.goals * 10 + p.sht * 0.05 + p.pas * 0.03;
    if (!best || score > best.score) best = { player: p, score };
  }
  state.motm = best ? best.player : state.players[9];
  return state.motm;
}

export function isOver(state) {
  return state.screen === 'fulltime' || state.screen === 'penalties-done';
}
