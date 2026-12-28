// Performs scenes with OmniVoice, and takes the original voices out of the sound. Both run in the user's own Colab session, reached through
// voice/bridge.py on this computer.

const BRIDGE = 'http://127.0.0.1:8765';
const LETTERS_PER_SEC = 13; // its natural pace, measured on Kannada
const HURRY = 1.4; // the most it may be asked to speed up

/** It copies the voices in voice/voices, and so far there are only Kannada ones. */
export const speaks = (languageCode) => languageCode === 'kn';

const NOT_RUNNING = 'The OmniVoice voice is not running. Open a terminal in the dub folder and run: npm run voice';

async function call(path, body) {
  const response = await fetch(BRIDGE + path, body && { method: 'POST', body: JSON.stringify(body) }).catch(() => {
    throw new Error(NOT_RUNNING);
  });
  const json = await response.json();
  if (!response.ok) throw new Error(json.error ?? `OmniVoice error ${response.status}`);
  return json;
}

/** Throws, in words for the user, unless scenes can be performed now. */
export async function checkReady() {
  const { status } = await call('/status');
  if (status !== 'ready') throw new Error(`OmniVoice is still starting (${status}). Try again in a few minutes.`);
}

/** 48 kHz stereo samples -> the same sound without voices: music and effects stay as they are. */
export async function removeVoices(stereo) {
  const { sound } = await call('/remove-voices', {
    sound: new Uint8Array(stereo.buffer, stereo.byteOffset, stereo.byteLength).toBase64(),
  });
  return new Int16Array(Uint8Array.fromBase64(sound).buffer);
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
    lines: lines.map((line, i) => {
      const text = line.text
        .replace(/<laugh>/g, '[laughter]')
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      return { text, language: languageCode, voice: `${languageCode}-${line.gender}`, seconds: fit(text, line, lines[i + 1]) };
    }),
  });
  return clips.map((clip) => new Int16Array(Uint8Array.fromBase64(clip).buffer));
}
