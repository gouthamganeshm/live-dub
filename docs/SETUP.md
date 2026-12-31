# Setup guide for the Colab version

> [!NOTE]
> This guide is for the **Colab version**. [Live Dub Lite](../live-dub-lite/README.md), the plug-and-play version, needs none of
> this: no Python, no Google account and no Colab. [Compare the two](../README.md#compare).

From nothing to your first dubbed video. No experience with Colab, Hugging Face or the command line is needed.

**Time:** about 20 minutes the first time, mostly waiting. After that, about 8 minutes to start.
**Cost:** nothing.

1. [What you need](#1-what-you-need)
2. [What these services are](#2-what-these-services-are)
3. [Install Python](#3-install-python)
4. [Check your Colab account](#4-check-your-colab-account)
5. [Get the files](#5-get-the-files)
6. [Start the studio and sign in](#6-start-the-studio-and-sign-in)
7. [Add the extension to Chrome](#7-add-the-extension-to-chrome)
8. [Dub a video](#8-dub-a-video)
9. [Stop, and start again another day](#9-stop-and-start-again-another-day)
10. [The Colab CLI: commands worth knowing](#10-the-colab-cli-commands-worth-knowing)
11. [Hugging Face: do I need an account?](#11-hugging-face-do-i-need-an-account)
12. [If something goes wrong](#12-if-something-goes-wrong)
13. [Privacy, updating and removing](#13-privacy-updating-and-removing)

---

## 1. What you need

| | Do I set it up? | Why |
|---|---|---|
| **A Google account** | **Yes**, an ordinary Gmail account is enough | Gives you the free GPU on Google Colab |
| **Google Chrome 140 or newer** | **Yes**. Check at `chrome://settings/help` | Runs the extension |
| **Python 3.12 or newer** | **Yes**, see [step 3](#3-install-python) | Runs the studio program on your PC |
| **Internet connection** | **Yes**, steady while you dub | Sends sound to Colab and brings the dub back |
| Google Colab CLI (`google-colab-cli`) | No, the starter installs it | Lets the studio borrow a GPU from Colab |
| Other Python packages (`numpy`, `soundfile`) | No, the starter installs them | Handle the sound |
| The AI models | No, Colab downloads them each time | Listen, translate and speak |
| Hugging Face account, token or CLI | **Not needed** ([why](#11-hugging-face-do-i-need-an-account)) | |
| API keys, paid Colab plan, credit card | **Not needed** | |
| A graphics card in your PC | **Not needed** | The heavy work happens on Colab |
| Git | Optional | Another way to download the files |
| Node.js and ffmpeg | Optional, only for developers | Run the tests and `scripts/` |

> [!NOTE]
> Google lists its Colab CLI for **Linux and macOS only**. This project was built and tested with it on **Windows 11**,
> where it works. macOS and Linux have not been tested with this project yet.

## 2. What these services are

| Name | In plain words |
|---|---|
| **Google Colab** | A Google service that lends you a computer in the cloud. The free plan can include a graphics card (GPU) |
| **GPU / T4** | The chip that runs AI models quickly. *T4* is the model Colab lends for free |
| **Session** | The time you have that computer for. When it ends, everything on it is erased. Yours is called `live-dub` |
| **Colab CLI** | Google's own tool for using Colab from your PC without opening the Colab website |
| **Hugging Face** | A website where AI models are published, like an app store for models |
| **Ollama** | A program that runs language models. The studio installs it on Colab, not on your PC |
| **The studio** | The part of this project that runs on your PC (`start.bat` / `start.sh`) and connects all of the above |

You never have to open a Colab notebook or write any code.

## 3. Install Python

**Do you have it?** Open a terminal (Windows: press Start, type `cmd`, press Enter) and type:

```sh
python --version
```

`Python 3.12` or anything newer is fine; go on to step 4. On macOS and Linux the command is `python3 --version`.

**If not:**

- **Windows:** download it from [python.org/downloads](https://www.python.org/downloads/) and run the installer. If it
  offers **Add python.exe to PATH**, tick that box. Then open a *new* terminal and check again. If typing `python` opens
  the Microsoft Store, Python is not installed yet.
- **macOS:** use the installer from [python.org/downloads](https://www.python.org/downloads/).
- **Ubuntu / Debian:** `sudo apt install python3 python3-venv`

## 4. Check your Colab account

Worth doing once if you have never used Colab:

1. Open [colab.research.google.com](https://colab.research.google.com) and sign in with your Google account.
2. If it shows terms or a welcome window, accept or close it.
3. If you see the Colab start page, you are done. Close the tab.

> [!TIP]
> Use a **personal** Google account. On a school or work account the administrator may have turned Colab off.

**About the free plan**

- You can use **one GPU at a time**. Close other Colab notebooks that use a GPU.
- A GPU is **not guaranteed**. At busy times, or after a lot of use, Colab may refuse and you have to try later. Google
  does not publish the exact limits.
- A free session lasts **12 hours at most**, often less.

## 5. Get the files

**Without Git:** on the [repository page](https://github.com/gouthamganeshm/live-dub) choose **Code → Download ZIP**.
Then **unpack it** (Windows: right-click the ZIP → *Extract All*). Do not start it from inside the ZIP. The folder is then
called `live-dub-main`; this guide calls it `live-dub`. The ZIP is about 100 MB, because Live Dub Lite is in it too.

**With Git:**

```sh
git clone https://github.com/gouthamganeshm/live-dub.git
```

Put the folder somewhere it can stay, such as `Documents`. Chrome loads the extension from it every time, so do not
delete or move it later.

## 6. Start the studio and sign in

### Start it

| Windows | macOS / Linux |
|---|---|
| Open the folder and double-click **`start.bat`** | Open a terminal in the folder and run `sh start.sh` |

<img src="media/setup/folder.png" alt="The live-dub folder with the file start marked 1 and the folder extension marked 2" width="620">

**1** is the file to open now. Windows may show it as **`start`** with the type *Windows Batch File*, without `.bat`.
**2** is the folder Chrome needs in step 7. You will also see a folder `live-dub-lite`: that is the other version, and the Colab
version does not use it.

If Windows says *"Windows protected your PC"*, choose **More info → Run anyway**. It shows this for scripts downloaded
from the internet; you can open `start.bat` in Notepad to see what it does.

The first time, it creates a folder `.venv` and installs the Colab CLI and two packages into it. This takes a minute or
two and changes nothing else on your PC.

### Sign in to Google (first time only)

The window then shows a long link and waits. You copy the link (**1**), get a code from Google (**2**) and paste it back
into the window (**3**).

<img src="media/setup/sign-in-window.png" alt="The studio window: the link to copy is marked 1, the place to paste the code is marked 3" width="820">

1. **Copy the whole link**, from `https://` to the end, over all its lines. In the Windows terminal, select it with the mouse and right-click to copy. Do not use Ctrl+C
   here: without a selection it stops the studio.
2. **Paste it into your browser** and choose the Google account from step 4.
3. **Approve.** It asks for your basic profile and email, Colab, Google Cloud, and the Drive files the tool itself
   creates. This project uses only Colab.
4. Google shows a **code**. Press **Copy**, go back to the window, paste it (right-click or **Ctrl+V**) and press **Enter**.

<img src="media/setup/google-sign-in.png" alt="Google's sign-in page, which says: to continue to Google Auth Library" width="330"> <img src="media/setup/google-code.png" alt="Google's page with the code and a Copy button, marked 2" width="330">

> [!NOTE]
> **The names on Google's pages look different, and that is normal.** The Colab CLI uses Google's general sign-in, so the
> first page says *Google Auth Library* and the last one *Sign in to the gcloud CLI*. You do not need to install gcloud
> or run the command shown there. Check that the address starts with `https://accounts.google.com/`.

The code is the only "token" in the whole setup. It works once; do not share it. The sign-in is then kept in your
system's password store, so you are not asked again.

### Wait until it is ready

<img src="media/setup/ready.png" alt="The studio window: the last line says The dubbing studio is ready" width="820">

This took 8 minutes in our test and can take longer; *loading the script writer* alone took over 3 minutes. It happens **every time**, because Colab gives you an empty computer
and the models have to be downloaded to it again. That download does not use your own internet connection.

**Leave this window open** while you dub.

## 7. Add the extension to Chrome

Once only:

1. Type `chrome://extensions` in the address bar and press Enter.
2. Turn on **Developer mode**, top right.
3. Click **Load unpacked**, top left.
4. Choose the folder named **`extension`** inside `live-dub`, not `live-dub` itself and not `live-dub-lite`.
5. Click the puzzle icon in the toolbar and then the pin next to **Live Dub**, so its button stays visible.

<img src="media/setup/add-extension.png" alt="Chrome's extensions page: Developer mode is marked 1, Load unpacked 2, and the Live Dub card 3" width="820">

Turn on **1**, click **2**, and Live Dub appears as in **3**.

Under **Details**, Chrome lists that Live Dub can read and change data on all websites. It needs that to find the video on
whichever page you are on. It only acts on a tab after you press **Dub this tab**.

## 8. Dub a video

1. Open a video **in English** and start playing it.
2. Click **Live Dub**, then **Dub this tab**.
3. A player tab opens next to it and says *Preparing the dub…*. After about a minute it starts, in Kannada.
4. Watch in that **player tab**. Leave the original tab open and playing, because the player records it. If it runs too
   far ahead, it is paused for a moment and goes on by itself.
5. To stop, click **Live Dub → Stop dubbing**, or close the player tab.

<img src="media/popup.png" alt="The Live Dub popup: a red button Dub this tab, language, two volume sliders and a subtitle switch" width="270">

*The Live Dub button opens this. Below, the player while it dubs* Tears of Steel *((CC) Blender Foundation, [mango.blender.org](https://mango.blender.org), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)):*

<img src="media/setup/player.jpg" alt="The player with a film scene, Kannada subtitles, and the buttons Pause, Back 10 s, Full screen and Go to original tab" width="760">

| Setting | What it does |
|---|---|
| Language | Kannada, the only one so far |
| Dub volume | How loud the Kannada voices are |
| Original voices under the dub | 0 removes the original voices; raise it to hear them softly underneath. Music and effects always stay |
| Show subtitles | Shows the Kannada lines in the player |

**Pausing, jumping, stopping, and what the messages mean:** see [play, pause, jump and stop](../README.md#use). What it cannot do:
see the [drawbacks](../README.md#drawbacks).

**Films on Netflix, Prime Video and similar services** are copy-protected and usually cannot be recorded by an extension.

## 9. Stop, and start again another day

**Stop:** click the studio window and press **Ctrl+C**. Wait for `Stopped. The GPU is free.` (**1**). When Windows asks
*Terminate batch job (Y/N)?* (**2**), press **Y** and **Enter**.

<img src="media/setup/stopped.png" alt="The studio window: Stopped, the GPU is free is marked 1, Terminate batch job is marked 2" width="560">

> [!IMPORTANT]
> Do not just close the window: the GPU could keep running and use up your free Colab time. If it happened, use the
> `stop` command in [step 10](#10-the-colab-cli-commands-worth-knowing).

**Start again:** open `start.bat` (or run `sh start.sh`), wait for "ready", and dub. No sign-in, no new setup in Chrome.

## 10. The Colab CLI: commands worth knowing

You can do everything without these. They help when you want to check whether a GPU is still running. The starter already
installed the Colab CLI for this project; you do not need to install it separately.

Open a terminal in the `live-dub` folder. On Windows, type `cmd` in the address bar of the folder window and press Enter.

| What you want | Windows | macOS / Linux |
|---|---|---|
| Is a GPU still running? | `.venv\Scripts\colab sessions` | `.venv/bin/colab sessions` |
| More about it | `.venv\Scripts\colab status -s live-dub` | `.venv/bin/colab status -s live-dub` |
| **Stop it** | `.venv\Scripts\colab stop -s live-dub` | `.venv/bin/colab stop -s live-dub` |

`No active sessions found on server` means nothing is running.

If it says *A new version of Colab CLI is available*, ignore it: this project uses version 0.8.0, the one it was tested
with.

**To use the CLI in other projects as well**, install it for your whole user account: `pip install google-colab-cli`.
Documentation: [github.com/googlecolab/google-colab-cli](https://github.com/googlecolab/google-colab-cli).

**To sign out or change the Google account:**

1. Stop the studio.
2. Remove the saved sign-in. Windows: *Credential Manager → Windows Credentials*, remove the entries with
   `google-colab-cli`. macOS: search for `google-colab-cli` in *Keychain Access*. Linux: the same in your password manager
   (*Passwords and Keys*).
3. Start the studio; it asks you to sign in again.

## 11. Hugging Face: do I need an account?

**No.** No account, no token, no CLI, and **no approval to ask for**. All models used here are public, and Colab downloads
them without signing in:

| Model | Comes from | Approval on Hugging Face |
|---|---|---|
| OmniVoice (`k2-fsa/OmniVoice`) | Hugging Face | Not needed |
| Whisper (`deepdml/faster-whisper-large-v3-turbo-ct2`) | Hugging Face | Not needed |
| Who speaks (`speechbrain/spkrec-ecapa-voxceleb`) | Hugging Face | Not needed |
| Man, woman or child (`audeering/wav2vec2-large-robust-6-ft-age-gender`) | Hugging Face | Not needed |
| How excited (`audeering/wav2vec2-large-robust-12-ft-emotion-msp-dim`) | Hugging Face | Not needed |
| Demucs (`adefossez/HTDemucs`) | Hugging Face | Not needed |
| Gemma 4 (`gemma4:12b-it-qat`) | Ollama | Hugging Face is not used |

Tried on 29 December 2026 on a new Colab computer without any Hugging Face token, and looked up again on 31 December 2026. A model's owner can change this later; its Hugging Face page would then say *You need to
agree to share your contact information to access this model*.

While loading models by hand you may see *"You are sending unauthenticated requests to the HF Hub. Please set a
HF_TOKEN"*. It is only a hint about download speed, and you can ignore it.

<details>
<summary><b>If you want an account anyway, to try other models yourself</b></summary>
<br>

Some models on Hugging Face are *gated*: you must sign in and accept their terms. Examples are other Kannada voices, such
as `ai4bharat/indic-parler-tts`, `ai4bharat/IndicF5` and `bodhan-ai/indic-speak`. Live Dub does not use them and does not
read a Hugging Face token. For your own experiments:

1. Create a free account at [huggingface.co/join](https://huggingface.co/join) and confirm your email address.
2. Open the page of the gated model and accept its terms there.
3. Create a token at [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) → **Create new token** → type
   **Read**. Copy it at once; it is a password, so never put it in a file you share or commit.
4. Install the CLI and sign in with the token:

   ```sh
   pip install -U huggingface_hub
   hf auth login
   hf auth whoami
   ```

More: [tokens](https://huggingface.co/docs/hub/security-tokens), [the `hf` command](https://huggingface.co/docs/huggingface_hub/guides/cli).
</details>

## 12. If something goes wrong

The studio writes what it does to **`studio.log`** in the `live-dub` folder. Look at its last lines first.

**Starting**

| What you see | What to do |
|---|---|
| *Python was not found* | Do [step 3](#3-install-python), then open `start.bat` again |
| Typing `python` opens the Microsoft Store | Python is not installed yet, see [step 3](#3-install-python) |
| *The installation failed* | Check your internet connection and start again. If it stays, delete the `.venv` folder and start again |
| `ensurepip is not available` (Linux) | `sudo apt install python3-venv`, delete `.venv`, start again |
| *Could not sign in to Google* | Start the studio again and use the new link; each code works once |
| Google blocks the sign-in | Usually a school or work account. Use a personal one |
| `412`, or Colab refuses a GPU | A GPU is already in use, or the free quota is used up. Close other Colab notebooks, stop an old session ([step 10](#10-the-colab-cli-commands-worth-knowing)), or try again some hours later |
| It stays on *downloading and loading* for over 15 minutes | Press Ctrl+C and start again; you get a different Colab computer |
| *The studio is already running in another window* | Use that window, and close the new one |

**Dubbing**

| What you see | What to do |
|---|---|
| *The dubbing studio is not running* | Do [step 6](#6-start-the-studio-and-sign-in) and leave the window open |
| *The dubbing studio is still starting* | Wait for "ready" in the studio window, then press **Dub this tab** again |
| *The Colab session has ended* | Free sessions end after some time. Start the studio again |
| *Waiting for sound* | Play the original video and make sure neither it nor the tab is muted |
| No sound in the player | Press **Pause** and **Play** once; Chrome sometimes wants a click first |
| It stops often with *Preparing the dub…* | Fast, non-stop talk can take longer to dub than to play. It goes on by itself |
| Somebody's voice changes for a word or two | Very short lines are hard to tell apart; a known limit |
| The dub makes no sense | Is the video in English? Other languages do not work well yet |

**Extension**

| What you see | What to do |
|---|---|
| *Manifest file is missing* | You chose `live-dub`. Choose the `extension` folder inside it |
| The card says **Live Dub Lite** | You chose the other version's folder. Remove the card and choose `extension` |
| The Live Dub button is gone | The folder was moved or deleted. Load it again, [step 7](#7-add-the-extension-to-chrome) |
| *Load unpacked* is missing | Turn on **Developer mode**. On a work computer it may be blocked |

## 13. Privacy, updating and removing

**Where does my sound go?** From the tab to the studio on your PC, and from there to *your own* Colab session. It is not
sent to anyone else, and Colab erases the computer when the session ends. The studio only answers programs on your own PC,
never websites.

**What was installed?**

| Where | What |
|---|---|
| `live-dub/.venv` on your PC | `google-colab-cli`, `numpy`, `soundfile` and what they depend on |
| Your user folder, `.config/colab-cli` | The Colab CLI's own notes about sessions |
| Your system's password store | The Google sign-in |
| Colab, erased after each session | `omnivoice`, `demucs`, `soundfile`, `faster-whisper`, `speechbrain`, two NVIDIA libraries, Ollama and the [models](../README.md#colab) |

**Update:** run `git pull`, or download the ZIP again and unpack it over the old folder. Restart the studio and press the
round reload arrow on **Live Dub** in `chrome://extensions`.

**Remove everything:** remove the extension in Chrome, delete the `live-dub` folder and the folder `.config/colab-cli` in
your user folder, remove the saved sign-in ([step 10](#10-the-colab-cli-commands-worth-knowing)), and take away the Colab
tool's access at [myaccount.google.com/connections](https://myaccount.google.com/connections).
