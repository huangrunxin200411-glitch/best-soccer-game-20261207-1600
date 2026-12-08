// THUNDER LEAGUE — boot and game loop: screens, the match clock, shooting
// and charging, switching players, golden goals, the cup, and penalties.
import { CANVAS_H, CANVAS_W, CUP_ROUNDS, HALF_SECONDS, MODES, PITCH, TEAMS, WEATHERS, goalY } from './config.js';
import { createMatch, pickManOfTheMatch, recordGoal, resetKickoff } from './state.js';
import { createInput, clickIn, down, endFrame, hit, moveVector } from './input.js';
import { dribbleBall, movePlayer, passBall, pickupCheck, separatePlayers, shootBall, stepBall, tackle, throwIn } from './physics.js';
import { updateAI } from './ai.js';
import { drawFullTime, drawHalfTime, drawMatch, drawPenalties, drawSelect, drawTitle } from './render.js';
import { stageShot } from './shots.js';
import { initAudio, playCheer, playClick, playGroan, playKick, playPass, playThunder, playWhistle, setCrowd } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const input = createInput(canvas);

let screen = 'title';
let sel = null;
let match = null;
let goalPause = 0;
let last = performance.now();
let now = 0;

function newSelect() {
  return {
    teams: TEAMS, weathers: WEATHERS, modes: MODES,
    home: 0, away: 1, weather: 0, mode: 0, pickedHome: false,
    teamBoxes: [], weatherBoxes: [], modeBoxes: [], kickoffBox: null,
  };
}

sel = newSelect();

function startMatch() {
  const home = TEAMS[sel.home];
  const away = TEAMS[sel.away];
  match = createMatch(home.id, away.id, MODES[sel.mode].id, WEATHERS[sel.weather].id);
  match.cupRound = 0;
  screen = 'match';
  goalPause = 0;
  playWhistle(false);
}

function controlledPlayer() {
  if (!match) return null;
  return match.players.find((p) => p.controlled) || null;
}

