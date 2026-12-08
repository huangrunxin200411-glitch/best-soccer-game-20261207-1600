// THUNDER LEAGUE — everything drawn: the pitch and its markings, the crowd,
// the players and the ball, the scoreboard, and every menu screen.
import { CANVAS_H, CANVAS_W, GOAL_DEPTH, GOAL_HALF, PITCH, PLAYER_R, BALL_R, goalY } from './config.js';

// A fixed crowd: each dot has a seat, a shirt colour and a bounce phase.
const CROWD = [];
(function seedCrowd() {
  const shirts = ['#e57373', '#64b5f6', '#fff176', '#81c784', '#ba68c8', '#ffb74d', '#f8f8f8', '#4db6ac'];
  let s = 1234567;
  const rnd = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 150; i++) {
      CROWD.push({
        x: 30 + rnd() * (CANVAS_W - 60),
        y: row === 0 ? 72 + rnd() * 22 : 772 + rnd() * 22,
        c: shirts[Math.floor(rnd() * shirts.length)],
        ph: rnd() * Math.PI * 2,
      });
    }
  }
})();

function pitchColor(weather) {
  if (weather === 'night') return '#1d5c2a';
  if (weather === 'rain') return '#2a6b35';
  return '#2f7d3a';
}

function stripeColor(weather) {
  if (weather === 'night') return '#256f33';
  if (weather === 'rain') return '#337d40';
  return '#3a8f47';
}

