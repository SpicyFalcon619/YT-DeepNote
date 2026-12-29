// sidepanel.js: the same notes in Chrome's side panel. It follows the tab you look at and talks to its page through a port.
(() => {
  const DN = globalThis.DN;
  let port = null;
  let dark = matchMedia('(prefers-color-scheme: dark)').matches;
  let state = {};
  let asked = 0;
  const waiting = new Map();
  const tell = (what, ...args) => port?.postMessage({ what, args });
  const ask = (what, ...args) => new Promise((done) => {
    if (!port) { done(null); return; }
    waiting.set(++asked, done);
    port.postMessage({ ask: asked, what, args });
  });
  const player = {
    seek: (t) => tell('seek', t), toggle: () => tell('toggle'), play: () => tell('play'), pause: () => tell('pause'), captions: () => tell('captions'), go: (id, list) => tell('go', id, list),
    shot: () => ask('shot'), said: (back, look) => ask('said', back, look), transcript: () => ask('transcript'), chapters: () => ask('chapters'), dark: () => dark,
  };
  const panel = new DN.Panel(document.body, player, true);

  function leave() {
    if (port) { const old = port; port = null; old.disconnect(); }
    waiting.forEach((done) => done(null));
    waiting.clear();
    state = {};
    panel.load(null);
  }
  async function join() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (port && port.tab === tab?.id) return;
    if (panel.id) await panel.flush();
    leave();
    if (!/^https?:\/\/([\w-]+\.)?youtube\.com\//.test(tab?.url || '')) return;
    const mine = chrome.tabs.connect(tab.id, { name: 'dn-side' });
    mine.tab = tab.id;
    port = mine;
    mine.onMessage.addListener((m) => {
      if (port !== mine) return;
      if (m.answer) { waiting.get(m.answer)?.(m.value); waiting.delete(m.answer); return; }
      if (m.command) { if (m.command === 'notes') panel.editor.focus(); else panel.command(m.command); return; }
      if (m.dark !== dark) { dark = m.dark; panel.look(); }
      state = m.state;
      if (state.id !== panel.id) panel.load(state.id);
      panel.tick(state);
    });
    mine.onDisconnect.addListener(() => { void chrome.runtime.lastError; if (port === mine) { port = null; leave(); } });
  }
  addEventListener('keydown', (e) => {
    const command = DN.hotkey(e);
    if (!command) return;
    e.preventDefault();
    if (command === 'notes') { panel.go('notes'); panel.editor.focus(); } else panel.command(command);
  });
  chrome.tabs.onActivated.addListener(join);
  chrome.tabs.onUpdated.addListener((id, change, tab) => { if (tab.active && change.status === 'complete') join(); });
  panel.start().then(() => { panel.load(null); join(); });
})();
