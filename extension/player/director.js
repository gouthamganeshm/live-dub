// Turns recorded scenes into placed dub lines, in order, several scenes at a time.
import { place, trim } from './take.js';

const FATAL = /not running|session has ended/i;

export class Director {
  #write;
  #speak;
  #events;
  #scenes = [];
  #next = 0; // first scene not yet handed over
  #cursor = 0;
  #recent = [];
  #stopped = false;

  /**
   * write(scene, earlierLines) -> lines; speak(lines) -> a 24 kHz clip per line.
   * events: onLines({ placed, spoken }), onProblem(error, fatal)
   */
  constructor({ write, speak }, events) {
    this.#write = write;
    this.#speak = speak;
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
    const lines = (await this.#write(scene, this.#recent))
      .filter((line) => line.text?.trim())
      .map((line) => {
        const start = Math.min(Math.max(0, line.start), length);
        return { ...line, start, end: Math.min(Math.max(start + 0.3, line.end), length + 0.3) };
      })
      .sort((a, b) => a.start - b.start);
    if (!lines.length || this.#stopped) return;
    this.#recent = lines.slice(-4).map(({ gender, text }) => `${gender}: ${text}`);
    entry.pieces = (await this.#speak(lines)).map(trim);
    entry.lines = lines;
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