export function drawCrowd(ctx, state, now) {
  const exc = state ? state.crowd : 0.2;
  for (const d of CROWD) {
    const bounce = Math.abs(Math.sin(now * 3 + d.ph)) * exc * 5;
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.arc(d.x, d.y - bounce, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawPitch(ctx, state) {
  const w = state.weather;
  ctx.fillStyle = pitchColor(w);
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  // Mowing stripes.
  ctx.fillStyle = stripeColor(w);
  const stripes = 12;
  for (let i = 0; i < stripes; i += 2) {
    ctx.fillRect(PITCH.x + (i * PITCH.w) / stripes, PITCH.y, PITCH.w / stripes, PITCH.h);
  }
  // Night: a soft floodlight glow over the middle.
  if (w === 'night') {
    const g = ctx.createRadialGradient(640, 430, 80, 640, 430, 620);
    g.addColorStop(0, 'rgba(255, 250, 200, 0.20)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo(PITCH.x + PITCH.w / 2, PITCH.y);
  ctx.lineTo(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  // Penalty areas and six-yard boxes, both ends.
  for (const side of [0, 1]) {
    const x0 = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(x0 + (dir < 0 ? -150 : 0), PITCH.y + PITCH.h / 2 - 190, 150, 380);
    ctx.strokeRect(x0 + (dir < 0 ? -62 : 0), PITCH.y + PITCH.h / 2 - 110, 62, 220);
    ctx.beginPath();
    ctx.arc(x0 + dir * 108, PITCH.y + PITCH.h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Corner arcs.
  for (const [cx, cy] of [
    [PITCH.x, PITCH.y], [PITCH.x + PITCH.w, PITCH.y],
    [PITCH.x, PITCH.y + PITCH.h], [PITCH.x + PITCH.w, PITCH.y + PITCH.h],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawGoals(ctx);
}

function drawGoals(ctx) {
  const cy = goalY();
  for (const side of [0, 1]) {
    const x0 = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
    const dir = side === 0 ? -1 : 1;
    // Net.
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(x0 + (dir < 0 ? -GOAL_DEPTH : 0), cy - GOAL_HALF, GOAL_DEPTH, GOAL_HALF * 2);
    ctx.strokeStyle = '#f5f5f5';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0, cy - GOAL_HALF);
    ctx.lineTo(x0 + dir * GOAL_DEPTH, cy - GOAL_HALF);
    ctx.lineTo(x0 + dir * GOAL_DEPTH, cy + GOAL_HALF);
    ctx.lineTo(x0, cy + GOAL_HALF);
    ctx.stroke();
    // Posts.
    ctx.fillStyle = '#fff';
    ctx.fillRect(x0 - 3, cy - GOAL_HALF - 3, 6, 6);
    ctx.fillRect(x0 - 3, cy + GOAL_HALF - 3, 6, 6);
  }
}

function drawPlayer(ctx, p, team, now) {
  ctx.save();
  ctx.translate(p.x, p.y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, PLAYER_R - 1, PLAYER_R, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Shirt circle with a darker ring; the keeper wears yellow.
  ctx.fillStyle = p.pos === 'GK' ? '#fdd835' : team.kit;
  ctx.strokeStyle = p.controlled ? '#ffffff' : 'rgba(0,0,0,0.45)';
  ctx.lineWidth = p.controlled ? 3.5 : 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, PLAYER_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Number = shirt position in the squad.
  ctx.fillStyle = p.pos === 'GK' ? '#333' : '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.idx + 1), 0, 0.5);
  ctx.restore();
  // Stamina bar over the controlled player.
  if (p.controlled) {
    const w = 34;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(p.x - w / 2, p.y - PLAYER_R - 13, w, 6);
    ctx.fillStyle = p.stamina > 30 ? '#7cfc9a' : '#ff5252';
    ctx.fillRect(p.x - w / 2, p.y - PLAYER_R - 13, (w * p.stamina) / 100, 6);
    // Controlled marker.
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - PLAYER_R - 19);
    ctx.lineTo(p.x - 5, p.y - PLAYER_R - 26);
    ctx.lineTo(p.x + 5, p.y - PLAYER_R - 26);
    ctx.closePath();
    ctx.fill();
  }
  // Thunder charge ring around a player winding up a shot.
  if (p.charging) {
    const r = PLAYER_R + 8 + p.charge * 16;
    ctx.strokeStyle = p.charge >= 0.6 ? '#ffd600' : '#fff176';
    ctx.lineWidth = 3 + p.charge * 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.charge);
    ctx.stroke();
  }
}

export function drawBall(ctx, state) {
  const b = state.ball;
  ctx.save();
  ctx.translate(b.x, b.y);
  // Lightning trail behind a Thunder Strike.
  if (b.thunder) {
    const sp = Math.hypot(b.vx, b.vy) || 1;
    const nx = -b.vx / sp;
    const ny = -b.vy / sp;
    ctx.strokeStyle = 'rgba(255, 214, 0, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    let px = 0;
    let py = 0;
    ctx.moveTo(px, py);
    for (let i = 1; i <= 5; i++) {
      px = nx * i * 9 + (Math.random() - 0.5) * 8;
      py = ny * i * 9 + (Math.random() - 0.5) * 8;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, BALL_R + 2, BALL_R, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fafafa';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(-1.5, -1, 2, 0, Math.PI * 2);
  ctx.arc(2.5, 2, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function fmtClock(state) {
  const total = (state.half - 1) * 120 + Math.floor(state.clock);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function drawHUD(ctx, state) {
  // Scoreboard bar.
  ctx.fillStyle = '#101418';
  ctx.fillRect(0, 0, CANVAS_W, 64);
  ctx.fillStyle = state.home.color;
  ctx.fillRect(24, 10, 46, 44);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.home.short, 47, 33);
  ctx.fillStyle = state.away.color;
  ctx.fillRect(CANVAS_W - 70, 10, 46, 44);
  ctx.fillText(state.away.short, CANVAS_W - 47, 33);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`${state.homeScore}  -  ${state.awayScore}`, CANVAS_W / 2, 30);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#bdbdbd';
  const halfLabel = state.extraTime ? 'ET' : state.half === 1 ? '1st HALF' : '2nd HALF';
  ctx.fillText(`${fmtClock(state)}   ·   ${halfLabel}`, CANVAS_W / 2, 53);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e0e0e0';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(state.home.name, 80, 26);
  ctx.fillText(state.mode === 'cup' ? `Thunder Cup — ${['Quarter-final', 'Semi-final', 'Final'][state.cupRound]}` : state.mode === 'golden' ? 'Golden Goal' : 'Quick Match', 80, 46);
  ctx.textAlign = 'right';
  ctx.fillText(state.away.name, CANVAS_W - 80, 26);
  const wLabel = { clear: '☀ Clear', rain: '🌧 Rain', wind: '💨 Wind', night: '🌙 Night' }[state.weather];
  ctx.fillText(wLabel, CANVAS_W - 80, 46);
  ctx.textAlign = 'left';
  // "THUNDER STRIKE!" flash while a full-charge shot is in flight.
  if (state.ball.thunder && !state.ball.owner) {
    ctx.save();
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd600';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 5;
    const label = '⚡ THUNDER STRIKE! ⚡';
    ctx.strokeText(label, CANVAS_W / 2, 96);
    ctx.fillText(label, CANVAS_W / 2, 96);
    ctx.restore();
  }
}

export function drawGoalBanner(ctx, state) {
  if (!state.banner) return;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 300, CANVAS_W, 150);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd600';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText(state.banner.text, CANVAS_W / 2, 380);
  ctx.fillStyle = '#fff';
  ctx.font = '22px sans-serif';
  ctx.fillText(state.banner.sub, CANVAS_W / 2, 420);
  ctx.restore();
}

export function drawRain(ctx, state, dt) {
  if (state.weather !== 'rain') return;
  ctx.strokeStyle = 'rgba(174, 214, 241, 0.5)';
  ctx.lineWidth = 1;
  for (const d of state.rainDrops) {
    d.y += d.s * dt;
    d.x -= d.s * 0.25 * dt;
    if (d.y > CANVAS_H) { d.y = -10; d.x = Math.random() * 1280; }
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - 4, d.y + 12);
    ctx.stroke();
  }
}

export function drawMatch(ctx, state, now, dt) {
  ctx.fillStyle = '#0c1a0e';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawCrowd(ctx, state, now);
  drawPitch(ctx, state);
  for (const p of state.players) {
    drawPlayer(ctx, p, p.team === 0 ? state.home : state.away, now);
  }
  drawBall(ctx, state);
  drawRain(ctx, state, dt);
  drawHUD(ctx, state);
  drawGoalBanner(ctx, state);
  if (state.message) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, CANVAS_H - 34, CANVAS_W, 34);
    ctx.fillStyle = '#fff';
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.message, CANVAS_W / 2, CANVAS_H - 17);
    ctx.textAlign = 'left';
  }
}

// ---- menu screens ----

export function drawTitle(ctx, now) {
  ctx.fillStyle = '#0b1526';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawCrowd(ctx, null, now);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd600';
  ctx.font = 'bold 92px sans-serif';
  ctx.fillText('THUNDER LEAGUE', CANVAS_W / 2, 250);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('8 Clubs  ·  88 Players  ·  3 Modes  ·  4 Weathers  ·  1 Golden Goal', CANVAS_W / 2, 310);
  ctx.fillStyle = '#ffd600';
  ctx.font = '20px sans-serif';
  ctx.fillText('⚡ Hold C to charge a THUNDER STRIKE — a full charge is nearly unsavable ⚡', CANVAS_W / 2, 360);
  ctx.fillStyle = '#cfd8dc';
  ctx.font = '18px sans-serif';
  ctx.fillText('WASD / Arrows — move     X — pass     C — shoot (hold to charge)', CANVAS_W / 2, 440);
  ctx.fillText('Shift — sprint     Z — tackle     Space — switch player     Enter — kick off', CANVAS_W / 2, 470);
  const pulse = 0.55 + 0.45 * Math.sin(now * 4);
  ctx.fillStyle = `rgba(255, 214, 0, ${pulse})`;
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('Press ENTER or click to play', CANVAS_W / 2, 560);
  ctx.restore();
}

export function drawSelect(ctx, sel) {
  ctx.fillStyle = '#0b1526';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('Pick your club', CANVAS_W / 2, 80);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#b0bec5';
  ctx.fillText('Click a club to choose it. Then pick your opponent, the weather and the mode.', CANVAS_W / 2, 112);
  ctx.restore();
  // Team cards: two rows of four.
  sel.teamBoxes = [];
  sel.oppBoxes = [];
  for (let i = 0; i < 8; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 90 + col * 290;
    const y = 150 + row * 120;
    const t = sel.teams[i];
    const picked = sel.home === i;
    const oppPicked = sel.away === i;
    ctx.fillStyle = picked ? t.color : '#1c2733';
    ctx.strokeStyle = oppPicked ? '#ffd600' : picked ? '#fff' : '#37474f';
    ctx.lineWidth = picked || oppPicked ? 4 : 2;
    roundRect(ctx, x, y, 260, 96, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(t.name, x + 16, y + 36);
    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#e0e0e0';
    ctx.fillText(`★ ${t.players[9][0]}  ·  ${t.players[6][0]}`, x + 16, y + 64);
    ctx.fillStyle = picked ? '#fff' : oppPicked ? '#ffd600' : '#90a4ae';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(picked ? 'YOUR CLUB' : oppPicked ? 'OPPONENT' : '1st click: yours · then: foe', x + 16, y + 86);
    sel.teamBoxes.push({ x, y, w: 260, h: 96, i });
  }
  // Weather row.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Weather', CANVAS_W / 2, 440);
  sel.weatherBoxes = [];
  for (let i = 0; i < 4; i++) {
    const x = 190 + i * 230;
    const y = 458;
    const w = sel.weathers[i];
    const picked = sel.weather === i;
    ctx.fillStyle = picked ? '#ffd600' : '#1c2733';
    ctx.strokeStyle = picked ? '#fff' : '#37474f';
    ctx.lineWidth = picked ? 3 : 2;
    roundRect(ctx, x, y, 200, 52, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = picked ? '#111' : '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(w.label, x + 100, y + 32);
    sel.weatherBoxes.push({ x, y, w: 200, h: 52, i });
  }
  // Mode row.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Mode', CANVAS_W / 2, 556);
  sel.modeBoxes = [];
  for (let i = 0; i < 3; i++) {
    const x = 190 + i * 300;
    const y = 574;
    const m = sel.modes[i];
    const picked = sel.mode === i;
    ctx.fillStyle = picked ? '#ffd600' : '#1c2733';
    ctx.strokeStyle = picked ? '#fff' : '#37474f';
    ctx.lineWidth = picked ? 3 : 2;
    roundRect(ctx, x, y, 270, 52, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = picked ? '#111' : '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(m.label, x + 135, y + 32);
    sel.modeBoxes.push({ x, y, w: 270, h: 52, i });
  }
  // Kickoff button.
  ctx.fillStyle = '#2e7d32';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  roundRect(ctx, 440, 660, 400, 64, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚽  KICK OFF  ⚽', CANVAS_W / 2, 700);
  sel.kickoffBox = { x: 440, y: 660, w: 400, h: 64 };
  ctx.textAlign = 'left';
}

export function drawHalfTime(ctx, state) {
  overlay(ctx);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText('HALF TIME', CANVAS_W / 2, 330);
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`${state.home.short}  ${state.homeScore} – ${state.awayScore}  ${state.away.short}`, CANVAS_W / 2, 400);
  ctx.fillStyle = '#b0bec5';
  ctx.font = '20px sans-serif';
  ctx.fillText('Press ENTER for the second half', CANVAS_W / 2, 460);
  ctx.restore();
}

export function drawFullTime(ctx, state) {
  overlay(ctx);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd600';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('FULL TIME', CANVAS_W / 2, 220);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(`${state.home.name}  ${state.homeScore} – ${state.awayScore}  ${state.away.name}`, CANVAS_W / 2, 300);
  const winner = state.homeScore > state.awayScore ? state.home.name
    : state.awayScore > state.homeScore ? state.away.name : 'It ends level';
  ctx.font = '24px sans-serif';
  ctx.fillStyle = '#b0bec5';
  ctx.fillText(state.homeScore === state.awayScore ? winner : `${winner} win!`, CANVAS_W / 2, 350);
  // Stats.
  ctx.textAlign = 'left';
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#fff';
  const rows = [
    ['Shots', state.shots.home, state.shots.away],
    ['Shots on target', state.onTarget.home, state.onTarget.away],
    ['Possession', `${possessionPct(state, 0)}%`, `${possessionPct(state, 1)}%`],
  ];
  let y = 410;
  for (const [label, h, a] of rows) {
    ctx.fillText(label, 380, y);
    ctx.textAlign = 'center';
    ctx.fillText(String(h), 640, y);
    ctx.fillText(String(a), 760, y);
    ctx.textAlign = 'left';
    y += 34;
  }
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#ffd600';
  const scorers = state.scorers.map((s) => `${s.name} ${s.minute}'`).join('   ·   ');
  ctx.fillText(scorers || 'No goals today', CANVAS_W / 2, y + 16);
  y += 56;
  if (state.motm) {
    ctx.fillStyle = '#fff';
    ctx.font = '22px sans-serif';
    ctx.fillText(`Man of the Match: ${state.motm.name} (${state.motm.pos}, ${state.motm.goals} goal${state.motm.goals === 1 ? '' : 's'})`, CANVAS_W / 2, y);
  }
  ctx.fillStyle = '#b0bec5';
  ctx.font = '18px sans-serif';
  ctx.fillText('Press ENTER to play again', CANVAS_W / 2, 700);
  ctx.restore();
}

export function drawPenalties(ctx, state) {
  overlay(ctx);
  const p = state.penalties;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd600';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText('PENALTY SHOOTOUT', CANVAS_W / 2, 240);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`${state.home.short}  ${p.home} – ${p.away}  ${state.away.short}`, CANVAS_W / 2, 310);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#e0e0e0';
  ctx.fillText(p.message, CANVAS_W / 2, 370);
  ctx.fillStyle = '#b0bec5';
  ctx.font = '18px sans-serif';
  if (p.phase === 'aim') {
    ctx.fillText('Aim with the ARROW KEYS, then press C to shoot', CANVAS_W / 2, 430);
  } else if (p.phase === 'dive') {
    ctx.fillText('The keeper dives: press an ARROW KEY to pick a corner', CANVAS_W / 2, 430);
  } else {
    ctx.fillText('Press ENTER to continue', CANVAS_W / 2, 430);
  }
  // Aim target.
  if (p.phase === 'aim') {
    const cx = CANVAS_W / 2;
    const cy = 520;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 130, cy - 70, 260, 140);
    ctx.fillStyle = '#ffd600';
    ctx.beginPath();
    ctx.arc(cx + p.aim.x * 110, cy + p.aim.y * 55, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function overlay(ctx) {
  ctx.fillStyle = 'rgba(5, 10, 18, 0.82)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

function possessionPct(state, team) {
  const total = state.possession.home + state.possession.away;
  if (total < 1) return 50;
  const v = team === 0 ? state.possession.home : state.possession.away;
  return Math.round((v / total) * 100);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
