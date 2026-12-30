// The voice: Pocket TTS (Kyutai) as taught Kannada by Thanush Thankachan, CC BY 4.0.
// It hears a few seconds of a voice and goes on speaking in it, in the same mood. The voices it hears here belong to nobody: all were invented.
import { floats, open } from './ort.js';

export const RATE = 24000;
const PIECE = 0.08; // seconds of speech written at a time
const WIDTH = 1024;
const MEMORY = 12 * WIDTH; // what is remembered of each moment
const SOUND = 32; // numbers that describe one piece of speech
const FREEDOM = Math.sqrt(0.3);
const OVER = -4; // the model is this sure that the line is finished
const FEWEST = 6; // pieces
const MOST = 50; // text pieces at once; of more, words get lost
const AIR = 0.2; // seconds of silence around what is said
const PER_SECOND = 3; // text pieces said in a second, at the slowest

/** Even dice, the same every time for the same seed, as a bell curve. */
function dice(seed) {
  let a = seed >>> 0 || 1;
  const even = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(1 - even())) * Math.cos(2 * Math.PI * even()) * FREEDOM;
}

/** Cuts text into the pieces the model knows: always the most usual two neighbours are joined first. */
export function cutter(pieces) {
  const rank = new Map(pieces.map((piece, i) => [piece, i]));
  const word = (text) => {
    const parts = [...`▁${text}`];
    for (;;) {
      let [best, at] = [Infinity, -1];
      for (let i = 0; i + 1 < parts.length; i++) {
        const r = rank.get(parts[i] + parts[i + 1]) ?? Infinity;
        if (r < best) [best, at] = [r, i];
      }
      if (at < 0) return parts.map((part) => rank.get(part)).filter((number) => number !== undefined);
      parts.splice(at, 2, parts[at] + parts[at + 1]);
    }
  };
  return (text) => text.normalize('NFKC').split(/\s+/).filter(Boolean).flatMap(word);
}

/** A line in parts short enough to be said without losing words. */
export function breaths(text, cut) {
  const line = text.replace(/[^\u0C80-\u0CFF.,!?\s]/g, ' ').replace(/[,\s]+$/, '').trim();
  const whole = /[.!?]$/.test(line) ? line : `${line}.`;
  const out = [];
  for (const mark of [/(?<=[.!?])\s+/, /(?<=,)\s+/]) {
    const parts = out.length ? out.splice(0) : [whole];
    for (const part of parts) {
      if (cut(part).length <= MOST) out.push(part);
      else for (const piece of part.split(mark)) {
        const last = out.at(-1);
        if (last && parts.length === 1 && cut(`${last} ${piece}`).length <= MOST) out[out.length - 1] = `${last} ${piece}`;
        else out.push(piece);
      }
    }
  }
  return out;
}

/** The sound without the silence around it. */
export function trim(samples) {
  let top = 0;
  for (const s of samples) top = Math.max(top, Math.abs(s));
  const from = samples.findIndex((s) => Math.abs(s) > 0.02 * top);
  const to = samples.findLastIndex((s) => Math.abs(s) > 0.02 * top);
  if (from < 0) return samples.slice(0, 0);
  const out = samples.slice(Math.max(0, from - 0.02 * RATE), Math.min(samples.length, to + 0.06 * RATE));
  for (let i = 0; i < Math.min(120, out.length); i++) out[i] *= i / 120;
  return out;
}

