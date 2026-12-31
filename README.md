<p align="center">
  <img src="docs/media/banner.png" alt="Live Dub: hear English videos in everyday spoken Kannada" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Live%20Dub%20Lite-0.2.0-1b74ff?style=for-the-badge" alt="Live Dub Lite 0.2.0">
  <img src="https://img.shields.io/badge/Colab%20version-0.3.1-b3261e?style=for-the-badge" alt="Colab version 0.3.1">
  <img src="https://img.shields.io/badge/Chrome-140%2B-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chrome 140 or newer">
  <img src="https://img.shields.io/badge/API%20keys-none-2e7d32?style=for-the-badge" alt="No API keys">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-6f42c1?style=for-the-badge" alt="Licence: MIT"></a>
</p>

<p align="center">
  <b>A Chrome extension that dubs English videos into everyday spoken Kannada,</b><br>
  the way people talk at home, and with the film's own music and sound effects left in.
</p>

<p align="center">
  <a href="#compare"><b>Compare the two versions</b></a> ·
  <a href="#lite"><b>🔌 Live Dub Lite</b></a> ·
  <a href="#colab"><b>🎭 Colab version</b></a> ·
  <a href="#use"><b>▶️ How to use it</b></a> ·
  <a href="#drawbacks">Drawbacks</a> ·
  <a href="docs/ROADMAP.md">What comes next</a>
</p>

---

<a id="compare"></a>

## 🧭 Two versions, pick one

There are two separate extensions in this project. They do the same job in different places: **Lite runs on your own computer,
the Colab version borrows a graphics card from Google.** You need only one of them.

