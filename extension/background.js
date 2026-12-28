// Starts and stops dubbing for one tab, and does what the offscreen page cannot:
// storage, the badge, and talking to the tab.
import { DEFAULTS } from './settings.js';

const OFFSCREEN = 'offscreen/offscreen.html';
const setState = (state) => chrome.storage.session.set({ state });
const getState = async () => (await chrome.storage.session.get('state')).state ?? { status: 'off' };
const toEngine = (message) => chrome.runtime.sendMessage({ to: 'engine', ...message });

chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });

async function ensureOffscreen() {
  if (await chrome.offscreen.hasDocument()) return;
  await chrome.offscreen.createDocument({
    url: OFFSCREEN,
    reasons: ['USER_MEDIA'],
    justification: 'Captures the tab audio, sends it for translation and plays the dub.',
  });
}

// Some frames cannot be scripted. Dubbing still works there, only pause/seek hints and subtitles are lost.
const watch = (target) =>
  chrome.scripting.executeScript({ target, files: ['content/video-watcher.js'] }).catch(() => {});

async function start(tabId) {
  await stop();
  const settings = { ...DEFAULTS, ...(await chrome.storage.local.get(DEFAULTS)) };
  if (!settings.apiKey) throw new Error('Add your Gemini API key first.');
  if (settings.mode === 'acted') {
    // The player asks for the stream once it has loaded, because a stream ID lasts only seconds.
    const { index, windowId } = await chrome.tabs.get(tabId);
    await setState({ status: 'connecting', tabId });
    const player = await chrome.tabs.create({ url: 'player/player.html', index: index + 1, windowId, openerTabId: tabId });
    await setState({ status: 'connecting', tabId, playerTabId: player.id });
    return;
  }
  await ensureOffscreen();
  const streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tabId });
  await setState({ status: 'connecting', tabId });
  const reply = await toEngine({ type: 'start', streamId, tabId, settings });
  if (reply?.error) throw new Error(reply.error);
  await chrome.action.setBadgeText({ tabId, text: 'ON' });
  await watch({ tabId, allFrames: true });
}

async function stop(error) {
  const { tabId, playerTabId } = await getState();
  await setState({ status: 'off', error });
  if (playerTabId !== undefined) await chrome.tabs.remove(playerTabId).catch(() => {});
  if (await chrome.offscreen.hasDocument()) await chrome.offscreen.closeDocument();
  if (tabId !== undefined) {
    await chrome.action.setBadgeText({ tabId, text: '' }).catch(() => {});
    await chrome.tabs.sendMessage(tabId, { type: 'end' }).catch(() => {});
  }
}

async function playerReady({ playerTabId }) {
  const state = await getState();
  if (state.status === 'off' || state.tabId === undefined) return {};
  const { tabId } = state;
  const settings = { ...DEFAULTS, ...(await chrome.storage.local.get(DEFAULTS)) };
  const streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tabId, consumerTabId: playerTabId });
  await setState({ status: 'dubbing', tabId, playerTabId });
  await chrome.action.setBadgeText({ tabId, text: 'ON' });
  await watch({ tabId, allFrames: true });
  return { streamId, tabId, settings };
}

const handlers = {
  playerReady,
  start: ({ tabId }) => start(tabId),
  stop: () => stop(),
  // From the engine:
  status: async ({ status, tabId }) => {
    const state = await getState();
    if (state.tabId === tabId) await setState({ ...state, status });
  },
  failed: ({ error }) => stop(error),
  subtitle: ({ tabId, frameId, text }) =>
    chrome.tabs.sendMessage(tabId, { type: 'subtitle', text }, { frameId }).catch(() => {}),
};

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  // Only our own pages may give orders, never a script running inside a web page.
  if (message.to !== 'background' || sender.tab?.id !== undefined && !sender.url?.startsWith(chrome.runtime.getURL(''))) return;
  handlers[message.type]?.(message)
    .then((result) => reply(result ?? {}))
    .catch(async (error) => {
      if (message.type === 'start') await stop(error.message);
      reply({ error: error.message });
    });
  return true;
});

// Follow the tab through page changes and players that load later in a frame.
chrome.webNavigation.onDOMContentLoaded.addListener(async ({ tabId, frameId }) => {
  const state = await getState();
  if (state.status === 'off' || state.tabId !== tabId) return;
  await chrome.action.setBadgeText({ tabId, text: 'ON' });
  await watch({ tabId, frameIds: [frameId] });
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const state = await getState();
  // When the original closes, the player may still finish what it has recorded.
  if (state.playerTabId === tabId || (state.tabId === tabId && state.playerTabId === undefined)) await stop();
});
