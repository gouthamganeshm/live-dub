import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { Cast } from '../engine/cast.js';
import { plan } from '../engine/dub.js';
import { address, numberInWords, readable, shorter, spoken } from '../engine/kannada.js';
import { join, mended, sentences, unfinished } from '../engine/lines.js';
import { look, meant, RESPECTED, respectfully } from '../engine/phrasebook.js';
import { colour, echo, side, tint, towards } from '../engine/room.js';
import { isPolite, naming, script } from '../engine/script.js';
import { breaths, cutter, trim } from '../engine/speak.js';
import { fit, lift } from '../engine/stretch.js';
import { follow, measure, moodOf, toneOf } from '../engine/tone.js';
import { inKannada } from '../engine/write.js';
import { Blocks, bridge, Gaps } from '../player/capture.js';
import { place } from '../player/take.js';
import { LONGEST_SCENE, SceneCutter } from '../player/scenes.js';
import { sound, studio } from './kit.mjs';

/** A buzz with overtones, like a voice. */
const hum = (hz, seconds, rate = 16000, level = 0.1) => Float32Array.from({ length: seconds * rate }, (_, i) => [1, 2, 3, 4, 5].reduce((sum, n) => sum + (level / n) * Math.sin((2 * Math.PI * hz * n * i) / rate), 0));
const loudness = (samples) => 10 * Math.log10(samples.reduce((sum, v) => sum + v * v, 0) / samples.length);

test('written Kannada becomes what people say', () => {
  const pairs = {
    'ನಾನು ಅದರ ಬಗ್ಗೆ ಯೋಚಿಸುತ್ತಿದ್ದೇನೆ.': 'ನಾನ್ ಅದ್ರ ಬಗ್ಗೆ ಯೋಚ್ನೆ ಮಾಡ್ತಿದ್ದೀನಿ.',
    'ಅವನು ನಾಳೆ ಬರುವುದಿಲ್ಲವೆಂದು ಹೇಳಿದನು.': 'ಅವ್ನು ನಾಳೆ ಬರಲ್ಲ ಅಂತ ಹೇಳಿದ.',
    'ನನಗೆ ಸಹಾಯ ಮಾಡಲು ಸಾಧ್ಯವೇ?': 'ನಂಗೆ ಹೆಲ್ಪ್ ಮಾಡೋಕೆ ಆಗುತ್ತಾ?',
    'ಆಕೆ ನಿಮ್ಮೊಂದಿಗೆ ಮಾತನಾಡಲು ಬಯಸುವುದಿಲ್ಲ.': 'ಅವ್ಳಿಗೆ ನಿಮ್ ಜೊತೆ ಮಾತಾಡೋಕೆ ಇಷ್ಟ ಇಲ್ಲ.',
    'ಅವನು ಬರುತ್ತಾನೆಂದು ಗೊತ್ತು.': 'ಅವ್ನು ಬರ್ತಾನೆ ಅಂತ ಗೊತ್ತು.',
    'ಬೆಂಬಲ ನವೆಂಬರ್ ತನಕ.': 'ಬೆಂಬಲ ನವೆಂಬರ್ ತನಕ.',
    'ಕುತ್ತಿಗೆ ನೋವನ್ನು ತಡೆಯಲು ಸಾಧ್ಯವಿಲ್ಲ.': 'ಕುತ್ತಿಗೆ ನೋವನ್ನ ತಡೆಯೋಕೆ ಆಗಲ್ಲ.',
  };
  for (const [written, said] of Object.entries(pairs)) assert.equal(spoken(written), said);
});

test('numbers and foreign letters become words the voice can read', () => {
  assert.equal(numberInWords(350), 'ಮುನ್ನೂರ ಐವತ್ತು');
  assert.equal(numberInWords(125000), 'ಒಂದು ಲಕ್ಷದ ಇಪ್ಪತ್ತೈದು ಸಾವಿರ');
  assert.equal(spoken('10:30ಕ್ಕೆ ಬಾ.'), 'ಹತ್ತು ಮೂವತ್ತಕ್ಕೆ ಬಾ.');
  assert.equal(spoken('TV ನೋಡು.'), 'ಟಿ ವಿ ನೋಡು.');
  assert.equal(spoken('hello ಅಂದ.', new Map([['hello', 'ಹಲೋ']])), 'ಹಲೋ ಅಂದ.');
  assert.match(spoken('ಅವನಿಗೆ 45% ಸಿಕ್ಕಿತು “ok” ₹500 & 3.5!'), /^[ಀ-\u0CFF.,?! ]+$/);
});

