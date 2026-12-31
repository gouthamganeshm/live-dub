// The actor's tone: how high, how lively and how strong a line was said. It is measured on the original and given to the Kannada line.
import { FFT, hann } from './fft.js';

const RATE = 16000;
export const PER_SEC = 80; // values a second, the same as the voice uses
const STEP = RATE / PER_SEC;
const SIZE = 1024; // room for 40 ms and the longest wave
const SPAN = 640; // samples looked at: 40 ms
const [LOW, HIGH] = [65, 520]; // Hz
const fft = new FFT(SIZE);
const window = hann(SPAN);

const evenness = (() => {
  // How much the window alone lowers the match at each distance.
  const re = new Float64Array(SIZE);
  re.set(window);
  const im = new Float64Array(SIZE);
  fft.forward(re, im);
  for (let i = 0; i < SIZE; i++) {
    re[i] = re[i] ** 2 + im[i] ** 2;
    im[i] = 0;
  }
  fft.inverse(re, im);
  return re.map((v) => v / re[0]);
})();

const inOrder = (values) => Float32Array.from(values).sort();
export const at = (sorted, share) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))];
const clamp = (x, low, high) => Math.min(high, Math.max(low, x));

/** 16 kHz sound -> 80 times a second its tone (half tones above 100 Hz, NaN where there is none) and level (dB). */
export function follow(samples) {
  const count = Math.floor(samples.length / STEP);
  const tones = new Float32Array(count).fill(NaN);
  const levels = new Float32Array(count);
  const re = new Float64Array(SIZE);
  const im = new Float64Array(SIZE);
  const [near, far] = [Math.floor(RATE / HIGH), Math.ceil(RATE / LOW)];
  for (let n = 0; n < count; n++) {
    const from = Math.round((n + 0.5) * STEP - SPAN / 2);
    re.fill(0);
    im.fill(0);
    let mean = 0;
    for (let i = 0; i < SPAN; i++) mean += (samples[from + i] ?? 0) / SPAN;
    let sum = 0;
    for (let i = 0; i < SPAN; i++) {
      const s = (samples[from + i] ?? 0) - mean;
      sum += s * s;
      re[i] = s * window[i];
    }
    levels[n] = 10 * Math.log10(sum / SPAN + 1e-10);
    if (levels[n] < -55) continue;
    fft.forward(re, im);
    // Only up to 1.2 kHz: hiss and s-sounds have no tone.
    for (let i = 0; i < SIZE; i++) {
      re[i] = Math.min(i, SIZE - i) < 77 ? re[i] ** 2 + im[i] ** 2 : 0;
      im[i] = 0;
    }
    fft.inverse(re, im);
    const match = (lag) => re[lag] / re[0] / evenness[lag];
    let top = 0;
    for (let lag = near; lag <= far; lag++) top = Math.max(top, match(lag));
    if (top < 0.55) continue;
    for (let lag = near + 1; lag < far; lag++) {
      const here = match(lag);
      if (here < 0.88 * top || here < match(lag - 1) || here < match(lag + 1)) continue;
      const [a, c] = [match(lag - 1), match(lag + 1)];
      const exact = lag + (a - c) / (2 * (a - 2 * here + c) || 1);
      tones[n] = 12 * Math.log2(RATE / exact / 100);
      break;
    }
  }
  // Single jumps are mistakes.
  const calm = tones.map((tone, n) => {
    if (Number.isNaN(tone)) return tone;
    const around = inOrder(tones.subarray(Math.max(0, n - 3), n + 4).filter((t) => !Number.isNaN(t)));
    return around.length < 3 ? NaN : at(around, 0.5);
  });
  return { tones: calm, levels };
}

