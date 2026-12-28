// Audio engine: tab sound -> translation -> dub, mixed over the lowered original.
import { connectGemini } from '../translators/gemini.js';
import { DubLink } from './dub-link.js';
import { DubPlayer } from './dub-player.js';
import { isSpeech } from './level.js';
import { MediaState } from './media-state.js';

const FLUSH_BLOCKS = 40; // silence sent after a pause so the current sentence can finish
const SUBTITLE_CHARS = 110;

const tell = (type, data = {}) => chrome.runtime.sendMessage({ to: 'background', type, ...data }).catch(() => {});
let engine = null;

async function start({ streamId, tabId, settings }) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: streamId } },
  });
  stream.getAudioTracks()[0].onended = () => tell('failed', { error: 'The tab stopped sharing its sound.' });

  // Capturing mutes the tab, so play the original ourselves. That lets us lower it under the dub.
  const output = new AudioContext();
  const original = output.createGain();
  output.createMediaStreamSource(stream).connect(original).connect(output.destination);

  const capture = new AudioContext({ sampleRate: 16000 });
  await capture.audioWorklet.addModule('capture-worklet.js');
  const tap = new AudioWorkletNode(capture, 'capture', { channelCount: 1, channelCountMode: 'explicit' });
  capture.createMediaStreamSource(stream).connect(tap).connect(capture.destination); // outputs silence

  const player = new DubPlayer();
  const media = new MediaState();
  let ducked = false;
  let pausedBlocks = 0;
  let captions = []; // { at: when the words will be heard, text }
  let shown = '';
  let clearCaptionAt = Infinity;

  const link = new DubLink(
    (handlers) =>
      connectGemini({
        apiKey: settings.apiKey,
        languageCode: settings.languageCode,
        voiceName: settings.voiceName,
        handlers,
      }),
    {
      onAudio: (bytes) => player.push(bytes),
      onText: (text) => captions.push({ at: performance.now() + player.backlog * 1000, text }),
      onStatus: (status) => tell('status', { status, tabId }),
      onFatal: (error) => tell('failed', { error: error.message }),
    },
  );

  const showCaption = (text) => tell('subtitle', { tabId, frameId: media.frameId, text });

  function resetDub() {
    link.close();
    player.clear();
    captions = [];
    shown = '';
    showCaption('');
  }

  function updateCaptions(now) {
    let changed = false;
    while (captions.length && captions[0].at <= now) {
      shown += captions.shift().text;
      changed = true;
    }
    if (changed) {
      if (shown.length > SUBTITLE_CHARS) shown = shown.slice(-SUBTITLE_CHARS).replace(/^\S*\s/, '');
      clearCaptionAt = now + 4000;
      if (settings.subtitles) showCaption(shown.trim());
    } else if (now > clearCaptionAt) {
      clearCaptionAt = Infinity;
      shown = '';
      showCaption('');
    }
  }

  // One block every 100 ms. It is also the clock for everything else.
  tap.port.onmessage = ({ data: samples }) => {
    const loud = isSpeech(samples, 100);
    media.heard(loud);
    const bytes = new Uint8Array(samples.buffer);
    if (media.paused) {
      if (pausedBlocks++ === 0) player.pause();
      if (pausedBlocks <= FLUSH_BLOCKS) link.push(new Uint8Array(bytes.length), false);
      else if (pausedBlocks === FLUSH_BLOCKS + 30) link.close(); // the waiting dub stays queued
    } else {
      if (pausedBlocks) player.resume();
      pausedBlocks = 0;
      link.push(bytes, loud);
      updateCaptions(performance.now());
    }
    const duck = player.speaking && !media.paused;
    if (duck !== ducked) {
      ducked = duck;
      original.gain.setTargetAtTime(duck ? settings.originalVolume : 1, output.currentTime, duck ? 0.06 : 0.25);
    }
  };

  function apply(next) {
    const reconnect = next.languageCode !== settings.languageCode || next.voiceName !== settings.voiceName;
    settings = next;
    player.volume = settings.dubVolume;
    if (ducked) original.gain.setTargetAtTime(settings.originalVolume, output.currentTime, 0.06);
    if (!settings.subtitles) showCaption('');
    if (reconnect) resetDub();
  }

  player.volume = settings.dubVolume;
  engine = { tabId, apply, media, resetDub };
  tell('status', { status: 'waiting', tabId });
}

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message.to !== 'engine') return;
  const fromPage = sender.tab?.id;
  if (message.type === 'start' && fromPage === undefined) {
    start(message).then(() => reply({}), (error) => reply({ error: error.message }));
    return true;
  }
  if (!engine) return;
  if (message.type === 'settings') engine.apply(message.settings);
  if (fromPage !== engine.tabId) return;
  if (message.type === 'media') engine.media.hint(sender.frameId, message.playing);
  if (message.type === 'seek') engine.resetDub();
});
