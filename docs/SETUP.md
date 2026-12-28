# Setup guide

From nothing to your first dubbed video. Plan about 15 minutes, most of it waiting for downloads.

- [What you need](#what-you-need)
- [Step 1: Get the files](#step-1-get-the-files)
- [Step 2: Start the studio](#step-2-start-the-studio)
- [Step 3: Sign in to Google (first time only)](#step-3-sign-in-to-google-first-time-only)
- [Step 4: Add the extension to Chrome](#step-4-add-the-extension-to-chrome)
- [Step 5: Dub a video](#step-5-dub-a-video)
- [When you are done](#when-you-are-done)
- [If something goes wrong](#if-something-goes-wrong)
- [What is installed, and where](#what-is-installed-and-where)

## What you need

| | Needed for | Notes |
|---|---|---|
| **Google Chrome 140 or newer** | the extension | Check at `chrome://settings/help` |
| **Python 3.12 or newer** | the studio program on your PC | [Download](https://www.python.org/downloads/). On Windows, tick **Add python.exe to PATH** in the installer |
| **A Google account** | the free GPU on Google Colab | An ordinary Gmail account is enough |
| **A steady internet connection** | sending sound to Colab and back | |
| Git | optional | Only if you prefer `git clone` to downloading a ZIP |
| Node.js | optional | Only to run the tests |

**You do not need** a graphics card, a paid Colab plan, an API key, or a Hugging Face account or token.

> [!NOTE]
> Google lists its Colab command-line tool for **Linux and macOS only**. This project was built and tested with it on
> **Windows 11**, where it works. macOS and Linux have not been tested with this project yet.

## Step 1: Get the files

**With Git**

```sh
git clone https://github.com/gouthamganeshm/live-dub.git
```

**Without Git:** on the repository page choose **Code → Download ZIP**, then unpack it.

Keep the folder: Chrome loads the extension from it every time.

## Step 2: Start the studio

The *studio* is a small program on your PC that borrows a GPU from Colab and connects the extension to it.

| Windows | macOS / Linux |
|---|---|
| Open the `live-dub` folder and double-click **`start.bat`** | In a terminal, inside the folder: `./start.sh` |

The first time, it installs its Python packages into the folder `.venv`. Nothing else on your PC is changed.

## Step 3: Sign in to Google (first time only)

The window shows a long link and waits:

```text
To authorize colab-cli, visit this URL in any browser:

  https://accounts.google.com/o/oauth2/auth?...

After approving, Google will display an authorization code.
Enter the authorization code:
```

1. Copy the whole link into your browser and choose the Google account whose Colab you want to use.
2. Approve the request. It comes from Google's own Colab tool and asks for Colab, basic profile, Google Cloud, and
   those Drive files the tool itself creates.
3. Google shows a code. Copy it, paste it into the window and press Enter.

The sign-in is kept in your system's password store, so this happens once. Never share the code.

Then wait until the window says:

```text
The dubbing studio is ready. Use the extension; press Ctrl+C here when you are done.
```

This takes **a few minutes each time**, because Colab starts with an empty computer and has to download about 13 GB of
models. That download goes to Colab, not to your PC.

## Step 4: Add the extension to Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the **`extension`** folder inside `live-dub`.
4. Click the puzzle icon in Chrome's toolbar and pin **Live Dub**.

<img src="media/popup.png" alt="The Live Dub popup: a red button Dub this tab, language, two volume sliders and a subtitle switch" width="270">

## Step 5: Dub a video

1. Open a video in English and start playing it.
2. Click **Live Dub**, then **Dub this tab**.
3. A new player tab opens. It begins about a minute later and stays about a minute behind.
   **Leave the original tab open**, since the player records it.

| Setting | What it does |
|---|---|
| Dub volume | How loud the Kannada voices are |
| Original voices under the dub | 0 removes the original voices; raise it to hear them softly underneath. Music and effects always stay |
| Show subtitles | Shows the Kannada lines in the player |

Films on services with copy protection (Netflix, Prime Video and similar) cannot be recorded by an extension, so they
do not work.

## When you are done

Press **Ctrl+C** in the studio window. Wait for `Stopping the Colab GPU…` to finish.

> [!IMPORTANT]
> Do not just close the window: the GPU would keep running and use up your free Colab time. If that happened, start the
> studio again and end it with Ctrl+C.

## If something goes wrong

| What you see | What to do |
|---|---|
| *The dubbing studio is not running* | Do step 2 and leave the window open |
| *The dubbing studio is still starting* | Wait for "ready" in the studio window, then try again |
| *Python was not found* | Install Python 3.12 or newer with **Add python.exe to PATH** ticked, then open `start.bat` again |
| Colab refuses a GPU, or mentions a limit or `412` | You already have a Colab session with a GPU, or the free quota is used up. Close other Colab notebooks, or try again some hours later |
| *The Colab session has ended* | Free sessions end after a while, at most 12 hours. Start the studio again |
| The player keeps showing *Preparing the dub…* | Long, fast conversations can take longer to dub than to play. It goes on by itself |
| No sound in the player | Press **Pause** and **Play** once; Chrome sometimes wants a click first |
| *Waiting for sound* | Check that the original video is playing and not muted |
| You want to use another Google account | Remove the entry `google-colab-cli` from your system's password store (Windows: Credential Manager → Windows Credentials), then start again |

**Updating:** `git pull` (or download the ZIP again), restart the studio, and press the reload arrow on **Live Dub** in
`chrome://extensions`.

**Removing everything:** remove the extension in Chrome, delete the `live-dub` folder, and take away the access of the
Colab tool at [myaccount.google.com/connections](https://myaccount.google.com/connections).

## What is installed, and where

**On your PC**, inside `.venv`: `google-colab-cli`, `numpy` and `soundfile`, with the packages they depend on
([requirements.txt](../voice/requirements.txt)).

**On Colab**, by the studio, and gone when the session ends: `omnivoice`, `demucs`, `soundfile`, `faster-whisper`, two
NVIDIA libraries and Ollama, plus the models listed in the [README](../README.md#models-and-licences).
