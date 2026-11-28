import { useSyncExternalStore } from 'react';

// Sound effects: the style switch (glass breaking, water) and a small click
// sound for every UI style. Everything is synthesised with the Web Audio API:
// no audio files to load.
// Browsers only allow sound after the visitor has interacted with the page,
// which is always true here because these play after a click.

const KEY = 'nc-sound';
let ctx = null;
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === 'off';
  } catch {
    return false;
  }
})();
const listeners = new Set();

export const setMuted = (value) => {
  muted = value;
  try {
    localStorage.setItem(KEY, value ? 'off' : 'on');
  } catch {
    // Not remembered in private mode.
  }
  listeners.forEach((l) => l());
};

export const useMuted = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => muted,
    () => false,
  );

const audio = () => {
  if (muted || typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
};

const rand = (min, max) => min + Math.random() * (max - min);

let noiseCache = null;
const noise = (c) => {
  if (noiseCache && noiseCache.sampleRate === c.sampleRate) return noiseCache;
  const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  noiseCache = buffer;
  return buffer;
};

// Filtered noise with an attack/decay envelope.
const burst = (c, out, { at, length, type, freq, q = 1, peak, attack = 0.004, sweepTo }) => {
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const filter = c.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(freq, at);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, at + length);
  filter.Q.value = q;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  src.connect(filter).connect(gain).connect(out);
  src.start(at, rand(0, 1));
  src.stop(at + length + 0.05);
};

// A short pitched ping (glass tinkle, water drip).
const ping = (c, out, { at, freq, endFreq, length, peak, type = 'sine', attack = 0.003 }) => {
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, at + length);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.05);
};

const master = (c, volume) => {
  const comp = c.createDynamicsCompressor();
  const gain = c.createGain();
  gain.gain.value = volume;
  gain.connect(comp).connect(c.destination);
  return gain;
};

// Glass under stress: a sharp tick and a short creak as the cracks run.
export const playGlassCrack = () => {
  const c = audio();
  if (!c) return;
  const out = master(c, 0.5);
  const t = c.currentTime;
  burst(c, out, { at: t, length: 0.06, type: 'highpass', freq: 3000, peak: 0.9, attack: 0.001 });
  ping(c, out, { at: t, freq: 5200, endFreq: 3800, length: 0.09, peak: 0.25, type: 'triangle' });
  for (let i = 0; i < 6; i += 1) {
    burst(c, out, { at: t + 0.05 + i * rand(0.04, 0.07), length: 0.03, type: 'bandpass', freq: rand(2500, 6000), q: 6, peak: rand(0.2, 0.45), attack: 0.001 });
  }
};

// The pane breaking: a bright crash, a low thud, then shards tinkling down.
export const playGlassShatter = () => {
  const c = audio();
  if (!c) return;
  const out = master(c, 0.55);
  const t = c.currentTime;
  burst(c, out, { at: t, length: 0.9, type: 'highpass', freq: 2200, peak: 1, attack: 0.002, sweepTo: 5000 });
  burst(c, out, { at: t, length: 0.35, type: 'bandpass', freq: 1400, q: 0.8, peak: 0.5, attack: 0.002 });
  ping(c, out, { at: t, freq: 120, endFreq: 45, length: 0.25, peak: 0.6 });
  for (let i = 0; i < 38; i += 1) {
    const at = t + rand(0.02, 1.25) ** 1.4;
    ping(c, out, { at, freq: rand(2600, 7600), length: rand(0.05, 0.28), peak: rand(0.04, 0.16), type: Math.random() > 0.5 ? 'sine' : 'triangle' });
    if (Math.random() > 0.55) burst(c, out, { at, length: 0.04, type: 'highpass', freq: 4000, peak: rand(0.08, 0.2), attack: 0.001 });
  }
};

// Water: a splash, bubbles and a short gurgle as it drains.
export const playWaterSplash = () => {
  const c = audio();
  if (!c) return;
  const out = master(c, 0.6);
  const t = c.currentTime;
  burst(c, out, { at: t, length: 0.7, type: 'lowpass', freq: 2400, peak: 0.8, attack: 0.01, sweepTo: 500 });
  burst(c, out, { at: t, length: 0.25, type: 'bandpass', freq: 1800, q: 1.2, peak: 0.5, attack: 0.004 });
  for (let i = 0; i < 14; i += 1) {
    const at = t + rand(0.05, 1.1);
    const f = rand(280, 700);
    ping(c, out, { at, freq: f, endFreq: f * rand(2.2, 3.2), length: rand(0.05, 0.11), peak: rand(0.15, 0.32) });
  }
  for (let i = 0; i < 6; i += 1) {
    const at = t + rand(0.3, 1.6);
    ping(c, out, { at, freq: rand(1300, 2200), endFreq: rand(600, 900), length: 0.12, peak: rand(0.08, 0.16) });
  }
};

