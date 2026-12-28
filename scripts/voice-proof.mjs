// Phase 0: dub sample clips into Kannada so the acting can be judged by ear.
// Usage: npm run proof                 (every clip in samples/)
//        npm run proof -- a.mp3 b.mp4  (your own files; keep them short, they run in real time)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, parse } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { connectGemini } from '../extension/translators/gemini.js';
import { layOut, mix, toSamples, wav } from './audio.mjs';

const root = join(import.meta.dirname, '..');
const OUT_RATE = 24000;
const CHUNK_BYTES = 3200; // 100 ms at 16 kHz
const PARALLEL = 2;
const TAIL_BYTES = 6 * 32000; // silence after the clip, so the last sentence can finish

const decode = (file, rate) =>
  execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(rate), '-f', 's16le', '-'], {
    maxBuffer: 1 << 30,
  });

async function dub(file, apiKey) {
  const clip = decode(file, 16000);
  const input = Buffer.concat([clip, Buffer.alloc(TAIL_BYTES)]);
  const chunks = [];
  let source = '';
  let kannada = '';
  let closed = null;
  let started = 0;

  const session = await connectGemini({
    apiKey,
    languageCode: 'kn',
    handlers: {
      onAudio: (bytes) => {
        chunks.push({ atMs: performance.now() - started, samples: toSamples(bytes) });
      },
      onSourceText: (text) => (source += text),
      onDubText: (text) => (kannada += text),
      onClose: (event) => (closed = event),
    },
  });

  started = performance.now();
  for (let i = 0; i * CHUNK_BYTES < input.length && !closed; i++) {
    session.sendAudio(input.subarray(i * CHUNK_BYTES, (i + 1) * CHUNK_BYTES));
    await sleep(Math.max(0, started + (i + 1) * 100 - performance.now()));
  }
  if (closed) throw new Error(`session closed early (code ${closed.code}): ${closed.reason}`);
  session.close();
  if (!chunks.length) throw new Error(`no Kannada audio came back. Heard: "${source.trim()}"`);

  const name = parse(file).name;
  const out = join(root, 'out');
  const laid = layOut(chunks, OUT_RATE);
  writeFileSync(join(out, `${name}.kannada.wav`), wav(laid.track, OUT_RATE));
  writeFileSync(join(out, `${name}.mixed.wav`), wav(mix(toSamples(decode(file, OUT_RATE)), laid, OUT_RATE), OUT_RATE));
  writeFileSync(join(out, `${name}.txt`), `HEARD\n${source.trim()}\n\nKANNADA\n${kannada.trim()}\n`);
  const end = laid.speech.at(-1);
  return {
    name,
    clipSec: clip.length / 32000,
    firstDubSec: (laid.speech[0]?.start ?? 0) / OUT_RATE,
    lastDubSec: end ? (end.start + end.length) / OUT_RATE : 0,
  };
}

const envFile = join(root, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);
const apiKey = process.env.GEMINI_API_KEY?.trim();
if (!apiKey) {
  console.error('No key found. Add it to .env as GEMINI_API_KEY=... (https://aistudio.google.com/apikey)');
  process.exit(1);
}

const args = process.argv.slice(2);
const files = args.length
  ? args
  : readdirSync(join(root, 'samples')).filter((f) => /\.(mp3|wav|mp4)$/i.test(f)).map((f) => join(root, 'samples', f));
mkdirSync(join(root, 'out'), { recursive: true });

const queue = [...files];
await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    for (let file; (file = queue.shift()); ) {
      try {
        const r = await dub(file, apiKey);
        console.log(
          `OK    ${r.name}: ${r.clipSec.toFixed(1)}s clip, Kannada from ${r.firstDubSec.toFixed(1)}s to ${r.lastDubSec.toFixed(1)}s`,
        );
      } catch (error) {
        process.exitCode = 1;
        console.log(`FAIL  ${basename(file)}: ${error.message}`);
      }
    }
  }),
);
