// Dubs short clips the way the extension does, to judge by ear. Needs voice/bridge.py running, and ffmpeg.
// Usage: node scripts/voice-compare.mjs clip.mp3 [more clips]   -> out/<clip>.dub.wav and .txt
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, parse } from 'node:path';
import { place, trim } from '../extension/player/take.js';
import { prepareScene, speakLines } from '../extension/studio.js';
import { toSamples, wav } from './audio.mjs';

const out = join(import.meta.dirname, '..', 'out');
mkdirSync(out, { recursive: true });
const since = (t) => `${((performance.now() - t) / 1000).toFixed(1)} s`;

for (const file of process.argv.slice(2)) {
  const args = ['-v', 'error', '-i', file, '-ac', '2', '-ar', '48000', '-f', 's16le', '-'];
  const stereo = toSamples(execFileSync('ffmpeg', args, { maxBuffer: 1 << 30 }));
  const began = performance.now();
  const { background, lines } = await prepareScene({ stereo, languageCode: 'kn', earlier: [] });
  const written = since(began);
  const clips = (await speakLines({ lines, languageCode: 'kn' })).map(trim);
  const { placed } = place(clips, lines, { start: 0, end: stereo.length / 96000 }, 0);
  // The dub over the sound without voices, 24 kHz mono.
  const track = new Int16Array(Math.max(background.length >> 2, ...placed.map((p) => Math.ceil(p.end * 24000) + 1)));
  for (let i = 0; i < background.length >> 2; i++) track[i] = (background[4 * i] + background[4 * i + 1]) / 2;
  for (const { at, samples } of placed) {
    const from = Math.round(at * 24000);
    samples.forEach((v, i) => (track[from + i] = Math.max(-32768, Math.min(32767, track[from + i] + v))));
  }
  const late = placed.map((p, i) => p.at - lines[i].start);
  const text = lines.map((l, i) => `${l.start.toFixed(1)}-${l.end.toFixed(1)} (${l.gender}, ${late[i].toFixed(1)} s late) ${l.original}\n    ${l.text}`).join('\n');
  const name = join(out, `${parse(file).name}.dub`);
  writeFileSync(`${name}.wav`, wav(track, 24000));
  writeFileSync(`${name}.txt`, `${text}\n`);
  console.log(`${name}.wav: script in ${written}, all in ${since(began)}\n${text}`);
}
