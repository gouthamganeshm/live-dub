import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSetup, connectGemini } from '../extension/translators/gemini.js';
import { timeLines, toPhrases, writeLines } from '../extension/translators/gemini-acted.js';
import { speakLines, checkReady } from '../extension/translators/omnivoice.js';
import { DubLink } from '../extension/offscreen/dub-link.js';
import { MediaState } from '../extension/offscreen/media-state.js';
import { Director } from '../extension/player/director.js';
import { Downmix } from '../extension/player/downmix.js';
import { ReplaySound } from '../extension/player/replay-sound.js';
import { SceneCutter } from '../extension/player/scenes.js';
import { place, speedUp, splitTake } from '../extension/player/take.js';
import { layOut, mix, wav } from '../scripts/audio.mjs';

const options = { apiKey: 'k', languageCode: 'kn' };

class FakeSocket {
  static last;
  readyState = 1;
  sent = [];
  constructor(url) {
    this.url = url;
    FakeSocket.last = this;
    queueMicrotask(() => this.onopen());
  }
  send(text) { this.sent.push(JSON.parse(text)); }
  close() {}
  receive(message) { this.onmessage({ data: new TextEncoder().encode(JSON.stringify(message)).buffer }); }
}

test('mirrors the speaker unless a preset voice is chosen', () => {
  assert.equal(buildSetup(options).setup.generationConfig.speechConfig, undefined);
  const preset = buildSetup({ ...options, voiceName: 'Kore' }).setup.generationConfig;
  assert.equal(preset.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName, 'Kore');
  assert.equal(preset.translationConfig.targetLanguageCode, 'kn');
});

test('session sends audio and reports dub audio and text', async () => {
  const got = { audio: [], text: '' };
  const pending = connectGemini({
    ...options,
    WebSocketImpl: FakeSocket,
    handlers: { onAudio: (b) => got.audio.push(...b), onDubText: (t) => (got.text += t) },
  });
  await Promise.resolve();
  const socket = FakeSocket.last;
  assert.ok(socket.sent[0].setup);
  socket.receive({ setupComplete: {} });
  const session = await pending;
  session.sendAudio(new Uint8Array([1, 2]));
  assert.equal(socket.sent[1].realtimeInput.audio.data, 'AQI=');
  socket.receive({
    serverContent: {
      outputTranscription: { text: 'ನಮಸ್ಕಾರ' },
      modelTurn: { parts: [{ inlineData: { data: 'AwQ=' } }] },
    },
  });
  assert.deepEqual(got, { audio: [3, 4], text: 'ನಮಸ್ಕಾರ' });
});

test('a refused session rejects with the server reason', async () => {
  const pending = connectGemini({ ...options, WebSocketImpl: FakeSocket });
  FakeSocket.last.onclose({ code: 1008, reason: 'bad key' });
  await assert.rejects(pending, /1008.*bad key/);
});

test('chunks that arrive early wait for the previous one', () => {
  const samples = new Int16Array(100).fill(500);
  const { track, speech } = layOut([{ atMs: 100, samples }, { atMs: 110, samples }], 1000);
  assert.deepEqual(speech.map((p) => p.start), [100, 200]);
  assert.equal(track.length, 300);
  assert.equal(track[99], 0);
});

test('silence sent by the service does not count as speech', () => {
  const { track, speech } = layOut([{ atMs: 0, samples: new Int16Array(1000) }], 1000);
  assert.equal(track.length, 1000);
  assert.deepEqual(speech, []);
});

test('original is ducked under the dub, then returns, without clipping wrap', () => {
  const rate = 1000;
  const original = new Int16Array(4000).fill(10000);
  const laid = layOut([{ atMs: 1000, samples: new Int16Array(1000).fill(32000) }], rate);
  const out = mix(original, laid, rate);
  assert.equal(out[500], 10000);
  assert.equal(out[1900], 32767);
  assert.equal(out[2200], 1500);
  assert.equal(out[3900], 10000);
});

test('wav header describes the data', () => {
  const file = wav(new Int16Array(10), 24000);
  assert.equal(file.length, 64);
  assert.equal(file.readUInt32LE(24), 24000);
  assert.equal(file.readUInt32LE(40), 20);
});

const tick = () => new Promise((resolve) => setImmediate(resolve));

function fakeLink() {
  const sessions = [];
  const log = { audio: [], status: [], fatal: null };
  const link = new DubLink(
    async (handlers) => {
      if (fakeLink.error) throw fakeLink.error;
      const session = { handlers, sent: [], closed: false, sendAudio: (b) => session.sent.push(b), close: () => (session.closed = true) };
      sessions.push(session);
      return session;
    },
    {
      onAudio: (b) => log.audio.push(b),
      onText: () => {},
      onStatus: (s) => log.status.push(s),
      onFatal: (e) => (log.fatal = e),
    },
  );
  return { link, sessions, log };
}

