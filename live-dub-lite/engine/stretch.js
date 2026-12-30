// Gives speech another length or another height, gently enough that it stays the same person.
const RATE = 24000;
const FRAME = 240; // 10 ms
const [SIZE, HOP, REACH] = [720, 360, 240]; // samples
const REST = 0.08; // seconds; a pause between words is never shorter
const TAPS = 16;

/** Reads the samples `step` apart: 1.5 turns 24 kHz into 16 kHz, or makes a voice higher and quicker. */
export function resample(samples, step) {
  const edge = Math.min(1, 1 / step);
  const reach = Math.ceil(TAPS / edge);
  return Float32Array.from({ length: Math.floor(samples.length / step) }, (_, n) => {
    const at = n * step;
    const middle = Math.floor(at);
    let sum = 0;
    for (let i = Math.max(0, middle - reach + 1); i <= Math.min(samples.length - 1, middle + reach); i++) {
      const x = (i - at) * edge;
      const wave = Math.abs(x) < 1e-6 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
      sum += samples[i] * wave * (0.5 + 0.5 * Math.cos((Math.PI * x) / TAPS)) * edge;
    }
    return sum;
  });
}

/** The pauses between words: [from, to] in samples. */
function pauses(samples) {
  const levels = Array.from({ length: Math.floor(samples.length / FRAME) }, (_, n) => {
    let sum = 0;
    for (let i = n * FRAME; i < (n + 1) * FRAME; i++) sum += samples[i] ** 2;
    return sum;
  });
  const quiet = Math.max(...levels) * 10 ** -3.8;
  const found = [];
  let from = -1;
  levels.forEach((level, n) => {
    if (level < quiet && from < 0) from = n;
    if (level >= quiet && from >= 0) {
      if (from > 0) found.push([from * FRAME, n * FRAME]);
      from = -1;
    }
  });
  return found.filter(([a, b]) => b - a > REST * RATE);
}

/** Takes `count` samples out of the pauses, evenly, or as many as can be spared. */
function hurryPauses(samples, count) {
  const found = pauses(samples);
  const spare = found.map(([from, to]) => (to - from - REST * RATE) * 0.8);
  const all = spare.reduce((a, b) => a + b, 0);
  if (!all) return samples;
  const share = Math.min(1, count / all);
  const parts = [];
  let last = 0;
  found.forEach(([from, to], i) => {
    const middle = (from + to) / 2;
    const cut = Math.floor((spare[i] * share) / 2);
    parts.push(samples.subarray(last, Math.floor(middle) - cut));
    last = Math.floor(middle) + cut;
  });
  parts.push(samples.subarray(last));
  const out = new Float32Array(parts.reduce((sum, { length }) => sum + length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/** Quicker or slower by a factor, at the same height: overlapping pieces, each laid where it fits its neighbour best. */
export function pace(samples, factor) {
  if (Math.abs(factor - 1) < 0.015 || samples.length < 3 * SIZE) return samples;
  const out = new Float32Array(Math.ceil(samples.length / factor) + SIZE);
  let follows = 0; // where the piece before would have gone on
  let end = 0;
  for (let k = 0; ; k++) {
    const wanted = Math.round(k * HOP * factor);
    let from = wanted;
    if (k) {
      let best = -Infinity;
      for (let at = Math.max(0, wanted - REACH); at <= wanted + REACH && at + SIZE < samples.length; at += 2) {
        let [match, power] = [0, 1e-9];
        for (let i = 0; i < HOP; i += 3) {
          match += samples[at + i] * samples[follows + i];
          power += samples[at + i] ** 2;
        }
        const score = match / Math.sqrt(power);
        if (score > best) [best, from] = [score, at];
      }
    }
    if (from + SIZE >= samples.length) break;
    for (let i = 0; i < SIZE; i++) out[k * HOP + i] += samples[from + i] * (!k && i < HOP ? 1 : 0.5 - 0.5 * Math.cos((2 * Math.PI * (i + 0.5)) / SIZE));
    follows = from + HOP;
    end = k * HOP + HOP;
    if (follows + SIZE >= samples.length) break;
  }
  // The very end as it is, so that the last word dies away by itself.
  const rest = samples.subarray(follows);
  const all = new Float32Array(end + rest.length);
  all.set(out.subarray(0, end + HOP).slice(0, Math.min(end + HOP, all.length)));
  for (let i = 0; i < rest.length; i++) all[end + i] = i < HOP ? all[end + i] + rest[i] * (0.5 - 0.5 * Math.cos((Math.PI * (i + 0.5)) / HOP)) : rest[i];
  return all;
}

/** Speech of exactly about this many seconds. Pauses give way first, then all sounds by the same share. */
export function fit(samples, seconds) {
  const wanted = seconds * RATE;
  const shorter = samples.length > wanted ? hurryPauses(samples, samples.length - wanted) : samples;
  return pace(shorter, shorter.length / wanted);
}

/** The same speech in the same time, some half tones higher or deeper. */
export const lift = (samples, halfTones) => (Math.abs(halfTones) < 0.05 ? samples : pace(resample(samples, 2 ** (halfTones / 12)), 2 ** (-halfTones / 12)));
