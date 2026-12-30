// The models: taken from this folder if they are here, else from the browser's own storage, else downloaded once.
const HUGGING_FACE = 'https://huggingface.co';
const LISTEN = 'https://raw.githubusercontent.com/dkaraush/tinyasr/c2e03f26442ab2e4b9e14c3919a85eede2f86d84/models';
const WRITE = `${HUGGING_FACE}/hari31416/indictrans2-en-indic-dist-200M-ONNX-int8/resolve/1eaa43a3fb76f382f1b22c76e56f6ab4926ad68b`;
const PART = `${HUGGING_FACE}/csukuangfj/sherpa-onnx-spleeter-2stems/resolve/7001ba316a615cacddb3f9ef3ec416661a277e26`;
const CAST = `${HUGGING_FACE}/Wespeaker/wespeaker-voxceleb-resnet34-LM/resolve/f0c48c298fd835726c27956a5d617bad7115627e`;

// Fixed versions, checked after the download: exactly the files this was built and tested with.
const DOWNLOADS = [
  ['listen/en-ru-uk.tzf.gz', LISTEN, 33400935, '5215d4e6c90b9c119f1267862d83833ba5b6ea9c28c5df4ebefe4265e26f2f53'],
  ['listen/silero_vad.onnx.gz', LISTEN, 1936861, '4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13'],
  ['cast/voxceleb_resnet34_LM.onnx', CAST, 26530309, '7bb2f06e9df17cdf1ef14ee8a15ab08ed28e8d0ef5054ee135741560df2ec068'],
  ['part/vocals.onnx', PART, 39318336, 'bdc16ab6bf6117ddd4842c19e80e40e2be188fc555295064d424616b0224ac97'],
  ['part/accompaniment.onnx', PART, 39318343, '671ace17acd3720674a2bc14de32ac6292453dec20d9eb0ba4255d4ad8e3d8c0'],
  ['write/encoder_model.onnx', WRITE, 831399, '87c3d6c6fbc48d9d7081927f3bd59915d5443a06cb63460e0d3705bae74de5a9'],
  ['write/encoder_model.onnx.data', WRITE, 73791488, '71a4d119514411a3cb3f9d76d2d88d5c4eac7c8e907397d62d5b29e2468a0c16'],
  ['write/decoder_with_past_model.onnx', WRITE, 1850479, 'a2e9a87ff7563f5fc87fe8102188be37fb66771cf30970e649ca67be7f895497'],
  ['write/decoder_shared.onnx.data', WRITE, 203048944, '902314746ac629ae2ff584709c03eecdb0b3f7be4fb70ce0ff1bfbe66f14e574'],
  ['write/tokenizer_src.json', WRITE, 3906621, 'ac1930c411028ba3a7929f35bc7f62d2e5e837ca24150b661de4f4606469eeca'],
  ['write/dict.TGT.json', WRITE, 3390440, 'f7817850c9e4b99c59fad57d0611c7720f1921f215e6f247cf25d52eff7f1146'],
].map(([name, from, size, sha256]) => ({ name, from: `${from}/${name.split('/').pop()}`, size, sha256 }));

const inFolder = (name) => new URL(`../models/${name}`, import.meta.url).href;
const storage = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('models', { create: true });
const plain = (name) => name.replaceAll('/', '-');

async function stored({ name, size }) {
  try {
    const file = await (await (await storage()).getFileHandle(plain(name))).getFile();
    return file.size === size ? file : null;
  } catch {
    return null;
  }
}

const here = (name) => fetch(inFolder(name), { method: 'HEAD' }).then((response) => response.ok, () => false);

/** The files that still have to be downloaded. */
export async function missing() {
  const found = await Promise.all(DOWNLOADS.map(async (item) => (await here(item.name)) || (await stored(item))));
  return DOWNLOADS.filter((_, i) => !found[i]);
}

/** Downloads them, one after the other. tell(done, all): bytes. What was finished stays when it is interrupted. */
export async function download(items, tell) {
  await navigator.storage.persist?.();
  const all = items.reduce((sum, { size }) => sum + size, 0);
  let done = 0;
  const folder = await storage();
  for (const { name, from, size, sha256 } of items) {
    const response = await fetch(from).catch(() => null);
    if (!response?.ok) throw new Error(`The models could not be downloaded (${response ? `error ${response.status}` : 'no connection'}). Check the internet connection and try again.`);
    const bytes = new Uint8Array(size);
    let at = 0;
    for await (const part of response.body) {
      if (at + part.length > size) break;
      bytes.set(part, at);
      at += part.length;
      tell((done += part.length), all);
    }
    const sum = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)).toHex();
    if (sum !== sha256) throw new Error(`The model file ${name} arrived damaged. Try again.`);
    const writable = await (await folder.getFileHandle(plain(name), { create: true })).createWritable();
    await writable.write(bytes);
    await writable.close();
  }
}

/** One model file as bytes, unpacked. */
export async function model(name) {
  const item = DOWNLOADS.find((one) => one.name === name);
  const response = await fetch(inFolder(name)).catch(() => null);
  const body = response?.ok ? response : new Response(await stored(item ?? { name }));
  if (!body.body) throw new Error(`The model file ${name} is missing. Load the extension again.`);
  return new Uint8Array(await (name.endsWith('.gz') ? new Response(body.body.pipeThrough(new DecompressionStream('gzip'))) : body).arrayBuffer());
}
export const table = async (name) => JSON.parse(new TextDecoder().decode(await model(name)));
