// Acted dubbing of short clips, to compare by ear with the live version.
// Usage: node scripts/voice-compare.mjs [--omnivoice] clip.mp3 [more clips]
// Gemini's free tier allows 3 scenes per minute; OmniVoice needs "npm run voice" running.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, parse } from 'node:path';
import { sceneVoices, speakScene, writeScene } from '../extension/translators/gemini-acted.js';
import * as omniVoice from '../extension/translators/omnivoice.js';
import { place, trim } from '../extension/player/take.js';
import { toSamples, wav } from './audio.mjs';

const root = join(import.meta.dirname, '..');
process.loadEnvFile(join(root, '.env'));
const apiKey = process.env.GEMINI_API_KEY.trim();
const withOmniVoice = process.argv.includes('--omnivoice');
const kind = withOmniVoice ? 'omnivoice' : 'acted';

/** The lines where the extension would put them, and how late each one starts. */
function lay(clips, lines) {
  const end = Math.max(...lines.map((line) => line.end)) + 1;
  const { placed } = place(clips.map(trim), lines, { start: 0, end }, 0);
  const track = new Int16Array(Math.ceil(Math.max(...placed.map((p) => p.end)) * 24000) + 1);
  for (const { at, samples } of placed) samples.forEach((v, i) => (track[Math.round(at * 24000) + i] = v));
  console.log(`late by ${placed.map((p, i) => (p.at - lines[i].start).toFixed(1)).join(' ')} s`);
  return track;
}

async function act(file) {
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], {
    maxBuffer: 1 << 30,
  });
  const t0 = performance.now();
  const lines = await writeScene({ apiKey, wavBase64: wav(toSamples(pcm), 16000).toString('base64'), language: 'Kannada' });
  const name = parse(file).name;
  const script = lines.map((l) => `${l.start}-${l.end}s ${l.speaker} (${l.gender}) [${l.style}]\n  ${l.text}`).join('\n');
  mkdirSync(join(root, 'out'), { recursive: true });
  writeFileSync(join(root, 'out', `${name}.${kind}.txt`), `${script}\n`);
  const t1 = performance.now();
  console.log(`${name}: script in ${((t1 - t0) / 1000).toFixed(1)}s\n${script}`);
  const samples = withOmniVoice
    ? lay(await omniVoice.speakLines({ lines, languageCode: 'kn' }), lines)
    : toSamples(await speakScene({ apiKey, lines, voices: sceneVoices('kn') }));
  writeFileSync(join(root, 'out', `${name}.${kind}.wav`), wav(samples, 24000));
  console.log(`OK    ${name}: ${(samples.length / 24000).toFixed(1)}s voiced in ${((performance.now() - t1) / 1000).toFixed(1)}s`);
}

await Promise.all(
  process.argv.slice(2).filter((arg) => !arg.startsWith('--')).map((file) =>
    act(file).catch((error) => {
      process.exitCode = 1;
      console.log(`FAIL  ${file}: ${error.message}`);
    }),
  ),
);
