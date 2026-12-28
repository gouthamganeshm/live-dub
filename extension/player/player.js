// Watches another tab about a minute late: records its picture and sound, has each scene dubbed,
// and replays it with the dub in step.
import { LANGUAGES } from '../languages.js';
import { DEFAULTS } from '../settings.js';
import { MediaState } from '../offscreen/media-state.js';
import { isSpeech } from '../offscreen/level.js';
import { sceneVoices, speakScene, writeScene } from '../translators/gemini-acted.js';
import * as omniVoice from '../translators/omnivoice.js';
import { Director } from './director.js';
import { DubTrack } from './dub-track.js';
import { Downmix } from './downmix.js';
import { ReplayPicture } from './replay-picture.js';
import { ReplaySound } from './replay-sound.js';
import { SceneCutter } from './scenes.js';
import { wavBase64 } from './wav.js';

const HOLD_LEAD = 150; // pause the original when this far ahead...
const RELEASE_LEAD = 90; // ...and let it go on again here
const FLUSH_BLOCKS = 30;
const WHOLE_SOUND_LOW = 0.15; // under the dub, only when voices could not be separated from the music

const $ = (id) => document.getElementById(id);
const video = $('video');
const self = await chrome.tabs.getCurrent();
const job = await chrome.runtime.sendMessage({ to: 'background', type: 'playerReady', playerTabId: self.id });

function fail(message) {
  $('notice').hidden = false;
  $('headline').textContent = 'Dubbing could not start';
  $('detail').textContent = message;
}

if (!job?.streamId) fail(job?.error ?? 'Click the extension on the tab with the video.');
else await run(job).catch((error) => fail(error.message));