function switchControl() {
  if (!match) return;
  const ball = match.ball;
  let best = null;
  let bestD = Infinity;
  for (const p of match.players) {
    if (p.team !== 0 || p.pos === 'GK') continue;
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  if (best) {
    for (const p of match.players) p.controlled = false;
    best.controlled = true;
  }
}

function endHalf() {
  if (match.half === 1) {
    match.half = 2;
    match.clock = 0;
    resetKickoff(match, 1);
    screen = 'halftime';
    playWhistle(true);
  } else {
    finishMatch();
  }
}

function finishMatch() {
  playWhistle(true);
  if (match.homeScore === match.awayScore) {
    if (match.mode === 'golden') {
      startPenalties();
      return;
    }
    if (match.mode === 'cup') {
      if (!match.extraTime) {
        match.extraTime = true;
        match.half = 2;
        match.clock = 0;
        resetKickoff(match, 0);
        match.message = 'Golden-goal extra time — next goal wins!';
        screen = 'match';
        return;
      }
      startPenalties();
      return;
    }
  }
  pickManOfTheMatch(match);
  match.result = match.homeScore > match.awayScore ? 'home'
    : match.awayScore > match.homeScore ? 'away' : 'draw';
  screen = 'fulltime';
}

function startPenalties() {
  match.penalties = {
    home: 0, away: 0, round: 1, phase: 'aim',
    aim: { x: 0, y: 0 }, message: 'Your penalty — aim, then shoot!', done: false,
    taker: 'home', kicks: 0,
  };
  screen = 'penalties';
  playWhistle(false);
}

function resolvePenaltyKick(aimX, aimY, keeperPick) {
  // The keeper guesses a corner; a shot into the opposite corner, or a
  // high one, beats them. Returns true when the kick scores.
  const corner = aimX < -0.3 ? -1 : aimX > 0.3 ? 1 : 0;
  if (keeperPick === corner && aimY > -0.4) return false;
  return Math.random() < 0.92;
}

function updatePenalties(dt) {
  const p = match.penalties;
  if (p.done) {
    if (hit(input, 'Enter')) {
      pickManOfTheMatch(match);
      match.result = p.home > p.away ? 'home' : 'away';
      screen = 'fulltime';
    }
    return;
  }
  if (p.phase === 'aim') {
    if (down(input, 'ArrowLeft')) p.aim.x = Math.max(-1, p.aim.x - 1.6 * dt);
    if (down(input, 'ArrowRight')) p.aim.x = Math.min(1, p.aim.x + 1.6 * dt);
    if (down(input, 'ArrowUp')) p.aim.y = Math.max(-1, p.aim.y - 1.6 * dt);
    if (down(input, 'ArrowDown')) p.aim.y = Math.min(1, p.aim.y + 1.6 * dt);
    if (hit(input, 'KeyC', 'Enter')) {
      const scored = resolvePenaltyKick(p.aim.x, p.aim.y, Math.floor(Math.random() * 3) - 1);
      if (scored) { p.home += 1; p.message = 'GOAL! You score from the spot.'; playCheer(); }
      else { p.message = 'Saved! The keeper guessed right.'; playGroan(); }
      p.kicks += 1;
      p.taker = 'away';
      p.phase = 'dive';
      p.message += ' Now defend: pick a corner to dive.';
    }
    return;
  }
  if (p.phase === 'dive') {
    let pick = null;
    if (hit(input, 'ArrowLeft')) pick = -1;
    if (hit(input, 'ArrowRight')) pick = 1;
    if (hit(input, 'ArrowUp', 'ArrowDown')) pick = 0;
    if (pick !== null) {
      const aiAim = { x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 1.4 };
      const scored = resolvePenaltyKick(aiAim.x, aiAim.y, pick);
      if (scored) { p.away += 1; p.message = 'They score. Your turn from the spot.'; }
      else { p.message = 'You save it! Your turn from the spot.'; playCheer(); }
      p.kicks += 1;
      if (p.kicks % 2 === 0) p.round += 1;
      p.taker = 'home';
      p.phase = 'aim';
      p.aim = { x: 0, y: 0 };
      p.message = p.message.replace('Your turn from the spot.', 'Your penalty — aim, then shoot!');
      checkPensDone();
    }
  }
}

function checkPensDone() {
  const p = match.penalties;
  const homeKicks = Math.ceil(p.kicks / 2);
  const awayKicks = Math.floor(p.kicks / 2);
  let decided = false;
  if (p.kicks < 10) {
    const homeLeft = 5 - homeKicks;
    const awayLeft = 5 - awayKicks;
    decided = p.home > p.away + awayLeft || p.away > p.home + homeLeft;
  } else if (p.kicks % 2 === 0) {
    // Sudden death: decide only after both sides have kicked.
    decided = p.home !== p.away;
  }
  if (!decided) return;
  p.done = true;
  p.phase = 'done';
  const winner = p.home > p.away ? match.home.name : match.away.name;
  p.message = `${winner} win the shootout ${p.home}–${p.away}! Press ENTER.`;
  if (p.home > p.away) { match.homeScore += 1; } else { match.awayScore += 1; }
}

function updateMatch(dt) {
  const m = match;
  // The goal banner freezes play for a beat, then the game restarts.
  if (goalPause > 0) {
    goalPause -= dt;
    if (goalPause <= 0) {
      m.banner = null;
      if (m.mode === 'golden' || (m.extraTime && (m.homeScore !== m.awayScore))) {
        finishMatch();
        return;
      }
      resetKickoff(m, m.nextKickoff ?? 0);
      playWhistle(false);
    }
    return;
  }
  // Clock runs only while the ball is in play.
  m.clock += dt;
  if (m.extraTime && m.clock >= 60) { finishMatch(); return; }
  if (!m.extraTime && m.clock >= HALF_SECONDS) { endHalf(); return; }
  if (m.banner && m.clock > m.banner.until) m.banner = null;

  const ctrl = controlledPlayer();
  const mv = moveVector(input);
  const sprinting = down(input, 'ShiftLeft', 'ShiftRight') && ctrl && ctrl.stamina > 0;
  if (ctrl) {
    ctrl.sprinting = !!sprinting;
    movePlayer(ctrl, mv.x, mv.y, dt, !!sprinting);
    ctrl.vx = mv.x;
    ctrl.vy = mv.y;
    if (!sprinting) ctrl.stamina = Math.min(100, ctrl.stamina + 11 * dt);
    // Thunder Strike: hold C while carrying the ball to charge.
    if (ctrl.hasBall && down(input, 'KeyC')) {
      ctrl.charging = true;
      ctrl.charge = Math.min(1, (ctrl.charge || 0) + dt / 0.9);
      m.thunder.charging = true;
      m.thunder.charge = ctrl.charge;
    } else {
      ctrl.charging = false;
      ctrl.charge = 0;
    }
  }
  // Release C: shoot. Tap X: pass. Tap Z: tackle. Tap Space: switch.
  if (ctrl && ctrl.hasBall && hit(input, 'KeyC')) {
    const aimY = mv.y !== 0 ? mv.y * 0.8 : (Math.random() - 0.5) * 0.6;
    const charge = ctrl.charge || 0.25;
    const power = shootBall(m, ctrl, aimY, charge);
    playKick(power / 700);
    if (charge >= 0.6) playThunder();
    ctrl.charging = false;
    ctrl.charge = 0;
  }
  if (ctrl && ctrl.hasBall && hit(input, 'KeyX')) {
    if (passBall(m, ctrl, mv.x || (ctrl.team === 0 ? 1 : -1), mv.y)) playPass();
  }
  if (ctrl && !ctrl.hasBall && hit(input, 'KeyZ')) {
    tackle(m, ctrl);
  }
  if (hit(input, 'Space')) switchControl();

  // The ball carrier is always the controlled player on the home side.
  if (m.ball.owner && m.ball.owner.team === 0 && !m.ball.owner.controlled) {
    for (const p of m.players) p.controlled = false;
    m.ball.owner.controlled = true;
  }

  updateAI(m, dt);
  dribbleBall(m);
  const outcome = stepBall(m, dt);
  if (outcome === 'goal-home' || outcome === 'goal-away') {
    const team = outcome === 'goal-home' ? 0 : 1;
    const shooter = m.ball.lastShooter;
    const who = shooter && shooter.team === team
      ? shooter
      : m.players.find((p) => p.team === team && p.idx === 9);
    recordGoal(m, team, who);
    playCheer();
    goalPause = 2.4;
    m.nextKickoff = 1 - team; // the team that conceded restarts
    m.ball.x = team === 0 ? PITCH.x + PITCH.w - 20 : PITCH.x + 20;
    m.ball.y = goalY();
    m.ball.vx = 0;
    m.ball.vy = 0;
    m.ball.owner = null;
    m.ball.loose = true;
    return;
  }
  if (outcome === 'out') {
    throwIn(m);
    playWhistle(false);
  }
  pickupCheck(m);
  separatePlayers(m.players);
  // Possession clock.
  if (m.ball.owner) {
    if (m.ball.owner.team === 0) m.possession.home += dt;
    else m.possession.away += dt;
  }
  // Crowd excitement decays; the audio bed follows it.
  m.crowd = Math.max(0.2, m.crowd - dt * 0.04);
  setCrowd(m.crowd);
}

function updateTitle() {
  if (hit(input, 'Enter') || input.mouse.clicked) {
    initAudio();
    playClick();
    screen = 'select';
  }
}

function updateSelect() {
  if (!sel.teamBoxes.length) return;
  if (input.mouse.clicked) {
    initAudio();
    for (const b of sel.teamBoxes) {
      if (clickIn(input, b.x, b.y, b.w, b.h)) {
        if (!sel.pickedHome) {
          // First pick: this is your club.
          sel.home = b.i;
          sel.pickedHome = true;
          if (sel.away === sel.home) sel.away = (sel.home + 1) % 8;
        } else if (b.i !== sel.home) {
          // Later picks: this is the opponent.
          sel.away = b.i;
        } else {
          // Clicking your own club again cycles the opponent.
          sel.away = (sel.away + 1) % 8;
          if (sel.away === sel.home) sel.away = (sel.away + 1) % 8;
        }
        playClick();
        return;
      }
    }
    for (const b of sel.weatherBoxes) {
      if (clickIn(input, b.x, b.y, b.w, b.h)) { sel.weather = b.i; playClick(); return; }
    }
    for (const b of sel.modeBoxes) {
      if (clickIn(input, b.x, b.y, b.w, b.h)) { sel.mode = b.i; playClick(); return; }
    }
    if (sel.kickoffBox && clickIn(input, sel.kickoffBox.x, sel.kickoffBox.y, sel.kickoffBox.w, sel.kickoffBox.h)) {
      startMatch();
      return;
    }
  }
  if (hit(input, 'Enter')) startMatch();
}

function updateHalftime() {
  if (hit(input, 'Enter')) {
    screen = 'match';
    playWhistle(false);
  }
}

function updateFulltime() {
  if (hit(input, 'Enter')) {
    if (match && match.mode === 'cup' && match.result === 'home' && match.cupRound < 2) {
      const nextRound = match.cupRound + 1;
      const opp = (sel.home + nextRound + 2) % 8;
      sel.away = opp === sel.home ? (opp + 1) % 8 : opp;
      startMatch();
      match.cupRound = nextRound;
      match.message = `Thunder Cup — ${CUP_ROUNDS[nextRound]}. Win and lift it!`;
      return;
    }
    screen = 'title';
    sel = newSelect();
    match = null;
  }
}

function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
  last = t;
  now = t / 1000;
  if (screen === 'title') { updateTitle(); drawTitle(ctx, now); }
  else if (screen === 'select') { updateSelect(); drawSelect(ctx, sel); }
  else if (screen === 'match') { updateMatch(dt); if (match) drawMatch(ctx, match, now, dt); }
  else if (screen === 'halftime') { updateHalftime(); drawMatch(ctx, match, now, dt); drawHalfTime(ctx, match); }
  else if (screen === 'fulltime') { updateFulltime(); drawMatch(ctx, match, now, dt); drawFullTime(ctx, match); }
  else if (screen === 'penalties') { updatePenalties(dt); drawMatch(ctx, match, now, dt); drawPenalties(ctx, match); }
  endFrame(input);
  requestAnimationFrame(frame);
}

// A staged screenshot (?shot=start|play|end) jumps straight into a match.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  match = stageShot(shot);
  screen = 'match';
} else {
  screen = 'title';
}

// Debug hooks for the harness: staging, state reads and a tiny autopilot.
window.__thunder = {
  get screen() { return screen; },
  get match() { return match; },
  stage: (name) => { match = stageShot(name); screen = 'match'; },
  start: (home, away, mode, weather) => {
    match = createMatch(home || 'redwood', away || 'azure', mode || 'quick', weather || 'clear');
    screen = 'match';
  },
  toSelect: () => { screen = 'select'; sel = newSelect(); },
  toTitle: () => { screen = 'title'; },
};

requestAnimationFrame(frame);
