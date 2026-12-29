// background.js: keys, the toolbar button, the library tab and everything that talks to Notion.
const onVideo = (tab) => /^https?:\/\/([\w-]+\.)?youtube\.com\/(watch|live)/.test(tab?.url || '');
const tell = (tab, command) => chrome.tabs.sendMessage(tab.id, { type: 'DN_DO', command });

async function library(id) {
  const base = chrome.runtime.getURL('home.html');
  await chrome.tabs.create({ url: id ? `${base}#${encodeURIComponent(id)}` : base });
}

// Right after installing: the page that says how to begin
chrome.runtime.onInstalled.addListener(({ reason }) => { if (reason === 'install') library(); });

chrome.action.onClicked.addListener(async (tab) => {
  if (!onVideo(tab)) { library(); return; }
  // A page that was open before the extension was installed has no notes yet: loading it again brings them
  await tell(tab, 'notes').catch(() => chrome.tabs.reload(tab.id));
});

chrome.commands.onCommand.addListener(async (name) => {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (onVideo(tab)) tell(tab, name === 'add-quick-bookmark' ? 'mark-moment' : 'notes').catch(() => {});
});

chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type === 'OPEN_LIBRARY') library(m.id);
  if (m.type === 'OPEN_SIDE_PANEL') chrome.sidePanel.open({ windowId: sender.tab.windowId }).catch(() => {});
  if (m.type === 'NOTION_TEST' || m.type === 'NOTION_SYNC') {
    (m.type === 'NOTION_TEST' ? database(m).then((d) => ({ ok: true, name: d.name })) : sync(m)).then(reply, (e) => reply({ error: e.message }));
    return true; // the answer comes later
  }
});

/* Notion */
const SAYS = {
  unauthorized: 'Notion does not accept this secret. Copy it again from the integration.',
  object_not_found: 'Notion cannot see this database. Open its menu, choose Connections and add your integration.',
  restricted_resource: 'The integration may not write here. Allow it to insert and update content.',
};

async function notion(token, method, path, body) {
  for (let turn = 0; ; turn++) {
    const form = body instanceof FormData;
    const r = await fetch(`https://api.notion.com/v1/${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Notion-Version': '2025-09-03', ...(body && !form ? { 'Content-Type': 'application/json' } : {}) },
      body: form ? body : body && JSON.stringify(body),
    }).catch(() => { throw new Error('Notion could not be reached. Check your connection.'); });
    if (r.ok) return r.json();
    if ((r.status === 429 || r.status >= 502) && turn < 3) { await new Promise((go) => setTimeout(go, 1000 * (Number(r.headers.get('Retry-After')) || turn + 1))); continue; }
    const e = await r.json().catch(() => ({}));
    throw new Error(SAYS[e.code] || e.message || `Notion answered with error ${r.status}.`);
  }
}

/** The table inside the database and the names of its title and link columns */
async function database({ token, database: id }) {
  const d = await notion(token, 'GET', `databases/${id}`);
  const source = d.data_sources?.[0]?.id;
  if (!source) throw new Error('This database has no table to write to.');
  const { properties = {} } = await notion(token, 'GET', `data_sources/${source}`);
  const column = (type) => Object.keys(properties).find((k) => properties[k].type === type);
  return { source, title: column('title') || 'Name', link: column('url'), name: d.title?.map((t) => t.plain_text).join('') || 'Untitled' };
}

async function picture(token, src, time) {
  const blob = await (await fetch(src)).blob();
  const { id } = await notion(token, 'POST', 'file_uploads', {});
  const form = new FormData();
  form.append('file', blob, `frame.${blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : blob.type === 'image/gif' ? 'gif' : 'jpg'}`);
  await notion(token, 'POST', `file_uploads/${id}/send`, form);
  return { object: 'block', type: 'image', image: { type: 'file_upload', file_upload: { id }, ...(time ? { caption: [{ type: 'text', text: { content: time } }] } : {}) } };
}

/** Notion takes at most 100 blocks and about 500 KB in one request */
function batches(blocks) {
  const out = [[]];
  let size = 0;
  for (const b of blocks) {
    const n = JSON.stringify(b).length * 1.5;
    if (out.at(-1).length === 100 || (size + n > 400000 && out.at(-1).length)) { out.push([]); size = 0; }
    out.at(-1).push(b);
    size += n;
  }
  return out;
}

async function sync({ token, database: id, title, url, blocks, old }) {
  const d = await database({ token, database: id });
  const all = [{ object: 'block', type: 'video', video: { type: 'external', external: { url } } }];
  for (const b of blocks) all.push('picture' in b ? await picture(token, b.picture, b.time) : b);
  const [first, ...rest] = batches(all);
  const page = await notion(token, 'POST', 'pages', {
    parent: { type: 'data_source_id', data_source_id: d.source },
    properties: { [d.title]: { title: [{ text: { content: title.slice(0, 2000) } }] }, ...(d.link ? { [d.link]: { url } } : {}) },
    children: first,
  });
  try {
    for (const children of rest) await notion(token, 'PATCH', `blocks/${page.id}/children`, { children });
  } catch (e) {
    await notion(token, 'PATCH', `pages/${page.id}`, { in_trash: true }).catch(() => {}); // no half page left behind
    throw e;
  }
  // The page from last time goes to Notion's trash, where it can be brought back
  const updated = old ? await notion(token, 'PATCH', `pages/${old}`, { in_trash: true }).then(() => true, () => false) : false;
  return { ok: true, id: page.id, url: page.url, updated };
}
