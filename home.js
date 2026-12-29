// home.js: the library. Every saved video on the left, its note on the right, ready to read, edit, print and take away.
(() => {
  const DN = globalThis.DN;
  const { esc, icons: I } = DN;
  const $ = (id) => document.getElementById(id);
  let all = [];
  let open = null; // the one on the right: { id, entry }
  let dirty = false;
  const wrote = new Set(); // what this tab saved itself, so its own changes do not come back as news
  const { print } = DN;
  let view = '';
  let saving;
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; // the thumbnail is gone or there is no network
  let settings;
  let saved = 0; // when the last backup was made

  const title = (n) => n.entry.videoData?.title || `Video ${n.id}`;
  const lib = $('lib');
  const kindOf = (b) => DN.KINDS[DN.kind(b.color)];
  const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  /** The id in anything that looks like the address of a video */
  const videoIn = (text) => text.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:\S*&)?v=|live\/|shorts\/|embed\/))([\w-]{11})(?![\w-])/)?.[1] || null;
  $('logo').innerHTML = I.logo;
  $('gear').innerHTML = I.gear;
  $('more').innerHTML = I.more;
  $('back').insertAdjacentHTML('afterbegin', I.back);
  $('find').insertAdjacentHTML('afterbegin', I.search);
  const marks = { zip: I.down, backup: I.copy, restore: I.again };
  for (const b of $('menu').children) b.insertAdjacentHTML('afterbegin', marks[b.dataset.all]);
  $('acts').innerHTML = [['watch', I.play, 'Watch'], ['test', I.again, 'Test yourself'], ['copy', I.copy, 'Copy'], ['file', I.down, 'Markdown'], ['notion', I.notion, 'Notion'], ['print', I.print, 'Print or PDF'], ['remove', I.trash, '']].map(([k, icon, name]) => `<button data-act="${k}" ${k === 'watch' ? 'class="solid"' : ''} ${name ? '' : 'title="Delete this note" aria-label="Delete this note"'}>${icon}${name}</button>`).join('');

  const editor = new DN.Editor(document.querySelector('.host'), {
    canCapture: false, now: () => undefined, command() {},
    seek: (t) => window.open(DN.link(open.id, t), '_blank', 'noopener'),
    change() { if (!open) return; CSS.highlights?.delete('found'); dirty = true; clearTimeout(saving); saving = setTimeout(save, 600); },
  });
  async function save() {
    clearTimeout(saving);
    if (!dirty || !open) return;
    dirty = false;
    open.entry.htmlNotes = editor.empty ? '' : editor.html;
    open.entry.edited = Date.now();
    await put(open);
    row(open);
  }
  async function put(n) {
    n.words = undefined;
    n.tags = undefined;
    wrote.add(print(n.entry));
    await DN.store.set(n.id, n.entry);
  }

  function toast(text, label, act) {
    DN.toast($('toast'), text, label, act);
  }
  function look() {
    lib.classList.toggle('dark', settings.theme === 'dark' || (settings.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches));
    lib.classList.toggle('no-times', !settings.showTimes);
    lib.style.setProperty('--accent', settings.accentColor);
    editor.draw();
  }

  /* The videos */
  const words = (n) => (n.words ??= [title(n), n.entry.videoData?.channel || '', ...n.entry.bookmarks.map((b) => b.name), DN.plain(n.entry.htmlNotes)].join('  '));
  /** The text around the first hit, with the hit marked */
  function around(text, q) {
    const at = text.toLowerCase().indexOf(q);
    if (at < 0) return esc(text.slice(0, 90));
    return `${at > 24 ? '...' : ''}${esc(text.slice(Math.max(0, at - 24), at))}<mark>${esc(text.slice(at, at + q.length))}</mark>${esc(text.slice(at + q.length, at + 80))}`;
  }
  /** The picture of a video, with its marks where they are in it. Without a picture there is ruled paper. */
  const picture = (n, large) => {
    const v = n.entry.videoData || {};
    return `<span class="pic"><img src="https://i.ytimg.com/vi/${encodeURIComponent(n.id)}/${large ? 'hq720' : 'mqdefault'}.jpg" ${large ? 'data-large' : ''} alt="" loading="lazy">${v.length ? `<i class="len">${DN.time(v.length)}</i>${n.entry.bookmarks.length ? `<span class="track">${n.entry.bookmarks.map((b) => `<i style="left:${Math.min(100, (b.time / v.length) * 100)}%;--c:${kindOf(b)[0]}"></i>`).join('')}</span>` : ''}` : ''}</span>`;
  };
  const sums = (n) => [written(n).length && !DN.isEmptyHtml(n.entry.htmlNotes) && plural(written(n).length, 'line'), n.entry.bookmarks.length && plural(n.entry.bookmarks.length, 'mark')].filter(Boolean).join(', ');
  const line = (n, q) => {
    const v = n.entry.videoData || {};
    const body = DN.plain(n.entry.htmlNotes) || n.entry.bookmarks.map((b) => b.name).join(', ');
    return `${picture(n)}<b>${q ? around(title(n), q) : esc(title(n))}</b><small>${[v.channel, DN.day(n.entry.edited)].filter(Boolean).map(esc).join(', ') || sums(n)}</small><small class="${q ? '' : 'body-text'}">${q ? around(body, q) : esc(body.slice(0, 90))}</small>`;
  };
  const tagsOf = (n) => (n.tags ??= DN.tags(DN.plain(n.entry.htmlNotes)));
  let tag = '';
  const query = () => $('q').value.trim().toLowerCase();
  const hit = (text, q) => q.split(/\s+/).every((w) => text.toLowerCase().includes(w));
  function draw() {
    const link = videoIn($('q').value);
    const q = link ? '' : query();
    const by = $('sort').value;
    const text = (n) => (by === 'channel' ? `${n.entry.videoData?.channel || '\uffff'} ` : '') + title(n);
    const tags = new Map();
    for (const n of all) for (const t of tagsOf(n)) tags.set(t, (tags.get(t) || 0) + 1);
    if (!tags.has(tag)) tag = '';
    $('tags').innerHTML = tags.size && !link ? [...tags].sort(([a, x], [b, y]) => y - x || a.localeCompare(b)).map(([t, c]) => `<button data-tag="${esc(t)}" aria-pressed="${t === tag}">#${esc(t)} <i>${c}</i></button>`).join('') : '';
    const found = all.filter((n) => (link ? n.id === link : (!q || hit(words(n), q)) && (!tag || tagsOf(n).includes(tag))))
      .sort((a, b) => (by === 'edited' ? (b.entry.edited || 0) - (a.entry.edited || 0) || text(a).localeCompare(text(b)) : text(a).localeCompare(text(b))));
    lib.classList.toggle('seeking', !!(q || link || tag));
    $('safe').innerHTML = all.length ? `Your notes live only in this browser, and removing Notehead removes them. ${saved ? `Last backup: ${DN.day(saved)}.` : 'There is no backup yet.'} <button data-safe>Save a backup</button>` : '';
    $('list').innerHTML = found.map((n) => `<li><button data-id="${esc(n.id)}" ${open?.id === n.id ? 'aria-current="true"' : ''}>${line(n, q)}</button></li>`).join('')
      || (link ? `<li class="nothing"><h2>No notes for this video yet</h2><button class="press first" data-new="${link}">${I.play}Open it with your notes</button></li>` : q ? `<li class="nothing"><h2>Nothing found</h2><p>No title, note or mark has "${esc($('q').value.trim())}" in it.</p></li>` : '');
    if (!q && !link && !tag && view === 'videos') $('list').insertAdjacentHTML('beforeend', `<li class="new"><form data-start><span class="pic">${I.plus}</span><b>Write beside another video</b><input type="text" aria-label="Link of a YouTube video" placeholder="Paste a YouTube link" autocomplete="off" spellcheck="false"><small class="wrong" role="status"></small></form></li>`);
    $('count').textContent = link && !found.length ? 'A new video' : q || link || tag ? `${found.length} of ${plural(all.length, 'video')}` : view === 'note' ? 'Videos' : 'All videos';
    const count = { videos: all.length, marks: all.reduce((s, n) => s + n.entry.bookmarks.length, 0), todo: jobs().filter((j) => !j.done).length };
    for (const b of $('tabs').children) b.querySelector('i').textContent = count[b.dataset.go] || '';
  }
  function row(n) { const b = $('list').querySelector(`[data-id="${CSS.escape(n.id)}"]`); if (b) b.innerHTML = line(n, videoIn($('q').value) ? '' : query()); }

  /* The pad on top: the last lines that were written, as they stand in the note */
  const parse = (html) => new DOMParser().parseFromString(html || '', 'text/html').body;
  const ownText = (el) => { const c = el.cloneNode(true); c.querySelectorAll('ul,ol').forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  const newest = () => all.reduce((a, n) => (!a || (n.entry.edited || 0) > (a.entry.edited || 0) ? n : a), null);
  function written(n) {
    const out = [...parse(n.entry.htmlNotes).querySelectorAll('p,h1,h2,h3,li,blockquote,pre')].map((el) => ({
      text: ownText(el), t: el.dataset.t === undefined ? null : Number(el.dataset.t),
      as: /^H\d$/.test(el.tagName) ? 'title' : el.tagName === 'BLOCKQUOTE' ? 'quote' : el.parentElement?.className === 'todo' ? `todo${el.hasAttribute('data-done') ? ' done' : ''}` : '',
    })).filter((l) => l.text);
    return out.length ? out : n.entry.bookmarks.map((b) => ({ text: b.name, t: b.time, as: '' }));
  }
  const ln = (l) => `<span class="ln ${l.as}">${l.t === null ? '' : `<time>${DN.time(l.t)}</time>`}${esc(l.text)}</span>`;
  const ROW = 38;
  const recalled = (n) => n.entry.recall && `remembered ${n.entry.recall.knew} of ${n.entry.recall.of} on ${DN.day(n.entry.recall.at)}`;
  function drawLast() {
    const n = newest();
    if (!n) { $('last').innerHTML = ''; return; }
    const lines = written(n);
    const tail = lines.slice(-7);
    const v = n.entry.videoData || {};
    const stop = Math.max(0, ...lines.map((l) => l.t ?? 0), ...n.entry.bookmarks.map((b) => b.time));
    const far = v.length && stop ? Math.min(100, (stop / v.length) * 100) : 0;
    const about = [v.channel, sums(n), n.entry.edited && `edited ${DN.day(n.entry.edited)}`, recalled(n)].filter(Boolean).map(esc).join('<i></i>');
    const marks = [...n.entry.bookmarks].sort((x, y) => x.time - y.time);
    $('last').innerHTML = `<div class="glow" aria-hidden="true"><img src="https://i.ytimg.com/vi/${encodeURIComponent(n.id)}/mqdefault.jpg" alt=""></div>
      <div class="stage"><a class="screen" style="--far:${far}%" href="${esc(DN.link(n.id, stop || undefined))}" target="_blank" rel="noopener" aria-label="Watch ${esc(title(n))}${stop ? ` from ${DN.time(stop)}` : ''}">${picture(n, true)}<span class="go">${I.play}${stop ? `Go on from ${DN.time(stop)}` : 'Watch'}</span>${far ? `<span class="at" style="left:${far}%"></span>` : ''}</a>
      <button class="pad" data-open="${esc(n.id)}" aria-label="Open the note"><span class="ruled">${tail.map(ln).join('')}<span class="ln on">Go on writing<i class="caret"></i></span><i class="knob" style="transform:translateY(${tail.length * ROW}px)"></i></span></button></div>
      <div class="under"><div><h2>${esc(title(n))}</h2><p>${about}</p>${DN.cards(n.entry.htmlNotes).length > 2 ? `<button class="ask" data-test="${esc(n.id)}">${I.again}Test yourself on this note</button>` : ''}</div>${marks.length ? `<ul>${marks.slice(0, 6).map((b) => `<li><a href="${esc(DN.link(n.id, b.time))}" target="_blank" rel="noopener" style="--c:${kindOf(b)[0]}"><i>${DN.time(b.time)}</i><span>${esc(b.name)}</span></a></li>`).join('')}${marks.length > 6 ? `<li><button data-open="${esc(n.id)}">${marks.length - 6} more</button></li>` : ''}</ul>` : ''}</div>`;
  }
  /** Notes from the first version have no title. YouTube tells it to anyone who asks for the video. */
  async function names() {
    for (const n of all.filter((x) => !x.entry.videoData?.title).slice(0, 30)) {
      const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(DN.link(n.id))}`, { credentials: 'omit' }).then((x) => (x.ok ? x.json() : null), () => null);
      if (typeof r?.title !== 'string' || n.entry.videoData?.title || !all.includes(n) || (open === n && dirty)) continue;
      n.entry.videoData = { ...n.entry.videoData, id: n.id, title: r.title, ...(r.author_name ? { channel: String(r.author_name) } : {}) };
      await put(n);
      draw();
      if (view === 'videos') drawLast();
      if (view === 'marks' || view === 'todo') drawAcross();
      if (open === n) { $('title').textContent = title(n); $('about').textContent = n.entry.videoData.channel || ''; }
    }
  }

  /* Every mark and every thing to do, video by video */
  let kind = '';
  let withDone = false;
  const kept = new Set(); // ticked off just now: still shown until the view changes
  const jobs = () => all.flatMap((n) => (n.jobs?.of === n.entry.htmlNotes ? n.jobs.list : (n.jobs = { of: n.entry.htmlNotes, list: [...parse(n.entry.htmlNotes).querySelectorAll('ul.todo > li')].map((li, i) => ({ n, i, text: ownText(li), done: li.hasAttribute('data-done'), t: li.dataset.t })).filter((j) => j.text) }).list));
  const byVideo = (rows, draw1) => {
    const groups = new Map();
    for (const r of rows) groups.set(r.n, [...(groups.get(r.n) || []), r]);
    return [...groups].sort(([a], [b]) => (b.entry.edited || 0) - (a.entry.edited || 0)).map(([n, list]) => `<div class="group"><button data-open="${esc(n.id)}">${picture(n)}<b>${esc(title(n))}</b><small>${esc(n.entry.videoData?.channel || '')}</small></button><ul>${list.map((r) => `<li>${draw1(r)}</li>`).join('')}</ul></div>`).join('');
  };
  const none = (head, text) => `<div class="nothing"><h2>${head}</h2><p>${text}</p></div>`;
  function drawAcross() {
    const q = query();
    if (view === 'marks') {
      const every = all.flatMap((n) => [...n.entry.bookmarks].sort((a, b) => a.time - b.time).map((b) => ({ n, b })));
      const found = every.filter((r) => (!kind || kindOf(r.b)[1] === kind) && (!q || hit(`${r.b.name} ${title(r.n)}`, q)));
      $('across').innerHTML = `<div class="bar"><h1>Marks from every video</h1><div class="chips" role="group" aria-label="Kind">${[['', 'All', every.length], ...DN.KINDS.map(([c, name]) => [name, name, every.filter((r) => kindOf(r.b)[1] === name).length, c])].filter((c) => !c[0] || c[2]).map(([k, name, count, c]) => `<button ${c ? `data-kind="${k}" style="--c:${c}"` : 'data-kind-all'} aria-pressed="${kind === k}">${name} <i>${count}</i></button>`).join('')}</div></div>${
        byVideo(found, ({ n, b }) => `<a class="row-of" style="--c:${kindOf(b)[0]}" href="${esc(DN.link(n.id, b.time))}" target="_blank" rel="noopener"><time>${DN.time(b.time)}</time><span>${esc(b.name)}</span><em>${kindOf(b)[1]}</em></a>`)
        || (every.length ? none('Nothing found', 'Try another word or another kind.') : none('No marks yet', 'Press <kbd>Alt</kbd> <kbd>B</kbd> while a video plays. Every moment you mark is listed here.'))}`;
    } else {
      const every = jobs();
      const done = every.filter((j) => j.done).length;
      const found = every.filter((j) => (withDone || !j.done || kept.has(`${j.n.id} ${j.i}`)) && (!q || hit(`${j.text} ${title(j.n)}`, q)));
      $('across').innerHTML = `<div class="bar"><h1>To do, from every video</h1>${done ? `<div class="chips"><button data-done aria-pressed="${withDone}">Show finished <i>${done}</i></button></div>` : ''}</div>${
        byVideo(found, (j) => `<div class="row-of job"><button role="checkbox" aria-checked="${j.done}" aria-label="${esc(j.text)}" data-job="${j.i}" data-of="${esc(j.n.id)}">${I.check}</button><span>${esc(j.text)}</span>${j.t ? `<a href="${esc(DN.link(j.n.id, j.t))}" target="_blank" rel="noopener">${DN.time(j.t)}</a>` : ''}</div>`)
        || (q ? none('Nothing found', 'Try another word.') : every.length ? none('All done', 'Nothing is open in any of your notes.') : none('Nothing to do yet', 'Type <kbd>[]</kbd> at the start of a line in a note to make a checklist. What is open comes together here.'))}`;
    }
  }
  $('across').addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.open) { show(b.dataset.open); return; }
    if ('kindAll' in b.dataset) kind = '';
    else if (b.dataset.kind) kind = b.dataset.kind;
    else if ('done' in b.dataset) { withDone = !withDone; kept.clear(); }
    else if (b.dataset.job) {
      const n = all.find((x) => x.id === b.dataset.of);
      const body = parse(n.entry.htmlNotes);
      body.querySelectorAll('ul.todo > li')[Number(b.dataset.job)].toggleAttribute('data-done');
      n.entry.htmlNotes = DN.clean(body.innerHTML);
      kept.add(`${n.id} ${b.dataset.job}`);
      await put(n);
      draw();
    }
    const at = [...$('across').querySelectorAll('button')].indexOf(b);
    drawAcross();
    $('across').querySelectorAll('button')[at]?.focus();
  });

  /* The first visit: a pad that shows what happens when you write */
  const SAMPLE = [['0:41', 'The slope says which way is up', 'title'], ['0:52', 'Walk the other way, a small step at a time', ''], ['1:15', 'Why not a bigger step?', ''], ['1:21', '"it jumps over the valley"', 'quote'], ['1:48', 'Work out one step by hand', 'todo']];
  let playing = 0;
  async function sample() {
    const mine = ++playing;
    const wait = (ms) => new Promise((go) => setTimeout(go, ms));
    const sheet = $('start').querySelector('.ruled');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lines = [];
    const player = $('start').querySelector('.player');
    const drawn = (caret) => { const now = lines.at(-1)?.[0] || '0:41'; player.querySelector('b').textContent = now; player.style.setProperty('--at', `${(DN.seconds(now) / 120) * 100}%`); sheet.innerHTML = `${lines.map(([t, text, as], i) => `<span class="ln ${as}"><time>${t}</time>${esc(text)}${caret && i === lines.length - 1 ? '<i class="caret"></i>' : ''}</span>`).join('')}<i class="knob" style="transform:translateY(${(lines.length - 1) * ROW}px)"></i>`; };
    if (still) { lines.push(...SAMPLE); drawn(); return; }
    for (const [t, text, as] of SAMPLE) {
      lines.push([t, '', as]);
      for (let i = 1; i <= text.length; i++) { if (mine !== playing || view !== 'start') return; lines.at(-1)[1] = text.slice(0, i); drawn(true); await wait(34); }
      await wait(650);
    }
  }
  function drawStart() {
    $('start').innerHTML = `<div class="two"><div><h1>Notes that remember when you wrote them</h1><p class="say">Write beside a YouTube video. The time of every line lands in the margin, and one click brings you back to that moment.</p>
      <form><input type="text" aria-label="Link of a YouTube video" placeholder="Paste a YouTube link" autocomplete="off" spellcheck="false"><button class="press first">${I.play}Open with notes</button></form><p class="wrong" role="status"></p>
      <dl>${[['Alt N', 'opens your notes on any video'], ['Alt B', 'marks a moment while you listen'], ['Alt S', 'puts the picture on the screen into your note'], ['Alt Q', 'quotes what was just said']].map(([k, what]) => `<dt>${k.split(' ').map((x) => `<kbd>${x}</kbd>`).join('')}</dt><dd>${what}</dd>`).join('')}</dl>
      <p class="again">Notes from another computer? <button data-restore>Restore a backup</button></p></div><div class="pad" aria-hidden="true"><div class="player">${I.play}<b>0:41</b><span><i></i><u></u></span>2:00</div><div class="ruled"></div></div></div>`;
    sample();
  }
  /** Opens a video whose notes open by themselves, as on the very first one */
  async function begin(id) { await DN.store.saveSettings({ met: false }); window.open(DN.link(id), '_blank', 'noopener'); }
  lib.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = videoIn(e.target.querySelector('input').value);
    (e.target.querySelector('.wrong') || $('start').querySelector('.wrong')).textContent = id ? '' : 'That is not the link of a YouTube video. It looks like youtube.com/watch?v=...';
    if (id) { e.target.reset(); if (all.some((n) => n.id === id)) show(id); else begin(id); }
  });
  $('start').addEventListener('click', (e) => { if (e.target.closest('[data-restore]')) $('file').click(); });

  /* Settings */
  const set = (patch) => { Object.assign(settings, patch); look(); DN.store.saveSettings(patch); };
  const drawSettings = () => { $('settings').innerHTML = DN.prefs(settings, { library: true }); };
  $('settings').addEventListener('click', (e) => {
    const d = e.target.closest('button')?.dataset;
    if (d?.do === 'connect') DN.connect($('settings'), set);
    else if (d?.theme) { set({ theme: d.theme }); drawSettings(); } else if (d?.accent) { set({ accentColor: d.accent }); drawSettings(); }
  });
  $('settings').addEventListener('change', (e) => { const key = e.target.dataset.set; if (key) set({ [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }); });

  /* Which view */
  async function go(to) {
    await save();
    kept.clear();
    if (to !== 'note') { open = null; dirty = false; quiz = null; }
    view = to === 'videos' && !all.length ? 'start' : to;
    lib.dataset.view = view;
    for (const b of document.querySelectorAll('[data-go]')) b.toggleAttribute('aria-current', b.dataset.go === (view === 'note' ? 'videos' : view));
    history.replaceState(null, '', view === 'note' ? `#${encodeURIComponent(open.id)}` : /^(marks|todo|settings)$/.test(view) ? `#/${view}` : location.pathname);
    document.title = view === 'note' ? title(open) : { marks: 'Marks: Notehead', todo: 'To do: Notehead', settings: 'Settings: Notehead' }[view] || 'Notehead';
    $('q').placeholder = { marks: 'Search your marks', todo: 'Search what is to do' }[view] || 'Search, or paste a YouTube link';
    draw();
    if (view === 'start') drawStart();
    if (view === 'videos') drawLast();
    if (view === 'marks' || view === 'todo') drawAcross();
    if (view === 'settings') drawSettings();
    document.querySelector('.body').scrollTop = 0;
  }

  /* The note */
  async function show(id, q = '') {
    await save();
    lib.classList.remove('testing');
    open = all.find((n) => n.id === id) || null;
    dirty = false;
    if (!open) { await go('videos'); return; }
    const v = open.entry.videoData || {};
    $('title').textContent = title(open);
    $('about').textContent = [v.channel, v.length && DN.time(v.length), open.entry.edited && `edited ${DN.day(open.entry.edited)}`, recalled(open)].filter(Boolean).join(', ');
    $('acts').querySelector('[data-act=test]').hidden = !DN.cards(open.entry.htmlNotes).length;
    $('thumb').href = DN.link(id);
    $('thumb').innerHTML = picture(open);
    $('marks').innerHTML = open.entry.bookmarks.map((b) => `<li><a href="${esc(DN.link(id, b.time))}" target="_blank" rel="noopener" style="--c:${kindOf(b)[0]}" title="${esc(b.name)}"><i>${DN.time(b.time)}</i><span>${esc(b.name)}</span></a></li>`).join('');
    await go('note');
    editor.html = open.entry.htmlNotes;
    $('page').scrollTop = 0;
    light(q);
  }
  /** Marks what you searched for in the open note and goes to the first of it. The note itself stays untouched. */
  async function light(q) {
    CSS.highlights?.delete('found');
    if (!q || !CSS.highlights) return;
    const n = open;
    await Promise.all([...document.querySelectorAll('.sheet img')].map((i) => i.decode().catch(() => {}))); // frames give the note its height
    if (open !== n || view !== 'note') return;
    const hits = [];
    const walk = document.createTreeWalker(document.querySelector('.sheet'), NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) for (const w of q.split(/\s+/)) for (let i = n.data.toLowerCase().indexOf(w); w && i >= 0; i = n.data.toLowerCase().indexOf(w, i + w.length)) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, Math.min(n.length, i + w.length)); hits.push(r); }
    if (!hits.length) return;
    CSS.highlights.set('found', Object.assign(new Highlight(...hits), { priority: 1 })); // over the colours of code
    const at = hits[0].getBoundingClientRect().top - $('page').getBoundingClientRect().top;
    if (at > $('page').clientHeight * 0.7) $('page').scrollTop = at - $('page').clientHeight / 3;
  }

  /* Test yourself: one line at a time, with the part that matters covered */
  let quiz = null;
  function ask(cards) { quiz = { cards, i: 0, shown: false, missed: [] }; lib.classList.add('testing'); drawQuiz(); $('page').scrollTop = 0; }
  function drawQuiz() {
    const { cards, i, shown, missed } = quiz;
    const n = open;
    const hear = (t, text) => (t === null || t === undefined ? '' : `<a href="${esc(DN.link(n.id, t))}" target="_blank" rel="noopener">${text}</a>`);
    const c = cards[i];
    const bar = `<div class="top"><span class="far"><i style="width:${(i / cards.length) * 100}%"></i></span><b>${Math.min(i + 1, cards.length)} of ${cards.length}</b><button data-quiz="stop">Back to the note</button></div>`;
    if (c) {
      $('quiz').innerHTML = `${bar}<div class="card${shown ? ' shown' : ''}">${c.under ? `<small>${esc(c.under)}</small>` : ''}<p>${c.t === null ? '' : `<time>${DN.time(c.t)}</time>`}${c.html}</p></div>
        <div class="does">${shown ? '<button data-quiz="miss"><kbd>1</kbd>Not yet</button><button class="press" data-quiz="knew"><kbd>2</kbd>I knew it</button>' : `<button class="press" data-quiz="show"><kbd>Space</kbd>Show it</button>${hear(c.t, `Listen again from ${DN.time(c.t || 0)}`)}`}</div>`;
    } else {
      const knew = cards.length - missed.length;
      $('quiz').innerHTML = `${bar.replace(/<b>.*<\/b>/, '')}<div class="card end"><h2>${missed.length ? `${knew} of ${cards.length} remembered` : `All ${cards.length} remembered`}</h2>${missed.length ? `<p>These are worth another listen.</p><ul>${missed.map((m) => `<li>${m.t === null ? '' : hear(m.t, DN.time(m.t))}<span>${esc(m.text)}</span></li>`).join('')}</ul>` : '<p>Come back to it in a few days: what you still know then, stays.</p>'}</div>
        <div class="does">${missed.length ? `<button class="press" data-quiz="again">Try the ${missed.length === 1 ? 'one' : missed.length} again</button>` : ''}<button ${missed.length ? '' : 'class="press"'} data-quiz="stop">Back to the note</button></div>`;
    }
    $('quiz').querySelector('.press')?.focus({ preventScroll: true });
  }
  async function answer(how) {
    if (!quiz) return;
    if (how === 'stop') { const { id } = open; quiz = null; await show(id); return; }
    if (how === 'again') { const { missed } = quiz; quiz = { cards: missed, i: 0, shown: false, missed: [], second: true }; drawQuiz(); return; }
    if (how === 'show') quiz.shown = true;
    else { if (how === 'miss') quiz.missed.push(quiz.cards[quiz.i]); quiz.i++; quiz.shown = false; }
    if (quiz.i === quiz.cards.length && !quiz.second) { open.entry.recall = { at: Date.now(), of: quiz.cards.length, knew: quiz.cards.length - quiz.missed.length }; await put(open); }
    drawQuiz();
  }
  $('quiz').addEventListener('click', (e) => { const how = e.target.closest('button')?.dataset.quiz; if (how) answer(how); });
  addEventListener('keydown', (e) => {
    if (!lib.classList.contains('testing') || !quiz || view !== 'note' || e.ctrlKey || e.altKey || e.metaKey || e.target.matches?.('input')) return;
    const how = e.key === 'Escape' ? 'stop' : !quiz.cards[quiz.i] ? null : quiz.shown ? { 1: 'miss', 2: 'knew', ArrowLeft: 'miss', ArrowRight: 'knew' }[e.key] : e.key === ' ' && 'show';
    if (how) { e.preventDefault(); answer(how); }
  });

  async function load() { saved = (await chrome.storage.local.get('backedUp')).backedUp || 0; all = await DN.store.all(); }

  const act = {
    watch: () => window.open(DN.link(open.id), '_blank', 'noopener'),
    test: () => ask(DN.cards(open.entry.htmlNotes)),
    copy: async () => { await DN.copy(open.id, open.entry); toast('Copied, with working time links.'); },
    file: () => DN.download(open.id, open.entry),
    print: () => window.print(),
    async notion() {
      const n = open;
      if (!settings.notionToken || !settings.notionDbId) { await go('settings'); $('settings').querySelector('[data-notion]').focus(); toast('Connect Notion first: three steps.'); return; }
      toast('Sending to Notion');
      const r = await DN.notion(n.id, n.entry);
      if (!r?.ok) throw new Error(r?.error || 'Notion did not answer.');
      n.entry.notion = { id: r.id, url: r.url };
      await put(n);
      toast(r.updated ? 'Your Notion page is up to date.' : 'Your note is in Notion.', 'Open', () => window.open(r.url, '_blank', 'noopener'));
    },
    async remove() {
      const n = open;
      await DN.store.remove(n.id);
      all = all.filter((x) => x !== n);
      await show(null);
      toast('Note deleted', 'Undo', async () => { await put(n); all.push(n); show(n.id); });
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
      DN.save(`Notehead ${today()}.zip`, DN.zip(files));
    },
    async backup() {
      const notes = Object.fromEntries(all.map((n) => [n.id, n.entry]));
      DN.save(`Notehead backup ${today()}.json`, new Blob([JSON.stringify({ app: 'notehead', version: 2, notes, playlists: await DN.store.playlists() })], { type: 'application/json' }));
      saved = Date.now();
      await chrome.storage.local.set({ backedUp: saved });
      draw();
    },
    restore: () => $('file').click(),
  };
  $('file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!['notehead', 'yt-deepnote'].includes(data.app) || !data.notes) throw new Error();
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
    } catch { toast('This file is not a Notehead backup.'); }
  });
  // The two lists that open under a button: mouse, arrows, Escape
  for (const [button, list] of [[$('more'), $('menu')], [$('sort'), $('orders')]]) {
    const open = (yes, focus) => { list.hidden = !yes; button.setAttribute('aria-expanded', String(yes)); if (yes) list.scrollIntoView({ block: 'nearest' }); if (yes && focus) (list.querySelector('[aria-checked=true]') || list.firstElementChild).focus(); };
    button.addEventListener('click', (e) => open(list.hidden, !e.detail)); // a key press opens it with the first line ready
    button.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); open(true, true); } });
    list.addEventListener('keydown', (e) => {
      const lines = [...list.children];
      const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (by) { e.preventDefault(); lines[(lines.indexOf(document.activeElement) + by + lines.length) % lines.length].focus(); }
      if (e.key === 'Escape') { e.preventDefault(); open(false); button.focus(); }
    });
    list.addEventListener('click', () => { open(false); if (list.contains(document.activeElement)) button.focus(); });
    document.addEventListener('pointerdown', (e) => { if (!list.contains(e.target) && !button.contains(e.target)) open(false); });
    list.addEventListener('focusout', (e) => { if (e.relatedTarget && !list.contains(e.relatedTarget) && e.relatedTarget !== button) open(false); });
  }
  $('menu').addEventListener('click', async (e) => { const how = e.target.closest('button')?.dataset.all; await save(); whole[how]?.(); });
  const smaller = (img) => { delete img.dataset.large; img.src = img.src.replace('hq720', 'mqdefault'); };
  document.addEventListener('error', (e) => { if (e.target.tagName !== 'IMG' || e.target.src.startsWith('data:')) return; if ('large' in e.target.dataset) smaller(e.target); else e.target.src = BLANK; }, true);
  document.addEventListener('load', (e) => { if (e.target.dataset && 'large' in e.target.dataset && e.target.naturalWidth < 200) smaller(e.target); }, true); // a grey stand-in: there is no large one
  $('list').addEventListener('click', (e) => { const d = e.target.closest('button')?.dataset; if (d?.id) show(d.id, videoIn($('q').value) ? '' : query()); else if (d?.new) begin(d.new); });
  $('tags').addEventListener('click', (e) => { const t = e.target.closest('button')?.dataset.tag; if (t) { tag = tag === t ? '' : t; draw(); $('tags').querySelector(`[data-tag="${CSS.escape(t)}"]`)?.focus(); } });
  $('safe').addEventListener('click', (e) => { if (e.target.closest('button')) whole.backup(); });
  $('last').addEventListener('click', async (e) => { const quizOf = e.target.closest('[data-test]')?.dataset.test; if (quizOf) { await show(quizOf); act.test(); return; } const id = e.target.closest('[data-open]')?.dataset.open; if (id) show(id); });
  for (const b of document.querySelectorAll('[data-go]')) b.addEventListener('click', () => { if ($('q').value) $('q').value = ''; go(b.dataset.go); });
  $('brand').addEventListener('click', () => { $('q').value = ''; go('videos'); });
  $('back').addEventListener('click', () => go('videos'));
  $('q').addEventListener('input', () => { if (view === 'settings') { go('videos'); return; } draw(); if (view === 'marks' || view === 'todo') drawAcross(); });
  $('q').addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('q').value = ''; $('q').dispatchEvent(new Event('input')); $('q').blur(); } if (e.key === 'Enter' && view !== 'marks' && view !== 'todo') $('list').querySelector('button')?.click(); });
  const order = (by) => {
    const line = [...$('orders').children].find((b) => b.value === by);
    if (!line) return;
    for (const b of $('orders').children) b.setAttribute('aria-checked', String(b === line));
    $('sort').value = by;
    $('sort').firstElementChild.textContent = line.textContent.trim();
    $('sort').setAttribute('aria-label', `Order: ${line.textContent.trim().toLowerCase()}`);
    localStorage.setItem('order', by);
  };
  for (const b of $('orders').children) b.insertAdjacentHTML('beforeend', I.tick);
  $('sort').insertAdjacentHTML('beforeend', I.chev);
  order(localStorage.getItem('order'));
  $('orders').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { order(b.value); draw(); } });
  addEventListener('keydown', (e) => { if (e.key === '/' && !e.target.closest?.('input, [contenteditable]')) { e.preventDefault(); $('q').focus(); } });
  addEventListener('pagehide', save);
  addEventListener('beforeprint', () => editor.paint());
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', look);

  DN.store.watch(async (changes) => {
    if (Object.keys(DN.DEFAULTS).some((k) => changes[k])) { settings = await DN.store.settings(); look(); }
    const keys = Object.keys(changes).filter((k) => k.startsWith(DN.store.key('')) && !wrote.delete(print(changes[k].newValue)));
    if (!keys.length || dirty) return; // writing here wins; the next change brings the list up to date
    const kept = open;
    const same = kept && !keys.includes(DN.store.key(kept.id));
    all = await DN.store.all();
    if (same) { all = all.map((n) => (n.id === kept.id ? kept : n)); draw(); } else if (kept) show(kept.id); else go(view === 'start' ? 'videos' : view);
  });
  (async () => {
    settings = await DN.store.settings();
    look();
    await load();
    const at = decodeURIComponent(location.hash.slice(1));
    if (/^\/(marks|todo|settings)$/.test(at)) go(at.slice(1)); else show(at);
    names();
  })();
})();
