// THUNDER LEAGUE — screenshot staging: each shot sets the match up in a
// readable, real state of the game's own code, then the harness captures it.
import { GOAL_HALF, PITCH, goalY } from './config.js';
import { createMatch, recordGoal, resetKickoff } from './state.js';

// Put the ball at the feet of a home forward, a step from the box, so a
// scripted shot on goal is one key press away.
export function stageKickoff(state) {
  resetKickoff(state, 0);
  state.clock = 0;
  state.half = 1;
  state.banner = null;
  state.message = '';
  return state;
}

// Mid-match: home winger charging a Thunder Strike on the edge of the box,
// the charge ring full, the keeper set, scoreboard 1-0, clock running.
export function stageThunder(state) {
  resetKickoff(state, 0);
  state.homeScore = 1;
  state.awayScore = 0;
  state.clock = 64;
  state.half = 1;
  const cy = goalY();
  // Ball carrier: home right winger (player 10) just outside the box.
  const winger = state.players.find((p) => p.team === 0 && p.idx === 10);
  const keeper = state.players.find((p) => p.team === 1 && p.pos === 'GK');
  const defender = state.players.find((p) => p.team === 1 && p.idx === 1);
  winger.x = PITCH.x + PITCH.w - 330;
  winger.y = cy - 40;
  winger.hasBall = true;
  winger.charging = true;
  winger.charge = 0.85;
  winger.stamina = 55;
  state.ball.owner = winger;
  state.ball.loose = false;
  state.ball.x = winger.x + 20;
  state.ball.y = winger.y;
  state.thunder.charging = true;
  state.thunder.charge = 0.85;
  keeper.x = PITCH.x + PITCH.w - 30;
  keeper.y = cy + 10;
  defender.x = PITCH.x + PITCH.w - 380;
  defender.y = cy + 60;
  state.crowd = 0.7;
  state.banner = null;
  state.message = 'Hold C to charge the Thunder Strike — release to shoot!';
  return state;
}

// Goal celebration: the scorer's name on the banner, confetti in the air,
// scoreboard 2-0, crowd at full roar.
export function stageGoal(state) {
  resetKickoff(state, 0);
  state.homeScore = 2;
  state.awayScore = 0;
  state.clock = 96;
  state.half = 2;
  const scorer = state.players.find((p) => p.team === 0 && p.idx === 9);
  scorer.goals = 2;
  state.scorers.push({ name: scorer.name, team: 0, minute: 34 });
  state.scorers.push({ name: scorer.name, team: 0, minute: 61 });
  state.banner = {
    text: 'GOAL!',
    sub: `${scorer.name} scores for ${state.home.name}`,
    until: 9999,
  };
  state.crowd = 1;
  state.ball.x = PITCH.x + PITCH.w - 40;
  state.ball.y = goalY() + 10;
  state.ball.owner = null;
  state.ball.loose = true;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.message = '';
  return state;
}

export function stageShot(name) {
  const state = createMatch('redwood', 'azure', 'quick', 'clear');
  if (name === 'start') return stageKickoff(state);
  if (name === 'play') return stageThunder(state);
  if (name === 'end') return stageGoal(state);
  return state;
}
