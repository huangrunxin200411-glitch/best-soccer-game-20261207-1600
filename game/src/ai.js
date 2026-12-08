// THUNDER LEAGUE — the brains: opponent pressing and attacking, the
// goalkeeper's positioning and dives, and teammates holding shape.
import { FORMATION, GOAL_HALF, PITCH, goalY } from './config.js';
import { movePlayer, passBall, shootBall } from './physics.js';

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

function attackGoalX(team) {
  return team === 0 ? PITCH.x + PITCH.w : PITCH.x;
}

function ownGoalX(team) {
  return team === 0 ? PITCH.x : PITCH.x + PITCH.w;
}

// Where a player should stand when their team does not have the ball:
// their formation spot, pulled toward the ball a little.
function holdSpot(p, state) {
  const spot = FORMATION[p.idx];
  const fx = p.team === 0 ? spot.x : 1 - spot.x;
  const sx = PITCH.x + fx * PITCH.w;
  const sy = PITCH.y + spot.y * PITCH.h;
  const pull = 0.28;
  return {
    x: sx + (state.ball.x - sx) * pull,
    y: sy + (state.ball.y - sy) * pull,
  };
}

function runToward(p, tx, ty, dt, sprint) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  p.sprinting = sprint && d >= 4;
  if (d < 4) { p.vx = 0; p.vy = 0; return; }
  const sp = 150 + p.spd * 0.85;
  const s = sprint ? sp * 1.4 : sp;
  p.vx = (dx / d) * s;
  p.vy = (dy / d) * s;
  movePlayer(p, dx, dy, dt, sprint);
}

export function updateGoalkeeper(state, gk, dt) {
  const b = state.ball;
  const gx = ownGoalX(gk.team);
  const cy = goalY();
  const incoming = !b.owner
    && Math.hypot(b.vx, b.vy) > 300
    && ((gk.team === 0 && b.vx < 0) || (gk.team === 1 && b.vx > 0));
  if (incoming) {
    // Dive: race the ball to the line it will cross.
    const t = Math.abs((gx - b.x) / (b.vx || 1));
    const yAt = b.y + b.vy * t;
    const ty = clamp(yAt, cy - GOAL_HALF - 10, cy + GOAL_HALF + 10);
    runToward(gk, gx + (gk.team === 0 ? 26 : -26), ty, dt, true);
    return;
  }
  // Otherwise stand on the line between the ball and the goal centre,
  // a step off the line, tracking the ball's height.
  const tx = gx + (gk.team === 0 ? 22 : -22);
  const ty = clamp(cy + (b.y - cy) * 0.45, cy - GOAL_HALF + 8, cy + GOAL_HALF - 8);
  runToward(gk, tx, ty, dt, false);
}

export function updateAI(state, dt) {
  const b = state.ball;
  for (const p of state.players) {
    if (p.controlled) continue;
    p.aiWait -= dt;
    if (p.pos === 'GK') { updateGoalkeeper(state, p, dt); continue; }
    if (b.owner === p) {
      // I have the ball: drive at goal, pass if pressed, shoot in range.
      const gx = attackGoalX(p.team);
      const gy = goalY();
      const dGoal = dist(p.x, p.y, gx, gy);
      const nearestFoe = nearestOpponent(state, p);
      const pressed = nearestFoe && nearestFoe.d < 46;
      if (dGoal < 270 && (!pressed || Math.random() < 0.5)) {
        const aim = clamp((Math.random() - 0.5) * 1.4, -0.9, 0.9);
        shootBall(state, p, aim, 0.3 + Math.random() * 0.5);
        continue;
      }
      if (pressed && p.aiWait <= 0 && Math.random() < 0.55) {
        const gx2 = attackGoalX(p.team);
        passBall(state, p, gx2 > p.x ? 1 : -1, (Math.random() - 0.5) * 1.2);
        p.aiWait = 0.7;
        continue;
      }
      runToward(p, gx, gy + (Math.random() - 0.5) * 40, dt, dGoal < 320);
    } else if (b.owner && b.owner.team === p.team) {
      // A teammate has it: push up into space ahead of the ball.
      const gx = attackGoalX(p.team);
      const spot = holdSpot(p, state);
      const tx = spot.x + (gx - spot.x) * 0.25;
      runToward(p, tx, spot.y, dt, false);
    } else {
      // Defending: the two nearest outfielders press the carrier; the
      // rest fall back to their shape.
      const carrier = b.owner;
      const dBall = carrier ? dist(p.x, p.y, carrier.x, carrier.y) : Infinity;
      const rank = pressRank(state, p);
      if (carrier && rank < 2 && dBall < 420) {
        runToward(p, carrier.x, carrier.y, dt, dBall > 90);
        // Close enough and the ball is loose? Win it.
        if (!b.owner && dBall < 24) {
          p.hasBall = true;
          b.owner = p;
          b.loose = false;
          b.lastTouch = p.team;
        }
      } else {
        const spot = holdSpot(p, state);
        runToward(p, spot.x, spot.y, dt, false);
      }
    }
    // Stamina recovers when the player is not sprinting.
    if (!p.sprinting) p.stamina = Math.min(100, p.stamina + 9 * dt);
  }
}

function nearestOpponent(state, p) {
  let best = null;
  let bestD = Infinity;
  for (const q of state.players) {
    if (q.team === p.team) continue;
    const d = dist(p.x, p.y, q.x, q.y);
    if (d < bestD) { bestD = d; best = q; }
  }
  return best ? { player: best, d: bestD } : null;
}

// How close this player is to the ball, among their own team: 0 is nearest.
function pressRank(state, p) {
  let rank = 0;
  const b = state.ball;
  const myD = b.owner ? dist(p.x, p.y, b.owner.x, b.owner.y) : dist(p.x, p.y, b.x, b.y);
  for (const q of state.players) {
    if (q.team !== p.team || q.pos === 'GK' || q === p) continue;
    const qD = b.owner ? dist(q.x, q.y, b.owner.x, b.owner.y) : dist(q.x, q.y, b.x, b.y);
    if (qD < myD) rank++;
  }
  return rank;
}
