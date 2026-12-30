// Plays placed dub lines in step with the delayed video, through pauses and jumps.
const RATE = 24000;
const AHEAD = 0.5;
const KEEP = 90; // seconds of past lines kept for jumping back

export class DubTrack {
  #context;
  #out;
  #lines = [];
  #spoken = [];
  #playing = new Map(); // line -> source

  constructor(context) {
    this.#context = context;
    this.#out = context.createGain();
    this.#out.connect(context.destination);
  }

  set volume(value) {
    this.#out.gain.value = value;
  }

  add({ placed, spoken }) {
    for (const line of placed) {
      const buffer = this.#context.createBuffer(1, line.samples.length, RATE);
      buffer.copyToChannel(Float32Array.from(line.samples, (s) => s / 32768), 0);
      this.#lines.push({ at: line.at, end: line.end, text: line.text, side: line.side ?? 0, buffer });
    }
    this.#spoken.push(...spoken);
  }

  /** Call often while the video runs. Schedules what is due. */
  update(time) {
    this.#lines = this.#lines.filter((line) => line.end > time - KEEP);
    this.#spoken = this.#spoken.filter((span) => span.to > time - KEEP);
    for (const line of this.#lines) {
      if (this.#playing.has(line) || line.at > time + AHEAD || line.end <= time + 0.05) continue;
      const source = this.#context.createBufferSource();
      source.buffer = line.buffer;
      const side = this.#context.createStereoPanner(); // where the actor stands
      side.pan.value = line.side;
      source.connect(side).connect(this.#out);
      source.start(this.#context.currentTime + Math.max(0, line.at - time), Math.max(0, time - line.at));
      this.#playing.set(line, source);
    }
  }

  /** The video stopped or jumped: forget the schedule, update() rebuilds it. */
  stop() {
    for (const source of this.#playing.values()) source.stop();
    this.#playing.clear();
  }

  textAt(time) {
    return this.#lines.findLast((line) => line.at <= time && time < line.end + 0.3)?.text ?? '';
  }

  /** Should the original be low now? */
  covers(time) {
    return (
      this.#lines.some((line) => line.at - 0.15 <= time && time < line.end) ||
      this.#spoken.some((span) => span.from - 0.15 <= time && time < span.to)
    );
  }
}