test('friends say ನೀನು, strangers ನೀವು, and never both in one film', () => {
  assert.equal(address('ನೀವು ಎಲ್ಲಿಗೆ ಹೋಗುತ್ತಿದ್ದೀರಿ?', false), 'ನೀನು ಎಲ್ಲಿಗೆ ಹೋಗುತ್ತಿದ್ದೀಯ?');
  assert.equal(address('ನೀನು ಎಲ್ಲಿಗೆ ಹೋಗುತ್ತಿದ್ದೀಯ?', true), 'ನೀವು ಎಲ್ಲಿಗೆ ಹೋಗುತ್ತಿದ್ದೀರಿ?');
  assert.equal(address('ಬನ್ನಿ, ಅದನ್ನು ಮುಟ್ಟಬೇಡಿ!', false), 'ಬಾ, ಅದನ್ನು ಮುಟ್ಟಬೇಡ!');
  assert.equal(address('ಅವಳನ್ನು ಪ್ರೀತಿಸಿರಿ. ಶಾಂತವಾಗಿರಿ!', false), 'ಅವಳನ್ನು ಪ್ರೀತಿಸು. ಶಾಂತವಾಗಿರು!');
  assert.equal(isPolite(['Yes, sir.', 'Come in, please.']), true);
  assert.equal(isPolite([...Array(20).fill('We work hard.'), 'Congratulations to all of you.']), true);
  assert.equal(isPolite(['Where were you?', 'None of your business.']), false);
});

test('the phrasebook knows short lines, names and forms of address', () => {
  assert.equal(look('Are you kidding me?', false).said, 'ತಮಾಷೆ ಮಾಡ್ತಿದ್ಯಾ?');
  assert.equal(look('Are you kidding me?', true).said, 'ತಮಾಷೆ ಮಾಡ್ತಿದ್ದೀರಾ?');
  assert.equal(look('Thank you, sir.', true).said, 'ಥ್ಯಾಂಕ್ಸ್, ಸರ್.');
  assert.equal(look("I didn't mean to make you cry, Tom.", false).name, 'Tom');
  assert.equal(look('Whatever, Tom.', false).ask, 'Tom.');
  assert.equal(look('The train is late.', false).ask, 'The train is late.');
  assert.equal(meant("I've been calling you all morning."), "I've been phoning you all morning.");
});

test('only what the phrasebook does not know is translated, each sentence once', async () => {
  const asked = [];
  const write = async (lines) => {
    asked.push(...lines);
    return lines.map(() => 'ಅವನು ಬರುತ್ತಾನೆ.');
  };
  const out = await script(['Hello. He is coming.', 'He is coming.', 'Thanks!'], { write, polite: false });
  assert.deepEqual(asked, ['He is coming.']);
  assert.deepEqual(out, ['ಹಲೋ. ಅವ್ನು ಬರ್ತಾನೆ.', 'ಅವ್ನು ಬರ್ತಾನೆ.', 'ಥ್ಯಾಂಕ್ಸ್!']);
});

test('a line without enough time loses only what goes without saying', () => {
  assert.equal(shorter('ನಾನ್ ನಾಳೆ ಬರ್ತೀನಿ.'), 'ನಾಳೆ ಬರ್ತೀನಿ.');
  assert.equal(shorter('ಅವ್ನು ನಾಳೆ ಬರ್ತಾನೆ.'), 'ಅವ್ನು ನಾಳೆ ಬರ್ತಾನೆ.');
});

test('the translator’s letters become Kannada ones', () => {
  assert.equal(inKannada('नमस्कार , राम .'), 'ನಮಸ್ಕಾರ, ರಾಮ.');
});

const words = (text, start = 0, each = 0.3, gap = 0.05) => text.split(' ').map((word, i) => ({ text: word, start: start + i * (each + gap), end: start + i * (each + gap) + each }));

