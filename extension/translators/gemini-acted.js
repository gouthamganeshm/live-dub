// "Acted" dubbing: Gemini listens and writes natural Kannada lines with acting notes,
// then an expressive voice model performs each line. Slower than live translation, but directed.

const API = 'https://generativelanguage.googleapis.com/v1beta';

const RETRY = [429, 500, 503];
const TTS = 'gemini-3.8-flash-tts';
const TTS_SPARE = 'gemini-3.8-flash-lite-tts'; // has its own daily allowance

// In order of preference: quality first, then how readily they answered when tried (December 2026).
// Each has its own free daily allowance.
const WRITERS = [
  'gemini-4-helium',
  'gemini-3-flash-preview',
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.1-flash-lite-preview',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.7-flash',
];
const WRITER_WAIT = 40_000;
const PATIENCE = 10_000; // then the next writer starts too, and the first good answer wins
const BUSY_FOR = 120_000;
const notBefore = new Map(); // writer -> when to ask it again: used up for today, or overloaded for now

// Native voices where the library has them. One per gender: a request can hold two speakers.
const VOICES = { kn: { male: 'kn-in-advisor-1', female: 'kn-in-tutor-1' } };
export const sceneVoices = (languageCode) => VOICES[languageCode] ?? { male: 'Charon', female: 'Kore' };