| | 🔌 **[Live Dub Lite](#lite)** | 🎭 **[Colab version](#colab)** |
|---|---|---|
| **In one line** | Plug and play | More expressive, more to set up |
| **Where the AI runs** | In your browser, on your own processor | On a free graphics card at Google Colab |
| **You install** | One folder in Chrome | One folder in Chrome, Python, and a studio program |
| **Google account** | Not needed | Needed, a free one |
| **First set-up** | A few clicks, then one download of 427 MB | About 20 minutes |
| **Every time after that** | Press **Dub this tab** | Start the studio, about 8 minutes, then **Dub this tab** |
| **The dub begins after** | 29 to 37 seconds | About a minute |
| **The player runs behind by** | 28 to 48 seconds | 1 to 2½ minutes |
| **Internet** | Once, for the download | All the time |
| **Sound of your video** | Never leaves your computer | Goes to your own Colab session |
| **Your computer** | 4 or more processor cores, 3 GB of free memory | Any that runs Chrome |
| **Time limit** | None | A free session lasts 12 hours at most, and a graphics card is not always free |
| **Translator** | IndicTrans2, a phrasebook and rules for spoken Kannada | Gemma 4 12B, which reads the conversation so far |
| **Voices** | 14, calm or upset. No laughing, crying or whispering | 14, calm or loud. It also performs laughs, sighs and gasps |
| **AI models** | 6 small ones, 540 MB together | 7 large ones, about 12 GB together |
| **Folder in this project** | [`live-dub-lite`](live-dub-lite) | [`extension`](extension) and [`voice`](voice) |
| **Full guide** | [Live Dub Lite guide](live-dub-lite/README.md) | [Setup guide](docs/SETUP.md) |

> [!TIP]
> **New here? Take [Live Dub Lite](#lite).** Try the Colab version when you want more expressive voices, or when your computer is
> too slow for Lite.

---

<a id="lite"></a>

# 🔌 Live Dub Lite

**Everything runs inside your browser.** No account, no key, no Python, no server, no graphics card.

<p>
  <a href="https://github.com/gouthamganeshm/live-dub/releases/latest/download/live-dub-lite.zip"><img src="https://img.shields.io/badge/Download-live--dub--lite.zip-1b74ff?style=for-the-badge" alt="Download live-dub-lite.zip"></a>
  <a href="live-dub-lite/README.md"><img src="https://img.shields.io/badge/Read-the%20full%20guide-333333?style=for-the-badge" alt="Read the full guide"></a>
</p>

### See it in 65 seconds

https://github.com/user-attachments/assets/0fcd6dee-bca4-48f0-b164-d1c12f9ed9b7

**🔊 Press play, then turn the sound on with the speaker button.** Set-up, one click, and the Kannada dub of a public speech,
recorded with version 0.1.0. The voice is computer-made, not the speaker's own, and the AI translation may contain mistakes. Video: The
White House, public domain, via
[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:President_Trump_Delivers_Remarks,_Dec._10,_2026.webm).

### New in version 0.2.0

| | |
|---|---|
| 🧔 **Men sound like men** | A man who speaks high, in a speech for example, no longer gets a woman's voice |
| 🧩 **Whole sentences** | A sentence that goes on after a pause is translated in one piece |
| ⏱️ **Better in step** | Picture and sound no longer drift apart when the computer is busy |
| 🗣️ **More natural Kannada** | *300 million* is ಮೂವತ್ತು ಕೋಟಿ, and respected people are ಅವ್ರು |

You have version 0.1.0? [How to update](live-dub-lite/README.md#new-in-version-020).

### Get started

1. **[Download live-dub-lite.zip](https://github.com/gouthamganeshm/live-dub/releases/latest/download/live-dub-lite.zip)** (about 90 MB)
   and unpack it: right-click the file, then **Extract All**. Keep the folder where it is.
2. Open `chrome://extensions`, turn on **Developer mode** (**1**), press **Load unpacked** (**2**) and choose the folder
   `live-dub-lite`. Its card appears (**3**).
3. Play an English video, press **Live Dub Lite**, then **Dub this tab**. The first time, it downloads 427 MB of AI models;
   when that is done, play the video from the beginning again. After that, the dub begins in about half a minute.

<img src="live-dub-lite/docs/add-extension.png" alt="Chrome's extensions page: Developer mode is marked 1, Load unpacked 2, and the Live Dub Lite card 3" width="760">

### The first start takes a while

This is normal, and it happens **only once**: the player downloads 427 MB of AI models and shows how far it is, in per cent.

| Your internet | 100 Mbit/s | 50 Mbit/s | 25 Mbit/s | 10 Mbit/s | 5 Mbit/s |
|---|---|---|---|---|---|
| **The download takes about** | half a minute | 1 minute | 2 to 2½ minutes | 6 minutes | 11 minutes |

- **Leave the player tab open** until it reaches 100 %.
- **The video goes on playing meanwhile, and that part is not dubbed.** When the download is done, go to the original tab and play the
  video from the beginning again.
- **Did the internet break off?** Press **Dub this tab** again. Finished files are kept.
- **Every time after that,** also after restarting the computer, the dub begins in about half a minute without any download.

### How it works

```mermaid
flowchart LR
    tab["🎞️ Video tab"] -->|sound| cut["✂️ Scenes<br>6 to 20 s"]
    subgraph pc["💻 Your browser"]
        cut --> part["🎚️ Spleeter<br>takes the voices out"]
        cut --> listen["👂 TinyASR, WeSpeaker<br>what was said, and by whom"]
        listen --> write["✍️ IndicTrans2<br>and a phrasebook"] --> speak["🎭 Pocket TTS<br>speaks it"]
    end
    part -->|music and effects| player["📺 Player tab"]
    speak -->|Kannada voices| player
```

| Job | Model | Size | Licence |
|---|---|---|---|
| 🔔 Notice when somebody speaks | [Silero VAD](https://github.com/snakers4/silero-vad) | 2 MB | MIT |
| 👂 Hear the words | [TinyASR](https://github.com/dkaraush/tinyasr) | 33 MB | Apache 2.0 |
| 🎚️ Take the voices out | [Spleeter](https://github.com/deezer/spleeter) | 79 MB | MIT |
| 🕵️ Tell people apart | [WeSpeaker](https://huggingface.co/Wespeaker/wespeaker-voxceleb-resnet34-LM) | 27 MB | CC BY 4.0 |
| ✍️ Write the Kannada | [IndicTrans2 200M](https://github.com/AI4Bharat/IndicTrans2) | 297 MB | MIT |
| 🎭 Speak it | [Pocket TTS](https://huggingface.co/kyutai/pocket-tts), [taught Kannada](https://huggingface.co/Thanushttk/pocket-tts-multilingual) | 101 MB | CC BY 4.0 |

**Measured** on a laptop with an Intel Core 5 210H and 16 GB of memory, in four recordings: 36 to 44 % of the processor, 2.8 GB of
memory for the whole browser (about 4 GB with everyday tabs open), and up to three waits of 3 to 6 seconds in five to six minutes.

▶️ **Next:** [play, pause, jump and stop](#use), and the [drawbacks](#drawbacks).
📖 **[The Live Dub Lite guide](live-dub-lite/README.md)** has every step, all buttons, and what to do if something goes wrong.

---

<a id="colab"></a>

# 🎭 Live Dub, the Colab version

**Larger models on a free Google Colab graphics card,** under your own Google account. The extension on your PC talks to them
through a small program, the *studio*. You never open a notebook or write code.

### See it, and hear it

https://github.com/user-attachments/assets/ae0e572b-93a5-4d6e-90aa-4d5fa945017a

**🔊 Press play, then turn the sound on with the speaker button.** 33 seconds: the original first, then the Kannada dub. The voices,
words and timing are the studio's real output, mistakes included; only the picture and subtitles were put together
afterwards. If a video does not start, reload the page.

### What you need

| | What | Do I set it up? |
|---|---|---|
| 👤 | **Google account** | **Yes.** A free, personal Gmail account. It gives you the graphics card on [Google Colab](https://colab.research.google.com) |
| 🌐 | **Google Chrome 140+** | **Yes** |
| 🐍 | **[Python 3.12+](https://www.python.org/downloads/)** | **Yes.** On Windows, tick *Add python.exe to PATH* if the installer offers it |
| ⌨️ | **Google Colab CLI** | No, `start.bat` / `start.sh` installs it. You only sign in to Google once |
| 🤖 | **AI models** | No, they are downloaded on Colab, not on your PC |
| 🤗 | **Hugging Face account, token or CLI** | Not needed. None of the models asks for approval |
| 🔑 | **API keys, paid plan, own graphics card** | Not needed |

Tested on **Windows 11**. Google supports its Colab CLI on macOS and Linux only; it works on Windows in our tests, while
macOS and Linux are untested with this project.

### Get started

**1. Get the files** and keep the folder where it is. [Download the ZIP](https://github.com/gouthamganeshm/live-dub/archive/refs/heads/main.zip) of the whole project and unpack it, or:

```sh
git clone https://github.com/gouthamganeshm/live-dub.git
```

**2. Start the studio**

| Windows | macOS / Linux |
|---|---|
| Double-click `start.bat` (Windows may show it as just `start`) | `sh start.sh` |

**3. Sign in to Google** (first time only)

Copy the long link (**1**) into your browser, approve, copy the code Google gives you (**2**), and paste it into the
window (**3**). Google's pages say *Google Auth Library* and *gcloud CLI*; that is normal.

<p>
  <img src="docs/media/setup/sign-in-window.png" alt="The studio window: the link to copy is marked 1, the place to paste the code is marked 3" width="640">
  <img src="docs/media/setup/google-code.png" alt="Google's page with the code and a Copy button, marked 2" width="190">
</p>

**4. Wait for "The dubbing studio is ready"**

This takes **about 8 minutes, every time you start**, not only the first time. Colab lends you an empty computer each time, so about
12 GB of AI models have to be downloaded to it again. That does not use your own internet connection. Leave the window open.

**5. Add the extension** (first time only)

Open `chrome://extensions` → turn on **Developer mode** (**1**) → **Load unpacked** (**2**) → choose the `extension` folder
(not `live-dub-lite`, which is the other version).

<img src="docs/media/setup/add-extension.png" alt="Chrome's extensions page: Developer mode is marked 1, Load unpacked 2, and the Live Dub card 3" width="760">

**6. Dub something**

Play an English video, click **Live Dub**, then **Dub this tab**. The Kannada player opens and starts about a minute later.

**7. Finish**

Press **Ctrl+C** in the studio window, so that your free graphics card time is not used up.

<details>
<summary><b>Quick answers</b></summary>
<br>

| | |
|---|---|
| **Is the graphics card still running?** | Windows: `.venv\Scripts\colab sessions` · macOS / Linux: `.venv/bin/colab sessions` |
| **Stop it by hand** | the same, with `stop -s live-dub` instead of `sessions` |
| **Colab refuses a graphics card (`412`)** | One is already in use, or the free quota is used up. Close other notebooks or try later |
| **What went wrong?** | Look at the last lines of `studio.log` in the project folder |
| **Something else** | [Troubleshooting](docs/SETUP.md#12-if-something-goes-wrong) |

</details>

### How it works

The models work like a small film crew:

```mermaid
flowchart LR
    tab["🎞️ Video tab"] -->|picture and sound| player["📺 Player<br>a minute or more behind"]
    player -->|a scene| studio["🎛️ Studio<br>on your PC"]
    studio -->|Colab CLI| demucs
    subgraph gpu["⚡ Your Colab graphics card"]
        demucs["🎚️ Demucs"] --> whisper["👂 Whisper"] --> wav["🕵️ ECAPA, wav2vec2"] --> gemma["✍️ Gemma 4"] --> omni["🎭 OmniVoice"]
    end
    omni -->|Kannada voices,<br>music and effects| player
```

| Job | Model | Licence |
|---|---|---|
| 🎚️ Take the voices out, keep music and effects | [Demucs](https://github.com/adefossez/demucs) `htdemucs` | MIT |
| 👂 Write down every word, and when it was said | [Whisper large-v3-turbo](https://huggingface.co/deepdml/faster-whisper-large-v3-turbo-ct2) | MIT |
| 🕵️ Tell voices apart | [ECAPA-TDNN](https://huggingface.co/speechbrain/spkrec-ecapa-voxceleb) | Apache 2.0 |
| 🕵️ Man, woman or child | [wav2vec2 age-gender](https://huggingface.co/audeering/wav2vec2-large-robust-6-ft-age-gender) | CC BY-NC-SA 4.0 |
| 🕵️ Calm or excited | [wav2vec2 emotion](https://huggingface.co/audeering/wav2vec2-large-robust-12-ft-emotion-msp-dim) | CC BY-NC-SA 4.0 |
| ✍️ Write the line the way people say it | [Gemma 4 12B](https://huggingface.co/google/gemma-4-12B-it) | Apache 2.0 |
| 🎭 Speak it, in the time there is | [OmniVoice](https://huggingface.co/k2-fsa/OmniVoice) | CC BY-NC |

**One line's journey**, from the demo film:

| | |
|---|---|
| 👂 heard at 13.1 s | *I'm not freaked out by it.* |
| 🕵️ cast | one of 14 voices, kept for that character |
| ✍️ written | **ನಂಗೆ ಭಯ ಆಗ್ತಿಲ್ಲ.** |
| 🎭 spoken | in that voice, starting at 13.1 s, over the film's own music |

**Measured:** a scene of 27 seconds took 16.5 seconds to dub.

▶️ **Next:** [play, pause, jump and stop](#use), and the [drawbacks](#drawbacks).
📖 **[Setup guide](docs/SETUP.md)**: every step in detail, for people who are new to Colab and Hugging Face.
**[The full story](docs/HOW-IT-WORKS.md)**: every step inside, timings, and why these models.

---

<a id="both"></a>

# 🤝 For both versions

### What you get

| | |
|---|---|
| 🗣️ **Spoken Kannada** | The way people talk at home, not textbook language |
| 🎵 **Music and effects stay** | Only the original voices are taken out |
| ⏱️ **In step with the picture** | Every line is placed where the original was spoken |
| 👥 **A voice for everybody** | Seven men, six women and a child. The same person keeps the same voice |
| 🌐 **Not tied to one site** | It follows the tab's sound, so it works with ordinary web players |
| 🔑 **No keys, no fees** | Open models only |

<a id="use"></a>

### ▶️ Play, pause, jump and stop

Both versions have the same player. **The idea in one sentence:** the original plays in its own tab, and the player shows it to you in Kannada
a little later, like a television programme with a delay.

<img src="live-dub-lite/docs/player.jpg" alt="The player with a film about our galaxy and Kannada subtitles. Marked: 1 the original tab, 2 the player tab, 3 Pause, 4 Back 10 s, 5 Full screen, 6 how far it is behind, 7 Go to original tab" width="760">

*Picture in the player: NASA, STScI, Caltech/IPAC*

| | What it is |
|---|---|
| **1** | **The original tab.** The film really plays here. Leave this tab open. The small blue sign means that Chrome is recording it, which is normal |
| **2** | **The player tab.** Watch here |
| **3** | **Pause**, and **Play** to go on |
| **4** | **Back 10 s**: hear the last ten seconds again |
| **5** | **Full screen**. Press **Esc** on the keyboard to leave it |
| **6** | How far the player is behind the original. This is normal: the dub is made in that time |
| **7** | **Go to original tab**: takes you to **1** |

| I want to … | Do this | What happens |
|---|---|---|
| **Pause** | Press **Pause** in the player | Picture and dub stop. The original goes on and is recorded, so nothing is lost. When it is two minutes (Lite) or two and a half minutes (Colab version) ahead, the extension pauses it by itself, and lets it go on later |
| **Go on** | Press **Play** in the player | It goes on where you stopped |
| **Hear something again** | Press **Back 10 s**, several times if you like | You can go back about 90 seconds. Older parts are no longer kept |
| **Jump forward, or far back** | The player has no bar to drag. Press **Go to original tab**, drag the bar of the original video, and come back to the player tab | The player first plays what it had already recorded, and then jumps. So you see the jump about half a minute later with Lite, and a minute or more later with the Colab version |
| **Jump without that wait** | Stop dubbing, drag the bar in the original, and press **Dub this tab** again | The dub starts afresh from the new place, after half a minute (Lite) or a minute (Colab version) |
| **Pause the original** | Better not: use **Pause** in the player. If you did, press play in the original again | The player uses up its head start, then says *The original video is paused or finished*. Afterwards it may stop a few times to prepare. **Tip:** press **Pause** in the player for half a minute, and it gets ahead again |
| **Change the loudness** | **Dub volume** in the small window of the extension is only for the Kannada voices. For everything, use the volume of your computer | It changes at once, and is remembered |
| **Hear the English too** | Turn up **Original voices under the dub** | You hear it softly under the Kannada |
| **Switch subtitles off** | Take the tick away from **Show subtitles** | It changes at once |
| **Watch the next video** | Play it in the same original tab | The dub goes on with it |
| **Dub another tab** | Open that tab, press the extension’s button, then **Dub this tab instead** | Only one tab can be dubbed at a time. The first dub stops |
| **Stop** | Close the player tab, or press the extension’s button and then **Stop dubbing** | The original gets its own sound back **and may go on playing**. Pause it there if you do not want it |

**While it is dubbing**

- **Keep the original video in sight in its tab.** The player shows a recording of that tab. If you scroll the video away there, it is
  gone from the player too.
- **Do not mute the original**, neither the video nor the tab, and leave its volume up. You will not hear it twice: Chrome sends its sound to the player.
- **Leave the original at normal speed (1×).** Faster speech is harder to understand and leaves less time for the Kannada.
- **Switch off the original's own subtitles.** They are part of the recorded picture, and so are its buttons while the mouse is over the video.
- **Keep the Chrome window open and in front.** A window behind another one gets less power. With Lite the dub then began after 88 seconds instead of 32.
- **Do not reload the player tab.** If something is stuck, close it and press **Dub this tab** again.
- **Advertisements** in English are dubbed like everything else.

**What the messages mean**

| The player says | It means |
|---|---|
| *Preparing the dub…* | It is working on the next scene. Wait, it goes on by itself |
| *Waiting for sound* | The original is not playing, or it is muted |
| *The original video is paused or finished* | Press play in the original tab, if you want to go on |
| *The original tab was closed* | It has played everything it had recorded. Open the video again to go on |
| *One scene was not dubbed* | You hear the original voices in that scene. The next one is dubbed again |
| *Press Pause and Play once to allow sound* | Chrome sometimes wants a click before a page may make sound |

<a id="drawbacks"></a>

### ⚠️ Drawbacks, honestly

**The dub, in both versions**

- **It is never live to the second,** because listening, translating and speaking take time.
- **The translation makes mistakes,** mostly with jokes, slang, names, long sentences and words that were hard to hear. Do not rely on it for
  anything important, such as medical, legal or money matters.
- **The lips do not match.** Each line starts together with its speaker, but the mouth still speaks English.
- **It is not the speaker's own voice.** Everybody gets one of 14 invented voices. In a film with many people, some share a voice.
- **Man or woman is a guess,** and very short lines ("Oh", "What?") sometimes get another character's voice.
- **Loud music, noise, and people talking at the same time** make it harder to understand what was said, so more goes wrong.
- **From English to Kannada only.** Other languages do not work, or not well.
- **Copy-protected films** (Netflix, Prime Video and similar) usually cannot be recorded.

**The player, in both versions**

- **No bar to drag, no forward button and no speed button.** You jump in the original tab, as described above.
- **No keyboard shortcuts,** only **Esc** to leave full screen. In full screen the buttons are hidden.
- **It cannot save the dub** as a file. You can only watch.
- **The picture is a recording** of the tab, at most 1920 × 1080 and 30 pictures a second. It can look a little softer than the original.
- **One tab at a time,** and only in Chrome on a computer, not on a phone or tablet.
- **No automatic updates,** because it does not come from the Chrome Web Store. Chrome may also warn about extensions in developer mode when it
  starts.

**What is different**

| | 🔌 Live Dub Lite | 🎭 Colab version |
|---|---|---|
| **Waiting** | One long download, the first time only | About 8 minutes before every session |
| **Your computer** | Works hard: 36 to 44 % of the processor in our tests and about 3 GB of memory. A laptop gets warm, its fan can get loud, and the battery empties faster | Has little to do |
| **A slow computer** | Waits longer at the beginning, and may pause in between | Makes little difference |
| **Slow or broken internet** | Makes no difference after the first download, as long as the video itself plays | The dub stops or falls behind |
| **It can stop working when** | The memory is full | Colab has no free graphics card, your free time is used up, or the session ends |
| **Fast, non-stop talk** | The Kannada can fall a few seconds behind the lips | The player pauses to catch up |
| **Feelings** | Calm or upset. No whispering, crying or laughing | Calm or loud, with laughs, sighs and gasps. No whispering |
| **Do not forget** | To plug in the charger for a long film | To stop the studio with **Ctrl+C**, or your free time runs out |

What comes next: the [roadmap](docs/ROADMAP.md).

### Use it for yourself

> [!IMPORTANT]
> Both versions are for **personal, non-commercial use**. The 14 voices of each were made with OmniVoice, whose licence does not allow
> commercial use, and three of the Colab models have such a licence too. Colab's rules also do not allow serving media to
> others from it. Dub only videos you are allowed to watch.

**Whose voices are these?** Nobody's. OmniVoice invented all of them; no real person was copied.

**Demo film of the Colab version:** *Tears of Steel*, (CC) Blender Foundation, [mango.blender.org](https://mango.blender.org),
[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), shortened and dubbed.

### For developers

```text
live-dub-lite/   Live Dub Lite, complete: the extension, its models and its own guide
extension/       the Colab version's extension
voice/           the Colab version's studio: bridge.py runs on your PC, on_colab.py on Colab, script.py holds the prompts
scripts/         dub a clip from the command line with the Colab version (needs Node.js and ffmpeg)
tests/           npm test, for both versions (needs Node.js and ffmpeg)
docs/            the Colab version's guides, and the roadmap
```

Both extensions are plain JavaScript without a build step.

### Good to know

> [!WARNING]
> **This project is vibe coded.** The code was written with AI. It comes without any warranty, so use it at your own risk.

**Licence:** the code is free to use, change and share under the [MIT License](LICENSE). The AI models, the voice samples and
the demo films are not part of it; they keep their own licences, listed above and in
[Live Dub Lite's credits](live-dub-lite/CREDITS.md).

**Credit:** if you use this AI workflow in your own work, please give proper credit, for example:

> Based on [Live Dub](https://github.com/gouthamganeshm/live-dub) by gouthamganeshm.

Please also name the models of the version you use:

- **Lite:** Silero VAD, TinyASR, Spleeter, WeSpeaker, IndicTrans2 (AI4Bharat), Pocket TTS (Kyutai, Kannada by Thanush Thankachan).
- **Colab:** Demucs, Whisper, ECAPA-TDNN (SpeechBrain), wav2vec2 (audeering), Gemma 4 and OmniVoice.
