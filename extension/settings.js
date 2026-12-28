export const DEFAULTS = {
  apiKey: '',
  mode: 'acted', // 'acted': natural voice, about a minute late; 'live': instant
  voice: 'omnivoice', // who performs the acted style: 'omnivoice' (on the user's Colab) or 'gemini'
  languageCode: 'kn',
  voiceName: '', // empty: mirror each speaker
  dubVolume: 1,
  originalVoice: 0, // acted: how much of the original voices is left under the dub; music and effects always stay
  originalVolume: 0.15, // live: the whole original sound while the dub is speaking
  subtitles: true,
};