test('lines end with their sentence, at a pause, and where another voice answers', () => {
  const said = [...words('Where were you?'), ...words('At home with my mother', 2), ...words('all day long.', 5)];
  assert.deepEqual(sentences(said).map((line) => line.text), ['Where were you?', 'At home with my mother', 'all day long.']);
  const two = words('are you coming now no I will stay here', 0, 0.3, 0.2);
  assert.deepEqual(sentences(two, (from) => (from < 1.6 ? 14 : 2)).length, 2);
  assert.equal(sentences(words('one two three four five six seven eight nine ten and eleven twelve thirteen fourteen fifteen sixteen', 0, 0.6, 0.1)).length, 2);
});

test('one person’s short sentences are said in one breath, two people’s never', () => {
  const [a, b, c] = ['No.', 'I am not.', 'Yes.'].map((text, i) => ({ text, words: words(text, i), start: i, end: i + 0.8 }));
  assert.equal(join([{ ...a, who: 1 }, { ...b, who: 1 }, { ...c, who: 2 }]).length, 2);
});

test('a sentence said in pieces, or cut by the end of a scene, stays one sentence', () => {
  const say = (text, start) => text.split(' ').map((word, i) => ({ text: word, start: start + i * 0.3, end: start + i * 0.3 + 0.25 }));
  const one = (words) => join(sentences(words).map((line) => ({ ...line, who: 1 }))).map((line) => line.text);
  assert.deepEqual(one([...say("Roman's camera sees through the dust,", 0), ...say('showing an ocean of stars.', 3)]), ["Roman's camera sees through the dust, showing an ocean of stars."]);
  assert.deepEqual(one([...say('This image shows its power.', 0), ...say('And planet-finding promise.', 2.4)]), ['This image shows its power and planet-finding promise.']);
  assert.deepEqual(one([...say('He went home.', 0), ...say('And she stayed there with him.', 2)]).length, 2);
  assert.deepEqual(one([...say('All that is because he has got', 0), ...say('very fancy clothes.', 3.8)]), ['All that is because he has got very fancy clothes.']);
  assert.equal(unfinished([...say('It is dark here.', 0), ...say('The black hole called', 6)], 8), 5.7);
  assert.equal(unfinished([...say('It is dark here.', 0), ...say('That is all.', 6)], 8.5), null);
  assert.deepEqual(one(mended([...say('It is not one, not four.', 0), ...say('Put 28 of its pictures.', 2.2)])), ['It is not one, not four, but 28 of its pictures.']);
});

test('a man who speaks as high as a woman keeps a man\'s voice', async () => {
  const { manly, PRINT } = await import('../engine/manly.js');
  const man = Float32Array.from(PRINT, (v) => v / 127);
  const woman = man.map((v) => -v);
  assert.ok(manly(man, 14) > 0);
  assert.ok(manly(woman, 9) < 0);
  assert.ok(manly(new Float32Array(256), 1) > 0 && manly(new Float32Array(256), 15) < 0, 'without a print the height decides');
  const cast = new Cast();
  const lines = [{ start: 0, end: 5, print: man, middle: 14, level: -20, text: 'Friends.' }];
  cast.recognise(lines);
  assert.equal(lines[0].who.gender, 'man');
});

test('the last words of a sentence stay with the one who began it', () => {
  const print = (n, m = n, k = 0) => Float32Array.from({ length: 256 }, (_, i) => (i === n ? 1 - k : i === m ? k : 0));
  const words = (text) => text.split(' ').map((w) => ({ text: w }));
  const line = (text, start, end, p) => ({ text, words: words(text), start, end, print: p, middle: 2, level: -20 });
  const lines = [line('Not really from outside,', 0, 3, print(1)), line('but', 3.2, 3.3, null), line('from inside.', 4, 4.5, print(2, 1, 0.3))];
  const cast = new Cast();
  cast.recognise(lines);
  assert.equal(lines[2].who, lines[0].who);
});

