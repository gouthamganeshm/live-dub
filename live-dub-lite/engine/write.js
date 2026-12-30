// IndicTrans2: English lines -> Kannada lines, written Kannada. kannada.js then makes them sound spoken.
import { floats, integers, open } from './ort.js';

const LAYERS = 18;
const HEADS = 8;
const WIDTH = 64;
const [START, PAD, END, UNKNOWN] = [2, 1, 2, 3];
const MOST = 90; // tokens in one line
const AT_ONCE = 6; // lines

/** The way the model saw English in training: marks apart from the words, and endings such as 'm apart from theirs. */
export function apart(text) {
  return text
    .normalize('NFKC')
    .replace(/[`´‘‚’]/g, "'")
    .replace(/[„“”«»]/g, '"')
    .replace(/[–—]/g, ' - ')
    .replace(/…/g, '...')
    .replace(/\.{2,}/g, ' ... ')
    .replace(/([!?;:"()[\]])/g, ' $1 ')
    .replace(/,(?!\d)|(?<!\d),/g, ' , ')
    .replace(/(\p{L})'(\p{L})/gu, "$1 '$2")
    .replace(/(?<=[\p{L}\d'"])\.(?=\s*$|\s+["']?\p{Lu})/gu, (dot, at, all) => (/\b(?:Mr|Mrs|Ms|Dr|St|Jr|Prof)$/.test(all.slice(0, at)) ? '.' : ' .'))
    .replace(/\s+/g, ' ')
    .trim();
}

/** The model writes all Indian languages in one script; Kannada letters stand 0x380 after those. */
export const inKannada = (text) =>
  text
    .replace(/[ऍऑ]/g, 'आ')
    .replace(/[ॅॉ]/g, 'ा')
    .replace(/ऴ/g, 'ळ')
    .replace(/ऩ/g, 'न')
    .replace(/[ँ]/g, 'ं')
    .replace(/़/g, '')
    .replace(/[ऀ-ॣ०-९]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x380))
    .replace(/\s+([.,!?;:।%)\]])/g, '$1')
    .replace(/([([])\s+/g, '$1')
    .trim();

export async function loadWriter({ encoder, encoderWeights, cross, decoder, decoderWeights, tokenizer, targets }) {
  const { vocab, merges } = tokenizer.model;
  const rank = new Map(merges.map((pair, i) => [pair.join('\n'), i]));
  const words = []; // number -> piece of Kannada
  for (const [piece, number] of Object.entries(targets)) words[number] = piece;
  const known = Object.keys(vocab).length && 32322;
  const LANGUAGES = [vocab.eng_Latn, vocab.kan_Knda];

  const cache = new Map();
  function pieces(word) {
    if (cache.has(word)) return cache.get(word);
    const parts = [...`▁${word}`];
    while (parts.length > 1) {
      let best = Infinity;
      let at = -1;
      for (let i = 0; i + 1 < parts.length; i++) {
        const r = rank.get(`${parts[i]}\n${parts[i + 1]}`) ?? Infinity;
        if (r < best) [best, at] = [r, i];
      }
      if (at < 0) break;
      parts.splice(at, 2, parts[at] + parts[at + 1]);
    }
    const numbers = parts.map((part) => (vocab[part] < known ? vocab[part] : UNKNOWN));
    cache.set(word, numbers);
    return numbers;
  }
  const encode = (line) => [...LANGUAGES, ...apart(line).split(' ').flatMap(pieces), END];
  const decode = (numbers) => inKannada(numbers.map((n) => words[n] ?? '').join('').replaceAll('▁', ' '));

  // One after the other: each is large, and takes twice its size while it loads.
  const encoderModel = await open(encoder, { weights: { 'encoder_model.onnx.data': encoderWeights } });
  const crossModel = await open(cross);
  const decoderModel = await open(decoder, { weights: { 'decoder_shared.onnx.data': decoderWeights } });
  const own = Array.from({ length: LAYERS }, (_, i) => [`${i}.decoder.key`, `${i}.decoder.value`]).flat();
  const wanted = ['logits', ...own.map((name) => `present.${name}`)];

  async function translate(lines) {
    const rows = lines.map(encode);
    const width = Math.max(...rows.map((row) => row.length));
    const count = rows.length;
    const ids = rows.flatMap((row) => [...row, ...Array(width - row.length).fill(PAD)]);
    const mask = integers(rows.flatMap((row) => Array.from({ length: width }, (_, i) => (i < row.length ? 1 : 0))), [count, width]);
    const { last_hidden_state: heard } = await encoderModel.run({ input_ids: integers(ids, [count, width]), attention_mask: mask });
    const looked = await crossModel.run({ encoder_hidden_states: heard });
    const feeds = { encoder_attention_mask: mask };
    for (const [name, tensor] of Object.entries(looked)) feeds[name.replace('present', 'past_key_values')] = tensor;
    for (const name of own) feeds[`past_key_values.${name}`] = floats(new Float32Array(0), [count, HEADS, 0, WIDTH]);

    const written = rows.map(() => []);
    const done = rows.map(() => false);
    let last = Array(count).fill(START);
    for (let step = 0; step < MOST && done.includes(false); step++) {
      const out = await decoderModel.run({ ...feeds, input_ids: integers(last, [count, 1]) }, wanted);
      for (const name of own) feeds[`past_key_values.${name}`] = out[`present.${name}`];
      const scores = out.logits.data;
      const size = scores.length / count;
      last = written.map((line, row) => {
        if (done[row]) return PAD;
        let best = 0;
        let top = -Infinity;
        for (let i = 0, at = row * size; i < size; i++, at++) if (scores[at] > top) [top, best] = [scores[at], i];
        if (best === END) done[row] = true;
        else line.push(best);
        return best;
      });
    }
    return written.map(decode);
  }

  /** Lines of about the same length go together, so that little time is lost on filling up. */
  return async (lines) => {
    const order = lines.map((_, i) => i).sort((a, b) => lines[a].length - lines[b].length);
    const out = [];
    for (let i = 0; i < order.length; i += AT_ONCE) {
      const group = order.slice(i, i + AT_ONCE);
      (await translate(group.map((n) => lines[n]))).forEach((text, k) => (out[group[k]] = text));
    }
    return out;
  };
}
