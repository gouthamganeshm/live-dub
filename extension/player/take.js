// Turns one voiced take of a scene into separate lines that fit the picture.

const RATE = 24000;
const FRAME = RATE / 50; // 20 ms
const QUIET = 200;

const loudness = (samples) => {
  let sum = 0;
  for (const s of samples) sum += s * s;
  return Math.sqrt(sum / samples.length);
};

function pauses(samples) {
  const found = [];
  let from = -1;
  const frames = Math.floor(samples.length / FRAME);
  for (let i = 0; i <= frames; i++) {
    const quiet = i < frames && loudness(samples.subarray(i * FRAME, (i + 1) * FRAME)) < QUIET;
    if (quiet && from < 0) from = i;
    if (!quiet && from >= 0) {
      if (i - from >= 5 && from > 0 && i < frames) found.push({ at: ((from + i) / 2) * FRAME, sec: (i - from) / 50 });
      from = -1;
    }
  }
  return found;
}

export function trim(samples) {
  let start = 0;
  let end = samples.length;
  while (start + FRAME < end && loudness(samples.subarray(start, start + FRAME)) < QUIET) start += FRAME;
  while (end - FRAME > start && loudness(samples.subarray(end - FRAME, end)) < QUIET) end -= FRAME;
  return samples.subarray(Math.max(0, start - FRAME), Math.min(samples.length, end + FRAME));
}

/**
 * Finds the pauses between lines: long ones, near where the text length says they should be.
 * Returns one piece per line, or a single piece when there are not enough pauses.
 */
export function splitTake(samples, texts) {
  const cuts = texts.length - 1;
  const found = pauses(samples);
  if (cuts === 0 || found.length < cuts) return [trim(samples)];

  const size = texts.map((text) => text.replace(/<[^>]*>/g, '').length + 4);
  const total = size.reduce((a, b) => a + b);
  let sum = 0;
  const expected = size.slice(0, -1).map((n) => ((sum += n) / total) * (samples.length / RATE));
  const cost = (cut, i) => Math.abs(found[i].at / RATE - expected[cut]) - 3 * Math.min(found[i].sec, 1);

  // best[i]: cheapest way to place cuts 0..cut with the last one at pause i
  let best = found.map((_, i) => ({ cost: cost(0, i), path: [i] }));
  for (let cut = 1; cut < cuts; cut++) {
    let cheapest = { cost: Infinity };
    best = found.map((_, i) => {
      const here = { cost: cheapest.cost + cost(cut, i), path: [...(cheapest.path ?? []), i] };
      if (best[i].cost < cheapest.cost) cheapest = best[i];
      return here;
    });
  }
  const { path } = best.reduce((a, b) => (b.cost < a.cost ? b : a));
  const edges = [0, ...path.map((i) => Math.round(found[i].at)), samples.length];
  return texts.map((_, i) => trim(samples.subarray(edges[i], edges[i + 1])));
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

const MAX_RATE = 1.45;
const OVERLAP = 0.4; // a different speaker may cut in this much, as people do

/** Gives every piece a start time: with its original line, after the previous one, hurried if it must. */
export function place(pieces, lines, scene, cursor) {
  const placed = [];
  const whole = pieces.length !== lines.length;
  pieces.forEach((piece, i) => {
    const line = lines[i];
    const cutsIn = i > 0 && !whole && lines[i - 1].gender !== line.gender;
    const at = Math.max(cursor - (cutsIn ? OVERLAP : 0), scene.start + line.start);
    const next = whole || i + 1 >= lines.length ? scene.end : scene.start + lines[i + 1].start;
    const room = Math.max(next - at, 0.3);
    const samples = speedUp(piece, Math.min(MAX_RATE, piece.length / RATE / room));
    const end = at + samples.length / RATE;
    cursor = Math.max(cursor, end);
    placed.push({ at, end, samples, text: whole ? '' : line.text.replace(/<[^>]*>/g, '').trim() });
  });
  return { placed, cursor };
}
