// Who speaks: tells the characters of a film apart by their voices, and gives each a Kannada voice of their own.
import { FFT } from './fft.js';
import { open as goesOn } from './lines.js';
import { manly } from './manly.js';
import { floats, open } from './ort.js';
import { measure } from './tone.js';

const RATE = 16000;
const [SPAN, HOP, SIZE, BANDS] = [400, 160, 512, 80];
const SAME = 0.25; // this alike is the same person
const MAYBE = 0.18; // enough for a short line, or when the tone fits too
const SHORT = 1.2; // seconds; shorter lines say little about who speaks
const CHILD = 20; // half tones above 100 Hz: 317 Hz. Women reach it too when they shout, so a child has to speak for a while
const SURE = 3; // seconds
const CLEAR = 0.15; // of manly(): sure enough to give somebody another voice

// The invented voices and how high each speaks when it is calm.
export const VOICES = [
  { name: 'man1', gender: 'man', tone: -2.0 }, { name: 'man2', gender: 'man', tone: -0.3 }, { name: 'man3', gender: 'man', tone: 0.3 }, { name: 'man4', gender: 'man', tone: 1.0 }, { name: 'man5', gender: 'man', tone: 2.9 }, { name: 'man6', gender: 'man', tone: 3.0 }, { name: 'man7', gender: 'man', tone: 3.3 },
  { name: 'woman1', gender: 'woman', tone: 10.4 }, { name: 'woman2', gender: 'woman', tone: 14.9 }, { name: 'woman3', gender: 'woman', tone: 15.6 }, { name: 'woman4', gender: 'woman', tone: 17.2 }, { name: 'woman5', gender: 'woman', tone: 18.0 }, { name: 'woman6', gender: 'woman', tone: 20.4 },
  { name: 'child1', gender: 'child', tone: 23.5 },
];

const melAt = (hz) => 1127 * Math.log(1 + hz / 700);
const bands = (() => {
  const [low, high] = [melAt(20), melAt(RATE / 2)];
  const width = (high - low) / (BANDS + 1);
  return Array.from({ length: BANDS }, (_, b) => {
    const left = low + b * width;
    const weights = [];
    for (let k = 1; k < SIZE / 2; k++) {
      const m = melAt((k * RATE) / SIZE);
      const w = Math.min((m - left) / width, (left + 2 * width - m) / width);
      if (w > 0) weights.push([k, w]);
    }
    return weights;
  });
})();
const hamming = Float64Array.from({ length: SPAN }, (_, i) => 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (SPAN - 1)));

/** What the recogniser of voices looks at: 80 bands of loudness, a hundred times a second, without their average. */
export function picture(samples) {
  const fft = new FFT(SIZE);
  const count = Math.max(0, 1 + Math.floor((samples.length - SPAN) / HOP));
  const out = new Float32Array(count * BANDS);
  const [re, im] = [new Float64Array(SIZE), new Float64Array(SIZE)];
  for (let t = 0; t < count; t++) {
    let mean = 0;
    for (let i = 0; i < SPAN; i++) mean += samples[t * HOP + i] / SPAN;
    re.fill(0);
    im.fill(0);
    for (let i = 0; i < SPAN; i++) {
      const s = samples[t * HOP + i] - mean;
      re[i] = 32768 * (s - 0.97 * (samples[t * HOP + Math.max(0, i - 1)] - mean)) * hamming[i];
    }
    fft.forward(re, im);
    bands.forEach((weights, b) => {
      let sum = 0;
      for (const [k, w] of weights) sum += w * (re[k] ** 2 + im[k] ** 2);
      out[t * BANDS + b] = Math.log(Math.max(sum, 1.19e-7));
    });
  }
  for (let b = 0; b < BANDS; b++) {
    let mean = 0;
    for (let t = 0; t < count; t++) mean += out[t * BANDS + b] / count;
    for (let t = 0; t < count; t++) out[t * BANDS + b] -= mean;
  }
  return { data: out, count };
}

export const alike = (a, b) => {
  let [ab, aa, bb] = [0, 0, 0];
  for (let i = 0; i < a.length; i++) {
    ab += a[i] * b[i];
    aa += a[i] ** 2;
    bb += b[i] ** 2;
  }
  return ab / Math.sqrt(aa * bb || 1);
};

export async function loadRecogniser(model) {
  const session = await open(model);
  /** 16 kHz sound of one line -> 256 numbers that are much the same whenever this person speaks. */
  return async (samples) => {
    const { data, count } = picture(samples);
    if (count < 20) return null;
    const out = await session.run({ [session.inputNames[0]]: floats(data, [1, count, BANDS]) });
    const values = Float32Array.from(out[session.outputNames[0]].data);
    const size = Math.sqrt(values.reduce((sum, v) => sum + v * v, 0));
    return values.map((v) => v / size);
  };
}

