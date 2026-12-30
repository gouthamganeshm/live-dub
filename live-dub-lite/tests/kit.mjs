// Runs the engine's parts in Node, for tests and measurements.
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';

const here = (path) => new URL(`../${path}`, import.meta.url);
export const file = async (path) => new Uint8Array(await readFile(here(path)));
export const model = async (name) => (name.endsWith('.gz') ? new Uint8Array(gunzipSync(await file(`models/${name}`))) : file(`models/${name}`));

/** Any sound file -> 32-bit samples at a rate. */
export function sound(path, rate, channels = 1) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', path, '-ac', String(channels), '-ar', String(rate), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  return new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
}

/** Samples -> a WAV file. */
export async function save(path, samples, rate) {
  const data = Buffer.alloc(44 + samples.length * 2);
  data.write('RIFF', 0);
  data.writeUInt32LE(36 + samples.length * 2, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), 44 + i * 2));
  await writeFile(path, data);
}

export const json = async (path) => JSON.parse(new TextDecoder().decode(await file(path)));

/** The voice, ready to speak on one processor core. */
export async function speaker() {
  const { setUp } = await import('../engine/ort.js');
  const { loadSpeaker } = await import('../engine/speak.js');
  setUp({ threads: 1, wasmBinary: await file('vendor/onnxruntime/ort-wasm-simd-threaded.jspi.wasm') });
  const part = (name) => model(`speak/${name}`);
  return loadSpeaker({
    step: await part('step.onnx'), sound: await part('sound.onnx'), tables: await part('tables.bin'), tablesAt: await json('models/speak/tables.json'),
  });
}

/** The translator, on one processor core. */
export async function writer() {
  const { setUp } = await import('../engine/ort.js');
  const { loadWriter } = await import('../engine/write.js');
  setUp({ threads: 1, wasmBinary: await file('vendor/onnxruntime/ort-wasm-simd-threaded.jspi.wasm') });
  const part = (name) => model(`write/${name}`);
  return loadWriter({
    encoder: await part('encoder_model.onnx'), encoderWeights: await part('encoder_model.onnx.data'), cross: await part('cross_attention.onnx'),
    decoder: await part('decoder_with_past_model.onnx'), decoderWeights: await part('decoder_shared.onnx.data'), tokenizer: await json('models/write/tokenizer_src.json'), targets: await json('models/write/dict.TGT.json'),
  });
}

/** The whole studio in Node. */
export async function studio() {
  const { loadListener } = await import('../engine/listen.js');
  const { loadRecogniser } = await import('../engine/cast.js');
  const { loadParter } = await import('../engine/part.js');
  const { Speaker, Writer } = await import('../engine/dub.js');
  const write = await writer();
  const say = new Speaker(await speaker());
  const script = new Writer({
    write, english: new Map(),
    listen: await loadListener({ plain: await file('vendor/tinyasr/tinyasr-relaxed.wasm'), model: await model('listen/en-ru-uk.tzf.gz'), vad: await model('listen/silero_vad.onnx.gz') }),
    know: await loadRecogniser(await model('cast/voxceleb_resnet34_LM.onnx')),
    part: await loadParter({ voices: await model('part/vocals.onnx'), others: await model('part/accompaniment.onnx') }),
  });
  return {
    async scene(stereo, film, tell) {
      const { background, lines } = await script.scene(stereo, film, tell);
      tell?.('speak');
      const said = await say.say(lines, { length: stereo.length / 96000, film });
      return { background, lines: lines.map((line, i) => ({ ...line, ...said[i] })) };
    },
  };
}
