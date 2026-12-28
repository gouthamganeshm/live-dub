// Replays the recorded original sound. Its position is the clock that the dub and the picture follow.
// Where a scene is dubbed it also has a second track: the same sound without voices.
// (A media recorder's own sound track lost about 4% of its length in tests, so we keep the samples.)
const RATE = 48000;
const BLOCK_SEC = 0.1;
const AHEAD = 0.5;
const KEEP_BLOCKS = 900;

export class ReplaySound {
  #context;
  #out;
  #backgroundOut;
  #blocks = []; // { stereo, background }
  #first = 0; // number of the oldest block kept
  #position = 0;
  #startedAt = null; // context time at which position 0 would have played
  #next = 0;
  #sources = new Set();

  constructor(context, out, backgroundOut) {
    this.#context = context;
    this.#out = out;
    this.#backgroundOut = backgroundOut;
  }

  push(stereo) {
    this.#blocks.push({ stereo, background: null });
  }

  /** The recorded samples between two times, both on a block edge. */
  between(start, end) {
    const blocks = this.#blocks.slice(this.#number(start), this.#number(end));
    const all = new Int16Array(blocks.reduce((sum, block) => sum + block.stereo.length, 0));
    let offset = 0;
    for (const { stereo } of blocks) {
      all.set(stereo, offset);
      offset += stereo.length;
    }
    return all;
  }

  /** Adds the voice-free version of what between(start, ...) returned. */
  addBackground(start, samples) {
    let offset = 0;
    for (let i = this.#number(start); offset < samples.length && i < this.#blocks.length; i++) {
      const block = this.#blocks[i];
      block.background = samples.subarray(offset, (offset += block.stereo.length));
    }
  }

  hasBackground(time) {
    return Boolean(this.#blocks[Math.floor(time / BLOCK_SEC) - this.#first]?.background);
  }

  #number(time) {
    return Math.max(0, Math.round(time / BLOCK_SEC) - this.#first);
  }

  get playing() {
    return this.#startedAt !== null;
  }

  get position() {
    if (!this.playing) return this.#position;
    return Math.max(this.#position, this.#context.currentTime - this.#startedAt);
  }

  get earliest() {
    return this.#first * BLOCK_SEC;
  }

  play(until) {
    if (this.playing) return;
    this.#startedAt = this.#context.currentTime + 0.05 - this.#position;
    this.#next = Math.floor(this.#position / BLOCK_SEC);
    this.update(until);
  }

  pause() {
    if (!this.playing) return;
    this.#position = this.position;
    this.#startedAt = null;
    for (const source of this.#sources) source.stop();
    this.#sources.clear();
  }

  seek(position) {
    const resume = this.playing;
    this.pause();
    this.#position = Math.max(this.earliest, position);
    if (resume) this.play();
  }

  /** Call often while playing: schedules the next blocks, none after `until`, and drops old ones. */
  update(until = Infinity) {
    const now = this.position;
    const limit = Math.min(now + AHEAD, until - BLOCK_SEC / 2);
    while (this.#next * BLOCK_SEC < limit && this.#next - this.#first < this.#blocks.length) {
      const { stereo, background } = this.#blocks[this.#next - this.#first];
      const at = this.#next++ * BLOCK_SEC;
      this.#schedule(stereo, at, this.#out);
      if (background) this.#schedule(background, at, this.#backgroundOut);
    }
    const old = Math.floor(now / BLOCK_SEC) - KEEP_BLOCKS - this.#first;
    if (old > 0) {
      this.#blocks.splice(0, old);
      this.#first += old;
    }
  }

  #schedule(stereo, at, out) {
    const frames = stereo.length / 2;
    const buffer = this.#context.createBuffer(2, frames, RATE);
    for (let c = 0; c < 2; c++) {
      const channel = buffer.getChannelData(c);
      for (let i = 0; i < frames; i++) channel[i] = stereo[2 * i + c] / 32768;
    }
    const source = this.#context.createBufferSource();
    source.buffer = buffer;
    source.connect(out);
    const when = this.#startedAt + at;
    const late = Math.max(0, this.#context.currentTime - when);
    if (late < buffer.duration) source.start(when + late, late);
    this.#sources.add(source);
    source.onended = () => this.#sources.delete(source);
  }
}