/** Two more words of a sentence that had not ended come from the one who began it. -> who, or undefined */
function beginner(lines, line) {
  for (let i = lines.indexOf(line); i > 0; i--) {
    const [before, after] = [lines[i - 1], lines[i]];
    if (!before.words || !goesOn(before) || after.start - before.end > 2.1) return;
    if (before.who) return before.who;
  }
}

/** The characters of one film. They are remembered from scene to scene, so everybody keeps their voice. */
export class Cast {
  characters = [];

  /** lines: [{ start, end, print, middle }] of one scene; adds `who` to each. */
  recognise(lines) {
    // Long lines first: they say best who there is.
    const order = [...lines].sort((a, b) => b.end - b.start - (a.end - a.start));
    for (const line of order) {
      const seconds = line.end - line.start;
      const same = seconds < 1.5 && /^\p{Ll}/u.test(line.text) ? beginner(lines, line) : null;
      const scored = this.characters.map((who) => ({ who, score: this.#score(line, who) + (who === same ? 0.3 : 0) })).sort((a, b) => b.score - a.score);
      const [first] = scored;
      let who = first && first.score >= (seconds < SHORT ? MAYBE : SAME) ? first.who : null;
      if (!who && first && (!line.print || seconds < 0.8)) who = first.who;
      if (!who) {
        who = { print: new Float32Array(256), seconds: 0, tones: [], levels: [] };
        this.characters.push(who);
      }
      line.who = who;
      this.#learn(who, line, seconds);
    }
    this.#merge(lines);
    for (const line of lines) this.#give(line.who);
    const all = this.characters.reduce((sum, who) => sum + who.seconds, 0);
    for (const who of this.characters) who.alone = who.seconds > 0.8 * all;
  }

  #score(line, who) {
    const near = Number.isNaN(line.middle) || Number.isNaN(who.middle) ? 0 : Math.abs(line.middle - who.middle);
    const print = line.print && who.seconds ? alike(line.print, who.print) : 0.2;
    // Two words say little about who speaks; then how high they are said has to tell.
    const [free, cost] = line.end - line.start < SHORT ? [3, 0.05] : [6, 0.03];
    return print + (near < 2 ? 0.05 : near > free ? -cost * Math.min(near - free, 6) : 0);
  }

  #learn(who, line, seconds) {
    if (line.print) who.print = who.print.map((v, i) => v + line.print[i] * Math.min(seconds, 4));
    who.seconds += seconds;
    if (!Number.isNaN(line.middle)) who.tones.push([line.middle, seconds]);
    who.levels.push([line.level, seconds]);
    const usual = (list) => {
      const sorted = [...list].sort((a, b) => a[0] - b[0]);
      let half = sorted.reduce((sum, [, s]) => sum + s, 0) / 2;
      return sorted.find(([, s]) => (half -= s) <= 0)?.[0] ?? NaN;
    };
    who.middle = usual(who.tones);
    who.level = usual(who.levels);
  }

  /** Two characters that turn out to be the same person become one: the one who has a voice already, or spoke more. */
  #merge(lines) {
    for (let again = true; again; ) {
      again = false;
      for (const a of this.characters) {
        const b = this.characters.find((other) => other !== a && alike(a.print, other.print) >= SAME + 0.1 && !(Math.abs(a.middle - other.middle) > 6) && !(a.voice && other.voice));
        if (!b) continue;
        const [stays, goes] = a.voice || (!b.voice && a.seconds >= b.seconds) ? [a, b] : [b, a];
        stays.print = stays.print.map((v, i) => v + goes.print[i]);
        stays.seconds += goes.seconds;
        stays.tones.push(...goes.tones);
        stays.levels.push(...goes.levels);
        for (const line of lines) if (line.who === goes) line.who = stays;
        this.characters.splice(this.characters.indexOf(goes), 1);
        again = true;
        break;
      }
    }
  }

  #give(who) {
    const tone = Number.isNaN(who.middle) ? 5 : who.middle;
    const man = manly(who.print, who.middle, who.seconds);
    const gender = tone >= CHILD && who.seconds >= SURE && man < CLEAR ? 'child' : man > 0 ? 'man' : 'woman';
    // The first words can mislead. Better another voice after a few lines than a wrong one to the end.
    if (who.voice && (gender === who.gender || Math.abs(man) < CLEAR || who.gender === 'child' || gender === 'child' || who.seconds > 30)) return;
    who.gender = gender;
    who.voice = null;
    // A man who speaks up, to a hall say, is no lighter a voice for it: rather a fuller one.
    const calm = gender === 'man' && tone > 4 ? 4 - 0.45 * (tone - 4) : tone;
    const fits = VOICES.filter((voice) => voice.gender === who.gender);
    const taken = (voice) => this.characters.filter((other) => other.voice?.name === voice.name).length;
    const [voice] = fits.sort((a, b) => taken(a) - taken(b) || Math.abs(a.tone - calm) - Math.abs(b.tone - calm));
    who.shift = [0, 2, -2, 3.5][taken(voice) % 4]; // half tones: another character with the same voice sounds different
    who.voice = voice;
  }
}

export const heard = (track, line) => measure(track, line.start, line.end);
