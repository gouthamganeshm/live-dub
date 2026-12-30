// Makes voiced lines fit the picture.

const RATE = 24000;
const FRAME = RATE / 50; // 20 ms
const QUIET = 0.006; // of the loudest moment, 44 dB below it: a word dies away long before it is over
const TAIL = 4 * FRAME; // kept after the last sound

const loudness = (samples) => {
  let sum = 0;
  for (const s of samples) sum += s * s;
  return Math.sqrt(sum / samples.length);
};

export function trim(samples) {
  let start = 0;
  let end = samples.length;
  let loudest = 0;
  for (let at = 0; at + FRAME <= samples.length; at += FRAME) loudest = Math.max(loudest, loudness(samples.subarray(at, at + FRAME)));
  const quiet = Math.max(2, loudest * QUIET);
  while (start + FRAME < end && loudness(samples.subarray(start, start + FRAME)) < quiet) start += FRAME;
  while (end - FRAME > start && loudness(samples.subarray(end - FRAME, end)) < quiet) end -= FRAME;
  return samples.subarray(Math.max(0, start - FRAME), Math.min(samples.length, end + TAIL));
}

/** Speeds speech up without raising its pitch (overlap-add with best-match search). */
export function speedUp(samples, rate) {
  const size = 720;
  const hop = size / 2;
  const reach = 240;
  if (rate <= 1.01 || samples.length < size * 3) return samples;
  const out = new Float32Array(Math.ceil(samples.length / rate) + size);
  let natural = 0; // where the previous piece would have continued
  let written = 0;
  for (let k = 0; ; k++) {
    const target = Math.round(k * hop * rate);
    let from = target;
    if (k > 0) {
      let top = -Infinity;
      for (let at = Math.max(0, target - reach); at <= target + reach && at + size < samples.length; at += 4) {
        let match = 0;
        for (let i = 0; i < hop; i += 4) match += samples[at + i] * samples[natural + i];
        if (match > top) [top, from] = [match, at];
      }
    }
    if (from + size >= samples.length) break;
    for (let i = 0; i < size; i++) {
      const fade = k === 0 && i < hop ? 1 : 0.5 - 0.5 * Math.cos((2 * Math.PI * (i + 0.5)) / size);
      out[k * hop + i] += samples[from + i] * fade;
    }
    written = k * hop + size;
    natural = from + hop;
    if (natural + hop >= samples.length) break;
  }
  return Int16Array.from(out.subarray(0, written), (v) => Math.max(-32768, Math.min(32767, v)));
}

const MAX_RATE = 1.1; // more sounds rushed, so a line may rather start a little late
const LATE = 1.2; // seconds; from here on it has to catch up
const CATCH_UP = 1.3;
const OVERLAP = 0.15; // a different speaker may cut in this much; more would cover the last word

/** Gives every piece a start time: with its original line, after the previous one, hurried if it must. */
export function place(pieces, lines, scene, cursor) {
  const placed = [];
  pieces.forEach((piece, i) => {
    const line = lines[i];
    const cutsIn = i > 0 && lines[i - 1].gender !== line.gender;
    const at = Math.max(cursor - (cutsIn ? OVERLAP : 0), scene.start + line.start);
    const next = i + 1 >= lines.length ? scene.end : scene.start + lines[i + 1].start;
    const room = Math.max(next - at, 0.3);
    const most = at - scene.start - line.start > LATE ? CATCH_UP : MAX_RATE;
    const samples = speedUp(piece, Math.min(most, piece.length / RATE / room));
    const end = at + samples.length / RATE;
    cursor = Math.max(cursor, end);
    placed.push({ at, end, samples, text: line.text });
  });
  return { placed, cursor };
}