test('no session opens for silence; the first word is kept when speech starts', async () => {
  const { link, sessions } = fakeLink();
  const now = performance.now();
  for (let i = 0; i < 20; i++) link.push(`quiet${i}`, false, now);
  assert.equal(sessions.length, 0);
  link.push('word', true, now);
  await tick();
  assert.deepEqual(sessions[0].sent, ['quiet15', 'quiet16', 'quiet17', 'quiet18', 'quiet19', 'word']);
});

test('long silence closes the session', async () => {
  const { link, sessions, log } = fakeLink();
  const now = performance.now();
  link.push('a', true, now);
  await tick();
  link.push('b', false, now + 19_000);
  assert.equal(sessions[0].closed, false);
  link.push('c', false, now + 21_000);
  assert.equal(sessions[0].closed, true);
  assert.equal(log.status.at(-1), 'waiting');
});

test('after a seek, late audio from the old place is dropped', async () => {
  const { link, sessions, log } = fakeLink();
  link.push('a', true);
  await tick();
  link.close();
  sessions[0].handlers.onAudio('old');
  link.push('b', true);
  await tick();
  sessions[1].handlers.onAudio('new');
  assert.deepEqual(log.audio, ['new']);
});

test('a seek while connecting discards that connection', async () => {
  const { link, sessions } = fakeLink();
  link.push('a', true);
  link.close();
  await tick();
  assert.equal(sessions[0].closed, true);
});

test('hands over to a new session when the service says it is ending', async () => {
  const { link, sessions, log } = fakeLink();
  link.push('a', true);
  await tick();
  sessions[0].handlers.onGoAway('50s');
  await tick();
  link.push('b', true);
  assert.deepEqual(sessions.map((s) => s.sent), [['a'], ['b']]);
  sessions[0].handlers.onAudio('tail');
  assert.deepEqual(log.audio, ['tail']);
  link.close();
  assert.equal(sessions[0].closed, true);
});

test('a dropped connection is retried, a bad key is not', async () => {
  const { link, sessions, log } = fakeLink();
  const now = performance.now();
  link.push('a', true, now);
  await tick();
  sessions[0].handlers.onClose({ code: 1006, reason: '' });
  assert.equal(log.status.at(-1), 'reconnecting');
  link.push('b', true, now);
  assert.equal(sessions.length, 1);
  link.push('c', true, now + 5000);
  await tick();
  assert.deepEqual(sessions[1].sent, ['b', 'c']);

  fakeLink.error = new Error('API key not valid');
  const bad = fakeLink();
  bad.link.push('a', true);
  await tick();
  fakeLink.error = null;
  assert.match(bad.log.fatal.message, /API key/);
});

test('sound that continues after a pause hint means something is still playing', () => {
  const media = new MediaState();
  assert.equal(media.paused, false);
  media.hint(3, true);
  media.hint(0, false);
  assert.equal(media.paused, false);
  assert.equal(media.frameId, 3);
  media.hint(3, false);
  assert.equal(media.paused, true);
  for (let i = 0; i < 5; i++) media.heard(true);
  assert.equal(media.paused, false);
});

const block = (level) => new Int16Array(1600).fill(level);

test('scenes are cut at a pause, and at the quietest moment when there is none', () => {
  const cutter = new SceneCutter();
  const scenes = [];
  const feed = (n, level) => {
    for (let i = 0; i < n; i++) scenes.push(cutter.push(block(level)));
  };
  feed(110, 1000);
  feed(4, 0);
  let cut = scenes.filter(Boolean);
  assert.equal(cut.length, 1);
  assert.equal(cut[0].end.toFixed(1), '11.4');
  feed(250, 1000);
  feed(1, 300);
  feed(29, 1000);
  cut = scenes.filter(Boolean);
  assert.equal(cut.length, 2);
  assert.equal(cut[1].start, cut[0].end);
  assert.equal(cut[1].end.toFixed(1), '36.5');
  const last = cutter.flush();
  assert.equal(last.start, cut[1].end);
  assert.equal(last.samples.length, 29 * 1600);
  assert.equal(cutter.flush(), null);
});

const tone = (sec) => Int16Array.from({ length: sec * 24000 }, (_, i) => 8000 * Math.sin((2 * Math.PI * 200 * i) / 24000));
const join = (...parts) => Int16Array.from(parts.flatMap((p) => [...p]));
const gap = (sec) => new Int16Array(sec * 24000);

