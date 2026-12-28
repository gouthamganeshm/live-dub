// The dubbing studio: open models on the user's own Colab GPU, reached through voice/bridge.py on this computer.

const BRIDGE = 'http://127.0.0.1:8765';
const LETTERS_PER_SEC = 13; // the voice's natural pace, measured on Kannada
const HURRY = 1.4; // the most it may be asked to speed up

const NOT_RUNNING = 'The dubbing studio is not running. In the live-dub folder, open start.bat (Windows) or run ./start.sh (macOS, Linux).';

const toBase64 = (samples) => new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength).toBase64();
const toSamples = (text) => new Int16Array(Uint8Array.fromBase64(text).buffer);

async function call(path, body) {
  const response = await fetch(BRIDGE + path, body && { method: 'POST', body: JSON.stringify(body) }).catch(() => {
    throw new Error(NOT_RUNNING);
  });
  const json = await response.json();
  if (!response.ok) throw new Error(json.error ?? `Studio error ${response.status}`);
  return json;
}

/** Throws, in words for the user, unless scenes can be dubbed now. */
export async function checkReady() {
  const { status } = await call('/status');
  if (status !== 'ready') throw new Error(`The dubbing studio is still starting (${status}). Try again in a few minutes.`);
}

/**
 * A scene's 48 kHz stereo sound -> its script, and the same sound without voices.
 * lines: [{ start, end, gender, original, text }] in seconds from the start of the scene.
 */
export async function prepareScene({ stereo, languageCode, earlier }) {
  const { sound, lines } = await call('/prepare', { sound: toBase64(stereo), language: languageCode, earlier });
  return { background: toSamples(sound), lines };
}

/** The exact length to ask for when a line would run into the next one; null for its natural pace. */
function fit(text, line, next) {
  const natural = text.length / LETTERS_PER_SEC;
  const room = Math.max(line.end, next?.start ?? 0) - line.start;
  return natural > room ? Math.max(room, natural / HURRY) : null;
}

/** lines -> one 24 kHz clip per line. */
export async function speakLines({ lines, languageCode }) {
  const { clips } = await call('/speak', {
    lines: lines.map((line, i) => ({
      text: line.text,
      language: languageCode,
      voice: `${languageCode}-${line.gender}`,
      seconds: fit(line.text, line, lines[i + 1]),
    })),
  });
  return clips.map(toSamples);
}
