# How Live Dub works

Five open AI models work like a small film crew on your free Colab GPU. This page follows one scene through all of them.

1. [The big picture](#1-the-big-picture)
2. [Meet the crew](#2-meet-the-crew)
3. [The journey of one scene](#3-the-journey-of-one-scene)
4. [How the parts talk to each other](#4-how-the-parts-talk-to-each-other)
5. [Keeping picture, voices and music together](#5-keeping-picture-voices-and-music-together)
6. [What happens at the start](#6-what-happens-at-the-start)
7. [Why these models, and what was measured](#7-why-these-models-and-what-was-measured)

---

## 1. The big picture

```mermaid
flowchart LR
    subgraph chrome["🌐 Chrome on your PC"]
        tab["🎞️ Video tab<br>plays the original"]
        player["📺 Player tab<br>shows the dub, about a minute later"]
    end
    subgraph pc["💻 Your PC"]
        studio["🎛️ Studio<br>start.bat"]
    end
    subgraph colab["⚡ Your Google Colab GPU"]
        crew["🎬 The crew<br>five AI models"]
    end
    tab -- "picture and sound" --> player
    player <-- "one scene at a time" --> studio
    studio <-- "Colab CLI, encrypted" --> crew
```

The player is late on purpose. While you watch one minute, the crew dubs the next.

## 2. Meet the crew

| | Role | Model | Gets | Hands on | Size |
|---|---|---|---|---|---|
| 🎚️ | **Sound engineer** | Demucs `htdemucs` | The scene's sound | Voices on one track, music and effects on another | 81 MB |
| 👂 | **Listener** | Whisper large-v3-turbo | The scene's sound | Every word and when it was said | 1.6 GB |
| 🕵️ | **Casting** | wav2vec2 age-gender | The voice of each line | *Man* or *woman* | 347 MB |
| ✍️ | **Script writer** | Gemma 4 12B | The lines, and what was said just before | The same lines in everyday Kannada | 6.7 GB |
| 🎭 | **Voice actor** | OmniVoice | Kannada text, a sample voice, sometimes a length | Spoken Kannada | 3.1 GB |

The sixth member is not a model: the **🎬 director** is ordinary code in the extension. It decides where a scene ends, puts
every line in its place and mixes the sound.

All five are loaded together and use 11 of the GPU's 15 GB, so nobody has to be fetched between scenes.

## 3. The journey of one scene

A real example from the demo film. Times are seconds from the start of the scene.

**🎬 1. Cut.** The player records the tab and cuts the sound where people pause. The first scene is 8 to 14 seconds long, so
that the dub starts sooner; later ones are 18 to 28.

**🎚️ 2. Take the voices out.** Demucs finds the voices. They are subtracted from the original, so music, footsteps and
explosions stay exactly as they were.

**👂 3. Listen.** Whisper writes down each word with its time. The words become lines, with a new line after a full stop or a
short silence. If the scene is already in Kannada, the crew stops here.

```text
13.1 - 14.3   I'm not freaked out by it.
15.8 - 16.8   All right, fine.
```

**🕵️ 4. Cast.** The small voice model listens to each line without the music and says who speaks. Short neighbouring
sentences of the same speaker are joined, because they sound better said together.

```text
13.1 - 14.3   woman   I'm not freaked out by it.
```

**✍️ 5. Write.** Gemma gets the numbered lines, the last four Kannada lines for context, and one example scene that shows how
people really talk. It writes what a Kannada speaker would *say*, not a word-by-word translation. If a line comes back
with letters of another script in it, that line is asked for once more.

```text
I'm not freaked out by it.   →   ನನಗೆ ಭಯ ಆಗ್ತಿಲ್ಲ.
All right, fine.             →   ಸರಿ, ಆಯ್ತು.
```

**🎭 6. Perform.** OmniVoice speaks up to six lines at a time, with the female or the male sample voice. If a line is too long
for its place, it is asked to say it in exactly the time there is.

**🎬 7. Place and play.** Each line starts where the original line did. If it still runs into the next one, it is sped up a
little without changing its pitch. In this scene every line started on time.

### How long it takes

A real scene from a live test, 27.4 seconds of film with 11 seconds of dubbed speech:

```text
voices out       ███            1.6 s
listen and cast  ██             0.8 s
write            ██████████     4.8 s
sending          ████████       4.0 s
perform          ███████████    5.3 s
total                          16.5 s, so the crew keeps ahead of the film
```

Non-stop fast talk can take longer than it lasts: 35 seconds took about 43. Then the player waits for the crew.

## 4. How the parts talk to each other

**The models never talk to each other directly.** A short program on the GPU, [`on_colab.py`](../voice/on_colab.py), hands
each one's result to the next.

```mermaid
sequenceDiagram
    autonumber
    participant P as 📺 Player
    participant S as 🎛️ Studio on your PC
    participant G as ⚡ on_colab.py
    participant D as 🎚️ Demucs
    participant W as 👂 Whisper
    participant V as 🕵️ wav2vec2
    participant M as ✍️ Gemma 4
    participant O as 🎭 OmniVoice

    Note over P: A scene has ended
    P->>S: /prepare: the sound, and the last lines
    S->>G: the sound, ten times smaller
    G->>D: the scene's sound
    D-->>G: the voices alone
    G->>W: the scene's sound
    W-->>G: words with times
    loop every line
        G->>V: the voice in that line
        V-->>G: man or woman
    end
    G->>M: numbered lines and context
    M-->>G: numbered Kannada lines
    G-->>S: sound without voices, and the script
    S-->>P: the same
    P->>S: /speak: Kannada lines, voices, lengths
    S->>G: the same
    G->>O: up to six lines at a time
    O-->>G: speech
    G-->>S: one clip per line
    S-->>P: the same
    Note over P: Place the lines, mix, play
```

| Between | How | What travels |
|---|---|---|
| Video tab → player | Chrome's tab capture | Picture, and 48 kHz stereo sound |
| Player ↔ studio | HTTP on your own PC, `127.0.0.1:8765` | JSON with the sound inside |
| Studio ↔ Colab | Google's Colab CLI library, encrypted. It runs `prepare(…)` and `speak(…)` in your session | Sound as Opus, speech as FLAC |
| `on_colab.py` ↔ four of the models | Inside one Python program | Sound and text in memory |
| `on_colab.py` ↔ Gemma | HTTP inside the Colab computer, to Ollama on `127.0.0.1:11434` | Numbered lines of text |

<details>
<summary><b>The messages themselves</b></summary>
<br>

`POST /prepare`, once per scene:

```jsonc
// from the player
{ "sound": "<48 kHz stereo, base64>", "language": "kn", "earlier": ["male: ನೋಡು ಸೆಲಿಯಾ, …"] }

// back to the player
{ "sound": "<the same without voices>",
  "lines": [{ "start": 13.1, "end": 14.3, "gender": "female",
              "original": "I'm not freaked out by it.", "text": "ನನಗೆ ಭಯ ಆಗ್ತಿಲ್ಲ." }] }
```

`POST /speak`, right after it:

```jsonc
// "seconds" is null when the line may take its natural time
{ "lines": [{ "text": "ನನಗೆ ಭಯ ಆಗ್ತಿಲ್ಲ.", "language": "kn", "voice": "kn-female", "seconds": null }] }

{ "clips": ["<24 kHz speech, base64>"] }
```

`GET /status` answers `{ "status": "ready" }`, or what the studio is doing.
</details>

**Private by design.** Nothing listens on the internet. The studio only answers the extension and programs on your own PC,
and refuses web pages.

## 5. Keeping picture, voices and music together

The recorded sound is the only clock. Picture, dub and subtitles all follow it, so they cannot drift apart.

```text
                     a line is dubbed      and another
original    █████████──────────────█████████──────────██████
no voices   ─────────██████████████─────────██████████──────
Kannada     ─────────██████████████─────────██████████──────
```

Under a dubbed line, the track without voices takes over from the original, so the music does not dip.

| When | The player |
|---|---|
| Two scenes are ready and it has recorded 55 seconds | Starts playing |
| The next scene is not ready yet | Pauses, and goes on by itself |
| The original is 150 seconds ahead | Pauses the original until the lead is down to 90 |
| A scene could not be dubbed | Plays that scene with the original voices |
| The Colab session ends | Says so, and plays the original |

## 6. What happens at the start

`start.bat` or `start.sh` does all this, about 8 minutes in our test:

```mermaid
flowchart LR
    a["🔑 Sign in<br>first time only"] --> b["⚡ Borrow a GPU<br>from Colab"] --> c["📦 Install the<br>programs there"]
    c --> d["🎚️👂🕵️🎭 Load<br>four models"] --> f["✅ Ready"]
    b --> e["✍️ Load Gemma 4<br>and let it practise once"] --> f
```

The models, about 12 GB, go straight from the internet to Colab. After a start they stay loaded until you press Ctrl+C.

## 7. Why these models, and what was measured

- **Listening:** Whisper hears the original sound, not the voices alone. On the voices alone it lost full stops and lines.
- **Man or woman:** the voice model was right on 28 of 30 lines. A simple pitch rule took a shouting man for a woman.
- **Script:** tried on two scenes. Sarvam-Translate is accurate but bookish, TranslateGemma 12B bookish too, Gemma E4B
  fast but weaker. One example scene in the prompt helps more than rules. Asking for JSON made Gemma 8 times slower, so it
  answers in numbered lines. Some lines still miss the exact meaning.
- **Voice:** chosen by ear. With the same seven lines, a Kannada Whisper model misheard 13% of OmniVoice's letters, 10 to 17%
  of Indic-Speak's, 26% of Gemini TTS's and 38% of Indic Parler-TTS's. That measures clearness, not naturalness.
- **Speed of the voice:** 16 steps, half the default. Each line costs about a second, mostly for the sample voice, so the
  samples are short (3.4 and 4.5 seconds).
- **In step:** of 18 lines of fast talk, 17 were on time and one was 0.34 seconds late.
- **Music:** on speech over known music, the music's level changed by 0.5 dB, and the voice dropped by 40 dB.

**Limits**

- OmniVoice takes no acting directions. Its feeling comes from the sample voice, one for women and one for men, both
  synthetic. To change one, replace the clip (3 to 10 seconds) in [`voice/voices/`](../voice/voices) and its exact words in
  `texts.json`.
- Sung lyrics are not always told apart from speech and may be dubbed.
- OmniVoice and the man-or-woman model are for non-commercial use only. Colab gives one free GPU at a time and its rules bar
  serving media to others, so this is for personal use.

An earlier version used Gemini instead of these models; it is kept under the tag `gemini-version`.
