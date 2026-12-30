// 48 kHz stereo -> 16 kHz mono, with a low-pass so high sounds do not fold into speech.
const TAPS = 48;
const kernel = Float32Array.from({ length: TAPS }, (_, i) => {
  const x = i - (TAPS - 1) / 2;
  const sinc = Math.sin((Math.PI * x) / 3.4) / (Math.PI * x);
  return sinc * (0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (TAPS - 1)));
});

export class Downmix {
  #tail = new Float32Array(TAPS);

  /** Interleaved stereo in, mono out at a third of the rate. Blocks join without clicks. */
  push(stereo) {
    const frames = stereo.length / 2;
    const mono = new Float32Array(TAPS + frames);
    mono.set(this.#tail);
    for (let i = 0; i < frames; i++) mono[TAPS + i] = (stereo[2 * i] + stereo[2 * i + 1]) / 2;
    this.#tail = mono.slice(frames);
    const out = new Int16Array(frames / 3);
    for (let i = 0; i < out.length; i++) {
      let sum = 0;
      for (let k = 0; k < TAPS; k++) sum += mono[i * 3 + k + 1] * kernel[k];
      out[i] = Math.max(-32768, Math.min(32767, sum));
    }
    return out;
  }
}
