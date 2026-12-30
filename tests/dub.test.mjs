import assert from 'node:assert/strict';
import test from 'node:test';
import { MediaState } from '../extension/player/media-state.js';
import { Director } from '../extension/player/director.js';
import { Downmix } from '../extension/player/downmix.js';
import { ReplaySound } from '../extension/player/replay-sound.js';
import { SceneCutter } from '../extension/player/scenes.js';
import { place, speedUp, trim } from '../extension/player/take.js';
import { checkReady, prepareScene, speakLines } from '../extension/studio.js';
import { layOut, mix, wav } from '../scripts/audio.mjs';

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

test('speeding up shortens speech but keeps its pitch', () => {
  const fast = speedUp(tone(2), 1.25);
  assert.ok(Math.abs(fast.length / 24000 - 1.6) < 0.05);
  let crossings = 0;
  for (let i = 1; i < fast.length; i++) if (fast[i - 1] < 0 && fast[i] >= 0) crossings++;
  assert.ok(Math.abs(crossings / (fast.length / 24000) - 200) < 8);
});

test('trimming takes the silence away, never the end of a word, however quiet the line is', () => {
  // Half a second of silence, then a word that dies away until 1.5 s, then silence.
  const word = (peak) => Int16Array.from({ length: 24000 * 2.5 }, (_, i) => {
    const t = i / 24000;
    const strength = t < 0.5 || t > 1.5 ? 0 : t < 1.2 ? 1 : 10 ** (-(t - 1.2) / 0.3 * 2);
    return peak * strength * Math.sin(2 * Math.PI * 200 * t);
  });
  for (const peak of [20000, 5000, 1500]) {
    const seconds = trim(word(peak)).length / 24000;
    assert.ok(seconds > 1 && seconds < 1.25, `${peak}: ${seconds}`);
  }
  assert.equal(trim(new Int16Array(24000)).length < 24000, true);
});

test('a long line is hurried and pushes the next one back, never over it', () => {
  const lines = [{ start: 0, end: 2, text: 'a' }, { start: 2, end: 4, text: 'b' }];
  const { placed } = place([tone(4), tone(1)], lines, { start: 10, end: 20 }, 0);
  assert.equal(placed[0].at, 10);
  assert.ok(Math.abs(placed[0].end - (10 + 4 / 1.1)) < 0.1); // never rushed, so the next one starts late
  assert.equal(placed[1].at, placed[0].end);
  assert.equal(placed[1].text, 'b');
});

test('scenes finish in order; a failed one is skipped and a stopped studio ends the requests', async () => {
  const gates = [];
  const log = { lines: 0, problems: [] };
  const director = new Director(
    { write: () => new Promise((resolve, reject) => gates.push({ resolve, reject })), speak: async () => [tone(1)] },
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
  gates[2].reject(new Error('the Colab session has ended'));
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

test('the voice gets the text, who speaks, and time enough to say every word to its end', async (t) => {
  const asked = [];
  Uint8Array.fromBase64 ??= (text) => new Uint8Array(Buffer.from(text, 'base64'));
  const clip = Buffer.from(new Int16Array([5, -5]).buffer).toString('base64');
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    asked.push(JSON.parse(init.body));
    return Response.json({ clips: [clip, clip, clip] });
  });
  const lines = [
    { start: 0, end: 1, text: 'ಸರಿ', voice: 'man1', tone: 1, level: -20 },
    { start: 2, end: 3.5, text: 'x'.repeat(26), gender: 'female' },
    { start: 4, end: 5, text: 'x'.repeat(26), gender: 'male' },
  ];
  const clips = await speakLines({ lines, languageCode: 'kn' });
  const [first, fits, hurried] = asked[0].lines;
  assert.deepEqual(first, { text: 'ಸರಿ', language: 'kn', voice: 'man1', tone: 1, level: -20, seconds: first.seconds });
  assert.ok(first.seconds > 0.8); // one short word: enough time to say it to its end
  assert.equal(fits.seconds.toFixed(2), '2.00');
  assert.equal(hurried.seconds.toFixed(2), '1.81'); // 2 s of text in 1 s of time: a little brisker, never rushed
  assert.deepEqual([...clips[1]], [5, -5]);
});

test('a laugh or a sigh goes to the voice with the line, and gets time of its own', async (t) => {
  let asked;
  Uint8Array.fromBase64 ??= (text) => new Uint8Array(Buffer.from(text, 'base64'));
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    asked = JSON.parse(init.body).lines;
    return Response.json({ clips: ['', ''] });
  });
  const line = { start: 0, end: 1.1, text: 'x'.repeat(13), gender: 'male' };
  await speakLines({ lines: [{ ...line, sound: 'sigh' }, { ...line, start: 3, end: 4.1, sound: null }], languageCode: 'kn' });
  assert.equal(asked[0].text, `[sigh] ${line.text}`);
  assert.equal(asked[0].seconds.toFixed(2), '1.81'); // it has 3 s, so nothing is hurried
  assert.equal(asked[1].text, line.text);
  await speakLines({ lines: [{ ...line, sound: 'sigh' }], languageCode: 'kn' });
  assert.equal(asked[0].seconds.toFixed(2), '1.51'); // hurried, never more than 1.15 times
});

test('says how to start the studio when it is not running', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('refused'); });
  await assert.rejects(checkReady(), /start\.bat/);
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

test('a scene comes back as its script and its sound without voices', async (t) => {
  Uint8Array.fromBase64 ??= (text) => new Uint8Array(Buffer.from(text, 'base64'));
  Uint8Array.prototype.toBase64 ??= function () { return Buffer.from(this).toString('base64'); };
  const lines = [{ start: 0, end: 1, gender: 'female', original: 'Fine.', text: 'ಸರಿ' }];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const { sound, language, earlier } = JSON.parse(init.body);
    assert.deepEqual([language, earlier], ['kn', ['male: ಏನು?']]);
    return Response.json({ sound, lines });
  });
  const got = await prepareScene({ stereo: new Int16Array([0, 1, 2, 3]).subarray(2), languageCode: 'kn', earlier: ['male: ಏನು?'] });
  assert.deepEqual([...got.background], [2, 3]);
  assert.deepEqual(got.lines, lines);
});