test('characters are told apart, remembered, and get voices of their own', () => {
  const print = (n) => Float32Array.from({ length: 256 }, (_, i) => (i === n ? 1 : 0));
  const line = (n, start, middle) => ({ start, end: start + 2, print: print(n), middle, level: -20 });
  const cast = new Cast();
  const first = [line(1, 0, 3), line(2, 2, 12), line(3, 4, 4)];
  cast.recognise(first);
  assert.equal(new Set(first.map(({ who }) => who.voice.name)).size, 3);
  assert.deepEqual(first.map(({ who }) => who.gender), ['man', 'woman', 'man']);
  const later = [line(2, 0, 13), line(1, 2, 2)];
  cast.recognise(later);
  assert.equal(later[0].who, first[1].who);
  assert.equal(later[1].who, first[0].who);
  assert.equal(cast.characters.length, 3);
});

test('a line starts with its actor, keeps a natural pace, and hurries only when someone waits', () => {
  const lines = [{ start: 0, end: 2, natural: 2.1, who: 'a' }, { start: 5, end: 6, natural: 3, who: 'b' }, { start: 6.5, end: 7.5, natural: 1, who: 'a' }];
  plan(lines, 12);
  assert.equal(lines[0].at, 0);
  assert.equal(lines[0].seconds, 2.1);
  assert.equal(lines[1].at, 5);
  assert.ok(lines[1].seconds < 3 && lines[1].seconds >= 3 / 1.29);
  assert.ok(lines[2].at >= lines[1].at + lines[1].seconds - 0.121);
});

test('a scene that overruns pushes the next one back, not over it', () => {
  const clip = (at, seconds) => ({ at, text: 'x', side: 0, samples: new Int16Array(seconds * 24000) });
  const { placed, cursor } = place([clip(0, 1), clip(3, 1)], { start: 10, end: 20 }, 10.5);
  assert.deepEqual(placed.map(({ at }) => at), [10.55, 13]);
  assert.equal(cursor, 14);
});

test('not one sample of the tab is lost, whatever pieces it comes in', () => {
  const got = [];
  const blocks = new Blocks((block) => got.push(...block), { frames: 100 });
  const ramp = Float32Array.from({ length: 1000 }, (_, i) => i / 1000);
  for (let i = 0; i < 1000; i += 37) blocks.push(ramp.slice(i, i + 37), ramp.slice(i, i + 37).map((v) => -v), 48000);
  assert.equal(got.length, 2000);
  assert.ok(ramp.every((v, i) => Math.abs(got[2 * i] - v * 32767) <= 1 && Math.abs(got[2 * i + 1] + v * 32767) <= 1));

  const slow = [];
  const other = new Blocks((block) => slow.push(...block), { frames: 100 });
  for (let i = 0; i < 900; i += 45) other.push(ramp.slice(i, i + 45), ramp.slice(i, i + 45), 24000);
  assert.equal(slow.length, 3600);
  assert.ok(slow.every((v, i) => !i || i % 2 || (v - slow[i - 2] >= 0 && v - slow[i - 2] < 33)), 'no jumps where two pieces meet');
});

test('what a busy computer leaves out is put back, so the picture stays with the sound', () => {
  const gaps = new Gaps();
  const at = (ms) => gaps.before(ms * 1000, 480, 48000);
  assert.deepEqual([0, 10, 20].map(at), [0, 0, 0]);
  assert.equal(at(50), 960); // two pieces of 10 ms are gone
  assert.deepEqual([60, 73, 80, 87, 100].map(at), [0, 0, 0, 0, 0]); // a little early or late is nothing
  assert.equal(at(9000), 0); // a pause, not a hiccup
  assert.equal(at(9010), 0);
  const filled = bridge(Float32Array.from([0.1, 0.2, 0.3]), 6);
  assert.ok(Math.abs(filled[0] - 0.3) < 1e-6 && filled.length === 6 && filled.every((v) => Math.abs(v) <= 0.3001));
});

test('scenes stay short, so the dub is never far behind', () => {
  const cutter = new SceneCutter();
  const found = [];
  for (let i = 0; i < 600; i++) {
    const scene = cutter.push(new Int16Array(1600).fill(2000));
    if (scene) found.push(scene.end - scene.start);
  }
  assert.ok(found.length >= 3 && found.every((seconds) => seconds <= LONGEST_SCENE + 0.01));
});

test('tone and level are heard right', () => {
  const { middle, level } = measure(follow(hum(200, 1)));
  assert.ok(Math.abs(middle - 12) < 0.3, `${middle}`);
  assert.ok(Math.abs(level - loudness(hum(200, 1))) < 1);
  assert.ok(Number.isNaN(measure(follow(new Float32Array(16000))).middle));
});

