import { LANGUAGES } from '../languages.js';
import { DEFAULTS } from '../settings.js';

const $ = (id) => document.getElementById(id);
const LABELS = {
  off: '',
  connecting: 'Connecting…',
  dubbing: 'Dubbing',
};
const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const settings = await chrome.storage.local.get(DEFAULTS);
let state = { status: 'off' };

$('languageCode').append(...LANGUAGES.map(([code, name]) => new Option(name, code)));

for (const name of Object.keys(DEFAULTS)) {
  const input = $(name);
  const property = input.type === 'checkbox' ? 'checked' : 'value';
  input[property] = settings[name];
  input.addEventListener('change', async () => {
    const value = input[property];
    settings[name] = typeof DEFAULTS[name] === 'number' ? Number(value) : value;
    await chrome.storage.local.set({ [name]: settings[name] });
    if (state.status !== 'off') chrome.runtime.sendMessage({ to: 'engine', type: 'settings', settings }).catch(() => {});
  });
}
const isHere = () => state.status !== 'off' && [state.tabId, state.playerTabId].includes(tab.id);

function render(next = { status: 'off' }) {
  state = next;
  const here = isHere();
  $('toggle').textContent = here ? 'Stop dubbing' : state.status === 'off' ? 'Dub this tab' : 'Dub this tab instead';
  $('toggle').classList.toggle('on', here);
  $('status').textContent = state.error ?? (here ? LABELS[state.status] : '');
  $('status').classList.toggle('error', Boolean(state.error));
}

$('toggle').addEventListener('click', async () => {
  const here = isHere();
  $('toggle').disabled = true;
  await chrome.runtime.sendMessage({ to: 'background', type: here ? 'stop' : 'start', tabId: tab.id });
  $('toggle').disabled = false;
});

chrome.storage.session.onChanged.addListener(({ state: change }) => change && render(change.newValue));
render((await chrome.storage.session.get('state')).state);
