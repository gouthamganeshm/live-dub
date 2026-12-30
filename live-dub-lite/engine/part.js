// Spleeter (Deezer, MIT): takes a scene's sound apart, into the voices and everything else.
// Music and effects can then stay as they are while the voices are replaced.
import { FFT, hann } from './fft.js';
import { floats, open } from './ort.js';

const SIZE = 4096;
const HOP = 1024;
const HALF = SIZE / 2 + 1;
const SEEN = 1024; // the models look at the lowest bins
const PIECE = 512; // frames at a time

export async function loadParter({ voices, others, graphics = false }) {
  const models = [await open(voices, { graphics }), await open(others, { graphics })];
  const fft = new FFT(SIZE);
  const window = hann(SIZE);

  /** One channel pair, 48 kHz -> { voice: [left, right], rest: [left, right] }. */
  return async (channels) => {
    const length = channels[0].length;
    const frames = Math.ceil(length / HOP) + 1;
    const pieces = Math.ceil(frames / PIECE);
    // Both channels in one transform: left as the real part, right as the imaginary one.
    const real = channels.map(() => new Float32Array(frames * HALF));
    const imaginary = channels.map(() => new Float32Array(frames * HALF));
    const seen = new Float32Array(2 * pieces * PIECE * SEEN);
    const [re, im] = [new Float64Array(SIZE), new Float64Array(SIZE)];
    for (let t = 0; t < frames; t++) {
      const from = t * HOP - SIZE / 2;
      for (let i = 0; i < SIZE; i++) {
        re[i] = (channels[0][from + i] ?? 0) * window[i];
        im[i] = (channels[1][from + i] ?? 0) * window[i];
      }
      fft.forward(re, im);
      for (let k = 0; k < HALF; k++) {
        const m = (SIZE - k) % SIZE;
        const parts = [[(re[k] + re[m]) / 2, (im[k] - im[m]) / 2], [(im[k] + im[m]) / 2, (re[m] - re[k]) / 2]];
        parts.forEach(([a, b], c) => {
          real[c][t * HALF + k] = a;
          imaginary[c][t * HALF + k] = b;
          if (k < SEEN) seen[(c * pieces * PIECE + t) * SEEN + k] = Math.hypot(a, b);
        });
      }
    }
    const [voice, rest] = [new Float32Array(seen.length), new Float32Array(seen.length)];
    for (let p = 0; p < pieces; p++) {
      const x = new Float32Array(2 * PIECE * SEEN);
      for (let c = 0; c < 2; c++) x.set(seen.subarray((c * pieces + p) * PIECE * SEEN, (c * pieces + p + 1) * PIECE * SEEN), c * PIECE * SEEN);
      for (const [n, out] of [voice, rest].entries()) {
        const { y } = await models[n].run({ x: floats(x, [2, 1, PIECE, SEEN]) });
        for (let c = 0; c < 2; c++) out.set(y.data.subarray(c * PIECE * SEEN, (c + 1) * PIECE * SEEN), (c * pieces + p) * PIECE * SEEN);
      }
    }
    const made = { voice: [0, 1].map(() => new Float32Array(length)), rest: [0, 1].map(() => new Float32Array(length)) };
    const share = new Float32Array(HALF);
    for (let c = 0; c < 2; c++) {
      for (let t = 0; t < frames; t++) {
        const row = (c * pieces * PIECE + t) * SEEN;
        let high = 0;
        for (let k = 0; k < SEEN; k++) {
          const [v, r] = [voice[row + k] ** 2, rest[row + k] ** 2];
          share[k] = (v + 1e-10) / (v + r + 2e-10);
          if (k >= SEEN - 256) high += share[k] / 256;
        }
        share.fill(high, SEEN); // above what the models see
        for (let k = 0; k < SIZE; k++) {
          const at = t * HALF + (k < HALF ? k : SIZE - k);
          re[k] = real[c][at] * share[k < HALF ? k : SIZE - k];
          im[k] = (k < HALF ? 1 : -1) * imaginary[c][at] * share[k < HALF ? k : SIZE - k];
        }
        fft.inverse(re, im);
        const from = t * HOP - SIZE / 2;
        for (let i = Math.max(0, -from); i < SIZE && from + i < length; i++) made.voice[c][from + i] += (re[i] * window[i]) / 1.5;
      }
      for (let i = 0; i < length; i++) made.rest[c][i] = channels[c][i] - made.voice[c][i];
    }
    return made;
  };
}
