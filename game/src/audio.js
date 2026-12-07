// audio.js — all sound is synthesized with WebAudio: no audio files,
// no network. Gentle waves, a pickup chime, a match strike, a ferry horn.
export function makeAudio() {
  return { ctx: null, waves: null, muted: false };
}

function ensureCtx(audio) {
  if (!audio.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audio.ctx = new AC();
    startWaves(audio);
  }
  if (audio.ctx.state === 'suspended') void audio.ctx.resume();
  return audio.ctx;
}

function startWaves(audio) {
  const ctx = audio.ctx;
  // Looping filtered noise: the sea, quiet under everything else.
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = ctx.createGain();
  gain.gain.value = 0.035;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.12;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.015;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
  lfo.start();
  audio.waves = src;
}

function tone(audio, freq, dur, type, vol, when = 0) {
  const ctx = ensureCtx(audio);
  if (!ctx || audio.muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function unlockAudio(audio) {
  ensureCtx(audio);
}

export function playPickup(audio) {
  tone(audio, 660, 0.18, 'sine', 0.12);
  tone(audio, 990, 0.24, 'sine', 0.10, 0.09);
}

export function playStep(audio) {
  tone(audio, 190, 0.06, 'triangle', 0.03);
}

export function playMatch(audio) {
  const ctx = ensureCtx(audio);
  if (!ctx || audio.muted) return;
  const len = ctx.sampleRate * 0.25;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 1800;
  const gain = ctx.createGain();
  gain.gain.value = 0.12;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
  tone(audio, 880, 0.5, 'sine', 0.06, 0.12);
}

export function playHorn(audio) {
  tone(audio, 220, 1.4, 'sawtooth', 0.07);
  tone(audio, 277, 1.4, 'sawtooth', 0.05);
  tone(audio, 440, 0.9, 'sine', 0.08, 0.15);
  tone(audio, 660, 0.9, 'sine', 0.06, 0.5);
  tone(audio, 880, 1.2, 'sine', 0.06, 0.9);
}

export function playTalk(audio) {
  tone(audio, 520, 0.1, 'sine', 0.05);
  tone(audio, 640, 0.12, 'sine', 0.04, 0.08);
}

export function playUntie(audio) {
  // A low wooden creak as the mooring rope comes free.
  tone(audio, 180, 0.5, 'sawtooth', 0.05);
  tone(audio, 140, 0.6, 'sawtooth', 0.04, 0.12);
  tone(audio, 520, 0.2, 'sine', 0.05, 0.3);
}
