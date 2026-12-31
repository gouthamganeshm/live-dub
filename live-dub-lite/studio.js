// The dubbing studio: small open models that run in this browser. Nothing of what you watch leaves the computer.
import { download, missing } from './engine/models.js';

const cores = navigator.hardwareConcurrency || 4;
const shared = globalThis.crossOriginIsolated === true;
const threads = (most) => (shared ? Math.max(1, Math.min(most, Math.floor(cores / 2))) : 1);

/** A half of the engine, in a worker of its own. */
class Half {
  #worker = new Worker(new URL('./engine/worker.js', import.meta.url), { type: 'module' });
  #waiting = new Map();
  #count = 0;
  took = {}; // milliseconds, of the last job

  constructor() {
    this.#worker.onmessage = ({ data: { id, result, error, took } }) => {
      const { resolve, reject } = this.#waiting.get(id);
      this.#waiting.delete(id);
      this.took = took;
      if (error) reject(new Error(error));
      else resolve(result);
    };
    this.#worker.onerror = (event) => {
      for (const { reject } of this.#waiting.values()) reject(new Error(`The dubbing engine stopped: ${event.message || 'not enough memory'}. Close other tabs and start again.`));
      this.#waiting.clear();
    };
  }

  ask(job, moved = []) {
    return new Promise((resolve, reject) => {
      this.#waiting.set(++this.#count, { resolve, reject });
      this.#worker.postMessage({ id: this.#count, ...job }, moved);
    });
  }
}

let writer;
let speaker;
let ready;

/**
 * Downloads what is missing (only the first time) and starts the engine. tell(words): progress, for the user.
 * -> once the files are here; the engine goes on loading, and scenes wait for it.
 */
export async function prepare(tell) {
  if (!('Suspending' in WebAssembly)) throw new Error('Live Dub Lite needs Chrome 140 or newer. Update your browser and try again.');
  const items = await missing();
  if (items.length) {
    await download(items, (done, all) => tell(`Getting the voices and the translator, only this once: ${Math.floor((100 * done) / all)}% of ${Math.round(all / 1e6)} MB. After that, play the video from the beginning again.`));
  }
  writer = new Half();
  speaker = new Half();
  ready = Promise.all([writer.ask({ half: 'writer', threads: threads(4) }), speaker.ask({ half: 'speaker', threads: threads(4) })]);
  ready.catch(() => {});
}

/**
 * A scene's 48 kHz stereo sound -> its script, and the same sound without voices.
 * lines: [{ start, end, text, original, gender, side, … }] in seconds from the start of the scene; the rest is for speakLines.
 * film: the same for all scenes of one dub, so that everybody keeps their voice. last: nothing follows.
 * again: a sentence was not over; the next scene has to start here, in seconds from the start of this one. Or null.
 */
export async function prepareScene({ stereo, film, last = false }) {
  await ready;
  return writer.ask({ stereo, film, last }, [stereo.buffer]);
}

/** The lines of one scene, and where it is in the film -> [{ at, text, samples }]: when each is said, and its 24 kHz sound. */
export async function speakLines({ lines, start, length, film }) {
  await ready;
  return speaker.ask({ lines, start, length, film });
}

export const took = () => ({ ...writer?.took, speak: speaker?.took });
