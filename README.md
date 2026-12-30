<p align="center">
  <img src="docs/media/banner.png" alt="Live Dub: hear English videos in everyday spoken Kannada" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.3.1-b3261e?style=for-the-badge" alt="Version 0.3.1">
  <img src="https://img.shields.io/badge/Chrome-140%2B-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chrome 140 or newer">
  <img src="https://img.shields.io/badge/GPU-free%20Google%20Colab-F9AB00?style=for-the-badge&logo=googlecolab&logoColor=white" alt="Runs on a free Google Colab GPU">
  <img src="https://img.shields.io/badge/API%20keys-none-2e7d32?style=for-the-badge" alt="No API keys">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-6f42c1?style=for-the-badge" alt="Licence: MIT"></a>
</p>

<p align="center">
  <b>A Chrome extension that dubs English videos into everyday spoken Kannada</b><br>
  with expressive voices, and with the film's own music and sound effects left in.
</p>

<p align="center">
  <a href="live-dub-lite/README.md"><b>Plug-and-play version</b></a> ·
  <a href="#-before-you-start">What you need</a> ·
  <a href="#-get-started">Get started</a> ·
  <a href="docs/SETUP.md">Setup guide</a> ·
  <a href="#-how-it-works">How it works</a> ·
  <a href="docs/ROADMAP.md">Next version</a>
</p>

---

## 🧭 Two versions, pick one

| | 🔌 **[Live Dub Lite](live-dub-lite/README.md)**, plug and play | 🎭 **Live Dub**, with a studio on Colab |
|---|---|---|
| **Set-up** | Add one folder to Chrome | Python, a Google account and Google's Colab program |
| **Where the AI runs** | In your browser, on your own processor | On a free graphics card at Google Colab |
| **Internet** | For one download of 427 MB | All the time |
| **Voices** | 14 voices, calm and loud | 14 voices, more expressive |
| **Best for** | Trying it now, and everyday use | The best sound, when a free graphics card is to be had |

### Live Dub Lite in 65 seconds

https://github.com/user-attachments/assets/0fcd6dee-bca4-48f0-b164-d1c12f9ed9b7

**🔊 Press play, then turn the sound on with the speaker button.** Set-up, one click, and the Kannada dub of a public speech. The
voice is computer-made, not the speaker's own, and the AI translation may contain mistakes. Video: The White House, public
domain, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:President_Trump_Delivers_Remarks,_Dec._10,_2026.webm).

