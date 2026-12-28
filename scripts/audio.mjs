import { isSpeech } from '../extension/offscreen/level.js';

// Small PCM helpers. All samples are mono Int16Array.

export const toSamples = (bytes) =>
  new Int16Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + (bytes.byteLength & ~1)));

export function wav(samples, rate) {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + samples.byteLength, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(samples.byteLength, 40);
  return Buffer.concat([header, Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength)]);
}

/**
 * Places each chunk when it arrived, or right after the previous one if that is still playing.
 * The service also sends silence, so `speech` lists only the 100 ms frames where the dub is audible.
 */
export function layOut(chunks, rate) {
  let end = 0;
  const placed = chunks.map(({ atMs, samples }) => {
    const start = Math.max(end, Math.round((atMs / 1000) * rate));
    end = start + samples.length;
    return { start, samples };
  });
  const track = new Int16Array(end);
  for (const { start, samples } of placed) track.set(samples, start);
  const frame = rate / 10;
  const speech = [];
  for (let start = 0; start < end; start += frame) {
    const samples = track.subarray(start, start + frame);
    if (isSpeech(samples)) speech.push({ start, length: samples.length });
  }
  return { track, speech };
}

/** Mixes the dub over the original, lowering the original while the dub is playing. */
export function mix(original, { track, speech }, rate, duckTo = 0.15, fadeSec = 0.25) {
  const out = new Int16Array(Math.max(original.length, track.length));
  const step = (1 - duckTo) / (fadeSec * rate);
  const hold = Math.round(0.4 * rate); // do not pump up and down in short gaps
  let gain = 1;
  let next = 0;
  for (let i = 0; i < out.length; i++) {
    while (next < speech.length && i >= speech[next].start + speech[next].length + hold) next++;
    const ducked = next < speech.length && i >= speech[next].start;
    gain = ducked ? Math.max(duckTo, gain - step) : Math.min(1, gain + step);
    const sample = (original[i] ?? 0) * gain + (track[i] ?? 0);
    out[i] = Math.max(-32768, Math.min(32767, Math.round(sample)));
  }
  return out;
}