test('an actor who gets higher and louder is upset, a tender one is not', () => {
  const track = follow(Float32Array.from([...hum(150, 1, 16000, 0.05), ...hum(260, 1, 16000, 0.3)]));
  const usual = measure(track, 0, 1);
  assert.equal(moodOf(toneOf(track, 0, 1, usual), 'man', 'I see.'), 'calm');
  assert.equal(moodOf(toneOf(track, 1, 2, usual), 'man', 'Get out!'), 'loud');
  assert.equal(moodOf({ lift: 2, push: 0, middle: 19 }, 'woman', 'Oh, honey, please.'), 'calm');
  assert.equal(moodOf({ lift: 0, push: 0, middle: NaN }, 'child'), 'calm');
});

test('text is cut into the pieces the voice knows, and long lines into breaths', () => {
  const cut = cutter(['ನು', '▁ನೀ', 'ನೀ', '▁', 'ನ', 'ೀ', 'ು', '.', '▁ಬಾ', 'ಬ', 'ಾ', 'ಬಾ']);
  assert.deepEqual(cut('ನೀನು ಬಾ.'), [1, 0, 8, 7]);
  const letters = (text) => [...text];
  assert.deepEqual(breaths('ಬಾ, hello', letters), ['ಬಾ.']);
  const long = breaths(`${'ಬಾ ಹೋಗು, '.repeat(5)}ಬಾ. ${'ನೋಡು '.repeat(8)}`, letters);
  assert.ok(long.length > 1 && long.every((part) => part.length <= 50), JSON.stringify(long));
});

test('speech gets the length it needs without changing its height, and another height without changing its length', () => {
  const seconds = (samples) => samples.length / 24000;
  const height = (samples) => measure(follow(Float32Array.from({ length: Math.floor(samples.length / 1.5) }, (_, i) => samples[Math.floor(1.5 * i)]))).middle;
  const talk = Float32Array.from([...hum(200, 1, 24000), ...new Float32Array(12000), ...hum(200, 1, 24000)]);
  for (const wanted of [1.9, 2.2, 2.7]) assert.ok(Math.abs(seconds(fit(talk, wanted)) - wanted) < 0.06, `${wanted}: ${seconds(fit(talk, wanted))}`);
  assert.ok(Math.abs(height(fit(talk, 2)) - 12) < 0.3);
  assert.ok(Math.abs(height(lift(talk, 2)) - 14) < 0.3 && Math.abs(seconds(lift(talk, 2)) - 2.5) < 0.06);
  assert.ok(seconds(trim(Float32Array.from([...new Float32Array(24000), ...hum(200, 1, 24000), ...new Float32Array(24000)]))) < 1.1);
});

test('a voice takes on the sound of a telephone, and the room it is in', () => {
  const noise = Float32Array.from({ length: 24000 }, () => Math.random() * 0.2 - 0.1);
  const flat = colour(noise, 24000);
  const phone = flat.map((v, b) => (b > 5 && b < 15 ? v : v - 30));
  const after = colour(tint(noise, towards(flat, phone)), 24000);
  assert.ok(after[2] < flat[2] - 8 && Math.abs(after[10] - flat[10]) < 5);
  assert.equal(echo(noise, 0.2), noise);
  assert.ok(echo(noise, 1).length > noise.length);
  assert.ok(side([new Float32Array(3000).fill(0.1), new Float32Array(3000).fill(0.3)], 0, 3000) > 0.4);
});

