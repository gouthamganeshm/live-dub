// The dubbing studio: open models on the user's own Colab GPU, reached through voice/bridge.py on this computer.

const BRIDGE = 'http://127.0.0.1:8765';
const LETTERS_PER_SEC = 12.5; // a natural pace, at which every word is clear, measured on Kannada
const SHORT = 2; // seconds; the shorter a line, the more time it needs per letter
const SHORTEST = 0.8;
const HURRY = 1.15; // the most it may be asked to speed up: beyond this it sounds rushed, and slurs
const SOUND_SEC = 0.7; // a laugh or a sigh before the words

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
 * lines: [{ start, end, gender, voice, tone, level, original, text, sound }] in seconds from the start of the scene.
 * voice, tone and level (loudness) go back to the studio with speakLines, so that a character keeps their voice.
 * sound: 'laughter', 'sigh' or 'surprise-oh' when the line starts with one, else null.
 * film: the same for all scenes of one dub, so that the studio remembers its characters.
 */
export async function prepareScene({ stereo, languageCode, earlier, film }) {
  const { sound, lines } = await call('/prepare', { sound: toBase64(stereo), language: languageCode, earlier, film });
  return { background: toSamples(sound), lines };
}

/**
 * How many seconds the voice gets for a line. With too little it swallows words and stops in the middle of the last one; with
 * too much it repeats some or adds its own. Measured with eight voices: this gives far less gibberish than leaving it to the voice.
 */
function secondsFor(line, next) {
  const natural = line.text.length / LETTERS_PER_SEC + (line.sound ? SOUND_SEC : 0);
  const room = Math.max(line.end, next?.start ?? 0) - line.start;
  const easy = natural < SHORT ? 0.95 * SHORT * Math.cbrt(natural / SHORT) : natural;
  return Math.max(Math.min(easy, room), natural / HURRY, Math.min(easy, SHORTEST));
}

/** lines -> one 24 kHz clip per line. */
export async function speakLines({ lines, languageCode }) {
  const { clips } = await call('/speak', {
    lines: lines.map((line, i) => ({
      text: line.sound ? `[${line.sound}] ${line.text}` : line.text,
      language: languageCode,
      voice: line.voice,
      tone: line.tone,
      level: line.level,
      seconds: secondsFor(line, lines[i + 1]),
    })),
  });
  return clips.map(toSamples);
}
