// Dubs one scene: listens, tells the characters apart, writes the Kannada and says it the way the actors did.
import { heard, Cast } from './cast.js';
import { shorter } from './kannada.js';
import { join, mended, sentences, unfinished } from './lines.js';
import { colour, echo, ringing, side, tint, towards } from './room.js';
import { isPolite, isSpace, script } from './script.js';
import { RATE } from './speak.js';
import { fit, lift, resample } from './stretch.js';
import { follow, measure, moodOf, suits, toneOf } from './tone.js';

const IN = 48000;
const TAKES = 3; // ways of saying a line,
const KEEP = 2; // of which so many are listened to, and the best is kept
const FAST = 1.08; // the most a line may be hurried: every word is still clear
const HURRY = 1.22; // only when the next person would have to wait long,
const RUSH = 1.35; // and this when the dub is already seconds behind its actors
const SLOW = 1.08;
const BRIEF = 1; // seconds; a word or two needs its time
const LETTERS = 14; // said in a second
const GAP = 0.08; // seconds between two lines
const LATE = 0.9; // a line may start this much after its actor
const CUT_IN = 0.12;
const clamp = (x, low, high) => Math.min(high, Math.max(low, x));

/** 48 kHz -> 16 kHz, with a filter so that high sounds do not fold into speech. */
const TAPS = 48;
const kernel = Float32Array.from({ length: TAPS }, (_, i) => {
  const x = i - (TAPS - 1) / 2;
  return (Math.sin((Math.PI * x) / 3.3) / (Math.PI * x)) * (0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (TAPS - 1)));
});
function third([left, right]) {
  const mono = left.map((v, i) => (v + right[i]) / 2);
  return Float32Array.from({ length: Math.floor(mono.length / 3) }, (_, n) => {
    let sum = 0;
    for (let k = 0; k < TAPS; k++) sum += (mono[3 * n + 1 + k - TAPS / 2] ?? 0) * kernel[k];
    return sum;
  });
}

const strong = (samples) => {
  let top = 0.01;
  for (const s of samples) top = Math.max(top, Math.abs(s));
  return samples.map((s) => (s * 0.7) / top);
};

/** Gives every line its moment: with its actor, after the line before, and only as fast as it has to be. */
export function plan(lines, end, free = -Infinity) {
  lines.forEach((line, i) => {
    const before = lines[i - 1];
    const start = Math.max(line.start, free + (!before || before.who === line.who ? GAP : -CUT_IN));
    const next = lines[i + 1]?.start ?? end + 0.4;
    const said = line.end - line.start;
    const room = next + LATE * 0.5 - GAP - start;
    // As long as the actor took, if that is a natural pace; longer when nobody else is waiting.
    let seconds = clamp(said, line.natural / (line.natural < BRIEF ? 1.03 : FAST), line.natural * SLOW);
    if (seconds < line.natural) seconds = clamp(room, seconds, line.natural);
    const most = HURRY + (RUSH - HURRY) * clamp((start - line.start - LATE) / 1.5, 0, 1);
    if (seconds > room) seconds = clamp(room, line.natural / most, seconds);
    Object.assign(line, { at: start, seconds });
    free = Math.max(free, start + seconds);
  });
  return free;
}

/** The first half: from the sound of a scene to its script. Remembers the characters of a film. */
export class Writer {
  #films = new Map();
  #parts;

  /** parts: { listen, know, part, write, english } from the loaders. */
  constructor(parts) {
    this.#parts = parts;
  }