/** The middle tone, the spread and the usual level of the voiced moments between two times. */
export function measure({ tones, levels }, start = 0, end = Infinity) {
  const [from, to] = [Math.floor(start * PER_SEC), Math.min(tones.length, Math.ceil(end * PER_SEC))];
  const here = tones.subarray(from, to);
  const loud = inOrder(levels.subarray(from, to));
  const level = loud.length ? at(loud, 0.8) : -60;
  const voiced = inOrder(here.filter((tone, i) => !Number.isNaN(tone) && levels[from + i] > level - 20));
  if (voiced.length < 6) return { middle: NaN, spread: NaN, level, voiced: voiced.length / Math.max(1, here.length) };
  return { middle: at(voiced, 0.5), spread: at(voiced, 0.9) - at(voiced, 0.1), level, voiced: voiced.length / here.length };
}

/** A curve without gaps, smoothed over about a third of a second, at `points` even places. */
function outline(values, points) {
  const known = [...values.keys()].filter((i) => !Number.isNaN(values[i]));
  if (known.length < 8) return null;
  const width = 0.16 * PER_SEC;
  return Float32Array.from({ length: points }, (_, p) => {
    const middle = ((p + 0.5) * values.length) / points;
    let [sum, weight] = [0, 1e-9];
    for (const i of known) {
      const w = Math.exp(-0.5 * ((i - middle) / width) ** 2) + 1e-6;
      sum += values[i] * w;
      weight += w;
    }
    return sum / weight;
  });
}

const POINTS = 48;

/**
 * The tone of one original line. usual: what is normal for this character { middle, level }.
 * -> { lift, spread, melody, level }: half tones, and dB, away from that normal.
 */
export function toneOf(voice, start, end, usual) {
  const { middle, spread, level, voiced } = measure(voice, start, end);
  const [from, to] = [Math.floor(start * PER_SEC), Math.ceil(end * PER_SEC)];
  const tones = voice.tones.slice(from, to).map((tone, i) => (voice.levels[from + i] > level - 25 ? tone : NaN));
  const melody = outline(tones, POINTS)?.map((tone) => clamp(tone - middle, -7, 7)) ?? null;
  return {
    lift: Number.isNaN(middle) || Number.isNaN(usual.middle) ? 0 : clamp(middle - usual.middle, -6, 9),
    push: clamp(level - usual.level, -12, 12),
    spread, middle, melody, level, voiced, alone: usual.alone,
  };
}

const CALM = { man: 2.5, woman: 13, child: 22 }; // how high people talk when nothing is the matter
const TENDER = /\b(honey|sweetheart|sweetie|darling|dear|baby|please|sorry|love you|don't cry|there, there)\b/i;

/** Is a line said calmly, or upset? People get higher and louder than they usually are, and than others are. */
export function moodOf({ lift, push, middle, alone }, gender, original = '') {
  // Somebody who talks alone gives a speech: high and loud, but not angry at anyone.
  const high = Number.isNaN(middle) ? 0 : Math.min((middle - CALM[gender]) / 6, alone ? 0.6 : 9);
  const heat = high + clamp(lift, -4, 4) / 5 + clamp(push, -5, 5) / 5 + (original.includes('!') ? 0.35 : 0) - (TENDER.test(original) ? 1 : 0);
  return heat > 1.2 ? 'loud' : 'calm';
}

/** How well the melody of a take suits the actor: how lively it is, and whether it ends up or down like the original. */
export function suits(tones, tone) {
  const voiced = [...tones.filter((t) => !Number.isNaN(t))];
  if (voiced.length < 8) return -1;
  const sorted = inOrder(voiced);
  const spread = Number.isNaN(tone.spread) ? 0 : Math.abs(at(sorted, 0.9) - at(sorted, 0.1) - tone.spread) / 12;
  const last = voiced.slice(-Math.ceil(voiced.length / 6));
  const end = last.reduce((a, b) => a + b, 0) / last.length - at(sorted, 0.5);
  const wanted = tone.melody ? tone.melody.slice(-POINTS / 6).reduce((a, b) => a + b, 0) / (POINTS / 6) : end;
  return -Math.min(1, spread) - Math.abs(end - wanted) / 12;
}
