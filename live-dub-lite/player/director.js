// Turns recorded scenes into placed dub lines, in order, several scenes at a time.
import { place } from './take.js';

const FATAL = /engine stopped|model file|did not start/i;

export class Director {
  #write;
  #speak;
  #events;
  #scenes = [];
  #next = 0; // first scene not yet handed over
  #cursor = 0;
  #stopped = false;

  /**
   * write(scene) -> lines; speak(lines, scene) -> when each is said and its sound.
   * events: onLines({ placed, spoken }), onProblem(error, fatal)
   */
  constructor({ write, speak }, events) {
    this.#write = write;
    this.#speak = speak;
    this.#events = events;
  }

  /** The replay may run up to this second. */
  readyUntil = 0;

  /** The longest a scene took so far, in seconds. */
  slowest = 0;

  get waiting() {
    return this.#scenes.length - this.#next;
  }

  get done() {
    return this.#next;
  }

  async add(scene) {
    const entry = { scene, lines: [], ready: false };
    this.#scenes.push(entry);
    const from = performance.now();
    try {
      if (scene.loud && !this.#stopped) await this.#dub(entry);
    } catch (error) {
      entry.lines = [];
      const fatal = FATAL.test(error.message);
      if (!this.#stopped) this.#events.onProblem(error, fatal);
      this.#stopped ||= fatal;
    }
    this.slowest = Math.max(this.slowest, (performance.now() - from) / 1000);
    scene.samples = null;
    entry.ready = true;
    this.#handOver();
  }

  async #dub(entry) {
    const { scene } = entry;
    const lines = await this.#write(scene);
    if (!lines.length || this.#stopped) return;
    const said = await this.#speak(lines, scene);
    entry.lines = lines.map((line, i) => ({ ...line, ...said[i] }));
  }

  #handOver() {
    while (this.#scenes[this.#next]?.ready) {
      const { scene, lines } = this.#scenes[this.#next];
      this.#scenes[this.#next++] = { ready: true };
      if (lines.length) {
        const { placed, cursor } = place(lines, scene, this.#cursor);
        this.#cursor = cursor;
        // The original stays low for as long as its speaker talks, even if the dub ends sooner.
        const spoken = lines.map((line) => ({ from: scene.start + line.start, to: scene.start + line.end }));
        this.#events.onLines({ placed, spoken });
      }
      this.readyUntil = scene.end;
    }
  }
}