/** step, sound: the two models. tables, tablesAt: the text pieces and what the model hears of each voice. */
export async function loadSpeaker({ step, sound, tables, tablesAt }) {
  const [stepModel, soundModel] = [await open(step), await open(sound)];
  const table = (name) => {
    const { type, shape, offset } = tablesAt.tables[name];
    const Kind = type === 'int8' ? Int8Array : Float32Array;
    return new Kind(tables.buffer.slice(tables.byteOffset + offset), 0, shape.reduce((a, b) => a * b, 1));
  };
  const cut = cutter(tablesAt.pieces);
  const [pieces, scale, voiceIn, voiceStart, speechStart] = ['pieces', 'piece_scale', 'voice_in', 'voice_start', 'speech_start'].map(table);
  const run = async (seen, past, rows, roll) =>
    stepModel.run({ seen: floats(seen, [rows, seen.length / rows / WIDTH, WIDTH]), past: floats(past, [past.length / rows / MEMORY, rows, MEMORY]), dice: floats(Float32Array.from({ length: rows * SOUND }, (_, i) => roll(Math.floor(i / SOUND))), [rows, SOUND]) });

  const known = new Map();
  /** What stays in the model's memory after it heard a voice. */
  async function hear(name) {
    if (!known.has(name)) {
      const heard = table(name);
      const count = heard.length / SOUND;
      const seen = new Float32Array((count + 1) * WIDTH);
      seen.set(voiceStart);
      for (let n = 0; n < count; n++)
        for (let c = 0; c < WIDTH; c++) {
          let sum = 0;
          for (let k = 0; k < SOUND; k++) sum += voiceIn[c * SOUND + k] * heard[n * SOUND + k];
          seen[(n + 1) * WIDTH + c] = sum;
        }
      known.set(name, (await run(seen, new Float32Array(0), 1, () => 0)).now.data);
    }
    return known.get(name);
  }

  /** Writes down one part of a line in several ways at once -> for each its pieces of sound, or null if it never came to an end. */
  async function write(text, name, seeds) {
    const numbers = cut(text);
    const rows = seeds.length;
    const rolls = seeds.map(dice);
    const voice = await hear(name);
    const seen = new Float32Array(numbers.length * WIDTH);
    numbers.forEach((number, n) => {
      for (let c = 0; c < WIDTH; c++) seen[n * WIDTH + c] = pieces[number * WIDTH + c] * scale[number];
    });
    const read = (await run(seen, voice, 1, () => 0)).now.data;
    const most = Math.ceil((numbers.length / PER_SECOND + 2) / PIECE);
    const before = (voice.length + read.length) / MEMORY;
    const memory = new Float32Array((before + most + 1) * rows * MEMORY);
    [voice, read].forEach((past, i) => {
      const from = i ? voice.length / MEMORY : 0;
      for (let n = 0; n < past.length / MEMORY; n++) for (let r = 0; r < rows; r++) memory.set(past.subarray(n * MEMORY, (n + 1) * MEMORY), ((from + n) * rows + r) * MEMORY);
    });
    const tail = (text.split(' ').length <= 4 ? 3 : 1) + 2;
    const written = seeds.map(() => []);
    const ends = seeds.map(() => Infinity);
    let next = Float32Array.from({ length: rows * WIDTH }, (_, i) => speechStart[i % WIDTH]);
    for (let n = 0; n < most && ends.some((end) => n < end); n++) {
      const out = await run(next, memory.subarray(0, (before + n) * rows * MEMORY), rows, (row) => rolls[row]());
      memory.set(out.now.data, (before + n) * rows * MEMORY);
      next = out.next.data;
      for (let r = 0; r < rows; r++) {
        if (n >= ends[r]) continue;
        if (ends[r] === Infinity && n >= FEWEST && out.end.data[r] > OVER) ends[r] = n + tail;
        written[r].push(out.piece.data.slice(r * SOUND, (r + 1) * SOUND));
      }
    }
    return written.map((list, r) => (ends[r] === Infinity ? null : list));
  }

  async function hearable(list) {
    const all = new Float32Array(list.length * SOUND);
    list.forEach((piece, n) => all.set(piece, n * SOUND));
    return (await soundModel.run({ pieces: floats(all, [1, list.length, SOUND]) })).wave.data;
  }

  /**
   * Says a line. voice: a name from tables.json, mood: 'calm' or 'loud'. It is written down in several ways, one for each seed;
   * suits(seconds) tells how good a length is, and the best `keep` of them are made into sound.
   * -> sounds, 24 kHz. Ways that went wrong are left out, so there may be none.
   */
  async function say(text, { voice, mood, seeds, suits = () => 0, keep = 1 }) {
    const name = `${voice}-${mood}` in tablesAt.tables ? `${voice}-${mood}` : `${voice}-calm`;
    const parts = [];
    for (const piece of breaths(text, cut)) parts.push(await write(piece, name, seeds));
    const ways = seeds.map((_, i) => parts.map((all) => all[i])).filter((lists) => lists.every(Boolean));
    const length = (lists) => lists.reduce((sum, list) => sum + list.length * PIECE - AIR, 0);
    ways.sort((a, b) => suits(length(b)) - suits(length(a)));
    const sounds = [];
    for (const lists of ways.slice(0, keep)) {
      const said = [];
      for (const list of lists) said.push(await hearable(list));
      const all = new Float32Array(said.reduce((sum, one) => sum + one.length, 0));
      let at = 0;
      for (const one of said) {
        all.set(one, at);
        at += one.length;
      }
      sounds.push(trim(all));
    }
    return sounds;
  }

  return { say };
}
