// Runs one half of the engine away from the page, so that the picture never stutters.
// 'writer' listens and writes the Kannada, 'speaker' says it. Two workers, so one scene is spoken while the next is written.
import { loadRecogniser } from './cast.js';
import { Speaker, Writer } from './dub.js';
import { loadListener } from './listen.js';
import { model, table } from './models.js';
import { setUp } from './ort.js';
import { loadParter } from './part.js';
import { loadSpeaker } from './speak.js';
import { loadWriter } from './write.js';

const library = async (name) => new Uint8Array(await (await fetch(new URL(`../vendor/tinyasr/${name}`, import.meta.url))).arrayBuffer());

const startHelper = (message) =>
  new Promise((resolve, reject) => {
    const helper = new Worker(new URL('./listen-helper.js', import.meta.url), { type: 'module' });
    helper.onmessage = resolve;
    helper.onerror = () => reject(new Error('A helper of the listener did not start.'));
    helper.postMessage(message);
  });

const makers = {
  async writer({ threads }) {
    // One after the other: each takes the most memory while it loads.
    const write = await loadWriter({
      encoder: await model('write/encoder_model.onnx'), encoderWeights: await model('write/encoder_model.onnx.data'), cross: await model('write/cross_attention.onnx'),
      decoder: await model('write/decoder_with_past_model.onnx'), decoderWeights: await model('write/decoder_shared.onnx.data'), tokenizer: await table('write/tokenizer_src.json'), targets: await table('write/dict.TGT.json'),
    });
    const listen = await loadListener({
      plain: threads > 1 ? null : await library('tinyasr-relaxed.wasm'), threaded: threads > 1 ? await library('tinyasr-mt-relaxed.wasm') : null,
      model: await model('listen/en-ru-uk.tzf.gz'), vad: await model('listen/silero_vad.onnx.gz'), threads, startHelper,
    });
    const know = await loadRecogniser(await model('cast/voxceleb_resnet34_LM.onnx'));
    const part = await loadParter({ voices: await model('part/vocals.onnx'), others: await model('part/accompaniment.onnx') });
    const writer = new Writer({ write, listen, know, part, english: new Map(Object.entries(await table('write/english.json'))) });
    return async ({ stereo, film, last }, tell) => {
      const made = await writer.scene(stereo, film, tell, last);
      return [made, [made.background.buffer]];
    };
  },

  // On the processor: a graphics chip is faster but can get the sums wrong, and then the words turn into gibberish.
  async speaker() {
    const part = (name) => model(`speak/${name}`);
    const voice = await loadSpeaker({
      step: await part('step.onnx'), sound: await part('sound.onnx'), tables: await part('tables.bin'), tablesAt: await table('speak/tables.json'),
    });
    const speaker = new Speaker(voice);
    return async ({ lines, ...scene }) => {
      const said = await speaker.say(lines, scene);
      return [said, said.map(({ samples }) => samples.buffer)];
    };
  },
};

let work;
let last = Promise.resolve();
onmessage = ({ data: { id, half, ...job } }) => {
  const steps = [];
  const tell = (name) => steps.push([name, performance.now()]);
  // In order: the characters of a film are learned scene by scene.
  last = last.then(async () => {
    try {
      if (half) {
        setUp({ threads: job.threads });
        work = await makers[half](job);
        return postMessage({ id, result: true });
      }
      const [result, moved] = await work(job, tell);
      tell('end');
      postMessage({ id, result, took: Object.fromEntries(steps.slice(0, -1).map(([name, at], i) => [name, Math.round(steps[i + 1][1] - at)])) }, moved);
    } catch (error) {
      postMessage({ id, error: error.message });
    }
  });
};