  #film(name) {
    if (!this.#films.has(name)) {
      this.#films.clear();
      this.#films.set(name, { cast: new Cast(), heard: [] });
    }
    return this.#films.get(name);
  }

  /**
   * stereo: a scene's sound, 48 kHz, 16 bit, left and right in turn. film: the same name for all scenes of one film.
   * last: nothing follows. again: a sentence goes on after this scene, so the next one has to start here (seconds), or null.
   * -> { background: the same without voices, again, lines: [{ start, end, text, original, gender, voice, shift, side, tone, colour, rings }] }
   * Everything from `voice` on tells the Speaker how the actor said it. tell(name): told before each step.
   */
  async scene(stereo, film, tell = () => {}, last = false) {
    const { listen, know, part, write, english } = this.#parts;
    const memory = this.#film(film);
    const channels = [0, 1].map((c) => Float32Array.from({ length: stereo.length / 2 }, (_, i) => stereo[2 * i + c] / 32768));
    const length = channels[0].length / IN;

    tell('apart');
    const { voice, rest } = await part(channels);
    const clean = third(voice);
    tell('listen');
    // The listener learned from real recordings: it hears the whole sound better than a voice taken out of it.
    const whole = third(channels);
    let words = mended((await listen(strong(whole))).filter((word) => /[\p{L}\d]/u.test(word.text)));
    const background = this.#background(channels, rest, voice, words);
    const again = last ? null : unfinished(words, length);
    if (again !== null) words = words.filter((word) => word.start < again);
    if (!words.length) return { background, again, lines: [] };

    tell('cast');
    const track = follow(clean);
    const toneAt = (from, to) => measure(track, from, to).middle;
    let lines = sentences(words, toneAt).map((line) => ({ ...line, ...heard(track, line) }));
    const mostly = clean.map((v, i) => 0.6 * v + 0.4 * whole[i]); // telling voices apart works better so, too
    for (const line of lines) line.print = await know(mostly.subarray(Math.floor(line.start * 16000), Math.ceil(line.end * 16000)));
    memory.cast.recognise(lines);
    lines = join(lines).map((line) => ({ ...line, ...heard(track, line) }));

    tell('write');
    memory.heard.push(...lines.map((line) => line.text));
    const kannada = await script(lines.map((line) => line.text), { write, english, before: memory.heard.slice(-lines.length - 12, -lines.length), polite: isPolite(memory.heard.slice(-40)), space: isSpace(memory.heard.slice(-40)) });
    lines.forEach((line, i) => (line.kannada = kannada[i]));
    lines = lines.filter((line) => /[ಅ-ಹ]/.test(line.kannada));

    const rings = ringing(track.levels);
    memory.rings = memory.rings === undefined ? rings : 0.6 * memory.rings + 0.4 * rings;
    return {
      background,
      again,
      lines: lines.map(({ start, end, kannada: text, text: original, who }) => {
        const now = colour(clean.subarray(Math.floor(start * 16000), Math.ceil(end * 16000)), 16000);
        if (now) who.colour = who.colour?.map((v, b) => 0.5 * v + 0.5 * now[b]) ?? now;
        return {
          start, end, text, original, gender: who.gender, voice: who.voice.name, shift: who.shift, side: side(voice, Math.floor(start * IN), Math.ceil(end * IN)), tone: toneOf(track, start, end, who),
          colour: end - start > 1.5 && now ? now : who.colour, // a short line says little about its sound
          rings: memory.rings,
        };
      }),
    };
  }

  /** Voices go only where words are replaced: a laugh, a sob or a song stays the actor's own. */
  #background(channels, rest, voice, words) {
    const out = new Int16Array(channels[0].length * 2);
    const fade = 0.06 * IN;
    const covered = new Float32Array(channels[0].length);
    let open = null;
    const close = () => {
      if (!open) return;
      const [from, to] = [Math.max(0, Math.floor((open.start - 0.12) * IN)), Math.min(covered.length, Math.ceil((open.end + 0.2) * IN))];
      for (let i = from; i < to; i++) covered[i] = Math.max(covered[i], Math.min(1, (i - from) / fade, (to - i) / fade));
    };
    for (const word of words) {
      if (open && word.start - open.end < 0.7) open.end = Math.max(open.end, word.end);
      else {
        close();
        open = { start: word.start, end: word.end };
      }
    }
    close();
    for (let c = 0; c < 2; c++) for (let i = 0; i < covered.length; i++) out[2 * i + c] = clamp(channels[c][i] - covered[i] * voice[c][i], -1, 1) * 32767;
    return out;
  }
}

