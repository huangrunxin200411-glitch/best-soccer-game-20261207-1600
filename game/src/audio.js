// THUNDER LEAGUE — every sound is synthesized with WebAudio: no audio
// files, no network. The context starts on the first user gesture.
let ctx = null;
let crowdGain = null;
let crowdSrc = null;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  // A looped wash of filtered noise is the crowd bed; its gain rides
  // with the match excitement.
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  crowdSrc = ctx.createBufferSource();
  crowdSrc.buffer = buf;
  crowdSrc.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 420;
  filter.Q.value = 0.6;
  crowdGain = ctx.createGain();
  crowdGain.gain.value = 0.0;
  crowdSrc.connect(filter).connect(crowdGain).connect(ctx.destination);
  crowdSrc.start();
  return ctx;
}

export function initAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
}

export function setCrowd(level) {
  if (!ctx || !crowdGain) return;
  const target = 0.015 + level * 0.05;
  crowdGain.gain.setTargetAtTime(target, ctx.currentTime, 0.4);
}

function tone(freq, dur, type, vol, when = 0) {
  const c = ensure();
  if (!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noiseBurst(dur, vol, freq) {
  const c = ensure();
  if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(filter).connect(g).connect(c.destination);
  src.start();
}

export function playWhistle(long) {
  tone(2350, 0.16, 'square', 0.06);
  tone(2350, 0.16, 'square', 0.06, 0.2);
  if (long) tone(2350, 0.5, 'square', 0.06, 0.42);
}

export function playKick(power) {
  noiseBurst(0.09, 0.25 + power * 0.2, 300);
  tone(95, 0.1, 'sine', 0.3);
}

export function playPass() {
  noiseBurst(0.06, 0.14, 500);
  tone(140, 0.07, 'sine', 0.16);
}

export function playCheer() {
  noiseBurst(1.6, 0.5, 700);
  tone(660, 0.5, 'sine', 0.05);
  tone(880, 0.5, 'sine', 0.04, 0.1);
}

export function playGroan() {
  noiseBurst(0.9, 0.22, 260);
  tone(180, 0.7, 'sawtooth', 0.03);
}

export function playClick() {
  tone(740, 0.06, 'sine', 0.12);
}

export function playThunder() {
  noiseBurst(0.35, 0.4, 1800);
  tone(60, 0.4, 'sawtooth', 0.22);
}
