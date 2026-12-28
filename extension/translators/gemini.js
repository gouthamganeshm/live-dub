// Live speech-to-speech translation through Gemini. Runs in the browser and in Node.
// Input: 16 kHz mono PCM16 bytes. Output: 24 kHz mono PCM16 bytes.

const MODEL = 'models/gemini-4-live-translate';
const ENDPOINT =
  'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent';

// No systemInstruction on purpose: in our tests every instruction we tried, even one written in
// Kannada, made the model slip into Korean in an emotional scene (8 of 8 runs, against 0 of 5 without).
export function buildSetup({ languageCode, voiceName }) {
  const generationConfig = {
    responseModalities: ['AUDIO'],
    // Stay silent when the speaker already uses the target language.
    translationConfig: { targetLanguageCode: languageCode, echoTargetLanguage: false },
  };
  // Without a preset voice the model mirrors each speaker's own tone, pacing and pitch.
  if (voiceName) {
    generationConfig.speechConfig = { voiceConfig: { prebuiltVoiceConfig: { voiceName } } };
  }
  return {
    setup: {
      model: MODEL,
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      generationConfig,
    },
  };
}

/**
 * Opens a session and resolves once Gemini is ready for audio.
 * To finish a sentence send a few seconds of silence; audioStreamEnd cuts it off.
 * Handlers: onAudio(bytes), onSourceText(text), onDubText(text), onGoAway(timeLeft), onClose({code, reason})
 */
export function connectGemini({ apiKey, handlers = {}, WebSocketImpl = WebSocket, ...options }) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocketImpl(`${ENDPOINT}?key=${encodeURIComponent(apiKey)}`);
    socket.binaryType = 'arraybuffer';
    let ready = false;

    const send = (message) => {
      if (socket.readyState === 1) socket.send(JSON.stringify(message));
    };
    const session = {
      sendAudio: (bytes) =>
        send({ realtimeInput: { audio: { data: bytes.toBase64(), mimeType: 'audio/pcm;rate=16000' } } }),
      close: () => socket.close(1000),
    };

    socket.onopen = () => send(buildSetup(options));
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(typeof data === 'string' ? data : new TextDecoder().decode(data));
      if (message.setupComplete) {
        ready = true;
        resolve(session);
      }
      if (message.goAway) handlers.onGoAway?.(message.goAway.timeLeft);
      const content = message.serverContent;
      if (!content) return;
      if (content.inputTranscription?.text) handlers.onSourceText?.(content.inputTranscription.text);
      if (content.outputTranscription?.text) handlers.onDubText?.(content.outputTranscription.text);
      for (const part of content.modelTurn?.parts ?? []) {
        if (part.inlineData?.data) handlers.onAudio?.(Uint8Array.fromBase64(part.inlineData.data));
      }
    };
    socket.onclose = ({ code, reason }) => {
      if (ready) handlers.onClose?.({ code, reason });
      else reject(new Error(`Gemini refused the session (code ${code}): ${reason || 'no reason given'}`));
    };
    // The close event that follows carries the useful code and reason.
    socket.onerror = () => {};
  });
}