export const playWaterDrain = () => {
  const c = audio();
  if (!c) return;
  const out = master(c, 0.45);
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 4;
  filter.frequency.value = 520;
  const lfo = c.createOscillator();
  lfo.frequency.value = 9;
  const depth = c.createGain();
  depth.gain.value = 320;
  lfo.connect(depth).connect(filter.frequency);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.7, t + 0.15);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
  src.connect(filter).connect(gain).connect(out);
  src.start(t);
  lfo.start(t);
  src.stop(t + 1.4);
  lfo.stop(t + 1.4);
};

// Click sounds: a tiny sound in the language of each UI style, played on every
// click or tap. Short, quiet and a little different each time, so it never
// sounds like one sample on repeat. `strong` is a click on a link or button.

let clickOut = null;
const clickBus = (c) => {
  if (clickOut && clickOut.context === c) return clickOut;
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 4;
  const gain = c.createGain();
  gain.gain.value = 0.55;
  gain.connect(comp).connect(c.destination);
  clickOut = gain;
  return gain;
};

const CHIME = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const CLICKS = {
  // Classic: a pencil tapping paper on a wooden desk.
  classic: (c, out, t, strong) => {
    const v = rand(0.94, 1.06);
    burst(c, out, { at: t, length: 0.03, type: 'bandpass', freq: 2600 * v, q: 2.5, peak: strong ? 0.5 : 0.35, attack: 0.001 });
    ping(c, out, { at: t, freq: (strong ? 1050 : 880) * v, endFreq: 560 * v, length: 0.07, peak: strong ? 0.22 : 0.15, type: 'triangle', attack: 0.001 });
  },
  // Glass: a fingertip on a pane, a bright "tink" that rings for a moment.
  glass: (c, out, t, strong) => {
    const f = rand(2700, 3400) * (strong ? 1.18 : 1);
    burst(c, out, { at: t, length: 0.014, type: 'highpass', freq: 5500, peak: 0.3, attack: 0.0005 });
    ping(c, out, { at: t, freq: f, length: 0.5, peak: 0.13, attack: 0.001 });
    ping(c, out, { at: t, freq: f + 5, length: 0.4, peak: 0.06, attack: 0.001 });
    ping(c, out, { at: t, freq: f * 2.36, length: 0.22, peak: 0.05, attack: 0.001 });
    ping(c, out, { at: t, freq: f * 4.1, length: 0.1, peak: 0.025, attack: 0.001 });
  },
  // Water: a soft plip, then a short run of bubbles, "bud-bud-bud": a big
  // low one first, each next one smaller and higher, popping as it rises.
  water: (c, out, t, strong) => {
    burst(c, out, { at: t, length: 0.07, type: 'lowpass', freq: 1300, peak: 0.1, attack: 0.002 });
    const count = Math.round(rand(3, strong ? 5.4 : 4.4));
    let at = t + 0.01;
    for (let i = 0; i < count; i += 1) {
      const f = rand(210, 330) * (1 + i * rand(0.12, 0.25));
      ping(c, out, { at, freq: f, endFreq: f * rand(2.1, 2.8), length: rand(0.06, 0.09), peak: 0.34 * (1 - i * 0.13), attack: 0.003 });
      at += rand(0.055, 0.095);
    }
  },
  // Soft: a muffled press into something padded.
  neu: (c, out, t, strong) => {
    const v = rand(0.95, 1.05);
    ping(c, out, { at: t, freq: 210 * v, endFreq: 120 * v, length: 0.1, peak: strong ? 0.4 : 0.3, attack: 0.006 });
    burst(c, out, { at: t, length: 0.06, type: 'lowpass', freq: 800, peak: 0.12, attack: 0.004 });
  },
  // Brutal: a hard, dry mechanical clack.
  brutal: (c, out, t, strong) => {
    burst(c, out, { at: t, length: 0.028, type: 'highpass', freq: 2200, peak: strong ? 0.6 : 0.45, attack: 0.0005 });
    ping(c, out, { at: t, freq: 1400 * rand(0.95, 1.05), endFreq: 900, length: 0.02, peak: 0.07, type: 'square', attack: 0.0005 });
    ping(c, out, { at: t, freq: 95, endFreq: 55, length: 0.06, peak: 0.35, attack: 0.001 });
  },
  // Aurora: two soft notes from a pentatonic scale, a small wind chime.
  aurora: (c, out, t, strong) => {
    const a = pick(CHIME);
    const peak = strong ? 0.08 : 0.06;
    ping(c, out, { at: t, freq: a, length: 0.9, peak, attack: 0.012 });
    ping(c, out, { at: t, freq: a * 1.003, length: 0.9, peak: peak / 2, attack: 0.012 });
    ping(c, out, { at: t + 0.05, freq: pick(CHIME) * 2, length: 0.6, peak: 0.03, attack: 0.012 });
  },
};

let lastClick = 0;
export const playClick = (theme, strong = false) => {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + 0.003;
  if (t - lastClick < 0.05) return;
  lastClick = t;
  (CLICKS[theme] ?? CLICKS.classic)(c, clickBus(c), t, strong);
};
