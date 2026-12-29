// prefs.js: the settings. The notebook and the library show the same ones.
(() => {
  const DN = globalThis.DN;
  const { esc } = DN;
  const KEYS = [['Alt N', 'Open or close your notes'], ['Alt B', 'Mark this moment'], ['Alt T', 'Put the time in the text'], ['Alt S', 'Put the video frame in the text'], ['Alt Q', 'Quote what was just said'], ['Alt J', 'Back 5 seconds'], ['Alt K', 'Play or pause'], ['Alt L', 'Forward 5 seconds'], ['Ctrl Enter', 'A fresh line below, out of anything'], ['Ctrl Z', 'Undo, also for frames and quotes'], ['Ctrl K', 'A link on the chosen words'], ['/', 'Everything you can insert'], ['#word', 'A tag, to find the note by in the library']];
  const NOTION_ID = (text) => text.trim().split('?')[0].replace(/-/g, '').match(/[0-9a-f]{32}(?![0-9a-f])/i)?.[0] || '';

  /** side: shown in Chrome's side panel. library: shown in the library tab. */
  DN.prefs = (s, { side, library } = {}) => {
    const toggle = (key, name, text) => `<label class="row"><span><b>${name}</b><small>${text}</small></span><input type="checkbox" class="switch" data-set="${key}" ${s[key] ? 'checked' : ''}></label>`;
    return `<div class="prefs">
        <h2>Look</h2>
        <div class="row"><span><b>Theme</b></span><div class="seg" role="radiogroup" aria-label="Theme">${[['auto', library ? 'Like the computer' : 'Like YouTube'], ['light', 'Light'], ['dark', 'Dark']].map(([k, n]) => `<button role="radio" aria-checked="${s.theme === k}" data-theme="${k}">${n}</button>`).join('')}</div></div>
        <div class="row"><span><b>Accent</b></span><div class="dots">${['#ff0033', '#ff7a1a', '#f2b705', '#1fa971', '#2f7df6', '#a259ff'].map((c) => `<button data-accent="${c}" aria-label="Accent ${c}" class="${s.accentColor.toLowerCase() === c ? 'on' : ''}" style="--c:${c}"></button>`).join('')}<input type="color" data-set="accentColor" value="${esc(s.accentColor)}" aria-label="Another colour" title="Another colour"></div></div>
        <h2>Writing</h2>
        ${toggle('pauseTyping', 'Pause while I type', 'The video waits, and goes on two seconds after you stop.')}
        ${toggle('showTimes', 'Times in the margin', 'Every line remembers when you wrote it.')}
        ${side ? '' : toggle('hideInFullscreen', 'Stay away in full screen', 'Alt N still brings your notes back.')}
        <h2>Notion</h2>
        <ol class="steps"><li>Make an integration at <a href="https://www.notion.so/my-integrations" target="_blank" rel="noopener">notion.so/my-integrations</a> and copy its secret.</li><li>In Notion, open the database for your notes. In its menu choose Connections and add the integration.</li><li>Copy the link of that database and put both here.</li></ol>
        <label class="field">Secret<input type="password" data-notion="notionToken" value="${esc(s.notionToken)}" placeholder="ntn_" autocomplete="off" data-1p-ignore data-lpignore="true"></label>
        <label class="field">Link of the database<input type="text" data-notion="notionDbId" value="${esc(s.notionDbId)}" placeholder="https://www.notion.so/..." autocomplete="off" spellcheck="false"></label>
        <div class="row"><small class="says" role="status">The secret stays in this browser and goes only to Notion.</small><button class="solid" data-do="connect">Save and check</button></div>
        <h2>Keys</h2>
        <dl class="keys">${KEYS.map(([k, what]) => `<div><dt>${k.split(' ').map((x) => `<kbd>${x}</kbd>`).join('')}</dt><dd>${what}</dd></div>`).join('')}</dl>
        <p class="dim">${library ? 'Notes stay in this browser. The menu at the top saves a backup of all of them.' : 'Notes stay in this browser. Make a backup of all of them in the library.'}</p></div>`;
  };

  /** A short message at the foot of the window. It goes by itself, with its cross or with Escape, and waits while the mouse is on it. */
  DN.toast = (t, text, label, act) => {
    const off = () => { clearTimeout(t.timer); t.hidden = true; document.removeEventListener('keydown', esc1, true); };
    const esc1 = (e) => { if (e.key === 'Escape') off(); };
    const wait = () => { clearTimeout(t.timer); t.timer = setTimeout(off, Math.max(label ? 4000 : 1800, 1200 + text.length * 45)); };
    t.off?.();
    t.off = off;
    t.innerHTML = `<span>${esc(text)}</span>${label ? `<button class="act">${esc(label)}</button>` : ''}<button class="shut" aria-label="Close this message" title="Close">${DN.icons.close}</button>`;
    t.hidden = false;
    t.onpointerenter = () => clearTimeout(t.timer);
    t.onpointerleave = wait;
    t.querySelector('.shut').onclick = off;
    if (label) t.querySelector('.act').onclick = () => { off(); act(); };
    document.addEventListener('keydown', esc1, true);
    wait();
  };

  /** Checks what was typed under Notion, keeps it and says how it went */
  DN.connect = async (host, set) => {
    const says = host.querySelector('.says');
    const token = host.querySelector('[data-notion=notionToken]').value.trim();
    const typed = host.querySelector('[data-notion=notionDbId]').value;
    const database = NOTION_ID(typed);
    if (!token && !typed.trim()) { set({ notionToken: '', notionDbId: '' }); says.textContent = 'Notion is off.'; return; }
    if (!token || !database) { says.textContent = token ? 'That is not the link of a database. Open the database as a full page and copy its link.' : 'The secret is missing.'; return; }
    set({ notionToken: token, notionDbId: database });
    says.textContent = 'Checking';
    const r = await chrome.runtime.sendMessage({ type: 'NOTION_TEST', token, database }).catch((e) => ({ error: e.message }));
    says.textContent = r?.ok ? `Connected to "${r.name}".` : r?.error || 'Notion did not answer.';
  };
})();
