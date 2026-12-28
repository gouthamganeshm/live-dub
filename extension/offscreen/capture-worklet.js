// Groups captured audio into blocks of interleaved 16-bit samples. Default: 100 ms of 16 kHz mono.
class Capture extends AudioWorkletProcessor {
  constructor({ processorOptions: { frames = 1600, channels = 1 } = {} }) {
    super();
    this.channels = channels;
    this.size = frames * channels;
    this.block = new Int16Array(this.size);
    this.filled = 0;
  }

  process([input]) {
    for (let i = 0; i < 128; i++) {
      for (let c = 0; c < this.channels; c++) {
        const value = Math.max(-1, Math.min(1, input[c]?.[i] ?? 0));
        this.block[this.filled++] = value * 32767;
      }
      if (this.filled === this.size) {
        this.port.postMessage(this.block, [this.block.buffer]);
        this.block = new Int16Array(this.size);
        this.filled = 0;
      }
    }
    return true;
  }
}
registerProcessor('capture', Capture);
