# Live Dub Lite

**A Chrome extension that dubs English videos into everyday spoken Kannada, on your own computer.**
No account, no key, no Colab, no Python, no server. Load the extension, press one button.

This is version 0.2.0. There is also a Colab version with larger models:
[compare the two](https://github.com/gouthamganeshm/live-dub#compare).

## See it work

https://github.com/user-attachments/assets/0fcd6dee-bca4-48f0-b164-d1c12f9ed9b7

**🔊 Press play, then turn the sound on with the speaker button.** If it does not start, reload the page.

*65 seconds: set-up, one click, and the dub of a public speech. The Kannada voice and its timing are the extension's real
output, recorded with version 0.1.0. The wait of 41 seconds is shortened. Video: remarks of December 10, 2026, The White House, public domain, via
[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:President_Trump_Delivers_Remarks,_Dec._10,_2026.webm). The voice is
invented, not the speaker's own, and the AI translation may contain mistakes.*

## New in version 0.2.0

- **Men sound like men.** A man who speaks high, in a speech for example, no longer gets a woman's voice.
- **Whole sentences.** A sentence that goes on after a pause, or into the next scene, is translated in one piece.
- **Better in step.** Picture and sound no longer drift apart when the computer is busy.
- **More natural Kannada.** *300 million* is ಮೂವತ್ತು ಕೋಟಿ, respected people are ಅವ್ರು, and films about space use the right words.

**Do you have an older version?** Download the zip again, unpack it, and copy the new files over the old ones in the same folder. Then
press the round arrow on the **Live Dub Lite** card in `chrome://extensions`. The models are not downloaded again.

## What you need

| | |
|---|---|
| 🌐 **Google Chrome 140 or newer** | Look it up under `chrome://settings/help` |
| 💻 **A fairly recent computer** | 4 or more processor cores. The dub needs about 3 GB of free memory, so close tabs you do not need |
| 📶 **Internet, once** | The first dub downloads 427 MB of models. They stay in Chrome; after that the dubbing itself needs no internet |

A graphics card is not needed. All the work is done by the computer's processor.

## Set it up (once)

**1. Get the folder.** [Download live-dub-lite.zip](https://github.com/gouthamganeshm/live-dub/releases/latest/download/live-dub-lite.zip)
(about 90 MB) and unpack it: right-click the file, then **Extract All**. Keep the unpacked folder where it is, because Chrome
reads the extension from there every time.

**2. Add it to Chrome**

1. Type `chrome://extensions` into the address bar and press Enter.
2. Turn on **Developer mode** (**1** in the picture).
3. Press **Load unpacked** (**2**) and choose the folder `live-dub-lite`.
4. The card **Live Dub Lite** appears (**3**).

<img src="docs/add-extension.png" alt="Chrome's extensions page: Developer mode is marked 1, Load unpacked 2, and the Live Dub Lite card 3" width="760">

**3. Put it next to the address bar:** press the puzzle piece at the top right of Chrome, then the pin beside **Live Dub Lite**.

## The first start takes a while

This is normal, and it happens only once.

| | How long | What happens |
|---|---|---|
| **1. Download the zip** | 90 MB | The extension itself. Unpacked it takes about 130 MB |
| **2. Add it to Chrome** | a minute or two | The clicks above |
| **3. The very first dub** | see below | The player downloads 427 MB of AI models and shows how far it is, in per cent |
| **4. Every dub after that** | about half a minute | The engine starts and gets a little ahead of the film. No more download, also after you restart the computer |

How long 427 MB take depends on your internet:

| Your internet | About |
|---|---|
| 100 Mbit/s | half a minute |
| 50 Mbit/s | 1 minute |
| 25 Mbit/s | 2 to 2½ minutes |
| 10 Mbit/s | 6 minutes |
| 5 Mbit/s | 11 minutes |

- **Leave the player tab open** until it reaches 100 %.
- **Mobile data?** It counts as 427 MB.
- **The video goes on playing during the download, and that part is not dubbed.** When the download is done, go to the original tab and
  play the video from the beginning again.
- **The internet broke off?** Press **Dub this tab** again. Files that were finished are kept; only the one that was interrupted starts again.

## Dub a video

1. Open a page with an **English** video and play it.
2. Press **Live Dub Lite**, then **Dub this tab**. The dub begins with what is spoken from now on, so press it at the start of the video.
3. The player opens in a new tab and says *Preparing the dub…*. After about half a minute the Kannada dub begins.

<img src="docs/popup.png" alt="The small window of the extension: the button Dub this tab, two volume sliders and the subtitle switch" width="240">

## Play, pause, jump and stop

**The idea in one sentence:** the original plays in its own tab, and the player shows it to you in Kannada about half a minute later, like
a television programme with a delay.

<img src="docs/player.jpg" alt="The player with a film about our galaxy and Kannada subtitles. Marked: 1 the original tab, 2 the player tab, 3 Pause, 4 Back 10 s, 5 Full screen, 6 how far it is behind, 7 Go to original tab" width="760">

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
| **Pause** | Press **Pause** in the player | Picture and dub stop. The original goes on and is recorded, so nothing is lost. When it is two minutes ahead, the extension pauses it by itself, and lets it go on later |
| **Go on** | Press **Play** in the player | It goes on where you stopped |
| **Hear something again** | Press **Back 10 s**, several times if you like | You can go back about 90 seconds. Older parts are no longer kept |
| **Jump forward, or far back** | The player has no bar to drag. Press **Go to original tab**, drag the bar of the original video, and come back to the player tab | The player first plays what it had already recorded, and then jumps. So you see the jump about half a minute later |
| **Jump without that wait** | Stop dubbing, drag the bar in the original, and press **Dub this tab** again | The dub starts afresh from the new place, after about half a minute |
| **Pause the original** | Better not: use **Pause** in the player. If you did, press play in the original again | The player uses up its head start, then says *The original video is paused or finished*. Afterwards it may stop a few times to prepare. **Tip:** press **Pause** in the player for half a minute, and it gets ahead again |
| **Change the loudness** | **Dub volume** in the small Live Dub Lite window is only for the Kannada voices. For everything, use the volume of your computer | It changes at once, and is remembered |
| **Hear the English too** | Turn up **Original voices under the dub** | You hear it softly under the Kannada |
| **Switch subtitles off** | Take the tick away from **Show subtitles** | It changes at once |
| **Watch the next video** | Play it in the same original tab | The dub goes on with it |
| **Dub another tab** | Open that tab, press **Live Dub Lite**, then **Dub this tab instead** | Only one tab can be dubbed at a time. The first dub stops |
| **Stop** | Close the player tab, or press **Live Dub Lite** and then **Stop dubbing** | The original gets its own sound back **and may go on playing**. Pause it there if you do not want it |

### While it is dubbing

- **Keep the original video in sight in its tab.** The player shows a recording of that tab. If you scroll the video away there, it is
  gone from the player too.
- **Do not mute the original**, neither the video nor the tab, and leave its volume up. You will not hear it twice: Chrome sends its sound to the player.
- **Leave the original at normal speed (1×).** Faster speech is harder to understand and leaves less time for the Kannada.
- **Switch off the original's own subtitles.** They are part of the recorded picture, and so are its buttons while the mouse is over the video.
- **Keep the Chrome window open and in front.** A window behind another one gets less power. In our test the dub then began after 88 seconds instead of 32.
- **Do not reload the player tab.** If something is stuck, close it and press **Dub this tab** again.
- **Advertisements** in English are dubbed like everything else.

### What the messages mean

| The player says | It means |
|---|---|
| *Preparing the dub…* | It is working on the next scene. Wait, it goes on by itself |
| *Waiting for sound* | The original is not playing, or it is muted |
| *The original video is paused or finished* | Press play in the original tab, if you want to go on |
| *The original tab was closed* | It has played everything it had recorded. Open the video again to go on |
| *One scene was not dubbed* | You hear the original voices in that scene. The next one is dubbed again |
| *Press Pause and Play once to allow sound* | Chrome sometimes wants a click before a page may make sound |

## How it works

Everything in the grey box runs inside your browser.

```mermaid
flowchart LR
    tab["🎞️ Video tab<br>plays the original"] --> cut["✂️ Cut into scenes<br>6 to 20 s, at pauses"]
    subgraph pc["Your computer"]
        cut --> part["🎚️ Take the voices out<br>Spleeter"]
        cut --> listen["👂 Listen and cast<br>TinyASR, WeSpeaker"]
        listen --> write["✍️ Write Kannada<br>IndicTrans2, phrasebook"]
        write --> speak["🎭 Speak it<br>Pocket TTS voice cloner"]
    end
    part -->|music and effects| player["📺 Player tab<br>28 to 48 s behind"]
    speak -->|Kannada voices| player
    tab -->|picture| player
```

| Step | What happens |
|---|---|
| ✂️ **Scenes** | The tab's sound is cut at pauses. A sentence that is not over yet moves on to the next scene, so it is not torn apart |
| 🎚️ **Voices out** | Spleeter splits the sound in two: the actors, and everything else. Music and effects keep their full level |
| 👂 **Listen** | TinyASR writes down each English word and when it was said |
| 🕵️ **Cast** | Each voice gets a fingerprint. It also tells a man from a woman, together with how high the voice is. The same person keeps the same Kannada voice for the whole film; there are 14 voices: seven men, six women and a child |
| ✍️ **Write** | More than 500 everyday English lines come straight from a hand-written phrasebook. IndicTrans2 translates the rest, and then rules turn written Kannada into spoken: *ಮಾಡುತ್ತಿದ್ದೇನೆ* becomes *ಮಾಡ್ತಿದ್ದೀನಿ*. Numbers become words. It chooses ನೀನು or ನೀವು by how people address each other |
| 🎭 **Speak** | Pocket TTS is a voice cloner: it hears a few seconds of a voice and goes on speaking in the same voice **and the same mood**. Almost every voice has a calm and an upset sample, and how the actor sounds decides which one is used. Each line is said three ways, and the one closest to the actor stays. It gets the actor's loudness, and the sound of the room or the telephone they are in |
| 📺 **Player** | Every line starts with its actor. A line that is too long first loses words nobody misses, then is said a little faster, and never over someone else |

**One line's journey**

| | |
|---|---|
| 👂 heard | *I need you to listen very carefully.* |
| ✍️ translated, as in a book | ನೀವು ಬಹಳ ಎಚ್ಚರಿಕೆಯಿಂದ ಕೇಳಬೇಕು. |
| 🗣️ as people say it | **ನೀನು ತುಂಬಾ ಗಮನ ಇಟ್ಟು ಕೇಳ್ಬೇಕು.** |

## How fast it is

Measured on a laptop with an Intel Core 5 210H and 16 GB of memory:

| | |
|---|---|
| The dub begins after | 29 to 37 s |
| The player stays behind the original by | 28 to 48 s |
| Waiting in between, in five to six minutes | up to three times, 3 to 6 s each |
| Processor | 36 to 44 % on average, no graphics card |
| Memory while dubbing | 2.8 GB for the whole browser, about 4 GB with everyday tabs open as well |

These are four recordings: a science film, two public speeches and an interview. The screen was being recorded at the same time,
which also takes some of the computer's power.

A slower computer waits longer before it begins, so that it does not have to stop later.

## Drawbacks, honestly

### The dub itself

- **It is never live to the second.** The player is always about half a minute or more behind, because listening, translating and speaking take time.
- **The translation makes mistakes,** mostly with jokes, slang, names, long sentences and words that were hard to hear. Do not rely on it for
  anything important, such as medical, legal or money matters.
- **The acting is good, not human.** The voices can be calm or upset. They cannot whisper, cry or laugh yet.
- **The lips do not match.** Each line starts together with its speaker, but the mouth still speaks English.
- **It is not the speaker's own voice.** Everybody gets one of 14 invented voices.
- **Man or woman is a guess.** A woman with a very deep voice can get a man's voice.
- **Children:** there is one child's voice. A second child gets the same one, a little higher.
- **Very short lines** ("Oh", "What?") sometimes get another character's voice.
- **Fast arguments:** the Kannada can fall a few seconds behind the lips and catches up at the next pause.
- **Loud music, noise, and people talking at the same time** make it harder to understand what was said, so more goes wrong.

### The player

- **No bar to drag, no forward button and no speed button.** You jump in the original tab, as described above.
- **No keyboard shortcuts,** only **Esc** to leave full screen. In full screen the buttons are hidden.
- **It cannot save the dub** as a file. You can only watch.
- **The picture is a recording** of the tab, at most 1920 × 1080 and 30 pictures a second. It can look a little softer than the original.
- **One tab at a time.**

### Your computer

- **It works hard while it dubs:** 36 to 44 % of the processor in our tests, and about 3 GB of memory. A laptop gets warm, its fan can get loud, and the
  battery empties faster. Plug it in for a long film.
- **On a slow computer** it waits longer at the beginning and may pause in between.
- **Only Chrome on a computer.** Chrome on phones and tablets does not take extensions like this one. Other browsers are not tested, and Lite was tested on Windows 11 only.

### What it cannot dub

- **English to Kannada only.** No other language in or out.
- **Copy-protected films** (Netflix, Prime Video and similar) usually cannot be recorded.

### Keeping it up to date

- **It does not update itself,** because it does not come from the Chrome Web Store. Look at the
  [download page](https://github.com/gouthamganeshm/live-dub/releases/latest) now and then.
- **Chrome may warn about extensions in developer mode** when it starts. That is because of the same reason. Keep it switched on if you want to go on using it.

## If something goes wrong

| What you see | What to do |
|---|---|
| **The models could not be downloaded** | Check the internet connection and press **Dub this tab** again. Finished files are kept |
| **Waiting for sound** | Go to the original tab and play the video. Its own sound must not be muted |
| **The dubbing engine stopped** | Mostly too little memory. Close other tabs and programs, then start again |
| **Live Dub Lite needs Chrome 140 or newer** | Update Chrome under `chrome://settings/help` |
| **The card disappeared from `chrome://extensions`** | The folder was moved or deleted. Load it again from its new place. Chrome then sees it as new, so the models are downloaded once more |

To remove everything, press **Remove** on the card. That also deletes the downloaded models.

## Privacy

The sound of the video never leaves your computer. The only connections the extension makes itself are the model downloads
from huggingface.co and github.com on the first start.

## Models and licences

These six AI models run on your computer while a video is dubbed. The extension uses no others.

| Job | Model | Size | Licence |
|---|---|---|---|
| Notice when somebody speaks | [Silero VAD](https://github.com/snakers4/silero-vad) | 2 MB | MIT |
| Hear the words | [TinyASR](https://github.com/dkaraush/tinyasr) by dkaraush | 33 MB | Apache 2.0 |
| Take the voices out | [Spleeter](https://github.com/deezer/spleeter) 2 stems, [ONNX by csukuangfj](https://huggingface.co/csukuangfj/sherpa-onnx-spleeter-2stems) | 79 MB | MIT |
| Tell people apart | [WeSpeaker ResNet34-LM](https://huggingface.co/Wespeaker/wespeaker-voxceleb-resnet34-LM) | 27 MB | CC BY 4.0 |
| Write the Kannada | [IndicTrans2](https://github.com/AI4Bharat/IndicTrans2) 200M by AI4Bharat, [ONNX by hari31416](https://huggingface.co/hari31416/indictrans2-en-indic-dist-200M-ONNX-int8) | 297 MB | MIT |
| Speak it | [Pocket TTS](https://huggingface.co/kyutai/pocket-tts) by Kyutai, [taught Kannada](https://huggingface.co/Thanushttk/pocket-tts-multilingual) by Thanush Thankachan | 101 MB | CC BY 4.0 |

Pocket TTS and a small part of IndicTrans2 are already in the folder. The rest is the 427 MB download of the first start.

**Also inside, but not an AI model:** [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) by Microsoft (MIT), the program
part that runs most of the models.

**Used once, not part of the extension:** [OmniVoice](https://huggingface.co/k2-fsa/OmniVoice) invented the 14 voices beforehand.
It does not run on your computer.

**Whose voices are these?** Nobody's. All 14 were invented by a computer. The actors in the film are never copied: a real
person's voice needs that person's consent.

Full credits and what was changed: [CREDITS.md](CREDITS.md). The licence texts are in [licences](licences).

## For developers

```text
background.js, popup/, content/   the button, and finding the video in the page
player/                           records the tab, cuts scenes, plays picture, music and dub together
studio.js                         starts the engine, one worker for writing and one for speaking
engine/                           the models, the phrasebook and the rules for spoken Kannada
models/, vendor/                  model files and the two libraries that run them
tests/                            npm test, in the folder above (tested with Node.js 26; needs ffmpeg)
```

Plain JavaScript, no build step. To add an everyday line, add a row to `engine/phrasebook.js`:
`english / another way = what a friend says | what you say to a stranger`.

## Good to know

> [!WARNING]
> **This project is vibe coded.** The code was written with AI. It comes without any warranty, so use it at your own risk.

The code is free to use, change and share under the [MIT License](LICENSE). The models keep their own licences. The 14
voices were made with OmniVoice, whose licence does **not allow commercial use**, so the extension as it comes is for
personal use. Dub only videos you are allowed to watch, and for yourself.
