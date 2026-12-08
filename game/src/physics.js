// THUNDER LEAGUE — ball and player physics: dribbling, passing, shooting
// (including the Thunder Strike charge), tackling, goal detection and
// restarts after the ball leaves the pitch.
import { BALL_R, GOAL_HALF, PITCH, PLAYER_R, goalY } from './config.js';

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

export function playerSpeed(p, sprinting) {
  let base = 150 + p.spd * 0.85;
  if (sprinting) base *= 1.45;
  if (p.stamina < 25) base *= 0.82;
  return base;
}

export function movePlayer(p, dx, dy, dt, sprinting) {
  if (dx === 0 && dy === 0) return;
  const len = Math.hypot(dx, dy);
  const sp = playerSpeed(p, sprinting);
  p.x = clamp(p.x + (dx / len) * sp * dt, PITCH.x - 6, PITCH.x + PITCH.w + 6);
  p.y = clamp(p.y + (dy / len) * sp * dt, PITCH.y - 6, PITCH.y + PITCH.h + 6);
  if (sprinting) p.stamina = Math.max(0, p.stamina - 26 * dt);
}

// The ball sticks to its owner's feet, a little ahead of where they face.
export function dribbleBall(state) {
  const owner = state.ball.owner;
  if (!owner) return;
  const dir = owner.vx !== 0 || owner.vy !== 0
    ? { x: owner.vx, y: owner.vy }
    : { x: owner.team === 0 ? 1 : -1, y: 0 };
  const len = Math.hypot(dir.x, dir.y) || 1;
  state.ball.x = owner.x + (dir.x / len) * (PLAYER_R + BALL_R + 2);
  state.ball.y = owner.y + (dir.y / len) * (PLAYER_R + BALL_R + 2);
  state.ball.vx = 0;
  state.ball.vy = 0;
}

