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

/** Reads the track until it ends. give(block): 100 ms each. */
export async function capture(track, give) {
  const blocks = new Blocks(give);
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
    blocks.push(left, piece.numberOfChannels > 1 ? channel(1) : left, piece.sampleRate);
    piece.close();
  }
}