const sample = new URL('../../samples/angry-outburst.mp3', import.meta.url);
const ready = existsSync(sample) && existsSync(new URL('../models/write/decoder_shared.onnx.data', import.meta.url));
test('the whole engine dubs a scene: words replaced, music kept', { skip: !ready && 'needs the models and a sample' }, async () => {
  const engine = await studio();
  const heard = sound(sample.pathname.slice(1), 48000, 2).slice(96000 * 5, 96000 * 13);
  const stereo = Int16Array.from(heard, (v) => Math.max(-1, Math.min(1, v)) * 32767);
  const { background, lines } = await engine.scene(stereo, 'film');
  assert.equal(background.length, stereo.length);
  assert.ok(lines.length >= 2);
  for (const line of lines) {
    assert.match(line.text, /^[ಀ-\u0CFF.,?! ]+$/);
    assert.ok(line.samples.length > 12000 && line.at >= line.start - 0.13);
  }
  const part = (list, from, to) => loudness(Float32Array.from(list.subarray(from * 96000, to * 96000), (v) => v / 32768));
  const [{ start, end }] = [...lines].sort((a, b) => b.end - b.start - (a.end - a.start));
  assert.ok(part(background, start, end) < part(stereo, start, end) - 4, 'the original voice is gone');
});

test('subtitles keep a borrowed word whole before a Kannada ending', () => {
  const seen = (text) => readable(text).replaceAll('\u200c', '|');
  assert.equal(seen('ಟೆಲಿಸ್ಕೋಪ್ನ ಹತ್ತು ಬಿಲಿಯನ್ಗೂ ಜಾಸ್ತಿ ಪಿಕ್ಸೆಲ್ಗಳನ್ನ ನೋಡಿ.'), 'ಟೆಲಿಸ್ಕೋಪ್|ನ ಹತ್ತು ಬಿಲಿಯನ್|ಗೂ ಜಾಸ್ತಿ ಪಿಕ್ಸೆಲ್|ಗಳನ್ನ ನೋಡಿ.');
  for (const own of ['ನಿಮ್ಗೆ', 'ನನ್ಗೆ', 'ಅವನ್ಗೆ', 'ಚಿತ್ರಗಳನ್ನ', 'ರತ್ನ', 'ಸ್ವಪ್ನ', 'ಇಲ್ಲಿಯವರ್ಗೂ']) assert.equal(seen(own), own);
});

test('large numbers are counted in lakhs and crores', () => {
  assert.equal(meant('It had 240 million pilgrims.'), 'It had 24 crore pilgrims.');
  assert.equal(meant('About 2.3 million people and 10 billion pixels.'), 'About 23 lakh people and 1000 crore pixels.');
  assert.equal(meant('It is 13.77 billion years old.'), 'It is 1377 crore years old.');
  assert.equal(meant('It costs 1.2345 million.'), 'It costs 1.2345 million.');
});

test('a respected person is spoken of with respect', () => {
  for (const line of ['An image of Gandhiji.', 'Prime Minister Nehru spoke.', 'Mr. Rao is here.']) assert.ok(RESPECTED.test(line), line);
  for (const line of ['We went to Fiji.', 'The president of the club.', 'Hajime is here.']) assert.ok(!RESPECTED.test(line), line);
  assert.equal(respectfully("His hair is combed and he's listening."), 'Their hair is combed and they are listening.');
  assert.equal(respectfully('She teaches, he carries himself well, he passes.'), 'They teach, they carry themselves well, they pass.');
  assert.equal(respectfully('Everything he shed is here.'), 'Everything they shed is here.');
});

test('a scene is dubbed even when a line is only a sound', async () => {
  const write = async (lines) => lines.map((line) => (/[a-z]{2}/i.test(line) ? 'ಕನ್ನಡ.' : ''));
  assert.deepEqual(await script(['Um.', 'E.', 'The sky is dark.'], { write, english: new Map() }), ['', '', 'ಕನ್ನಡ.']);
});

test('things in a list are named, not ordered', () => {
  assert.equal(naming('Distributing it to the poor.', 'ಅದನ್ನ ಬಡವರಿಗೆ ವಿತರಿಸು.'), 'ಅದನ್ನ ಬಡವರಿಗೆ ವಿತರಿಸೋದು.');
  assert.equal(naming('Bring it here.', 'ಅದನ್ನ ಇಲ್ಲಿ ತರಿಸು.'), 'ಅದನ್ನ ಇಲ್ಲಿ ತರಿಸು.');
});

test('two ages in a row are two numbers', () => {
  assert.equal(spoken('11,12 ವರ್ಷ'), 'ಹನ್ನೊಂದು,ಹನ್ನೆರಡು ವರ್ಷ');
  assert.equal(spoken('10,000 ಜನ'), 'ಹತ್ತು ಸಾವಿರ ಜನ');
});
