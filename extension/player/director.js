// Turns recorded scenes into placed dub lines, in order, several scenes at a time.
import { place, splitTake, trim } from './take.js';

const FATAL = /api key|per day|billing|permission|prepay|credits/i;

export class Director {
  #write;
  #speak;
  #keepBackground;
  #events;
  #scenes = [];
  #next = 0; // first scene not yet handed over
  #cursor = 0;
  #recent = [];
  #stopped = false;

  /**
   * write(samples, earlierLines) -> lines; speak(lines) -> 24 kHz samples: one take, or a list with a clip per line;
   * keepBackground(scene) makes the scene's sound without voices ready, never fails.
   * events: onLines({ placed, spoken }), onProblem(error, fatal)
   */
  constructor({ write, speak, keepBackground = async () => {} }, events) {
    this.#write = write;
    this.#speak = speak;
    this.#keepBackground = keepBackground;
    this.#events = events;
  }

  /** The replay may run up to this second. */
  readyUntil = 0;

  get waiting() {
    return this.#scenes.length - this.#next;
  }

  get done() {
    return this.#next;
  }

  async add(scene) {
    const entry = { scene, lines: [], pieces: [], ready: false };
    this.#scenes.push(entry);
    try {
      if (scene.loud && !this.#stopped) await this.#dub(entry);
    } catch (error) {
      entry.lines = [];
      const fatal = FATAL.test(error.message);
      if (!this.#stopped) this.#events.onProblem(error, fatal);
      this.#stopped ||= fatal;
    }
    scene.samples = null;
    entry.ready = true;
    this.#handOver();
  }

  async #dub(entry) {
    const { scene } = entry;
    const length = scene.end - scene.start;
    const background = this.#keepBackground(scene); // while the script is being written
    const lines = (await this.#write(scene.samples, this.#recent))
      .filter((line) => line.text?.trim())
      .map((line) => {
        const start = Math.min(Math.max(0, line.start), length);
        return { ...line, start, end: Math.min(Math.max(start + 0.3, line.end), length + 0.3) };
      })
      .sort((a, b) => a.start - b.start);
    if (!lines.length || this.#stopped) return;
    this.#recent = lines.slice(-4).map(({ gender, text }) => `${gender}: ${text}`);
    const spoken = await this.#speak(lines);
    entry.pieces = Array.isArray(spoken) ? spoken.map(trim) : splitTake(spoken, lines.map((line) => line.text));
    entry.lines = lines;
    await background;
  }

  #handOver() {
    while (this.#scenes[this.#next]?.ready) {
      const { scene, lines, pieces } = this.#scenes[this.#next];
      this.#scenes[this.#next++] = { ready: true };
      if (lines.length) {
        const { placed, cursor } = place(pieces, lines, scene, this.#cursor);
        this.#cursor = cursor;
        // The original stays low for as long as its speaker talks, even if the dub ends sooner.
        const spoken = lines.map((line) => ({ from: scene.start + line.start, to: scene.start + line.end }));
        this.#events.onLines({ placed, spoken });
      }
      this.readyUntil = scene.end;
    }
  }
}
