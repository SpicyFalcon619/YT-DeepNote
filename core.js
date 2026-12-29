// core.js: everything that does not touch the screen. Used by the page, the side panel and the library.
(() => {
  const DN = (globalThis.DN = {});
  const PREFIX = 'yt_data_';
  const LEAD = 3; // you start writing a little after you heard it

  // The stored value is the colour, as in version 1, so old marks keep their meaning
  DN.KINDS = [['#ff0000', 'Important'], ['#3498db', 'Idea'], ['#2ecc71', 'Example'], ['#f1c40f', 'Question'], ['#9b59b6', 'Review']];
  DN.kind = (color) => Math.max(0, DN.KINDS.findIndex(([c]) => c === color));
  DN.DEFAULTS = { theme: 'auto', accentColor: '#ff0033', pauseTyping: false, showTimes: true, hideInFullscreen: true, notionToken: '', notionDbId: '', box: null };

  /* Small things */
  DN.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  DN.time = (sec) => {
    const n = Math.max(0, Math.floor(Number(sec) || 0));
    const two = (x) => String(x).padStart(2, '0');
    const h = Math.floor(n / 3600);
    return h ? `${h}:${two(Math.floor((n % 3600) / 60))}:${two(n % 60)}` : `${Math.floor(n / 60)}:${two(n % 60)}`;
  };
  DN.seconds = (text) => text.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
  DN.link = (id, t) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}${t === undefined ? '' : `&t=${Math.floor(t)}s`}`;
  DN.stamp = (now) => Math.max(0, Math.floor(now - LEAD));
  DN.day = (ms) => (ms ? new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const parse = (html) => new DOMParser().parseFromString(html || '', 'text/html').body; // runs and loads nothing

  /* The note's HTML. Only these elements exist in it; anything else (a paste, a note from version 1) is turned into them. */
  const SAME = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', DEL: 's', CODE: 'code', MARK: 'mark' };
  const BLOCK = 'p,div,h1,h2,h3,h4,h5,h6,ul,ol,li,blockquote,pre,figure,hr,table,tr,section,article,header,footer,main,dl,dt,dd';
  const PICTURE = /^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i;

  /** An element's HTML. A line end right after <pre> gets lost on reading, so it is written twice. */
  DN.markup = (html) => html.replace(/(<pre[^>]*>)\n/g, '$1\n\n');
  DN.clean = (html) => {
    const doc = document.implementation.createHTMLDocument('');
    const make = (tag, from) => {
      const el = doc.createElement(tag);
      const t = from?.getAttribute?.('data-t');
      if (t && Number.isFinite(Number(t))) el.setAttribute('data-t', Math.floor(Number(t)));
      return el;
    };
    const chip = (sec) => {
      const el = doc.createElement('span');
      el.className = 'ts';
      el.setAttribute('data-time', Math.floor(Number(sec) || 0));
      el.setAttribute('contenteditable', 'false');
      el.textContent = DN.time(sec);
      return el;
    };
    const figure = (img, from) => {
      const src = img.getAttribute('src') || '';
      if (!PICTURE.test(src)) return null;
      const el = make('figure', from);
      const wide = parseInt(img.parentElement?.style?.width || img.style.width || img.getAttribute('width') || 0, 10);
      const size = from?.getAttribute('data-size') || (wide && wide < 240 ? 's' : 'l');
      el.setAttribute('data-size', size === 's' ? 's' : 'l');
      el.setAttribute('contenteditable', 'false');
      const pic = doc.createElement('img');
      pic.setAttribute('src', src);
      pic.setAttribute('alt', from?.getAttribute('data-t') ? `Video frame at ${DN.time(from.getAttribute('data-t'))}` : 'Video frame');
      el.append(pic);
      return el;
    };
    const inline = (from, to) => {
      for (const n of from.childNodes) {
        if (n.nodeType === 3) { to.append(n.data.replace(/[\u200B\uFEFF]/g, '')); continue; }
        if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE|TITLE|META|IMG|SVG)$/i.test(n.tagName)) continue;
        if (n.matches('.ts, .ts-chip')) { to.append(chip(n.getAttribute('data-time'))); continue; }
        if (n.tagName === 'BR') { to.append(doc.createElement('br')); continue; }
        if (n.matches(BLOCK) && to.lastChild && to.lastChild.nodeName !== 'BR') to.append(doc.createElement('br'));
        let tag = SAME[n.tagName];
        const href = n.tagName === 'A' ? n.getAttribute('href') || '' : '';
        if (!tag && /^https?:\/\//i.test(href)) tag = 'a';
        if (!tag && n.tagName === 'SPAN') tag = Number(n.style.fontWeight) >= 600 || n.style.fontWeight === 'bold' ? 'b' : n.style.fontStyle === 'italic' ? 'i' : undefined;
        // Google Docs wraps a whole paste in one <b> that is not bold
        if (tag === 'b' && n.style.fontWeight === 'normal') tag = undefined;
        if (!tag) { inline(n, to); continue; }
        const el = doc.createElement(tag);
        if (tag === 'a') { el.setAttribute('href', href); el.setAttribute('rel', 'noopener'); el.setAttribute('target', '_blank'); }
        inline(n, el);
        if (el.childNodes.length) to.append(el);
      }
    };
    const list = (from, to) => {
      const el = doc.createElement(from.tagName.toLowerCase());
      if (from.matches('.todo')) el.className = 'todo';
      if (el.tagName === 'OL' && Number(from.getAttribute('start')) > 1) el.setAttribute('start', Math.floor(Number(from.getAttribute('start')))); // a list that goes on after a picture
      for (const n of from.children) {
        if (/^(UL|OL)$/.test(n.tagName)) { (el.lastElementChild || el.appendChild(doc.createElement('li'))).append(...list(n, doc.createElement('div')).childNodes); continue; }
        if (n.tagName !== 'LI') continue;
        const li = make('li', n);
        if (n.hasAttribute('data-done')) li.setAttribute('data-done', '');
        const own = n.cloneNode(true);
        own.querySelectorAll('ul,ol').forEach((x) => x.remove());
        inline(own, li);
        for (const sub of n.children) if (/^(UL|OL)$/.test(sub.tagName)) list(sub, li);
        el.append(li);
      }
      if (el.children.length) to.append(el);
      return to;
    };
    const blocks = (from, to) => {
      let loose = null; // text that stands between blocks
      const flush = () => { if (loose && loose.textContent.trim()) to.append(loose); loose = null; };
      for (const n of [...from.childNodes]) {
        const el = n.nodeType === 1 ? n : null;
        if (!el || !el.matches(`${BLOCK},img,.block`)) {
          if (el && /^(SCRIPT|STYLE|TEMPLATE|TITLE|META)$/.test(el.tagName)) continue;
          if (el && el.querySelector(BLOCK)) { flush(); blocks(el, to); continue; }
          if (el?.tagName === 'BR') { flush(); continue; }
          if (!loose) loose = doc.createElement('p');
          const holder = doc.createElement('div');
          holder.append(doc.importNode(n, true));
          inline(holder, loose);
          continue;
        }
        flush();
        const img = el.tagName === 'IMG' ? el : el.matches('figure, .block') ? el.querySelector('img') : null;
        if (img) {
          const f = figure(img, el);
          if (f) to.append(f);
          if (el === img || el.matches('figure') || !el.textContent.trim()) continue; // version 1 could keep words beside a picture
        }
        if (el.matches('.ul-item, .ol-item')) { // version 1 kept every list item as a paragraph of its own
          const tag = el.matches('.ul-item') ? 'UL' : 'OL';
          const into = to.lastElementChild?.tagName === tag ? to.lastElementChild : to.appendChild(doc.createElement(tag));
          const li = make('li', el);
          inline(el, li);
          into.append(li);
          continue;
        }
        const tag = el.tagName;
        if (tag === 'UL' || tag === 'OL') list(el, to);
        else if (tag === 'HR') to.append(doc.createElement('hr'));
        else if (tag === 'PRE') { const p = make('pre', el); if (DN.isLang?.(el.getAttribute('data-lang') || '')) p.setAttribute('data-lang', el.getAttribute('data-lang')); const own = el.cloneNode(true); own.querySelectorAll('br').forEach((b) => b.replaceWith('\n')); p.textContent = own.textContent.replace(/[\u200B\uFEFF]/g, '').replace(/\s+$/, ''); to.append(p); }
        else if (tag === 'BLOCKQUOTE') { const q = make('blockquote', el); inline(el, q); to.append(q); }
        else if (tag === 'TR') { const p = doc.createElement('p'); p.textContent = [...el.children].map((c) => c.textContent.trim()).join(' | '); to.append(p); }
        else if (/^H\d$/.test(tag)) { const h = make(`h${Math.min(3, Number(tag[1]))}`, el); inline(el, h); to.append(h); }
        else if (tag !== 'P' && el.querySelector(BLOCK)) blocks(el, to);
        else { const p = make('p', el); inline(el, p); to.append(p); }
      }
      flush();
    };
    const out = doc.createElement('div');
    blocks(parse(html), out);
    return DN.markup(out.innerHTML);
  };

  /* One saved video */
  DN.entry = (raw) => {
    const e = { bookmarks: [], htmlNotes: '', ...(raw || {}) };
    if (!Array.isArray(e.bookmarks)) e.bookmarks = [];
    if (!e.htmlNotes && typeof e.notes === 'string' && e.notes.trim()) e.htmlNotes = e.notes.split(/\n{2,}/).map((p) => `<p>${DN.esc(p).replace(/\n/g, '<br>')}</p>`).join(''); // the first beta saved plain text
    delete e.notes;
    e.htmlNotes = DN.clean(e.htmlNotes);
    return e;
  };
  DN.isEmptyHtml = (html) => { const b = parse(html); return !b.textContent.trim() && !b.querySelector('img'); };
  DN.hasContent = (e) => !!e && (!!e.bookmarks?.length || !DN.isEmptyHtml(e.htmlNotes || e.notes));
  DN.plain = (html) => { const b = parse(html); b.querySelectorAll('p,h1,h2,h3,li,pre,blockquote,br').forEach((n) => n.after(' ')); return b.textContent.replace(/\s+/g, ' ').trim(); };

  /** The #tags in a note */
  DN.tags = (text) => [...new Set([...text.matchAll(/(?:^|[\s(])#([\p{L}\d][\p{L}\d_-]{1,29})(?![\p{L}\d_#-])/gu)].map((m) => m[1].toLowerCase()).filter((t) => /\p{L}/u.test(t)))];

  /* Questions made from a note, for remembering it instead of only reading it again.
     What you made bold, marked or wrote as code is covered. Under a line that asks something the next line is the answer. Of any other line you get the first words. */
  DN.cards = (html) => {
    const lines = [...parse(html).querySelectorAll('h1,h2,h3,p,li,blockquote')];
    const out = [];
    let under = '';
    const own = (el) => { const c = el.cloneNode(true); c.querySelectorAll('ul,ol').forEach((x) => x.remove()); c.querySelectorAll('br').forEach((x) => x.replaceWith(' ')); return c; };
    const said = (c) => c.textContent.replace(/\s+/g, ' ').trim();
    const cover = (text) => `<span class="cover">${DN.esc(text)}</span>`;
    let since = null;
    for (let i = 0; i < lines.length; i++) {
      const el = lines[i];
      const c = own(el);
      const text = said(c);
      const t = el.getAttribute('data-t');
      if (t !== null) since = Number(t);
      if (/^H\d$/.test(el.tagName)) { under = text; continue; }
      if (!text) continue;
      const card = { under, t: t === null ? since : Number(t), text };
      const next = lines[i + 1] && !/^H\d$/.test(lines[i + 1].tagName) ? said(own(lines[i + 1])) : '';
      if (/\?$/.test(text) && next) { out.push({ ...card, html: `${DN.esc(text)}<br>${cover(next)}` }); i++; continue; }
      const keys = [...c.querySelectorAll('b,mark,code')].filter((k) => k.textContent.trim() && !k.parentElement.closest('b,mark,code'));
      if (keys.length && keys.map((k) => k.textContent).join('').replace(/\s/g, '').length < text.replace(/\s/g, '').length * 0.8) {
        const parts = [];
        const walk = (n) => { for (const x of n.childNodes) if (x.nodeType === 3) parts.push(DN.esc(x.data)); else if (keys.includes(x)) parts.push(cover(x.textContent)); else walk(x); };
        walk(c);
        out.push({ ...card, html: parts.join('') });
        continue;
      }
      const words = text.split(' ');
      if (words.length < 4) continue; // too short to leave a clue
      const shown = Math.min(4, Math.ceil(words.length / 4));
      out.push({ ...card, html: `${DN.esc(words.slice(0, shown).join(' '))} ${cover(words.slice(shown).join(' '))}` });
    }
    return out;
  };

  /* Which blocks show their time: a new one every ten seconds or more, so the margin stays quiet */
  DN.shown = (root) => {
    const out = [];
    let last = -Infinity;
    for (const el of root.querySelectorAll('[data-t]')) {
      const t = Number(el.getAttribute('data-t'));
      if (Math.abs(t - last) < 10) continue;
      out.push({ el, t });
      last = t;
    }
    return out;
  };

  /* Storage */
  /** The same text for the same entry; Chrome gives the parts of an object back in another order */
  DN.print = (entry) => entry && JSON.stringify(entry, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
  const local = () => chrome.storage.local;
  DN.store = {
    key: (id) => PREFIX + id,
    get: async (id) => DN.entry((await local().get(PREFIX + id))[PREFIX + id]),
    set: (id, entry) => local().set({ [PREFIX + id]: entry }),
    remove: (id) => local().remove(PREFIX + id),
    all: async () => Object.entries(await local().get(null)).filter(([k, v]) => k.startsWith(PREFIX) && DN.hasContent(v)).map(([k, v]) => ({ id: k.slice(PREFIX.length), entry: DN.entry(v) })),
    settings: async () => ({ ...DN.DEFAULTS, ...(await local().get(Object.keys(DN.DEFAULTS))) }),
    saveSettings: (patch) => local().set(patch),
    playlists: async () => (await local().get('playlists')).playlists || {},
    savePlaylists: (playlists) => local().set({ playlists }),
    watch: (fn) => chrome.storage.onChanged.addListener((changes, area) => { if (area === 'local') fn(changes); }),
  };

  /* Markdown */
  const inlineMd = (node) => {
    let out = '';
    for (const n of node.childNodes) {
      if (n.nodeType === 3) { out += n.data.replace(/\u00A0/g, ' ').replace(/([\\*`<[\]])/g, '\\$1').replace(/(^|\W)_|_(?=\W|$)/g, (m) => m.replace('_', '\\_')); continue; }
      if (n.nodeType !== 1 || /^(UL|OL)$/.test(n.tagName)) continue;
      if (n.tagName === 'BR') { out += '  \n'; continue; }
      if (n.className === 'ts') { out += `[${n.textContent}](${n.getAttribute('data-href')})`; continue; }
      if (n.tagName === 'CODE') { out += `\`${n.textContent}\``; continue; }
      const text = inlineMd(n);
      const wrap = (a, b = a) => { const [, l, m, r] = text.match(/^(\s*)([\s\S]*?)(\s*)$/); return m ? l + a + m + b + r : text; };
      out += { B: () => wrap('**'), I: () => wrap('*'), S: () => wrap('~~'), U: () => wrap('<u>', '</u>'), MARK: () => wrap('=='), A: () => wrap('[', `](${n.getAttribute('href')})`) }[n.tagName]?.() ?? text;
    }
    return out;
  };

  /** The whole video as Markdown. pictures: 'inline' (inside the text), 'files' (returned beside it) or 'none'. */
  DN.toMarkdown = (id, entry, { pictures = 'files', folder = 'images' } = {}) => {
    const body = parse(entry.htmlNotes);
    body.querySelectorAll('.ts').forEach((n) => n.setAttribute('data-href', DN.link(id, Number(n.getAttribute('data-time')))));
    const at = new Map(DN.shown(body).map(({ el, t }) => [el, `[${DN.time(t)}](${DN.link(id, t)})`]));
    const files = [];
    const refs = [];
    const v = entry.videoData || {};
    let md = `---\ntitle: ${JSON.stringify(v.title || `Video ${id}`)}\nsource: ${DN.link(id)}\n${v.channel ? `channel: ${JSON.stringify(v.channel)}\n` : ''}${entry.created ? `created: ${new Date(entry.created).toISOString().slice(0, 10)}\n` : ''}tags: [youtube]\n---\n\n# ${v.title || `Video ${id}`}\n\n`;
    if (entry.bookmarks.length) md += `## Marks\n\n${entry.bookmarks.map((b) => `- [${DN.time(b.time)}](${DN.link(id, b.time)}) ${b.name} (${DN.KINDS[DN.kind(b.color)][1].toLowerCase()})`).join('\n')}\n\n`;
    const items = (list, depth) => [...list.children].map((li, i) => {
      const lead = list.className === 'todo' ? `- [${li.hasAttribute('data-done') ? 'x' : ' '}] ` : list.tagName === 'OL' ? `${i + (Number(list.getAttribute('start')) || 1)}. ` : '- ';
      const pad = ' '.repeat(depth);
      return `${pad}${lead}${at.has(li) ? `${at.get(li)} ` : ''}${inlineMd(li).trim()}\n${[...li.children].filter((c) => /^(UL|OL)$/.test(c.tagName)).map((c) => items(c, depth + (list.tagName === 'OL' ? 3 : 2))).join('')}`;
    }).join('');
    const parts = [];
    for (const el of body.children) {
      const time = at.get(el);
      const text = () => inlineMd(el).trim();
      if (/^H\d$/.test(el.tagName)) { if (text()) parts.push(`${'#'.repeat(Number(el.tagName[1]) + 1)} ${time ? `${time} ` : ''}${text()}`); }
      else if (/^(UL|OL)$/.test(el.tagName)) parts.push(items(el, 0).trimEnd());
      else if (el.tagName === 'BLOCKQUOTE') parts.push(`> ${time ? `${time} ` : ''}${text().replace(/\n/g, '\n> ')}`);
      else if (el.tagName === 'PRE') { const fence = '`'.repeat(Math.max(3, ...[...el.textContent.matchAll(/`+/g)].map((m) => m[0].length + 1))); parts.push(`${time ? `${time}\n\n` : ''}${fence}${DN.lang(el).md}\n${el.textContent.replace(/\n$/, '')}\n${fence}`); }
      else if (el.tagName === 'HR') parts.push('---');
      else if (el.tagName === 'FIGURE') {
        const src = el.querySelector('img').getAttribute('src');
        const alt = el.querySelector('img').getAttribute('alt');
        if (pictures === 'none') continue;
        const n = files.length + refs.length + 1;
        if (pictures === 'files') { const name = `${folder}/${String(n).padStart(2, '0')}.${/png/.test(src.slice(0, 16)) ? 'png' : 'jpg'}`; files.push({ name, src }); parts.push(`${time ? `${time}\n\n` : ''}![${alt}](${encodeURI(name)})`); }
        else { refs.push(`[frame-${n}]: ${src}`); parts.push(`${time ? `${time}\n\n` : ''}![${alt}][frame-${n}]`); }
      } else if (text()) parts.push(`${time ? `${time} ` : ''}${text().replace(/^(#{1,6}|>|[-+]|\d+\.)(?=\s)/, '\\$1')}`);
    }
    md += parts.join('\n\n');
    if (refs.length) md += `\n\n${refs.join('\n')}`;
    return { md: `${md.trim()}\n`, files };
  };

  /** For the clipboard: the same note as HTML whose times are real links */
  DN.toHtml = (id, entry) => {
    const body = parse(entry.htmlNotes);
    const a = (t) => `<a href="${DN.link(id, t)}">${DN.time(t)}</a>`;
    body.querySelectorAll('.ts').forEach((n) => { n.outerHTML = a(Number(n.getAttribute('data-time'))); });
    DN.shown(body).forEach(({ el, t }) => { if (!/^(FIGURE|PRE)$/.test(el.tagName)) el.insertAdjacentHTML('afterbegin', `${a(t)} `); });
    const marks = entry.bookmarks.map((b) => `<li>${a(b.time)} ${DN.esc(b.name)}</li>`).join('');
    return `<h1>${DN.esc(entry.videoData?.title || `Video ${id}`)}</h1><p><a href="${DN.link(id)}">${DN.link(id)}</a></p>${marks ? `<h2>Marks</h2><ul>${marks}</ul>` : ''}${body.innerHTML}`;
  };

  /* Notion blocks. Pictures are uploaded by the background, which swaps { picture } for the real block. */
  const run = (text, marks = {}, url) => ({ type: 'text', text: { content: text, ...(url ? { link: { url } } : {}) }, ...(Object.keys(marks).length ? { annotations: marks } : {}) });
  const NOTE = { B: ['bold', true], I: ['italic', true], U: ['underline', true], S: ['strikethrough', true], CODE: ['code', true], MARK: ['color', 'yellow_background'] };
  const rich = (id, node, marks = {}, url) => {
    const out = [];
    for (const n of node.childNodes) {
      if (n.nodeType === 3) for (const piece of DN.pieces(n.data, 2000)) out.push(run(piece, marks, url));
      else if (n.nodeType !== 1 || /^(UL|OL)$/.test(n.tagName)) continue;
      else if (n.tagName === 'BR') out.push(run('\n'));
      else if (n.className === 'ts') out.push(run(n.textContent, { ...marks, code: true }, DN.link(id, Number(n.getAttribute('data-time')))));
      else out.push(...rich(id, n, NOTE[n.tagName] ? { ...marks, [NOTE[n.tagName][0]]: NOTE[n.tagName][1] } : marks, n.tagName === 'A' ? n.getAttribute('href') : url));
    }
    return out;
  };
  /** Cuts at the last line end that fits, or at the limit; never inside a surrogate pair */
  DN.pieces = (text, most) => {
    const pieces = [];
    let rest = text;
    while (rest.length > most) {
      let cut = rest.lastIndexOf('\n', most - 1) + 1;
      if (cut < 1) cut = /[\uD800-\uDBFF]/.test(rest[most - 1]) ? most - 1 : most;
      pieces.push(rest.slice(0, cut));
      rest = rest.slice(cut);
    }
    if (rest) pieces.push(rest);
    return pieces;
  };
  DN.toNotion = (id, entry) => {
    const body = parse(entry.htmlNotes);
    const at = new Map(DN.shown(body).map(({ el, t }) => [el, t]));
    const block = (type, more) => ({ object: 'block', type, [type]: more });
    const out = [];
    // One block holds at most 100 pieces of text
    const push = (to, type, el, more = {}) => {
      const text = rich(id, el);
      if (at.has(el)) text.unshift(run(DN.time(at.get(el)), { color: 'gray' }, DN.link(id, at.get(el))), run('  '));
      if (!text.length && type === 'paragraph') return null;
      const first = block(type, { rich_text: text.slice(0, 100), ...more });
      to.push(first);
      for (let i = 100; i < text.length; i += 100) to.push(block('paragraph', { rich_text: text.slice(i, i + 100) }));
      return first;
    };
    const items = (list, to, depth) => {
      const type = list.className === 'todo' ? 'to_do' : list.tagName === 'OL' ? 'numbered_list_item' : 'bulleted_list_item';
      for (const li of list.children) {
        const made = push(to, type, li, type === 'to_do' ? { checked: li.hasAttribute('data-done') } : {});
        const inner = [];
        for (const c of li.children) if (/^(UL|OL)$/.test(c.tagName)) items(c, depth < 1 ? inner : to, depth + 1);
        if (made && inner.length) made[type].children = inner.slice(0, 100);
      }
    };
    if (entry.bookmarks.length) {
      out.push(block('heading_2', { rich_text: [run('Marks')] }));
      for (const b of entry.bookmarks) out.push(block('bulleted_list_item', { rich_text: [run(DN.time(b.time), { code: true }, DN.link(id, b.time)), run(`  ${b.name}`.slice(0, 1900)), run(`  ${DN.KINDS[DN.kind(b.color)][1]}`, { color: 'gray' })] }));
      if (body.children.length) out.push(block('heading_2', { rich_text: [run('Notes')] }));
    }
    for (const el of body.children) {
      if (/^H\d$/.test(el.tagName)) push(out, `heading_${el.tagName[1]}`, el);
      else if (/^(UL|OL)$/.test(el.tagName)) items(el, out, 0);
      else if (el.tagName === 'BLOCKQUOTE') push(out, 'quote', el);
      else if (el.tagName === 'PRE') out.push(block('code', { language: DN.lang(el).notion, rich_text: DN.pieces(el.textContent, 2000).slice(0, 100).map((p) => run(p)) }));
      else if (el.tagName === 'HR') out.push(block('divider', {}));
      else if (el.tagName === 'FIGURE') out.push({ picture: el.querySelector('img').getAttribute('src'), time: at.has(el) ? DN.time(at.get(el)) : '' });
      else push(out, 'paragraph', el);
    }
    return out;
  };

  /* Files */
  DN.fileName = (title) => (title || 'note').replace(/[\\/:*?"<>|\u0000-\u001F]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 90) || 'note';
  DN.bytes = (dataUrl) => Uint8Array.from(atob(dataUrl.slice(dataUrl.indexOf(',') + 1)), (c) => c.charCodeAt(0));
  const TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (bytes) => { let c = 0xffffffff; for (const b of bytes) c = TABLE[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  /** A plain zip without compression: text is small and pictures are compressed already */
  DN.zip = (files) => {
    const parts = [];
    const index = [];
    let at = 0;
    const d = new Date();
    const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const clock = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const head = (sig, size, set) => { const v = new DataView(new ArrayBuffer(size)); v.setUint32(0, sig, true); set(v); return new Uint8Array(v.buffer); };
    for (const f of files) {
      const name = new TextEncoder().encode(f.name);
      const data = typeof f.data === 'string' ? new TextEncoder().encode(f.data) : f.data;
      const sum = crc(data);
      const same = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 6, clock, true); v.setUint16(o + 8, date, true); v.setUint32(o + 10, sum, true); v.setUint32(o + 14, data.length, true); v.setUint32(o + 18, data.length, true); v.setUint16(o + 22, name.length, true); };
      const start = at;
      parts.push(head(0x04034b50, 30, (v) => same(v, 4)), name, data);
      at += 30 + name.length + data.length;
      index.push(head(0x02014b50, 46, (v) => { v.setUint16(4, 20, true); same(v, 6); v.setUint32(42, start, true); }), name);
    }
    const size = index.reduce((n, p) => n + p.length, 0);
    const end = head(0x06054b50, 22, (v) => { v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, at, true); });
    return new Blob([...parts, ...index, end], { type: 'application/zip' });
  };
  DN.save = (name, blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };
  /** One .md file, or a zip with the pictures beside it when there are any */
  DN.download = (id, entry) => {
    const { md, files } = DN.toMarkdown(id, entry);
    const name = DN.fileName(entry.videoData?.title || id);
    if (!files.length) DN.save(`${name}.md`, new Blob([md], { type: 'text/markdown' }));
    else DN.save(`${name}.zip`, DN.zip([{ name: `${name}.md`, data: md }, ...files.map((f) => ({ name: f.name, data: DN.bytes(f.src) }))]));
  };
  DN.copy = (id, entry) => navigator.clipboard.write([new ClipboardItem({
    'text/plain': new Blob([DN.toMarkdown(id, entry, { pictures: 'none' }).md], { type: 'text/plain' }),
    'text/html': new Blob([DN.toHtml(id, entry)], { type: 'text/html' }),
  })]);
  /** Sends one video to Notion through the background, which holds the network permission */
  DN.notion = async (id, entry, fresh) => {
    const s = await DN.store.settings();
    if (!s.notionToken || !s.notionDbId) return { need: true };
    return chrome.runtime.sendMessage({ type: 'NOTION_SYNC', token: s.notionToken, database: s.notionDbId, title: entry.videoData?.title || `Video ${id}`, url: DN.link(id), blocks: DN.toNotion(id, entry), old: fresh ? null : entry.notion?.id || null });
  };
  DN.ink = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? '#111' : '#fff'; };
})();
