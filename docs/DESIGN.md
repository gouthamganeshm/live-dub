# How Live Dub works

Everything runs on open models on the user's own Colab GPU. An earlier version, tag `gemini-version`, used Gemini.

## In the browser

The extension opens a player tab (`extension/player/`) that shows the original tab about a minute late.

1. Record the tab's picture and sound. The sound samples are the only clock; picture and dub follow it.
2. Cut the sound into scenes at pauses (`scenes.js`).
3. Per scene, one request (`studio.js`, `/prepare`): Demucs takes the voices out, Whisper times every word, a small
   voice model hears man or woman, Gemma writes the Kannada lines. A second one (`/speak`) has OmniVoice perform them.
4. Put each line where the original was, hurry it by up to 1.45x if needed (`take.js`).
5. Replay once two scenes are ready and the recording is 55 s ahead. If a scene is late, the player waits for it.

The original is paused when it gets 150 s ahead. A failed scene plays with the original voice.

## On the user's Colab GPU

```
player tab --> 127.0.0.1:8765 (voice/bridge.py) --> official Colab CLI --> Colab session, T4 (voice/on_colab.py)
```

- **Start**: `start.bat` or `start.sh` asks for a GPU, installs the models and keeps them loaded. Ctrl+C stops the GPU.
- **Private**: nothing listens on the internet. The bridge refuses web pages and runs code in the Colab session.
- **Voices**: `voice/voices/`, one female and one male Kannada reference, both synthetic (made with Indic Parler-TTS).
  To change a voice, replace the clip (3 to 10 s) and its exact words in `texts.json`.
- **In step**: OmniVoice can speak a line in an exact time, so lines that would run into the next are shortened.
  18 lines of fast talk: 17 on time, one 0.34 s late.
- **Music and effects stay**: Demucs (`htdemucs`, MIT) on the same GPU takes the voices out of each scene. Under the
  dub this voice-free track replaces the original at full volume; between lines the original itself plays. Measured
  on speech over known music: music level changed by 0.5 dB, the voice dropped by 40 dB, no shift in time.
- **Speed** (16 steps): each line costs about 1 s, mostly for the voice sample, so samples are short (3.4 and 4.5 s)
  and neighbouring short sentences of one speaker are joined.
- **Listening**: Whisper large-v3-turbo on the original sound; on the voices alone it lost its full stops and lines.
- **Man or woman**: `audeering/wav2vec2-large-robust-6-ft-age-gender` (non-commercial), right on 28 of 30 lines; a
  pitch rule took a shouting man for a woman.
- **Script**: Gemma 4 12B through Ollama. Tried on two scenes: Sarvam-Translate is accurate but bookish, TranslateGemma
  12B bookish too, Gemma E4B fast but weaker. An example scene in the prompt helps more than rules. Forced JSON made it
  8 times slower, so it answers in numbered lines. It is weaker than Gemini: some lines miss the exact meaning.
- **Whole scene**: 25 s of steady talk takes about 25 s, 35 s of very fast talk about 43 s; then the player waits.
- **Sung lyrics** are not told apart from speech and may be dubbed.
- **Limits**: OmniVoice takes no acting notes; its feeling comes from the reference clip. Its weights are for
  non-commercial use only. Colab gives one free GPU at a time, not guaranteed, at most 12 hours, and its rules bar
  serving media or web services, so this is for occasional personal use.

Also tried, with the same seven lines (letters a Kannada Whisper model heard wrong; not a measure of naturalness):
Gemini TTS 26%, Indic Parler-TTS 38%, OmniVoice 13%, Indic-Speak 10 to 17%. OmniVoice was chosen by ear.
