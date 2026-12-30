// Records the tab's picture and replays it at the position of the sound.
// A picture that never changes sends no frames; the last one then simply stays on screen.
const MIME = 'video/webm;codecs=vp8';
const SOUND_DELAY = 0.15; // captured sound arrives this much later than the picture (measured)

export class ReplayPicture {
  #video;
  #track;
  #media = new MediaSource();
  #buffer = null;
  #queue = []; // { at?, data }
  #recorder = null;

  constructor(video, track) {
    this.#video = video;
    this.#track = track;
    video.muted = true;
    video.src = URL.createObjectURL(this.#media);
    this.#media.addEventListener('sourceopen', () => {
      this.#buffer = this.#media.addSourceBuffer(MIME);
      this.#buffer.addEventListener('updateend', () => this.#feed());
      this.#feed();
    }, { once: true });
  }

  /** Each recording is pinned to the sound's timeline where it starts, so errors cannot add up. */
  record(at) {
    if (this.#recorder) return;
    const recorder = new MediaRecorder(new MediaStream([this.#track]), { mimeType: MIME, videoBitsPerSecond: 6_000_000 });
    let first = true;
    let reading = Promise.resolve();
    recorder.ondataavailable = ({ data }) => {
      if (!data.size) return;
      const startsAt = first ? at : undefined;
      first = false;
      reading = reading.then(async () => {
        this.#queue.push({ at: startsAt, data: await data.arrayBuffer() });
        this.#feed();
      });
    };
    recorder.start(500);
    this.#recorder = recorder;
  }

  stop() {
    if (this.#recorder?.state === 'recording') this.#recorder.stop();
    this.#recorder = null;
  }

  #feed() {
    const buffer = this.#buffer;
    if (!buffer || buffer.updating) return;
    const now = this.#video.currentTime;
    if (buffer.buffered.length && now - buffer.buffered.start(0) > 120) {
      buffer.remove(buffer.buffered.start(0), now - 95);
    } else if (this.#queue.length) {
      const { at, data } = this.#queue.shift();
      if (at !== undefined) {
        buffer.abort();
        buffer.timestampOffset = at + SOUND_DELAY;
      }
      buffer.appendBuffer(data);
    }
  }

  follow(position, playing) {
    const video = this.#video;
    const { buffered } = video;
    let range = -1;
    for (let i = 0; i < buffered.length; i++) if (buffered.start(i) <= position + 0.2) range = i;
    if (range < 0) return;
    const target = Math.min(Math.max(position, buffered.start(range)), buffered.end(range) - 0.05);
    const off = video.currentTime - target;
    if (Math.abs(off) > 0.35 && !video.seeking) video.currentTime = target;
    video.playbackRate = Math.min(1.1, Math.max(0.9, 1 - off * 0.5));
    if (playing && video.paused) video.play().catch(() => {});
    if (!playing && !video.paused) video.pause();
  }
}
