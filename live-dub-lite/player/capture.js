// The tab's sound, exactly as it comes in. An AudioContext would run on a clock of its own and drop bits of it, heard as tiny clicks.

/** Groups sound of any rate into blocks of interleaved stereo, 48 kHz, 16 bit. give(block) */
export class Blocks {
  #block;
  #filled = 0;
  #at = 0; // where the next sample is taken, for sound that is not 48 kHz
  #before = [0, 0];

  constructor(give, { frames = 4800, rate = 48000 } = {}) {
    Object.assign(this, { give, rate, size: frames * 2 });
    this.#block = new Int16Array(this.size);
  }

  /** left, right: samples from -1 to 1. */
  push(left, right, rate) {
    if (rate === this.rate) {
      for (let i = 0; i < left.length; i++) this.#add(left[i], right[i]);
      return;
    }
    const step = rate / this.rate;
    for (; this.#at < left.length; this.#at += step) {
      const i = Math.floor(this.#at);
      const part = this.#at - i;
      const mid = (list, c) => (i ? list[i - 1] : this.#before[c]) * (1 - part) + list[i] * part;
      this.#add(mid(left, 0), mid(right, 1));
    }
    this.#at -= left.length;
    this.#before = [left.at(-1), right.at(-1)];
  }

  #add(left, right) {
    this.#block[this.#filled++] = Math.max(-1, Math.min(1, left)) * 32767;
    this.#block[this.#filled++] = Math.max(-1, Math.min(1, right)) * 32767;
    if (this.#filled < this.size) return;
    this.give(this.#block);
    this.#block = new Int16Array(this.size);
    this.#filled = 0;
  }
}

/**
 * Notices what a busy computer left out of the sound: pieces carry the time they were made at. Without this the sound would
 * run ahead of the picture, half a second in two minutes. at: microseconds. -> samples to put in before this piece.
 */
export class Gaps {
  #due = null; // when the next piece should have been made

  before(at, frames, rate) {
    const missing = this.#due === null ? 0 : ((at - this.#due) / 1e6) * rate;
    const fill = missing >= rate / 100 && missing <= rate ? Math.round(missing) : 0;
    // Too long to be a hiccup: the track was paused. A piece that comes early changes nothing.
    this.#due = (missing > rate || this.#due === null ? at : this.#due + (fill / rate) * 1e6) + (frames / rate) * 1e6;
    return fill;
  }
}

/** Bridges a gap with the sound before it, backwards, which has no jump at its start; a long one fades to silence. */
export const bridge = (before, frames) => Float32Array.from({ length: frames }, (_, i) => (before.at(-1 - (i % before.length)) ?? 0) * Math.max(0, 1 - i / Math.max(frames, 2400)));

/** Reads the track until it ends. give(block): 100 ms each. */
export async function capture(track, give) {
  const blocks = new Blocks(give);
  const gaps = new Gaps();
  let before = null;
  // Waits up to 10 s for a busy page before anything is lost: the sound comes in pieces of about 10 ms.
  const pieces = new MediaStreamTrackProcessor({ track, maxBufferSize: 1000 }).readable.getReader();
  for (;;) {
    const { value: piece, done } = await pieces.read();
    if (done) return;
    const channel = (planeIndex) => {
      const samples = new Float32Array(piece.numberOfFrames);
      piece.copyTo(samples, { planeIndex, format: 'f32-planar' });
      return samples;
    };
    const left = channel(0);
    const right = piece.numberOfChannels > 1 ? channel(1) : left;
    const missing = gaps.before(piece.timestamp, piece.numberOfFrames, piece.sampleRate);
    if (missing) blocks.push(bridge(before[0], missing), bridge(before[1], missing), piece.sampleRate);
    blocks.push(left, right, piece.sampleRate);
    before = [left, right];
    piece.close();
  }
}