// A loose ball can be picked up by the nearest player who reaches it.
export function pickupCheck(state) {
  if (!state.ball.loose) return;
  const speed = Math.hypot(state.ball.vx, state.ball.vy);
  if (speed > 260) return; // too hot to control
  let best = null;
  let bestD = 24;
  for (const p of state.players) {
    const d = dist(p.x, p.y, state.ball.x, state.ball.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  if (best) {
    best.hasBall = true;
    state.ball.owner = best;
    state.ball.loose = false;
    state.ball.lastTouch = best.team;
    state.ball.thunder = 0;
    state.ball.lastShooter = null;
  }
}

export function kickBall(state, vx, vy, thunder) {
  const b = state.ball;
  if (b.owner) b.owner.hasBall = false;
  b.owner = null;
  b.loose = true;
  b.vx = vx;
  b.vy = vy;
  b.thunder = thunder ? 1 : 0;
}

// Pass to the teammate best placed in the aim direction (or straight ahead).
export function passBall(state, passer, aimX, aimY) {
  const mates = state.players.filter((p) => p.team === passer.team && p !== passer);
  let best = null;
  let bestScore = -Infinity;
  for (const m of mates) {
    const dx = m.x - passer.x;
    const dy = m.y - passer.y;
    const d = Math.hypot(dx, dy) || 1;
    const align = (dx * aimX + dy * aimY) / d;
    const score = align * 2 - d / 420;
    if (score > bestScore) { bestScore = score; best = m; }
  }
  if (!best) return false;
  const dx = best.x - passer.x;
  const dy = best.y - passer.y;
  const d = Math.hypot(dx, dy) || 1;
  const power = clamp(300 + d * 0.55, 300, 560) * (0.9 + passer.pas / 500);
  // Lead the receiver: aim where they will be, not where they stand.
  const lead = 0.22;
  const tx = best.x + best.vx * lead;
  const ty = best.y + best.vy * lead;
  const tdx = tx - passer.x;
  const tdy = ty - passer.y;
  const td = Math.hypot(tdx, tdy) || 1;
  kickBall(state, (tdx / td) * power, (tdy / td) * power, false);
  state.ball.lastTouch = passer.team;
  return true;
}

// Shoot toward the opponent goal. aimY -1..1 bends the shot up/down the
// mouth; charge 0..1 is the Thunder Strike hold. Returns the shot speed.
export function shootBall(state, shooter, aimY, charge) {
  const gx = shooter.team === 0 ? PITCH.x + PITCH.w : PITCH.x;
  const gy = goalY() + aimY * (GOAL_HALF - 18);
  const dx = gx - shooter.x;
  const dy = gy - shooter.y;
  const d = Math.hypot(dx, dy) || 1;
  const thunder = charge >= 0.6;
  const power = 360 + charge * 420 + shooter.sht * 1.1;
  kickBall(state, (dx / d) * power, (dy / d) * power, thunder);
  state.ball.lastTouch = shooter.team;
  state.ball.lastShooter = shooter;
  const key = shooter.team === 0 ? 'home' : 'away';
  state.shots[key] += 1;
  state.onTarget[key] += 1;
  if (thunder) shooter.stamina = Math.max(0, shooter.stamina - 25);
  return power;
}

// Slide tackle: a nearby opponent can knock the ball loose.
export function tackle(state, tackler) {
  const carrier = state.ball.owner;
  if (!carrier || carrier.team === tackler.team) return false;
  if (dist(tackler.x, tackler.y, carrier.x, carrier.y) > 34) return false;
  const win = Math.random() < 0.62;
  if (!win) {
    tackler.stamina = Math.max(0, tackler.stamina - 8);
    return false;
  }
  const dx = state.ball.x - tackler.x;
  const dy = state.ball.y - tackler.y;
  const d = Math.hypot(dx, dy) || 1;
  kickBall(state, (dx / d) * 200, (dy / d) * 200, false);
  state.ball.lastTouch = tackler.team;
  tackler.stamina = Math.max(0, tackler.stamina - 10);
  return true;
}

// Step the ball one frame: friction, wind, rain, walls and goal mouths.
// Returns 'goal-home' | 'goal-away' | 'out' | null.
export function stepBall(state, dt) {
  const b = state.ball;
  if (b.owner) return null;
  // Wind pushes the ball sideways; rain drags it down faster.
  b.vx += state.wind.x * dt;
  const drag = state.weather === 'rain' ? 0.55 : 0.82;
  const f = Math.pow(drag, dt * 2.4);
  b.vx *= f;
  b.vy *= f;
  if (Math.hypot(b.vx, b.vy) < 6) { b.vx = 0; b.vy = 0; }
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  const cy = goalY();
  // Goal lines: inside the mouth the ball goes in; outside it, it bounces.
  if (b.x - BALL_R <= PITCH.x) {
    if (b.y > cy - GOAL_HALF && b.y < cy + GOAL_HALF) return 'goal-away';
    b.x = PITCH.x + BALL_R;
    b.vx = Math.abs(b.vx) * 0.55;
  }
  if (b.x + BALL_R >= PITCH.x + PITCH.w) {
    if (b.y > cy - GOAL_HALF && b.y < cy + GOAL_HALF) return 'goal-home';
    b.x = PITCH.x + PITCH.w - BALL_R;
    b.vx = -Math.abs(b.vx) * 0.55;
  }
  // Sidelines: the ball stops dead and the other team takes a throw-in.
  if (b.y - BALL_R <= PITCH.y || b.y + BALL_R >= PITCH.y + PITCH.h) {
    return 'out';
  }
  return null;
}

// Restart after a throw-in: give the ball to the nearest player of the
// team that did not touch it last, at the touch point.
export function throwIn(state) {
  const b = state.ball;
  b.x = clamp(b.x, PITCH.x + 30, PITCH.x + PITCH.w - 30);
  b.y = clamp(b.y, PITCH.y + 30, PITCH.y + PITCH.h - 30);
  b.vx = 0; b.vy = 0;
  const team = 1 - b.lastTouch;
  let best = null;
  let bestD = Infinity;
  for (const p of state.players) {
    if (p.team !== team) continue;
    const d = dist(p.x, p.y, b.x, b.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  if (best) {
    best.x = b.x - (best.team === 0 ? 24 : -24);
    best.y = b.y;
    best.hasBall = true;
    b.owner = best;
    b.loose = false;
    b.lastTouch = team;
  } else {
    b.loose = true;
  }
}

// Keep players inside the pitch and stop them overlapping each other.
// The ball carrier holds his ground: a presser shoving into him gets
// pushed back instead of shoving the carrier around.
export function separatePlayers(players) {
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i];
      const c = players[j];
      const dx = c.x - a.x;
      const dy = c.y - a.y;
      const d = Math.hypot(dx, dy);
      const min = PLAYER_R * 2 - 2;
      if (d > 0 && d < min) {
        const push = min - d;
        const nx = dx / d;
        const ny = dy / d;
        if (a.hasBall) {
          c.x += nx * push; c.y += ny * push;
        } else if (c.hasBall) {
          a.x -= nx * push; a.y -= ny * push;
        } else {
          const half = push / 2;
          a.x -= nx * half; a.y -= ny * half;
          c.x += nx * half; c.y += ny * half;
        }
      }
    }
  }
}
