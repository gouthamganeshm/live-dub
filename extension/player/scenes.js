// Cuts the recorded sound into scenes, at a quiet moment where possible.
import { isSpeech } from '../offscreen/level.js';

const BLOCK_SEC = 0.1;
const FIRST = { min: 8, max: 14 }; // a short first scene gets the dub started sooner
const LATER = { min: 18, max: 28 };
const PAUSE_BLOCKS = 4;

const energy = (block) => block.reduce((sum, sample) => sum + sample * sample, 0);

export class SceneCutter {
  #blocks = [];
  #loud = false;
  #quietRun = 0;
  #start = 0; // in blocks
  #count = 0;

  /** Seconds recorded so far. */
  get length() {
    return (this.#start + this.#blocks.length) * BLOCK_SEC;
  }

  /** Add 100 ms of samples. Returns a finished scene or null. */
  push(block) {
    this.#blocks.push(block);
    const loud = isSpeech(block, 100);
    this.#loud ||= loud;
    this.#quietRun = loud ? 0 : this.#quietRun + 1;
    const seconds = this.#blocks.length * BLOCK_SEC;
    const { min, max } = this.#count === 0 ? FIRST : LATER;
    if (seconds >= min && this.#quietRun >= PAUSE_BLOCKS) return this.#cut(this.#blocks.length);
    if (seconds >= max) return this.#cut(this.#quietest(this.#blocks.length - 50));
    return null;
  }

  /** The source stopped: hand over whatever is left. */
  flush() {
    return this.#blocks.length ? this.#cut(this.#blocks.length) : null;
  }

  #quietest(from) {
    let best = from;
    for (let i = from; i < this.#blocks.length; i++) {
      if (energy(this.#blocks[i]) < energy(this.#blocks[best])) best = i;
    }
    return best + 1;
  }

  #cut(at) {
    const blocks = this.#blocks.splice(0, at);
    const samples = new Int16Array(blocks.reduce((sum, b) => sum + b.length, 0));
    let offset = 0;
    for (const block of blocks) {
      samples.set(block, offset);
      offset += block.length;
    }
    const start = this.#start * BLOCK_SEC;
    this.#start += at;
    const scene = { start, end: this.#start * BLOCK_SEC, samples, loud: this.#loud };
    this.#loud = this.#blocks.some((b) => isSpeech(b, 100));
    this.#quietRun = 0;
    this.#count++;
    return scene;
  }
}