**New here? [Download live-dub-lite.zip](https://github.com/gouthamganeshm/live-dub/releases/latest/download/live-dub-lite.zip) and
follow the [Live Dub Lite guide](live-dub-lite/README.md).** The rest of this page is about the Colab version.

---

## 🎬 See it, and hear it

https://github.com/user-attachments/assets/ae0e572b-93a5-4d6e-90aa-4d5fa945017a

<p align="center">
  <b>🔊 Press play, then turn the sound on with the speaker button</b><br>
  33 seconds: the original first, then the Kannada dub. If it does not start, reload the page.
</p>

The Kannada voices, words and timing are the studio's real output, mistakes included. Only the picture and subtitles
were put together afterwards.

## ✨ What you get

| | |
|---|---|
| 🗣️ **Spoken Kannada** | The way people talk at home, not textbook language |
| 🎵 **Music and effects stay** | Only the original voices are taken out |
| ⏱️ **In step with the picture** | Every line is placed where the original was spoken |
| 🌐 **Not tied to one site** | It follows the tab's sound, so it works with ordinary web players |
| 🔑 **No keys, no fees** | Open models on a free Colab GPU, under your own Google account |

## ✅ Before you start

New to Colab or Hugging Face? That is fine: you never open a notebook or write code.

| | What | Do I set it up? |
|---|---|---|
| 👤 | **Google account** | **Yes.** A free, personal Gmail account. It gives you the GPU on [Google Colab](https://colab.research.google.com) |
| 🌐 | **Google Chrome 140+** | **Yes** |
| 🐍 | **[Python 3.12+](https://www.python.org/downloads/)** | **Yes.** On Windows, tick *Add python.exe to PATH* if the installer offers it |
| ⌨️ | **Google Colab CLI** | No, `start.bat` / `start.sh` installs it. You only sign in to Google once |
| 🤖 | **AI models** | No, they are downloaded on Colab, not on your PC |
| 🤗 | **Hugging Face account, token or CLI** | Not needed. None of the models asks for approval |
| 🔑 | **API keys, paid plan, graphics card** | Not needed |

Tested on **Windows 11**. Google's Colab CLI is officially for macOS and Linux; it works on Windows in our tests, while
macOS and Linux are untested with this project.

## 🚀 Get started

**1. Get the files** and keep the folder where it is. [Download the ZIP](https://github.com/gouthamganeshm/live-dub/archive/refs/heads/main.zip) and unpack it, or:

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

About 8 minutes, every time you start. Leave the window open.

**5. Add the extension** (first time only)

Open `chrome://extensions` → turn on **Developer mode** (**1**) → **Load unpacked** (**2**) → choose the `extension` folder.

<img src="docs/media/setup/add-extension.png" alt="Chrome's extensions page: Developer mode is marked 1, Load unpacked 2, and the Live Dub card 3" width="760">

**6. Dub something**

Play an English video, click **Live Dub**, then **Dub this tab**. The Kannada player opens and starts about a minute later.

**7. Finish**

Press **Ctrl+C** in the studio window, so that your free GPU time is not used up.

> [!TIP]
> The **[setup guide](docs/SETUP.md)** explains every step in detail: what Colab, its CLI and Hugging Face are, the sign-in,
> how to check or stop the GPU, and fixes for common problems.

<details>
<summary><b>Quick answers</b></summary>
<br>

| | |
|---|---|
| **Is the GPU still running?** | Windows: `.venv\Scripts\colab sessions` · macOS / Linux: `.venv/bin/colab sessions` |
| **Stop it by hand** | the same, with `stop -s live-dub` instead of `sessions` |
| **Colab refuses a GPU (`412`)** | One is already in use, or the free quota is used up. Close other notebooks or try later |
| **What went wrong?** | Look at the last lines of `studio.log` in the project folder |
| **Something else** | [Troubleshooting](docs/SETUP.md#12-if-something-goes-wrong) |

</details>

## 🧠 How it works

This is the Colab version. Live Dub Lite works with [other, smaller models](live-dub-lite/README.md#models-and-licences).

Open AI models work like a small film crew on your free GPU:

| | Role | Model | What it does |
|---|---|---|---|
| 🎚️ | **Sound engineer** | Demucs | Takes the voices out, keeps music and effects |
| 👂 | **Listener** | Whisper | Writes down every word, and when it was said |
| 🕵️ | **Casting** | ECAPA, wav2vec2 | Hears who speaks, man, woman or child, calm or excited |
| ✍️ | **Script writer** | Gemma 4 | Writes the line the way people say it in Kannada |
| 🎭 | **Voice actor** | OmniVoice | Speaks it, in the time there is |

```mermaid
flowchart LR
    tab["🎞️ Video tab"] -->|picture and sound| player["📺 Player<br>a minute behind"]
    player -->|a scene| studio["🎛️ Studio<br>on your PC"]
    studio -->|Colab CLI| demucs
    subgraph gpu["⚡ Your Colab GPU"]
        demucs["🎚️ Demucs"] --> whisper["👂 Whisper"] --> wav["🕵️ ECAPA, wav2vec2"] --> gemma["✍️ Gemma 4"] --> omni["🎭 OmniVoice"]
    end
    omni -->|Kannada voices,<br>music and effects| player
```

**One line's journey**, from the demo film:

| | |
|---|---|
| 👂 heard at 13.1 s | *I'm not freaked out by it.* |
| 🕵️ cast | one of 14 voices, kept for that character |
| ✍️ written | **ನಂಗೆ ಭಯ ಆಗ್ತಿಲ್ಲ.** |
| 🎭 spoken | in that voice, starting at 13.1 s, over the film's own music |

The models never talk to each other directly: a small program on the GPU hands each one's result to the next. The sound goes
from your PC to your own Colab session and nowhere else.

📖 **[The full story](docs/HOW-IT-WORKS.md)**: every step, the messages between the parts, timings, and why these models.

## 🚧 Known limits

- **Best with English videos.** Other source languages do not work well yet.
- **Fast talk** can make the player pause to catch up.
- **Very short lines** sometimes get the voice of another character.
- **Some lines** miss the exact meaning.
- **Copy-protected films** (Netflix, Prime Video and similar) usually cannot be recorded.

What comes next: the [roadmap](docs/ROADMAP.md).

## 📦 Models and licences

**Live Dub Lite** runs six models in your browser: Silero VAD, TinyASR, Spleeter, WeSpeaker, IndicTrans2 and Pocket TTS.
[Their sizes and licences](live-dub-lite/README.md#models-and-licences) are in its own guide.

**The Colab version** uses these:

| Job | Model | Licence |
|---|---|---|
| Separate voices from music | [Demucs](https://github.com/adefossez/demucs) `htdemucs` | MIT |
| Hear the words | [Whisper large-v3-turbo](https://huggingface.co/deepdml/faster-whisper-large-v3-turbo-ct2) | MIT |
| Tell voices apart | [ECAPA-TDNN](https://huggingface.co/speechbrain/spkrec-ecapa-voxceleb) | Apache 2.0 |
| Man, woman or child | [wav2vec2 age-gender](https://huggingface.co/audeering/wav2vec2-large-robust-6-ft-age-gender) | CC BY-NC-SA 4.0 |
| Calm or excited | [wav2vec2 emotion](https://huggingface.co/audeering/wav2vec2-large-robust-12-ft-emotion-msp-dim) | CC BY-NC-SA 4.0 |
| Write the Kannada | [Gemma 4 12B](https://huggingface.co/google/gemma-4-12B-it) | Apache 2.0 |
| Speak it | [OmniVoice](https://huggingface.co/k2-fsa/OmniVoice) | CC BY-NC |

> [!IMPORTANT]
> Three of the Colab models are for **non-commercial use only**, and Colab's rules do not allow serving media to others from
> it. Use Live Dub for yourself, with videos you are allowed to watch.

The 14 Kannada voices are synthetic, invented by OmniVoice; no real person was copied.
Demo scene: *Tears of Steel*, (CC) Blender Foundation, [mango.blender.org](https://mango.blender.org),
[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), shortened and dubbed.

## 🛠️ For developers

```text
extension/   the Chrome extension: plain JavaScript, no build step
voice/       bridge.py runs on your PC, on_colab.py on the GPU, script.py holds the prompts, voices/ the 14 voices
scripts/     dub a clip from the command line (needs Node.js and ffmpeg)
tests/       npm test
```

## 📝 Good to know

> [!WARNING]
> **This project is vibe coded.** The code was written with AI. It comes without any warranty, so use it at your own risk.

**Licence:** the code is free to use, change and share under the [MIT License](LICENSE). The AI models, the voice samples and
the demo film are not part of it; they keep [their own licences](#-models-and-licences), and two of the models are for
non-commercial use only.

**Credit:** if you use this AI workflow in your own work, please give proper credit, for example:

> Based on [Live Dub](https://github.com/gouthamganeshm/live-dub) by gouthamganeshm, with Demucs, Whisper, wav2vec2 (audeering), Gemma 4 and OmniVoice.
