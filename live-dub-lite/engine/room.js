// Puts the Kannada voice into the scene: as loud as the actor, through the same telephone or old film, in the same room.
import { FFT, hann } from './fft.js';
import { at, PER_SEC } from './tone.js';

const RATE = 24000;
const SIZE = 1024;
const HOP = 256;
const HALF = SIZE / 2 + 1;
const window = hann(SIZE);
const clamp = (x, low, high) => Math.min(high, Math.max(low, x));

// Bands a third of an octave wide, from 100 Hz to 11 kHz.
const EDGES = Array.from({ length: 21 }, (_, i) => 100 * 2 ** (i / 3));
const bandOf = (k, rate) => {
  const hz = (k * rate) / SIZE;
  return EDGES.findLastIndex((edge) => hz >= edge);
};

/** How strong speech is in each band, in dB, over its loud moments. */
export function colour(samples, rate) {
  const fft = new FFT(SIZE);
  const rows = [];
  for (let from = 0; from + SIZE <= samples.length; from += SIZE) {
    const re = Float64Array.from(window, (w, i) => w * samples[from + i]);
    const im = new Float64Array(SIZE);
    fft.forward(re, im);
    const row = new Float64Array(EDGES.length);
    const many = new Float64Array(EDGES.length);
    let sum = 0;
    for (let k = 1; k < HALF; k++) {
      const power = re[k] ** 2 + im[k] ** 2;
      sum += power;
      const b = bandOf(k, rate);
      if (b < 0) continue;
      row[b] += power;
      many[b]++;
    }
    rows.push({ sum, row: row.map((v, b) => v / (many[b] || 1)) });
  }
  const loud = at(Float32Array.from(rows, ({ sum }) => sum).sort(), 0.85) / 30;
  const used = rows.filter(({ sum }) => sum >= loud && sum > 1e-7);
  if (used.length < 8) return null;
  return EDGES.map((_, b) => 10 * Math.log10(used.reduce((sum, { row }) => sum + row[b], 0) / used.length + 1e-9));
}

/** The change that makes one colour sound like another: for each band, in dB. Small, so that the voice stays itself. */
export function towards(from, to, most = 9) {
  if (!from || !to) return null;
  const apart = to.map((v, b) => v - from[b]);
  const soft = apart.map((_, b) => {
    const near = apart.slice(Math.max(0, b - 1), b + 2);
    return near.reduce((a, c) => a + c, 0) / near.length;
  });
  // The middle of speech, 300 Hz to 3 kHz, sets the zero.
  const middle = soft.slice(5, 15).reduce((a, c) => a + c, 0) / 10;
  return soft.map((v, b) => clamp(0.8 * (v - middle), -2.5 * most, EDGES[b] > 5000 ? most / 3 : most));
}

/** Changes a voice's colour, band by band. */
export function tint(samples, change) {
  if (!change) return samples;
  const fft = new FFT(SIZE);
  const gains = Float64Array.from({ length: HALF }, (_, k) => {
    const x = clamp(Math.log2(Math.max(1, (k * RATE) / SIZE) / 100) * 3 - 0.5, 0, EDGES.length - 1);
    const j = Math.min(Math.floor(x), EDGES.length - 2);
    return 10 ** ((change[j] + (change[j + 1] - change[j]) * (x - j)) / 20);
  });
  const out = new Float32Array(samples.length);
  const [re, im] = [new Float64Array(SIZE), new Float64Array(SIZE)];
  for (let from = -SIZE + HOP; from < samples.length; from += HOP) {
    for (let i = 0; i < SIZE; i++) {
      re[i] = window[i] * (samples[from + i] ?? 0);
      im[i] = 0;
    }
    fft.forward(re, im);
    for (let k = 0; k < SIZE; k++) {
      const gain = gains[k < HALF ? k : SIZE - k];
      re[k] *= gain;
      im[k] *= gain;
    }
    fft.inverse(re, im);
    for (let i = Math.max(0, -from); i < SIZE && from + i < out.length; i++) out[from + i] += (re[i] * window[i]) / 1.5;
  }
  return out;
}

/** How long the room rings, in seconds for 60 dB, heard in the way the actor's words die away. 0 when it is dry or unclear. */
export function ringing(levels) {
  const falls = [];
  const reach = Math.round(0.1 * PER_SEC);
  for (let i = 2; i + reach < levels.length; i++) {
    if (levels[i] < levels[i - 1] || levels[i] < levels[i + 1] || levels[i] < -40) continue;
    // The straight part after a loud moment, with nothing said in it.
    let steady = true;
    for (let j = i + 1; j <= i + reach && steady; j++) steady = levels[j] <= levels[j - 1] + 0.3;
    const fall = levels[i + 2] - levels[i + reach];
    if (steady && fall > 6) falls.push(fall / ((reach - 2) / PER_SEC));
  }
  if (falls.length < 4) return 0;
  return clamp(60 / at(Float32Array.from(falls).sort(), 0.5), 0, 2);
}

let noise;
/** Adds a little of the room. */
export function echo(samples, seconds) {
  if (seconds < 0.35) return samples;
  const tail = Math.round(Math.min(seconds, 1.2) * 0.7 * RATE);
  let size = 2;
  while (size < samples.length + tail) size *= 2;
  noise ??= Float32Array.from({ length: RATE }, ((seed) => () => ((seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x3fffffff) - 1)(7));
  const fft = new FFT(size);
  const [re, im] = [new Float64Array(size), new Float64Array(size)];
  let low = 0;
  let power = 0;
  for (let i = 0; i < tail; i++) {
    low += 0.35 * (noise[i] - low); // walls swallow the high sounds first
    im[i] = low * 10 ** ((-3 * i) / RATE / seconds) * Math.min(1, i / (0.012 * RATE));
    power += im[i] ** 2;
  }
  const amount = clamp((seconds - 0.25) * 0.3, 0.03, 0.22) / Math.sqrt(power);
  re.set(samples);
  // The voice as the real part and the room as the imaginary one: one transform for both.
  fft.forward(re, im);
  const [pr, pi] = [new Float64Array(size), new Float64Array(size)];
  for (let k = 0; k < size; k++) {
    const m = (size - k) % size;
    const [ar, ai, br, bi] = [(re[k] + re[m]) / 2, (im[k] - im[m]) / 2, (im[k] + im[m]) / 2, (re[m] - re[k]) / 2];
    pr[k] = ar * br - ai * bi;
    pi[k] = ar * bi + ai * br;
  }
  fft.inverse(pr, pi);
  return Float32Array.from({ length: samples.length + tail }, (_, i) => (samples[i] ?? 0) + amount * pr[i]);
}

/** Where the actor stands: -1 is left, 1 is right. */
export function side([left, right], from, to) {
  let [l, r] = [1e-9, 1e-9];
  for (let i = Math.max(0, from); i < Math.min(left.length, to); i += 3) {
    l += left[i] ** 2;
    r += right[i] ** 2;
  }
  const lean = (Math.sqrt(r) - Math.sqrt(l)) / (Math.sqrt(r) + Math.sqrt(l));
  return Math.abs(lean) < 0.06 ? 0 : clamp(1.2 * lean, -0.8, 0.8);
}