test('a take is split between lines, not at a breath inside one', () => {
  const take = join(tone(1), gap(0.12), tone(1), gap(0.5), tone(1), gap(0.5), tone(3));
  const pieces = splitTake(take, ['x'.repeat(20), 'x'.repeat(10), 'x'.repeat(30)]);
  assert.deepEqual(pieces.map((p) => Math.round(p.length / 24000)), [2, 1, 3]);
});

test('a take without enough pauses stays whole', () => {
  assert.equal(splitTake(tone(2), ['a', 'b']).length, 1);
});

test('speeding up shortens speech but keeps its pitch', () => {
  const fast = speedUp(tone(2), 1.25);
  assert.ok(Math.abs(fast.length / 24000 - 1.6) < 0.05);
  let crossings = 0;
  for (let i = 1; i < fast.length; i++) if (fast[i - 1] < 0 && fast[i] >= 0) crossings++;
  assert.ok(Math.abs(crossings / (fast.length / 24000) - 200) < 8);
});

test('a long line is hurried and pushes the next one back, never over it', () => {
  const lines = [{ start: 0, end: 2, text: 'a' }, { start: 2, end: 4, text: '<sigh> b' }];
  const { placed } = place([tone(4), tone(1)], lines, { start: 10, end: 20 }, 0);
  assert.equal(placed[0].at, 10);
  assert.ok(Math.abs(placed[0].end - (10 + 4 / 1.45)) < 0.1);
  assert.equal(placed[1].at, placed[0].end);
  assert.equal(placed[1].text, 'b');
});

test('scenes finish in order; a failed one is skipped and a used-up quota stops requests', async () => {
  const gates = [];
  const log = { lines: 0, problems: [] };
  const director = new Director(
    { write: () => new Promise((resolve, reject) => gates.push({ resolve, reject })), speak: async () => tone(1) },
    { onLines: () => log.lines++, onProblem: (e, fatal) => log.problems.push([e.message, fatal]) },
  );
  const scene = (start) => ({ start, end: start + 10, loud: true, samples: block(1) });
  const runs = [0, 10, 20].map((s) => director.add(scene(s)));
  const lines = [{ start: 0, end: 1, gender: 'male', text: 'a' }];
  gates[1].resolve(lines);
  await runs[1];
  assert.equal(director.readyUntil, 0);
  gates[0].reject(new Error('busy'));
  await runs[0];
  assert.equal(director.readyUntil, 20);
  assert.equal(log.lines, 1);
  gates[2].reject(new Error('limit: 10 requests per day'));
  await runs[2];
  await director.add(scene(30));
  assert.equal(gates.length, 3);
  assert.equal(director.readyUntil, 40);
  assert.deepEqual(log.problems.map((p) => p[1]), [false, true]);
});

test('downmix keeps speech, removes what 16 kHz cannot hold, and joins blocks smoothly', () => {
  const level = (hz) => {
    const mix = new Downmix();
    const out = [];
    for (let b = 0; b < 4; b++) {
      const stereo = new Int16Array(9600);
      for (let i = 0; i < 4800; i++) stereo[2 * i] = stereo[2 * i + 1] = 10000 * Math.sin((2 * Math.PI * hz * (b * 4800 + i)) / 48000);
      out.push(...mix.push(stereo));
    }
    assert.equal(out.length, 6400);
    return Math.max(...out.slice(1600).map(Math.abs));
  };
  assert.ok(Math.abs(level(1000) - 10000) < 500, `${level(1000)}`);
  assert.ok(level(12000) < 300, `${level(12000)}`);
});

test('line times come from the measured words, not from the writer', () => {
  const words = [['Fine!', 1, 1.4], ['I', 1.5, 1.6], ['am.', 1.6, 2], ['So', 3, 3.2], ['go', 3.8, 4]];
  const phrases = toPhrases(words.map(([text, start, end]) => ({ text, start, end })));
  assert.deepEqual(phrases.map((p) => p.text), ['Fine!', 'I am.', 'So', 'go']);
  const lines = timeLines([{ from: 1, to: 2, text: 'a' }, { from: 4, to: 4, text: 'b' }, { from: 9, to: 9, text: 'c' }], phrases);
  assert.deepEqual(lines, [{ text: 'a', start: 1, end: 2 }, { text: 'b', start: 3.8, end: 4 }]);
});

