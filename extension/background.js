// Starts and stops dubbing for one tab: opens the player, keeps the state and the badge.
import { DEFAULTS } from './settings.js';

const setState = (state) => chrome.storage.session.set({ state });
const getState = async () => (await chrome.storage.session.get('state')).state ?? { status: 'off' };

chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
chrome.storage.local.remove('apiKey'); // earlier versions kept a Gemini key here

// Some frames cannot be scripted. Dubbing still works there, only the pause hints are lost.
const watch = (target) =>
  chrome.scripting.executeScript({ target, files: ['content/video-watcher.js'] }).catch(() => {});

async function start(tabId) {
  await stop();
  // The player asks for the stream once it has loaded, because a stream ID lasts only seconds.
  const { index, windowId } = await chrome.tabs.get(tabId);
  await setState({ status: 'connecting', tabId });
  const player = await chrome.tabs.create({ url: 'player/player.html', index: index + 1, windowId, openerTabId: tabId });
  await setState({ status: 'connecting', tabId, playerTabId: player.id });
}

async function stop(error) {
  const { tabId, playerTabId } = await getState();
  await setState({ status: 'off', error });
  if (playerTabId !== undefined) await chrome.tabs.remove(playerTabId).catch(() => {});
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
