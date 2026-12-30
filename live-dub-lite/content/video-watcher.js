// Reports play / pause from any <video> or <audio> in this frame.
// It only gives hints: dubbing follows the tab's sound, so players it cannot see still work.
(() => {
  if (globalThis.__liveDub) return;
  globalThis.__liveDub = true;

  const playing = new Set();
  const events = ['play', 'playing', 'pause', 'ended', 'emptied', 'volumechange'];
  const send = (message) => chrome.runtime.sendMessage({ to: 'engine', ...message }).catch(() => {});
  const audible = (media) => !media.paused && !media.ended && !media.muted && media.volume > 0;
  let reported = null;

  function report() {
    for (const media of playing) if (!audible(media)) playing.delete(media);
    const now = playing.size > 0;
    if (now !== reported) send({ type: 'media', playing: now });
    reported = now;
  }

  // Where the picture is, so the delayed player can show it without the page around it.
  // A frame passes its position up through its parents until it is relative to the whole tab.
  function passUp({ x, y, w, h }) {
    if (window !== window.top) return window.parent.postMessage({ liveDubRect: { x, y, w, h } }, '*');
    const [left, top] = [Math.max(0, x), Math.max(0, y)];
    const [right, bottom] = [Math.min(innerWidth, x + w), Math.min(innerHeight, y + h)];
    if (right - left < 120 || bottom - top < 80) return;
    const rect = { x: left / innerWidth, y: top / innerHeight, w: (right - left) / innerWidth, h: (bottom - top) / innerHeight,
      aspect: innerWidth / innerHeight };
    const key = JSON.stringify(rect);
    if (key !== sentRect) send({ type: 'rect', rect });
    sentRect = key;
  }
  let sentRect = '';

  function locate() {
    const boxes = [...playing].filter((m) => m instanceof HTMLVideoElement).map((m) => m.getBoundingClientRect());
    const box = boxes.sort((a, b) => b.width * b.height - a.width * a.height)[0];
    if (box) passUp({ x: box.x, y: box.y, w: box.width, h: box.height });
  }

  function onFrameRect({ data, source }) {
    const rect = data?.liveDubRect;
    if (!rect || ![rect.x, rect.y, rect.w, rect.h].every(Number.isFinite)) return;
    const frame = [...document.querySelectorAll('iframe')].find((f) => f.contentWindow === source);
    if (!frame) return;
    const box = frame.getBoundingClientRect();
    passUp({ x: box.x + frame.clientLeft + rect.x, y: box.y + frame.clientTop + rect.y, w: rect.w, h: rect.h });
  }

  const held = new Set();
  function hold() {
    for (const media of playing) {
      held.add(media);
      media.pause();
    }
  }
  function release() {
    for (const media of held) media.play().catch(() => {});
    held.clear();
  }

  /** Dubbing begins: start the main video if nothing is playing. */
  function begin() {
    sentRect = ''; // the player may not have been there yet when it was sent
    if (playing.size) return locate();
    const area = (m) => m.clientWidth * m.clientHeight;
    const main = [...document.querySelectorAll('video')].sort((a, b) => area(b) - area(a))[0];
    if (main && area(main) > 40_000 && !main.ended) main.play().catch(() => {});
  }

  function onMedia({ type, target }) {
    if (!(target instanceof HTMLMediaElement)) return;
    if (audible(target)) playing.add(target);
    report();
    locate();
  }

  const goodbye = () => send({ type: 'media', playing: false });

  function onMessage(message) {
    if (message.type === 'hold') hold();
    if (message.type === 'release') release();
    if (message.type === 'begin') begin();
    if (message.type === 'end') {
      release();
      clearInterval(timer);
      removeEventListener('message', onFrameRect);
      for (const type of events) document.removeEventListener(type, onMedia, true);
      removeEventListener('pagehide', goodbye);
      chrome.runtime.onMessage.removeListener(onMessage);
      globalThis.__liveDub = false;
    }
  }

  for (const type of events) document.addEventListener(type, onMedia, true);
  addEventListener('pagehide', goodbye);
  addEventListener('message', onFrameRect);
  const timer = setInterval(locate, 1000);
  chrome.runtime.onMessage.addListener(onMessage);

  const present = [...document.querySelectorAll('video, audio')];
  for (const media of present) if (audible(media)) playing.add(media);
  if (present.length) report();
})();
