// Plays the dub back to back in its own 24 kHz context, so blocks join without clicks.
import { isSpeech } from './level.js';

const RATE = 24000;
const FRAME = RATE / 10;
const BEHIND_SEC = 0.6;

export class DubPlayer {
  #context;
  #gain;
  #end = 0;
  #speechEnd = -1;
  #sources = new Set();

  constructor(context = new AudioContext({ sampleRate: RATE })) {
    this.#context = context;
    this.#gain = context.createGain();
    this.#gain.connect(context.destination);
  }

  set volume(value) {
    this.#gain.gain.value = value;
  }

  /** Seconds of dub waiting to be played. */
  get backlog() {
    return Math.max(0, this.#end - this.#context.currentTime);
  }

  /** True while the dub is speaking, with a short tail so gaps between words do not count. */
  get speaking() {
    return this.#context.currentTime < this.#speechEnd + 0.4;
  }

  push(bytes) {
    const samples = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 1);
    for (let i = 0; i < samples.length; i += FRAME) this.#schedule(samples.subarray(i, i + FRAME));
  }

  #schedule(samples) {
    const speech = isSpeech(samples);
    // The service sends silence between sentences. Skipping it is how a late dub catches up.
    if (!speech && this.backlog > BEHIND_SEC) return;
    const buffer = this.#context.createBuffer(1, samples.length, RATE);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) channel[i] = samples[i] / 32768;
    const source = this.#context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.#gain);
    // A small lead after a gap absorbs uneven delivery.
    const start = this.#end > this.#context.currentTime ? this.#end : this.#context.currentTime + 0.12;
    source.start(start);
    this.#end = start + buffer.duration;
    if (speech) this.#speechEnd = this.#end;
    this.#sources.add(source);
    source.onended = () => this.#sources.delete(source);
  }

  pause() {
    return this.#context.suspend();
  }

  resume() {
    return this.#context.resume();
  }

  clear() {
    for (const source of this.#sources) source.stop();
    this.#sources.clear();
    this.#end = 0;
    this.#speechEnd = -1;
  }
}