/** The second half: says the lines of one scene the way the actors did. */
export class Speaker {
  #voice;
  #seed = 1;
  #film;
  #free = 0; // when the last line ends, in the film's time

  /** voice: from loadSpeaker. */
  constructor(voice) {
    this.#voice = voice;
  }

  /**
   * lines as Writer.scene gives them; the scene's start in the film and its length, in seconds. Scenes have to come in order.
   * -> [{ at, text, samples }]: when to say it, from the start of the scene; 24 kHz, 16 bit.
   */
  async say(lines, { start = 0, length, film }) {
    if (film !== this.#film) [this.#film, this.#free] = [film, 0];
    const said = [];
    for (const line of lines) said.push({ ...line, who: line.voice + line.shift, ...(await this.#rehearse(line)) });
    const free = this.#free - start;
    plan(said, length, free);
    // Too late to follow the actors: say it with fewer words, starting with the line that causes it.
    for (let i = 0; i < said.length; i++) {
      const late = said.slice(i).some((line) => line.at - line.start > LATE);
      const less = shorter(said[i].text);
      if (!late || said[i].seconds <= said[i].end - said[i].start || !less || less === said[i].text) continue;
      Object.assign(said[i], await this.#rehearse({ ...said[i], text: less }, true));
      plan(said, length, free);
    }
    if (said.length) this.#free = start + Math.max(...said.map((line) => line.at + line.seconds));
    for (const line of said) line.samples = this.#perform(line);
    return said.map(({ at, text, samples }) => ({ at, text, samples }));
  }

  /** Several ways of saying a line; the one that suits its actor best stays. quickly: with less choice. */
  async #rehearse({ text, voice, gender, original, tone, start, end }, quickly = false) {
    const usual = 0.25 + text.replace(/[^\u0C80-\u0CFF]/g, '').length / LETTERS;
    const wanted = clamp(end - start, usual * 0.75, usual * 1.2);
    // Much shorter or longer than its letters need: a word was lost or said twice.
    const length = (seconds) => -3 * Math.abs(Math.log(seconds / wanted)) - 6 * Math.max(0, Math.abs(Math.log(seconds / usual)) - 0.35);
    const ask = () => this.#voice.say(text, { voice, mood: moodOf(tone, gender, original), seeds: Array.from({ length: TAKES }, () => this.#seed++), suits: length, keep: quickly ? 1 : KEEP });
    let takes = await ask();
    if (!takes.length) takes = await ask();
    const scored = takes.map((samples) => ({ samples, score: length(samples.length / RATE) + (takes.length > 1 ? suits(follow(resample(samples, RATE / 16000)).tones, tone) : 0) }));
    const take = scored.sort((a, b) => b.score - a.score)[0]?.samples ?? new Float32Array(RATE / 10);
    return { text, take, natural: take.length / RATE };
  }

  #perform(line) {
    let samples = fit(lift(line.take, line.shift), line.seconds);
    samples = tint(samples, towards(colour(samples, RATE), line.colour));
    samples = echo(loud(samples, line.tone.level + 2), line.rings);
    return Int16Array.from(samples, (v) => clamp(v, -1, 1) * 32767);
  }
}

/** The same loudness as the actor (level: dB of the loud moments), without ever breaking up. */
function loud(samples, level) {
  const step = RATE / 80;
  const levels = Float32Array.from({ length: Math.floor(samples.length / step) }, (_, n) => {
    let sum = 0;
    for (let i = 0; i < 2 * step; i++) sum += (samples[n * step + i] ?? 0) ** 2;
    return 10 * Math.log10(sum / (2 * step) + 1e-10);
  }).sort();
  const now = levels[Math.floor(levels.length * 0.8)];
  const gain = 10 ** ((clamp(level, -34, -12) - now) / 20);
  return samples.map((v) => {
    const x = v * gain;
    const a = Math.abs(x);
    return a < 0.7 ? x : Math.sign(x) * (0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28));
  });
}
