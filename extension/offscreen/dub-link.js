// Keeps a translation session open while there is something to translate.
// Handles start-up buffering, idle time, the 60-minute limit, seeks and network drops.

const IDLE_MS = 20_000; // close after this much silence: silence is billed too
const RETIRE_MS = 5_000; // an old session may finish its last sentence
const MAX_PENDING = 80; // blocks of 100 ms kept while connecting
const PRE_ROLL = 5; // blocks kept while idle, so the first word is not cut
const MAX_FAILURES = 5;

export class DubLink {
  #connect;
  #events;
  #session = null; // { live, api }
  #retired = new Set();
  #pending = [];
  #opening = false;
  #lastLoud = -Infinity;
  #failures = 0;
  #retryAt = 0;
  #epoch = 0;

  /** connect(handlers) -> Promise<session>; events: onAudio, onText, onStatus, onFatal */
  constructor(connect, events) {
    this.#connect = connect;
    this.#events = events;
  }

  /** Call for every 100 ms block of captured audio. */
  push(bytes, loud, now = performance.now()) {
    if (loud) this.#lastLoud = now;
    const active = now - this.#lastLoud < IDLE_MS;
    if (!active && this.#session) {
      this.close();
      this.#events.onStatus('waiting');
    }
    if (this.#session) return this.#session.api.sendAudio(bytes);

    this.#pending.push(bytes);
    const keep = active ? MAX_PENDING : PRE_ROLL;
    if (this.#pending.length > keep) this.#pending.splice(0, this.#pending.length - keep);
    if (active && !this.#opening && now >= this.#retryAt) this.#open();
  }

  /** Forget everything in flight, for example after a seek. */
  close() {
    this.#epoch++;
    this.#opening = false;
    this.#pending = [];
    this.#lastLoud = -Infinity;
    for (const entry of [this.#session, ...this.#retired]) this.#drop(entry);
    this.#session = null;
  }

  #drop(entry) {
    if (!entry) return;
    entry.live = false;
    entry.api.close();
    this.#retired.delete(entry);
  }

  async #open() {
    this.#opening = true;
    const epoch = this.#epoch;
    const entry = { live: true, api: null };
    if (!this.#session) this.#events.onStatus('connecting');
    try {
      entry.api = await this.#connect({
        onAudio: (bytes) => {
          this.#failures = 0;
          if (entry.live) this.#events.onAudio(bytes);
        },
        onDubText: (text) => entry.live && this.#events.onText(text),
        onGoAway: () => entry === this.#session && !this.#opening && this.#open(),
        onClose: (event) => {
          this.#retired.delete(entry);
          if (entry !== this.#session) return;
          this.#session = null;
          this.#failed(new Error(event.reason || `connection closed (${event.code})`));
        },
      });
    } catch (error) {
      if (epoch !== this.#epoch) return;
      this.#opening = false;
      return this.#failed(error);
    }
    if (epoch !== this.#epoch) return entry.api.close();

    this.#opening = false;
    const old = this.#session;
    this.#session = entry;
    if (old) {
      this.#retired.add(old);
      setTimeout(() => this.#drop(old), RETIRE_MS);
    }
    for (const bytes of this.#pending.splice(0)) entry.api.sendAudio(bytes);
    this.#events.onStatus('dubbing');
  }

  #failed(error) {
    this.#failures++;
    if (/api key|quota|billing|permission/i.test(error.message) || this.#failures >= MAX_FAILURES) {
      this.close();
      this.#events.onFatal(error);
      return;
    }
    this.#retryAt = performance.now() + 500 * 2 ** this.#failures;
    this.#events.onStatus('reconnecting');
  }
}