async function run({ streamId, tabId, settings: chosen }) {
  let settings = { ...DEFAULTS, ...chosen };
  const useOmniVoice = settings.voice === 'omnivoice' && omniVoice.speaks(settings.languageCode);
  if (useOmniVoice) await omniVoice.checkReady();

  const source = { chromeMediaSource: 'tab', chromeMediaSourceId: streamId };
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { mandatory: source },
    video: { mandatory: { ...source, maxWidth: 1920, maxHeight: 1080, maxFrameRate: 30 } },
  });

  const media = new MediaState();
  const cutter = new SceneCutter();
  const toTab = (type) => chrome.tabs.sendMessage(tabId, { type }).catch(() => {});
  let problem = '';
  let started = false;
  let finished = false; // the original tab is gone
  let userPaused = false;
  let holding = false;
  let idleBlocks = 0;

  // --- Sound out -----------------------------------------------------------
  const output = new AudioContext({ sampleRate: 48000 });
  const original = output.createGain();
  original.connect(output.destination);
  const background = output.createGain(); // the original without its voices
  background.gain.value = 0;
  background.connect(output.destination);
  const sound = new ReplaySound(output, original, background);
  const picture = new ReplayPicture(video, stream.getVideoTracks()[0]);
  const dub = new DubTrack(output);
  dub.volume = settings.dubVolume;

  // --- Dubbing -------------------------------------------------------------
  const apiKey = settings.apiKey;
  const language = LANGUAGES.find(([code]) => code === settings.languageCode)[1];
  const voices = sceneVoices(settings.languageCode);
  const director = new Director(
    {
      write: (samples, earlier) => writeScene({ apiKey, language, earlier, wavBase64: wavBase64(samples, 16000) }),
      speak: async (lines) => {
        if (useOmniVoice) return omniVoice.speakLines({ lines, languageCode: settings.languageCode });
        const bytes = await speakScene({ apiKey, voices, lines });
        return new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 1);
      },
      keepBackground: async ({ start, end }) => {
        try {
          sound.addBackground(start, await omniVoice.removeVoices(sound.between(start, end)));
        } catch (error) {
          problem = `Music is quieter while people talk in some scenes: ${error.message}`;
        }
      },
    },
    {
      onLines: (lines) => dub.add(lines),
      onProblem: (error, fatal) => {
        problem = fatal ? `Dubbing stopped: ${error.message}` : `One scene was not dubbed: ${error.message}`;
      },
    },
  );

  // --- Sound in ------------------------------------------------------------
  const capture = new AudioContext({ sampleRate: 48000 });
  await capture.audioWorklet.addModule('../offscreen/capture-worklet.js');
  const tap = new AudioWorkletNode(capture, 'capture', {
    channelCount: 2,
    channelCountMode: 'explicit',
    processorOptions: { frames: 4800, channels: 2 },
  });
  capture.createMediaStreamSource(new MediaStream(stream.getAudioTracks())).connect(tap).connect(capture.destination);

  const downmix = new Downmix();
  const submit = (scene) => scene && director.add(scene);
  tap.port.onmessage = ({ data: stereo }) => {
    if (finished) return;
    const samples = downmix.push(stereo);
    if (!started && cutter.length === 0 && !isSpeech(samples, 20)) return; // nothing is playing yet
    media.heard(isSpeech(samples, 100));
    if (media.paused) {
      picture.stop();
      if (++idleBlocks === FLUSH_BLOCKS) submit(cutter.flush());
      return;
    }
    idleBlocks = 0;
    picture.record(cutter.length);
    sound.push(stereo);
    submit(cutter.push(samples));
  };
  for (const track of stream.getTracks()) {
    track.onended = () => {
      if (finished) return;
      finished = true;
      picture.stop();
      submit(cutter.flush());
    };
  }

  // --- Showing only the player, not the whole page -------------------------
  const crops = [{ at: 0, rect: { x: 0, y: 0, w: 1, h: 1, aspect: 0 } }];
  function layout() {
    while (crops.length > 1 && crops[1].at <= sound.position) crops.shift();
    const { rect } = crops[0];
    if (!video.videoWidth) return;
    // The tab is centred in the frame, with bars when the shapes differ.
    const tabWidth = rect.aspect ? Math.min(video.videoWidth, video.videoHeight * rect.aspect) : video.videoWidth;
    const tabHeight = rect.aspect ? Math.min(video.videoHeight, video.videoWidth / rect.aspect) : video.videoHeight;
    const x = (video.videoWidth - tabWidth) / 2 + rect.x * tabWidth;
    const y = (video.videoHeight - tabHeight) / 2 + rect.y * tabHeight;
    const [w, h] = [tabWidth * rect.w, tabHeight * rect.h];
    const scale = Math.min($('stage').clientWidth / w, $('stage').clientHeight / h);
    Object.assign($('crop').style, { width: `${w * scale}px`, height: `${h * scale}px` });
    Object.assign(video.style, {
      width: `${video.videoWidth * scale}px`,
      left: `${-x * scale}px`,
      top: `${-y * scale}px`,
    });
  }

  chrome.runtime.onMessage.addListener((message, sender) => {
    if (message.to !== 'engine') return;
    if (message.type === 'settings') {
      settings = { ...DEFAULTS, ...message.settings, languageCode: settings.languageCode };
      dub.volume = settings.dubVolume;
    }
    if (sender.tab?.id !== tabId) return;
    if (message.type === 'media') media.hint(sender.frameId, message.playing);
    if (message.type === 'rect') crops.push({ at: cutter.length, rect: message.rect });
  });

  // --- Replay --------------------------------------------------------------
  function tick() {
    const now = sound.position;
    const lead = cutter.length - now;
    const idle = finished || idleBlocks >= FLUSH_BLOCKS;
    if (!started) started = director.done >= 2 || (idle && director.done > 0 && !director.waiting);

    const atEnd = started && idle && !director.waiting && lead < 0.4;
    const ready = started && !atEnd && director.readyUntil - now > (sound.playing ? 0.2 : 1);
    const nearEnd = started && idle && !director.waiting && lead >= 0.4;
    const shouldPlay = !userPaused && (ready || nearEnd);
    const prepared = director.waiting ? director.readyUntil : Infinity;
    if (shouldPlay && !sound.playing) sound.play(prepared);
    if (!shouldPlay && sound.playing) {
      sound.pause();
      dub.stop();
    }
    if (sound.playing) {
      sound.update(prepared);
      dub.update(now);
    }
    picture.follow(now, sound.playing);

    // Under the dub, the voice-free track replaces the original, so music and effects never change.
    const separated = sound.hasBackground(now);
    const voices = !dub.covers(now) ? 1 : separated ? settings.originalVoice : Math.max(settings.originalVoice, WHOLE_SOUND_LOW);
    original.gain.setTargetAtTime(voices, output.currentTime, 0.08);
    background.gain.setTargetAtTime(separated ? 1 - voices : 0, output.currentTime, 0.08);

    if (!holding && lead > HOLD_LEAD) {
      holding = true;
      toTab('hold');
    } else if (holding && lead < RELEASE_LEAD) {
      holding = false;
      toTab('release');
    }

    layout();
    $('caption').textContent = settings.subtitles && started ? dub.textAt(now) : '';
    $('play').textContent = userPaused ? 'Play' : 'Pause';
    $('notice').hidden = started && (shouldPlay || userPaused);
    if (atEnd) {
      $('headline').textContent = finished ? 'The original tab was closed' : 'The original video is paused or finished';
      $('detail').textContent = 'Play it in the original tab to go on.';
    } else if (cutter.length === 0) {
      $('headline').textContent = 'Waiting for sound';
      $('detail').textContent = 'Play the video in the original tab, then come back here.';
    } else {
      $('headline').textContent = 'Preparing the dub…';
      $('detail').textContent = started ? 'It goes on by itself in a moment.' : 'This takes about a minute the first time.';
    }
    $('info').textContent = output.state === 'suspended' ? 'Press Pause and Play once to allow sound.' : problem || (started ? `${Math.max(0, Math.round(lead))} s behind the original` : '');
  }
  setInterval(tick, 50);

  $('play').onclick = () => {
    userPaused = !userPaused;
    output.resume(); // the browser may want a click before it plays sound
    tick();
  };
  $('back').onclick = () => {
    sound.seek(sound.position - 10);
    dub.stop();
  };
  $('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : $('stage').requestFullscreen());
  $('source').onclick = () => chrome.tabs.update(tabId, { active: true });
  toTab('begin');
}