test('OmniVoice gets clean text, a voice, and an exact length only where a line would not fit', async (t) => {
  const asked = [];
  Uint8Array.fromBase64 ??= (text) => new Uint8Array(Buffer.from(text, 'base64'));
  const clip = Buffer.from(new Int16Array([5, -5]).buffer).toString('base64');
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    asked.push(JSON.parse(init.body));
    return Response.json({ clips: [clip, clip, clip] });
  });
  const lines = [
    { start: 0, end: 1, text: '<laugh> <sob> ಸರಿ', gender: 'male' },
    { start: 2, end: 3.5, text: 'x'.repeat(26), gender: 'female' },
    { start: 4, end: 5, text: 'x'.repeat(26), gender: 'male' },
  ];
  const clips = await speakLines({ lines, languageCode: 'kn' });
  const [first, fits, hurried] = asked[0].lines;
  assert.deepEqual(first, { text: '[laughter] ಸರಿ', language: 'kn', voice: 'kn-male', seconds: null });
  assert.equal(fits.seconds, null);
  assert.equal(hurried.seconds.toFixed(2), '1.43');
  assert.deepEqual([...clips[1]], [5, -5]);
});

test('says how to start OmniVoice when it is not running', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('refused'); });
  await assert.rejects(checkReady(), /npm run voice/);
});

test('a clip per line keeps each line at its own time', async () => {
  const got = [];
  const lines = [{ start: 1, end: 2, gender: 'male', text: 'a' }, { start: 5, end: 6, gender: 'male', text: 'b' }];
  const director = new Director(
    { write: async () => lines, speak: async () => [tone(0.5), tone(0.5)] },
    { onLines: ({ placed }) => got.push(...placed.map((p) => p.at)), onProblem: assert.fail },
  );
  await director.add({ start: 10, end: 20, loud: true, samples: block(1) });
  assert.deepEqual(got, [11, 15]);
});

test('a writer that is used up or overloaded is not asked again for the next scene', async (t) => {
  const asked = [];
  const line = { start: 0, end: 1, speaker: 'A', gender: 'male', text: 'ಸರಿ', style: 'calm' };
  t.mock.method(globalThis, 'fetch', async (url) => {
    asked.push(/models\/(.*):/.exec(url)[1]);
    if (asked.length === 1) return Response.json({ error: { message: 'Quota exceeded: requests per day' } }, { status: 429 });
    if (asked.length === 2) return Response.json({ error: { message: 'high demand' } }, { status: 503 });
    return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify([line]) }] } }] });
  });
  const ask = () => writeLines({ apiKey: 'k', wavBase64: '', language: 'Kannada' });
  assert.deepEqual(await ask(), [line]);
  await ask();
  assert.equal(new Set(asked).size, 3);
  assert.equal(asked[3], asked[2]);
});

test('a dubbed scene plays its voice-free track in exact step with the original', () => {
  const started = [];
  const context = {
    currentTime: 0,
    createBuffer: (channels, frames, rate) => ({ duration: frames / rate, data: new Float32Array(frames), getChannelData() { return this.data; } }),
    createBufferSource: () => ({
      connect(out) { this.out = out; },
      start(when) { started.push([this.out, +when.toFixed(3), Math.round(this.buffer.data[0] * 32768)]); },
      stop() {},
    }),
  };
  const sound = new ReplaySound(context, 'original', 'background');
  for (let i = 0; i < 6; i++) sound.push(new Int16Array(9600).fill(i + 1));
  const scene = sound.between(0.2, 0.4);
  assert.deepEqual([scene.length, scene[0], scene.at(-1)], [19200, 3, 4]);
  sound.addBackground(0.2, scene.map((v) => v * 10));
  assert.deepEqual([0.1, 0.2, 0.39, 0.4].map((t) => sound.hasBackground(t)), [false, true, true, false]);
  sound.play(0.4);
  const at = (out) => started.filter(([to]) => to === out).map(([, when, value]) => [when, value]);
  assert.deepEqual(at('original'), [[0.05, 1], [0.15, 2], [0.25, 3], [0.35, 4]]); // nothing after 0.4
  assert.deepEqual(at('background'), [[0.25, 30], [0.35, 40]]);
});

test('when a writer does not answer, the next one is asked and the first good script wins', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const asked = [];
  let dropped = false;
  t.mock.method(globalThis, 'fetch', (url, { signal }) => {
    asked.push(/models\/(.*):/.exec(url)[1]);
    if (asked.length > 1) return Promise.resolve(Response.json({ candidates: [{ content: { parts: [{ text: '[]' }] } }] }));
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(((dropped = true), signal.reason))));
  });
  const script = writeLines({ apiKey: 'k', wavBase64: '', language: 'Kannada', writers: ['silent', 'quick'] });
  await Promise.resolve();
  t.mock.timers.tick(10_000);
  assert.deepEqual(await script, []);
  assert.deepEqual(asked, ['silent', 'quick']);
  assert.ok(dropped);
});
