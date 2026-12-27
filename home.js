// home.js: the library. Every saved video on the left, its note on the right, ready to read, edit, print and take away.
(() => {
  const DN = globalThis.DN;
  const { esc, icons: I } = DN;
  const $ = (id) => document.getElementById(id);
  let all = [];
  let open = null; // the one on the right: { id, entry }
  let dirty = false;
  let wrote = '';
  let saving;
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; // the thumbnail is gone or there is no network
  let settings;

  const title = (n) => n.entry.videoData?.title || `Video ${n.id}`;
  const lib = $('lib');
  $('logo').innerHTML = I.logo;
  $('more').innerHTML = I.more;
  $('back').innerHTML = I.back;
  $('find').insertAdjacentHTML('afterbegin', I.search);
  const marks = { zip: I.down, backup: I.copy, restore: I.again };
  for (const b of $('menu').children) b.insertAdjacentHTML('afterbegin', marks[b.dataset.all]);
  $('acts').innerHTML = [['watch', I.play, 'Watch'], ['copy', I.copy, 'Copy'], ['file', I.down, 'Markdown'], ['notion', I.notion, 'Notion'], ['print', I.print, 'Print or PDF'], ['remove', I.trash, 'Delete']].map(([k, icon, name]) => `<button data-act="${k}" class="${k === 'watch' ? 'solid' : ''}">${icon}${name}</button>`).join('');

  const editor = new DN.Editor(document.querySelector('.host'), {
    canCapture: false, now: () => undefined, command() {},
    seek: (t) => window.open(DN.link(open.id, t), '_blank', 'noopener'),
    change() { if (!open) return; dirty = true; clearTimeout(saving); saving = setTimeout(save, 600); },
  });
  async function save() {
    clearTimeout(saving);
    if (!dirty || !open) return;
    dirty = false;
    open.entry.htmlNotes = editor.empty ? '' : editor.html;
    open.entry.edited = Date.now();
    wrote = JSON.stringify(open.entry);
    await DN.store.set(open.id, open.entry);
    row(open);
  }

  function toast(text, label, act) {
    const t = $('toast');
    clearTimeout(toast.timer);
    t.innerHTML = `<span>${esc(text)}</span>${label ? `<button>${esc(label)}</button>` : ''}`;
    t.hidden = false;
    if (label) t.querySelector('button').onclick = () => { t.hidden = true; act(); };
    toast.timer = setTimeout(() => { t.hidden = true; }, label ? 9000 : 3200);
  }
  function look() {
    lib.classList.toggle('dark', settings.theme === 'dark' || (settings.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches));
    lib.classList.toggle('no-times', !settings.showTimes);
    lib.style.setProperty('--accent', settings.accentColor);
    editor.draw();
  }

  /* The list */
  const words = (n) => (n.words ??= [title(n), n.entry.videoData?.channel || '', ...n.entry.bookmarks.map((b) => b.name), DN.plain(n.entry.htmlNotes)].join('  '));
  /** The text around the first hit, with the hit marked */
  function around(text, q) {
    const at = text.toLowerCase().indexOf(q);
    if (at < 0) return esc(text.slice(0, 90));
    return `${at > 24 ? '...' : ''}${esc(text.slice(Math.max(0, at - 24), at))}<mark>${esc(text.slice(at, at + q.length))}</mark>${esc(text.slice(at + q.length, at + 80))}`;
  }
  const line = (n, q) => {
    const v = n.entry.videoData || {};
    const body = DN.plain(n.entry.htmlNotes) || n.entry.bookmarks.map((b) => b.name).join(', ');
    return `<img src="https://i.ytimg.com/vi/${encodeURIComponent(n.id)}/mqdefault.jpg" alt="" loading="lazy"><b>${q ? around(title(n), q) : esc(title(n))}</b><small>${[v.channel, DN.day(n.entry.edited), n.entry.bookmarks.length ? `${n.entry.bookmarks.length} mark${n.entry.bookmarks.length > 1 ? 's' : ''}` : ''].filter(Boolean).map(esc).join(', ')}</small><small>${q ? around(body, q) : esc(body.slice(0, 90))}</small>`;
  };
  function draw() {
    const q = $('q').value.trim().toLowerCase();
    const by = $('sort').value;
    const text = (n) => (by === 'channel' ? `${n.entry.videoData?.channel || '\uffff'} ` : '') + title(n);
    const found = all.filter((n) => !q || q.split(/\s+/).every((w) => words(n).toLowerCase().includes(w)))
      .sort((a, b) => (by === 'edited' ? (b.entry.edited || 0) - (a.entry.edited || 0) || text(a).localeCompare(text(b)) : text(a).localeCompare(text(b))));
    $('list').innerHTML = found.map((n) => `<li><button data-id="${esc(n.id)}" ${open?.id === n.id ? 'aria-current="true"' : ''}>${line(n, q)}</button></li>`).join('');
    $('count').textContent = q ? `${found.length} of ${all.length} videos` : `${all.length} video${all.length === 1 ? '' : 's'}`;
  }
  function row(n) { n.words = undefined; const b = $('list').querySelector(`[data-id="${CSS.escape(n.id)}"]`); if (b) b.innerHTML = line(n, $('q').value.trim().toLowerCase()); }

  /* The note */
  async function show(id) {
    await save();
    open = all.find((n) => n.id === id) || null;
    dirty = false;
    lib.classList.toggle('reading', !!open);
    $('note').hidden = !open;
    $('empty').hidden = !!open;
    $('list').querySelectorAll('button').forEach((b) => b.toggleAttribute('aria-current', b.dataset.id === id));
    if (!open) {
      $('empty').innerHTML = all.length ? '<h2>Pick a video</h2><p>Its note opens here.</p>' : '<h2>No notes yet</h2><p>Open any YouTube video and press <kbd>Alt N</kbd>. What you write there is kept here.</p>';
      document.title = 'Your notes: YT DeepNote';
      history.replaceState(null, '', location.pathname);
      return;
    }
    const v = open.entry.videoData || {};
    document.title = title(open);
    history.replaceState(null, '', `#${encodeURIComponent(id)}`);
    $('title').textContent = title(open);
    $('about').textContent = [v.channel, v.length && DN.time(v.length), open.entry.edited && `Edited ${DN.day(open.entry.edited)}`].filter(Boolean).join(', ');
    $('thumb').href = DN.link(id);
    $('thumb').firstElementChild.src = `https://i.ytimg.com/vi/${encodeURIComponent(id)}/mqdefault.jpg`;
    $('marks').innerHTML = open.entry.bookmarks.map((b) => `<li><a href="${esc(DN.link(id, b.time))}" target="_blank" rel="noopener" style="--c:${DN.KINDS[DN.kind(b.color)][0]}" title="${esc(b.name)}"><i>${DN.time(b.time)}</i><span>${esc(b.name)}</span></a></li>`).join('');
    editor.html = open.entry.htmlNotes;
    $('page').scrollTop = 0;
  }
  async function load() { all = await DN.store.all(); draw(); }

  const act = {
    watch: () => window.open(DN.link(open.id), '_blank', 'noopener'),
    copy: async () => { await DN.copy(open.id, open.entry); toast('Copied, with working time links.'); },
    file: () => DN.download(open.id, open.entry),
    print: () => window.print(),
    async notion() {
      const n = open;
      if (!settings.notionToken || !settings.notionDbId) { toast('Connect Notion first: open a video, then the settings in your notes.'); return; }
      toast('Sending to Notion');
      const r = await DN.notion(n.id, n.entry);
      if (!r?.ok) throw new Error(r?.error || 'Notion did not answer.');
      n.entry.notion = { id: r.id, url: r.url };
      wrote = JSON.stringify(n.entry);
      await DN.store.set(n.id, n.entry);
      toast(r.updated ? 'Your Notion page is up to date.' : 'Your note is in Notion.', 'Open', () => window.open(r.url, '_blank', 'noopener'));
    },
    async remove() {
      const n = open;
      await DN.store.remove(n.id);
      all = all.filter((x) => x !== n);
      open = null;
      await show(null);
      draw();
      toast('Note deleted', 'Undo', async () => { await DN.store.set(n.id, n.entry); all.push(n); draw(); show(n.id); });
    },
  };
  $('acts').addEventListener('click', async (e) => {
    const how = e.target.closest('button')?.dataset.act;
    if (!how) return;
    await save();
    try { await act[how](); } catch (x) { toast(x.message); }
  });

  /* All of them */
  const today = () => new Date().toISOString().slice(0, 10);
  const whole = {
    zip() {
      if (!all.length) { toast('There is nothing to export yet.'); return; }
      const names = new Set();
      const files = all.flatMap((n) => {
        let name = DN.fileName(title(n));
        for (let i = 2; names.has(name.toLowerCase()); i++) name = `${DN.fileName(title(n))} ${i}`;
        names.add(name.toLowerCase());
        const { md, files: pics } = DN.toMarkdown(n.id, n.entry, { folder: `images/${n.id}` });
        return [{ name: `${name}.md`, data: md }, ...pics.map((p) => ({ name: p.name, data: DN.bytes(p.src) }))];
      });
      DN.save(`YT DeepNote ${today()}.zip`, DN.zip(files));
    },
    async backup() {
      const notes = Object.fromEntries(all.map((n) => [n.id, n.entry]));
      DN.save(`YT DeepNote backup ${today()}.json`, new Blob([JSON.stringify({ app: 'yt-deepnote', version: 2, notes, playlists: await DN.store.playlists() })], { type: 'application/json' }));
    },
    restore: () => $('file').click(),
  };
  $('file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== 'yt-deepnote' || !data.notes) throw new Error();
      let added = 0;
      for (const [id, raw] of Object.entries(data.notes)) {
        const mine = all.find((n) => n.id === id);
        const entry = DN.entry(raw);
        if (!/^[\w-]{3,20}$/.test(id) || !DN.hasContent(entry) || (mine && (mine.entry.edited || 0) >= (entry.edited || 0))) continue; // the newer one stays
        await DN.store.set(id, entry);
        added++;
      }
      const lists = await DN.store.playlists();
      for (const [id, l] of Object.entries(data.playlists || {})) if (Array.isArray(l?.completed)) lists[id] = { completed: [...new Set([...(lists[id]?.completed || []), ...l.completed.map(String)])] };
      await DN.store.savePlaylists(lists);
      await load();
      await show(null);
      toast(added ? `${added} note${added > 1 ? 's' : ''} restored.` : 'Everything in this backup is here already.');
    } catch { toast('This file is not a YT DeepNote backup.'); }
  });
  $('more').addEventListener('click', () => { $('menu').hidden = !$('menu').hidden; });
  $('menu').addEventListener('click', async (e) => { const how = e.target.closest('button')?.dataset.all; $('menu').hidden = true; await save(); whole[how]?.(); });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#menu, #more')) $('menu').hidden = true; });
  document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG' && !e.target.src.startsWith('data:')) e.target.src = BLANK; }, true);
  $('list').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(b.dataset.id); });
  $('back').addEventListener('click', () => show(null));
  $('q').addEventListener('input', draw);
  $('sort').addEventListener('change', draw);
  addEventListener('keydown', (e) => { if (e.key === '/' && !e.target.closest?.('input, [contenteditable]')) { e.preventDefault(); $('q').focus(); } });
  addEventListener('pagehide', save);
  addEventListener('beforeprint', () => editor.paint());
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', look);

  DN.store.watch(async (changes) => {
    if (Object.keys(DN.DEFAULTS).some((k) => changes[k])) { settings = await DN.store.settings(); look(); }
    const keys = Object.keys(changes).filter((k) => k.startsWith(DN.store.key('')));
    if (!keys.length || keys.every((k) => open && k === DN.store.key(open.id) && JSON.stringify(changes[k].newValue) === wrote)) return;
    const id = open?.id;
    const same = !id || !keys.includes(DN.store.key(id));
    if (dirty) return; // writing here wins; the next change brings the list up to date
    const kept = open;
    all = await DN.store.all();
    if (same && kept) { all = all.map((n) => (n.id === id ? kept : n)); draw(); } else { open = null; draw(); if (id) show(id); }
  });
  (async () => {
    settings = await DN.store.settings();
    look();
    await load();
    show(decodeURIComponent(location.hash.slice(1)) || (innerWidth > 760 ? $('list').querySelector('button')?.dataset.id : null) || null);
  })();
})();
