# How the Colab version works

> [!NOTE]
> This page is about the **Colab version**. Live Dub Lite works with other, smaller models:
> [how Lite works](../live-dub-lite/README.md#how-it-works).

Seven open AI models share five jobs, like a small film crew on your free Colab GPU. This page follows one scene through all of them.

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
        player["📺 Player tab<br>shows the dub, a minute or more later"]
    end
    subgraph pc["💻 Your PC"]
        studio["🎛️ Studio<br>start.bat"]
    end
    subgraph colab["⚡ Your Google Colab GPU"]
        crew["🎬 The crew<br>seven AI models"]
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
| 🕵️ | **Casting** | ECAPA, wav2vec2 age-gender, wav2vec2 emotion | The voice of each line | *Who* it is, man, woman or child, and how excited | three small ones |
| ✍️ | **Script writer** | Gemma 4 12B | The lines, and what was said just before | The same lines in everyday Kannada | 6.7 GB |
| 🎭 | **Voice actor** | OmniVoice | Kannada text, the character's sample voice, sometimes a length | Spoken Kannada | 3.1 GB |

The last member is not a model: the **🎬 director** is ordinary code in the extension. It decides where a scene ends, puts
every line in its place and mixes the sound.

All of them are loaded together on the GPU, so nobody has to be fetched between scenes.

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

**🕵️ 4. Cast.** Three small models listen to each line without the music:

- **ECAPA** tells voices apart. Lines that sound alike belong to one character, and the studio remembers the characters for the
  whole video.
- **wav2vec2 age-gender** says whether it is a man, a woman or a child.
- **wav2vec2 emotion** says how excited the line sounds, from calm to shouting.

Each new character gets a voice from a set of 14: six women, seven men and a child. It is the one nearest in pitch that nobody
else in the video has yet. Almost every voice has a calm and a loud sample, and the line gets the one that fits its excitement.
Somebody who says only a word or two is taken for the character they sound most like. Short neighbouring sentences of the same
speaker are joined, because they sound better said together.

```text
 3.0 -  5.4   man 7, loud     Look, Celia, we have to follow our passions.
 8.9 - 12.8   woman 6, loud   Why don't you just admit that you're freaked out by my robot hand?
```

**✍️ 5. Write.** Gemma gets the numbered lines, the last four Kannada lines for context, and one example scene that shows how
people in Mysuru really talk. Each line comes with a word limit, taken from the time there is. Gemma first notes who talks
to whom, ನೀನು or ನೀವು, and the mood; then it writes what a Kannada speaker would *say*, not a word-by-word translation.
It also marks a laugh, a sigh or a gasp, and writes numbers in words, because the voice cannot read digits. If a line comes back with digits or letters of another
script in it, that line is asked for once more; digits that are still there are turned into words.

Kannada often takes longer to say than English. A line that needs more than about a third more time than it has goes back to
Gemma to be said in fewer words. Lines with numbers are left alone, because shortening sometimes changed the number. Last, a
short list turns bookish forms that slip through into spoken ones: ನನಗೆ becomes ನಂಗೆ, ವಿಚ್ಛೇದನ becomes ಡಿವೋರ್ಸ್.

```text
I'm not freaked out by it.   →   ನಂಗೆ ಭಯ ಆಗ್ತಿಲ್ಲ.
All right, fine.             →   ಸರಿ, ಆಯ್ತು.
```

**🎭 6. Perform.** OmniVoice speaks up to four lines at a time, each in its character's voice, and performs the marked
laughs, sighs and gasps. Every line comes with the time it may take, at a pace where each word is clear: 12.5 letters a second. If
it is still too long for its place, it is asked to say it a little faster, at most 1.15 times.

Then Whisper listens to the Kannada. If it cannot recognise a line, or the line stops in the middle of its last word, it is
spoken once more with a little more time, and the better one is used. Each line is made as loud as the original one was, so a whisper stays quiet and a shout is loud.

**🎬 7. Place and play.** Each line starts where the original line did. If it still runs into the next one, it is sped up a
little without changing its pitch, at most 1.1 times. The next line then starts a bit late. Only when the dub is more than
1.2 seconds late does it catch up faster, at most 1.3 times.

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

Non-stop fast talk can take longer than it lasts: 35 seconds took about 49. Then the player waits for the crew.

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
        V-->>G: whose voice, man, woman or child, how excited
    end
    G->>M: numbered lines and context
    M-->>G: numbered Kannada lines
    G->>M: lines that are too long
    M-->>G: shorter ones
    G-->>S: sound without voices, and the script
    S-->>P: the same
    P->>S: /speak: Kannada lines, voices, lengths
    S->>G: the same
    G->>O: up to four lines at a time
    O-->>G: speech
    G->>W: the speech
    W-->>G: what it understood
    Note over G: Gibberish is spoken again
    G-->>S: one clip per line
    S-->>P: the same
    Note over P: Place the lines, mix, play
```

| Between | How | What travels |
|---|---|---|
| Video tab → player | Chrome's tab capture | Picture, and 48 kHz stereo sound |
| Player ↔ studio | HTTP on your own PC, `127.0.0.1:8765` | JSON with the sound inside |
| Studio ↔ Colab | Google's Colab CLI library, encrypted. It runs `prepare(…)` and `speak(…)` in your session | Sound as Opus, speech as FLAC |
| `on_colab.py` ↔ all models but Gemma | Inside one Python program | Sound and text in memory |
| `on_colab.py` ↔ Gemma | HTTP inside the Colab computer, to Ollama on `127.0.0.1:11434` | Numbered lines of text |

<details>
<summary><b>The messages themselves</b></summary>
<br>

`POST /prepare`, once per scene:

```jsonc
// from the player
{ "sound": "<48 kHz stereo, base64>", "language": "kn", "earlier": ["male: ನೋಡು ಸೆಲಿಯಾ, …"],
  "film": "<the same for all scenes of one dub>" }

// back to the player
{ "sound": "<the same without voices>",
  "lines": [{ "start": 13.1, "end": 14.3, "gender": "male", "voice": "man7", "tone": 1, "level": -21.5,
              "original": "I'm not freaked out by it.", "text": "ನಂಗೆ ಭಯ ಆಗ್ತಿಲ್ಲ.", "sound": null }] }
```

`POST /speak`, right after it:

```jsonc
// "seconds" is the time the line may take
// "tone" is the sample to use, 0 calm or 1 loud; "level" is the loudness of the original line
{ "lines": [{ "text": "ನಂಗೆ ಭಯ ಆಗ್ತಿಲ್ಲ.", "language": "kn", "voice": "man7", "tone": 1, "level": -21.5, "seconds": 1.8 }] }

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
    c --> d["🎚️👂🕵️🎭 Load the<br>other models"] --> f["✅ Ready"]
    b --> e["✍️ Load Gemma 4<br>and let it practise once"] --> f
```

The models, about 12 GB, go straight from the internet to Colab. After a start they stay loaded until you press Ctrl+C.

## 7. Why these models, and what was measured

- **Listening:** Whisper hears the original sound, not the voices alone. On the voices alone it lost full stops and lines.
- **Man or woman:** the voice model was right on 28 of 30 lines. A simple pitch rule took a shouting man for a woman.
- **Who speaks:** two people were kept apart in a comedy scene, a quarrel and a sad scene, and six in a crowd. Lines of a second or
  less are the hard ones.
- **Rushing:** when the voice was asked to speak 1.2 to 1.7 times faster, Whisper misheard 35 to 61% of the letters instead of 24%. So
  long lines are now shortened, not hurried.
- **Script:** tried on two scenes. Sarvam-Translate is accurate but bookish, TranslateGemma 12B bookish too, Gemma E4B
  fast but weaker. One example scene in the prompt helps more than rules. Asking for JSON made Gemma 8 times slower, so it
  answers in numbered lines. Some lines still miss the exact meaning.
- **Voice:** chosen by ear. With the same seven lines, a Kannada Whisper model misheard 13% of OmniVoice's letters, 10 to 17%
  of Indic-Speak's, 26% of Gemini TTS's and 38% of Indic Parler-TTS's. That measures clearness, not naturalness.
- **Time for each line:** of 48 lines in eight voices, 11 came out as gibberish when the voice chose the length itself, and 1 to 3
  when it was given 12.5 to 14.5 letters a second. Of 14 lines that were unclear or stopped too early, a second try with 12% more
  time left one.
- **Speed of the voice:** 32 steps, its maker's default: 21 seconds of speech take 12 seconds. 32 was
  good enough by ear, and 64 take twice as long. The sample voices are short, about 4 seconds, because every line pays for them.
- **In step:** of 18 lines of fast talk, 17 were on time and one was 0.34 seconds late.
- **Music:** on speech over known music, the music's level changed by 0.5 dB, and the voice dropped by 40 dB.

**Limits**

- OmniVoice takes no acting directions. Its feeling comes from the sample: calm or loud, nothing in between.
- The 14 voices were invented by OmniVoice itself; no real person was copied. To change one, replace its clip (3 to 10 seconds)
  in [`voice/voices/`](../voice/voices) and its exact words in `cast.json`. Let it finish its last word and end in about 0.2
  seconds of silence: OmniVoice ends its lines the way the sample ends, and takes over its pace.
- With more than six women or seven men in a video, some share a voice. A very short line can get the wrong character's voice.
- Sung lyrics are not always told apart from speech and may be dubbed.
- OmniVoice and the two wav2vec2 models are for non-commercial use only. Colab gives one free GPU at a time and its rules bar
  serving media to others, so this is for personal use.

An earlier version used Gemini instead of these models; it is kept under the tag `gemini-version`.