async function post(path, apiKey, body, { attempt = 0, patient = true, signal } = {}) {
  const response = await fetch(`${API}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify(body),
    signal,
  });
  const json = await response.json();
  const reason = json.error?.message ?? '';
  if (patient && RETRY.includes(response.status) && attempt < 4 && !/per day/i.test(reason)) {
    const asked = Number(/retry in (\d+(?:\.\d+)?)s/i.exec(reason)?.[1] ?? 0);
    await new Promise((resolve) => setTimeout(resolve, 1000 * Math.max(asked + 1, 2 ** attempt)));
    return post(path, apiKey, body, { attempt: attempt + 1 });
  }
  if (!response.ok) throw new Error(`Gemini error ${response.status}: ${reason || 'unknown'}`);
  return json;
}

// How each language is really spoken. Without this, models write textbook language.
const SPOKEN = {
  Kannada: `
Write everyday Bengaluru Kannada exactly as it sounds in conversation, with words run together:
  textbook: ನೀವು ಏನು ಮಾಡುತ್ತಿದ್ದೀರಿ?      say: ಏನ್ ಮಾಡ್ತಿದ್ದೀರಾ?
  textbook: ನನಗೆ ಗೊತ್ತಿಲ್ಲ.               say: ನಂಗೊತ್ತಿಲ್ಲ.
  textbook: ನಾನು ಬರುತ್ತೇನೆ.               say: ನಾನ್ ಬರ್ತೀನಿ.
  textbook: ಅವನು ಹೇಳಿದನು.                say: ಅವ್ನ್ ಹೇಳ್ದ.
  textbook: ಅದು ನನ್ನ ತಪ್ಪಲ್ಲ.               say: ಅದು ನನ್ ತಪ್ಪಲ್ಲ.
  textbook: ವಿಚ್ಛೇದನ, ಸಮಸ್ಯೆ, ಕ್ಷಮಿಸಿ      say: ಡಿವೋರ್ಸ್, ಪ್ರಾಬ್ಲಮ್, ಸಾರಿ
Never use -ುತ್ತೇನೆ / -ುತ್ತಿದ್ದೇನೆ / -ುತ್ತಾರೆ endings, ಮತ್ತು between clauses, or Sanskrit-heavy words.
Drop pronouns the way speakers do. Use fillers and particles (ಅಯ್ಯೋ, ಅಲ್ವಾ, ಕಣೋ, ಕಣೇ, ಮಾರಾಯ, ಏನ್ರೀ, ಬಿಡು)
where a real person would, not in every line.`,
};

const brief = (language) => `You are a senior dubbing writer and director for ${language} films.
Listen to this clip and write the ${language} dubbing script.
- Write how people really talk at home and on the street: spoken contractions, natural word order, everyday
  words, common English loanwords where a native speaker would use them. Never bookish or word-for-word.
- Carry the meaning, attitude and humour, not the literal words. Match family/friend/formal address to the scene.
- If nobody speaks, return an empty list. Do not translate sung lyrics.
- Each line must be speakable in the time the original took. Prefer shorter.
- One entry per continuous stretch by one speaker with one mood; split when the mood changes.
- "style": a short English acting note taken from what you HEAR: emotion, energy, pace, pitch, breath.
- Put sounds you hear (laugh, sigh, gasp, sob) inline as <laugh>, <sigh>, <gasp>, <sob>, only where they occur.${SPOKEN[language] ?? ''}`;

const LETTERS_PER_SEC = 13; // comfortable speaking speed of the voices, measured on Kannada

const line = {
  speaker: { type: 'STRING', description: 'stable label such as A, B' },
  gender: { type: 'STRING', enum: ['male', 'female'] },
  text: { type: 'STRING' },
  style: { type: 'STRING' },
};
const phraseTimes = {
  from: { type: 'INTEGER', description: 'number of the first phrase this line covers' },
  to: { type: 'INTEGER', description: 'number of the last phrase this line covers' },
};
const guessedTimes = {
  start: { type: 'NUMBER', description: 'seconds from the start of the clip' },
  end: { type: 'NUMBER' },
};
const schema = (times) => ({
  type: 'ARRAY',
  items: { type: 'OBJECT', properties: { ...times, ...line }, required: [...Object.keys(times), ...Object.keys(line)] },
});

/** Groups timed words into phrases: a new one after a sentence end or a short silence. */
export function toPhrases(words) {
  const phrases = [];
  for (const { text, start, end } of words) {
    const last = phrases.at(-1);
    if (last && start - last.end < 0.3 && !/[.?!…।]["'”’)]*$/.test(last.text)) {
      last.end = end;
      last.text += ` ${text}`;
    } else phrases.push({ start, end, text });
  }
  return phrases;
}

/** Exactly when each phrase of the clip is spoken: [{ start, end, text }] in seconds. */
export async function timePhrases({ apiKey, wavBase64, model = 'gemini-transcribe-1' }) {
  const json = await post('interactions', apiKey, {
    model,
    input: [{ type: 'audio', data: wavBase64, mime_type: 'audio/wav' }],
    generation_config: { transcription_config: { mode: { type: 'verbatim', timestamp_granularities: ['word'] } } },
  });
  const words = (json.steps ?? [])
    .flatMap((step) => step.content ?? [])
    .flatMap((part) => part.annotations ?? [])
    .filter((note) => note.type === 'word_info')
    .map((note) => ({ text: note.text, start: parseFloat(note.start_offset), end: parseFloat(note.end_offset) }));
  return toPhrases(words);
}

const timing = (phrases) => `

These are the phrases spoken in the clip, with exact times. The wording may contain mistakes: trust your ears.
${phrases
  .map((p, i) => `${i + 1}. [${p.start.toFixed(1)}-${p.end.toFixed(1)}s, room for ${Math.max(6, Math.round((p.end - p.start) * LETTERS_PER_SEC))} letters] ${p.text}`)
  .join('\n')}
For each line give the numbers of the first and last phrase it covers. Cover the phrases in order, each once.
Start a new line at every new phrase unless two very short ones by the same speaker belong together.
The line must fit its room, counting letters and spaces: this is dubbing, so cut or rephrase until it does.`;

/** Uses the measured phrase times. Models are poor at guessing times, so theirs are only a fallback. */
export function timeLines(lines, phrases) {
  return lines.flatMap(({ from, to, ...rest }) => {
    const first = phrases[from - 1];
    const last = phrases[Math.max(from, to) - 1] ?? first;
    return first ? [{ ...rest, start: first.start, end: last.end }] : [];
  });
}

async function askOne(model, apiKey, body, signal) {
  const json = await post(`models/${model}:generateContent`, apiKey, body, { patient: false, signal });
  const text = json.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('');
  if (!text) throw new Error(`No script came back (${json.candidates?.[0]?.finishReason ?? 'empty'})`);
  return JSON.parse(text);
}

/** Asks the writers in turn: the next one when one fails or takes too long. */
function askWriter(writers, apiKey, body) {
  const ready = (name) => (notBefore.get(name) ?? 0) <= Date.now();
  const left = writers.filter((name) => notBefore.get(name) !== Infinity);
  const queue = [...left.filter(ready), ...left.filter((name) => !ready(name))];
  const rest = (model) => notBefore.set(model, Math.max(notBefore.get(model) ?? 0, Date.now() + BUSY_FOR));
  let problem = new Error('All the free script writers are used up for today (limit per day).');
  return new Promise((resolve, reject) => {
    const over = new AbortController();
    const running = new Set();
    let timer;
    const finish = (settle, value) => {
      clearTimeout(timer);
      settle(value);
      over.abort();
    };
    const next = async () => {
      clearTimeout(timer);
      const model = queue.shift();
      if (!model) return running.size || finish(reject, problem);
      running.add(model);
      timer = setTimeout(() => {
        rest(model);
        next();
      }, PATIENCE);
      try {
        const signal = AbortSignal.any([over.signal, AbortSignal.timeout(WRITER_WAIT)]);
        finish(resolve, await askOne(model, apiKey, body, signal));
      } catch (error) {
        running.delete(model);
        if (over.signal.aborted) return;
        if (/api key/i.test(error.message)) return finish(reject, error);
        if (/per day|limit: 0\b|no longer available/i.test(error.message)) notBefore.set(model, Infinity);
        else {
          problem = error;
          rest(model);
        }
        next();
      }
    };
    next();
  });
}

/** wavBase64 -> [{ start, end, speaker, gender, text, style }] */
export async function writeLines({ apiKey, wavBase64, language, phrases = [], earlier = [], writers = WRITERS }) {
  const context = earlier.length ? `\n\nThe lines just before this clip, for continuity only:\n${earlier.join('\n')}` : '';
  const timed = phrases.length > 0;
  const prompt = brief(language) + (timed ? timing(phrases) : '') + context;
  const lines = await askWriter(writers, apiKey, {
    contents: [{ parts: [{ inlineData: { mimeType: 'audio/wav', data: wavBase64 } }, { text: prompt }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: schema(timed ? phraseTimes : guessedTimes),
      thinkingConfig: { thinkingLevel: 'low' },
    },
  });
  return timed ? timeLines(lines, phrases) : lines;
}

/** The whole writing step. If the timing service is busy, dub with rougher times rather than not at all. */
export async function writeScene(options) {
  const phrases = await Promise.race([
    timePhrases(options).catch(() => []),
    new Promise((resolve) => setTimeout(resolve, 20_000, [])),
  ]);
  return writeLines({ ...options, phrases });
}

/**
 * Performs a scene in one request, so the lines react to each other. Returns 24 kHz mono PCM16 bytes.
 * voices: { male, female }
 */
export async function speakScene({ apiKey, lines, voices, model = TTS }) {
  const speakers = [...new Set(lines.map((line) => line.gender))].map((speaker) => ({ speaker, voice: voices[speaker] }));
  const several = speakers.length > 1;
  const request = {
    model,
    input: [
      {
        type: 'user_input',
        content: lines.map(({ text, gender, style }) => ({
          type: 'text',
          text,
          annotations: [{ type: 'speech_metadata', style, ...(several && { speaker: gender }) }],
        })),
      },
    ],
    response_format: { type: 'audio', mime_type: 'audio/l16' },
    generation_config: { speech_config: several ? { speakers } : [{ voice: speakers[0].voice }] },
  };
  const json = await post('interactions', apiKey, request).catch((error) => {
    if (model === TTS_SPARE || !/per day/i.test(error.message)) throw error;
    return post('interactions', apiKey, { ...request, model: TTS_SPARE });
  });
  const audio = json.steps?.flatMap((step) => step.content ?? []).findLast((part) => part.type === 'audio');
  if (!audio?.data) throw new Error('No audio came back');
  return Uint8Array.fromBase64(audio.data);
}
