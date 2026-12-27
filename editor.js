// editor.js: the note itself. One editable sheet with a margin that shows when each line was written.
(() => {
  const DN = globalThis.DN;
  const svg = (d, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = DN.icons = {
    logo: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="2.5" width="18" height="19" rx="3"/><path d="M3 7h18M3 17h18" stroke-width="1.6"/><path d="m10 9.4 4.6 2.6-4.6 2.6" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round"/></svg>',
    library: svg('<path d="M4 5v14M8 5v14"/><rect x="12" y="5" width="8" height="14" rx="1.5" transform="rotate(-8 16 12)"/>'),
    side: svg('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M15 4v16"/>'),
    max: svg('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>'), min: svg('<path d="M20 10h-6V4M4 14h6v6M14 10l7-7M10 14l-7 7"/>'),
    gear: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'), back: svg('<path d="m14 6-6 6 6 6"/>'), share: svg('<path d="M12 15V4M8 7.5 12 4l4 3.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>'),
    mark: svg('<path d="M7 4h10v16l-5-4-5 4z"/>'), clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'), camera: svg('<path d="M4 8h3.2L9 5.5h6L16.8 8H20v11H4z"/><circle cx="12" cy="13" r="3.2"/>'),
    said: svg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 11h4M14 11h3M7 15h7M17 15h0"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), chapters: svg('<path d="M5 6h2M5 12h2M5 18h2M11 6h8M11 12h8M11 18h5"/>'),
    h1: svg('<path d="M4 6v12M12 6v12M4 12h8M16.5 10.5 19 9v9"/>'), h2: svg('<path d="M4 6v12M12 6v12M4 12h8M16 11.2a2 2 0 1 1 3.6 1.2L16 18h4"/>'), ul: svg('<path d="M9 7h11M9 12h11M9 17h11M4.5 7h0M4.5 12h0M4.5 17h0" stroke-width="2.2"/>'),
    ol: svg('<path d="M10 7h10M10 12h10M10 17h10M4 5.5 5.5 5v4M4 14.5c0-1.4 2.4-1.4 2.4.1 0 1-2.4 2.4-2.4 2.4h2.6"/>'), todo: svg('<rect x="4" y="5" width="6" height="6" rx="1.4"/><path d="m5.6 8 1.2 1.2L9 7M14 8h6M14 16h6"/><rect x="4" y="13" width="6" height="6" rx="1.4"/>'),
    quote: svg('<path d="M5 5v14M10 8h9M10 12h9M10 16h6"/>'), code: svg('<path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5"/>'), rule: svg('<path d="M4 12h16"/>'), link: svg('<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.200 1.200M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.200-1.200"/>'),
    bold: svg('<path d="M7 5h6a3.500 3.500 0 0 1 0 7H7zM7 12h7a3.500 3.500 0 0 1 0 7H7z"/>'), italic: svg('<path d="M10 5h7M7 19h7M14 5l-4 14"/>'), under: svg('<path d="M7 4v7a5 5 0 0 0 10 0V4M6 20h12"/>'), strike: svg('<path d="M4 12h16M8 8.500C8 5 16 5 16.500 8M7.500 16c.5 3.500 9 3.500 9-.5 0-1.200-.7-2-1.500-2.500"/>'), pen: svg('<path d="m4 20 1-4L15.500 5.500l3 3L8 19zM13 8l3 3"/>'),
    trash: svg('<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13"/>', 16), check: svg('<path d="m5 12.500 4.500 4.500L19 7.500"/>', 14), play: svg('<path d="M8 5.500v13l10.500-6.500z"/>'), pause: svg('<path d="M8.500 6v12M15.500 6v12"/>'),
    again: svg('<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400L4.500 9M4.500 4.500V9H9"/>'), copy: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'), down: svg('<path d="M12 4v11M8 11.500 12 15l4-3.500M5 19.500h14"/>'), print: svg('<path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z"/>'), notion: svg('<path d="M5 4h11l3 3v13H5zM9 16V9l6 7V9"/>'), more: svg('<path d="M6 12h0M12 12h0M18 12h0" stroke-width="2.600"/>'), search: svg('<circle cx="11" cy="11" r="6"/><path d="m19.500 19.500-4-4"/>'), open: svg('<path d="M13 5h6v6M19 5l-8 8M17 14v5H5V7h5"/>'),
  };

  const LIST = /^(UL|OL)$/;

  DN.Editor = class {
    /** host: an empty element. on: { now(), seek(t), change(), command(name), canCapture } */
    constructor(host, on) {
      this.on = on;
      this.root = host.getRootNode();
      host.classList.add('paper');
      host.innerHTML = `<div class="rail" aria-label="Times"></div><div class="band"></div>
        <div class="sheet" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Your notes" spellcheck="true"></div>
        <div class="bubble pop" role="toolbar" aria-label="Format" hidden></div><div class="insert pop" role="menu" aria-label="Insert" hidden></div>
        <div class="picbar pop" role="toolbar" aria-label="Picture" hidden><button data-pic="s">Small</button><button data-pic="l">Large</button><button data-pic="x" title="Remove picture" aria-label="Remove picture">${I.trash}</button></div>`;
      this.host = host;
      [this.rail, this.band, this.sheet, this.bubble, this.menu, this.picbar] = host.children;
      this.bubble.innerHTML = [['bold', 'Bold (Ctrl+B)', 'bold'], ['italic', 'Italic (Ctrl+I)', 'italic'], ['under', 'Underline (Ctrl+U)', 'underline'], ['strike', 'Strike through', 'strikeThrough'], ['pen', 'Highlight (Ctrl+Shift+H)', 'mark'], ['code', 'Code', 'code'], ['link', 'Link', 'link'], ['h1', 'Heading', 'h1'], ['quote', 'Quote', 'blockquote']]
        .map(([icon, title, cmd]) => `<button data-cmd="${cmd}" title="${title}" aria-label="${title}">${I[icon]}</button>`).join('') + '<form hidden><input type="text" placeholder="Paste a link, then Enter" aria-label="Link address" autocomplete="off" data-1p-ignore data-lpignore="true"></form>';
      this.items = [['h1', 'Heading', 'h1', '#'], ['h2', 'Small heading', 'h2', '##'], ['ul', 'Bullet list', 'ul', '-'], ['ol', 'Numbered list', 'ol', '1.'], ['todo', 'Checklist', 'todo', '[]'], ['quote', 'Quote', 'blockquote', '>'], ['code', 'Code', 'pre', '```'], ['rule', 'Divider', 'hr', '---'],
        ...(on.canCapture ? [['clock', 'Time', 'time', 'Alt T'], ['camera', 'Video frame', 'shot', 'Alt S'], ['said', 'What was just said', 'said', 'Alt Q'], ['chapters', 'Chapters as headings', 'chapters', '']] : [])];
      this.wire();
      new ResizeObserver(() => this.draw()).observe(this.sheet);
    }

    /* Content */
    get html() { return DN.clean(this.sheet.innerHTML); }
    set html(value) { this.sheet.innerHTML = DN.clean(value) || '<p><br></p>'; this.pic(null); this.draw(); }
    get empty() { return !this.sheet.textContent.trim() && !this.sheet.querySelector('img,li,hr'); }

    /* Where the caret is */
    selection() { return this.root.getSelection ? this.root.getSelection() : document.getSelection(); }
    range() { const s = this.selection(); const r = s && s.rangeCount ? s.getRangeAt(0) : null; return r && this.sheet.contains(r.commonAncestorContainer) ? r : null; }
    top(node) { let n = node; while (n && n.parentNode !== this.sheet) n = n.parentNode; return n && n.nodeType === 1 ? n : null; }
    block(node = this.range()?.startContainer) {
      if (!node || node === this.sheet) return null;
      const el = node.nodeType === 1 ? node : node.parentNode;
      const li = el.closest('li');
      return li && this.sheet.contains(li) ? li : this.top(node);
    }
    caret(el, atEnd = true) { const r = document.createRange(); r.selectNodeContents(el); r.collapse(!atEnd); const s = this.selection(); s.removeAllRanges(); s.addRange(r); }
    /** Back to where the writing was; a click on a button outside the sheet loses it */
    focus() { this.sheet.focus({ preventScroll: true }); if (this.kept && this.sheet.contains(this.kept.startContainer)) { const s = this.selection(); s.removeAllRanges(); s.addRange(this.kept); } else if (!this.range() && this.sheet.lastElementChild) this.caret(this.sheet.lastElementChild); }
    do(cmd, value) { document.execCommand(cmd, false, value); }
    /** Text in the current block before the caret */
    before() { const r = this.range(); const b = this.block(); if (!r || !b) return ''; const x = document.createRange(); x.setStart(b, 0); x.setEnd(r.startContainer, r.startOffset); return x.toString().replace(/\u00A0/g, ' '); }
    eat(n) { const s = this.selection(); for (let i = 0; i < n; i++) s.modify('extend', 'backward', 'character'); this.do('delete'); }

    /* Blocks */
    setBlock(tag) {
      const b = this.block();
      if (b?.tagName === 'LI') this.do(b.parentNode.tagName === 'OL' ? 'insertOrderedList' : 'insertUnorderedList');
      this.do('formatBlock', this.block()?.tagName.toLowerCase() === tag ? 'p' : tag);
      this.tidy();
    }
    setList(kind) {
      const b = this.block();
      const list = b?.tagName === 'LI' ? b.parentNode : null;
      const now = list ? (list.className === 'todo' ? 'todo' : list.tagName.toLowerCase()) : null;
      if (now === kind) { this.do(list.tagName === 'OL' ? 'insertOrderedList' : 'insertUnorderedList'); this.tidy(); return; }
      const above = b?.previousElementSibling;
      if (!list && b && b.tagName !== 'P') this.do('formatBlock', 'p');
      if (!list || (list.tagName === 'OL') !== (kind === 'ol')) this.do(kind === 'ol' ? 'insertOrderedList' : 'insertUnorderedList');
      this.tidy();
      let made = this.block()?.closest('ul');
      // Chrome joins a new list to the one above; a checklist and a bullet list stay two
      if (made && !list && above === made && (made.className === 'todo') !== (kind === 'todo')) {
        const li = this.block();
        const own = document.createElement('ul');
        own.append(li);
        made.after(own);
        made = own;
        this.caret(li, !!li.textContent.trim());
      }
      if (made) made.classList.toggle('todo', kind === 'todo');
    }
    /** Chrome sometimes puts a list inside the paragraph it came from, or leaves bare text */
    tidy() {
      const r = this.range()?.cloneRange();
      let moved = false;
      for (const el of [...this.sheet.children]) if (/^(P|H\d|DIV)$/.test(el.tagName) && el.querySelector(':scope > ul, :scope > ol, :scope > p, :scope > pre, :scope > h1, :scope > h2')) { el.replaceWith(...el.childNodes); moved = true; }
      if (!this.sheet.firstElementChild) { this.sheet.innerHTML = '<p><br></p>'; this.caret(this.sheet.firstChild); moved = false; }
      if (moved && r) { const s = this.selection(); s.removeAllRanges(); s.addRange(r); }
    }
    run(cmd) {
      if (['time', 'shot', 'said', 'chapters', 'mark-moment'].includes(cmd)) { this.on.command(cmd); return; }
      this.focus();
      if (cmd === 'ul' || cmd === 'ol' || cmd === 'todo') this.setList(cmd);
      else if (/^(h1|h2|h3|blockquote|pre)$/.test(cmd)) this.setBlock(cmd);
      else if (cmd === 'hr') this.after('<hr><p><br></p>');
      else if (cmd === 'mark' || cmd === 'code') this.wrap(cmd);
      else this.do(cmd);
      this.changed();
    }
    wrap(tag) {
      const r = this.range();
      if (!r || r.collapsed) return;
      const has = (r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentNode).closest(tag);
      if (has && this.sheet.contains(has)) { const s = this.selection(); const x = document.createRange(); x.selectNode(has); s.removeAllRanges(); s.addRange(x); this.do('insertHTML', has.innerHTML); return; }
      const box = document.createElement('div');
      box.append(r.cloneContents());
      if (box.querySelector('p,li,h1,h2,h3,pre,blockquote,figure')) return; // one line at a time
      this.do('insertHTML', `<${tag}>${tag === 'code' ? DN.esc(box.textContent) : box.innerHTML}</${tag}>\u200B`);
    }
    /** Puts blocks after the current one and leaves the caret in the last of them */
    after(html) {
      const here = this.top(this.range()?.startContainer || (this.kept && this.sheet.contains(this.kept.startContainer) ? this.kept.startContainer : null)) || this.sheet.lastElementChild;
      const box = document.createElement('div');
      box.innerHTML = html;
      const nodes = [...box.childNodes];
      const blank = here && /^(P)$/.test(here.tagName) && !here.textContent.trim() && !here.querySelector('img,.ts');
      if (here) here.after(...nodes); else this.sheet.append(...nodes);
      if (blank) here.remove();
      const last = nodes.at(-1);
      this.sheet.focus({ preventScroll: true });
      this.caret(last, false);
      last.scrollIntoView({ block: 'nearest' });
      this.changed();
    }
    time(t) {
      this.focus();
      this.do('insertHTML', `<span class="ts" data-time="${Math.floor(t)}" contenteditable="false">${DN.time(t)}</span>&nbsp;`);
      this.changed();
    }
    picture(src, t) { this.after(`<figure contenteditable="false" data-size="l"${t === undefined ? '' : ` data-t="${Math.floor(t)}"`}><img src="${src}" alt="Video frame"></figure><p><br></p>`); }
    quote(text, t) { this.after(`<blockquote data-t="${Math.floor(t)}">${DN.esc(text)}</blockquote><p><br></p>`); }
    outline(chapters) { this.after(`${chapters.map((c) => `<h2 data-t="${Math.floor(c.t)}">${DN.esc(c.title)}</h2><p><br></p>`).join('')}`); }

    /* The margin */
    changed() { this.draw(); this.on.change(); }
    draw() { cancelAnimationFrame(this.frame); this.frame = requestAnimationFrame(() => this.paint()); }
    paint() {
      const base = this.host.getBoundingClientRect().top;
      this.stops = [...this.sheet.querySelectorAll('[data-t]')].map((el) => ({ el, t: Number(el.getAttribute('data-t')) }));
      this.rail.replaceChildren(...DN.shown(this.sheet).map(({ el, t }) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = DN.time(t);
        b.title = `Go to ${DN.time(t)}`;
        const line = el.tagName === 'FIGURE' ? 0 : (parseFloat(getComputedStyle(el).lineHeight) - 18) / 2 + parseFloat(getComputedStyle(el).paddingTop);
        b.style.top = `${el.getBoundingClientRect().top - base + (line || 0)}px`;
        b.dataset.t = t;
        return b;
      }));
      this.host.classList.toggle('blank', this.empty);
      this.follow(this.last);
      if (this.shot) this.pic(this.shot);
    }
    /** Shows which line belongs to the moment that is playing */
    follow(now) {
      this.last = now;
      let on = null;
      if (now !== undefined && this.stops) for (const s of this.stops) if (s.t <= now + 0.5 && (!on || s.t >= on.t)) on = s;
      if (!on || now - on.t > 90) { this.band.style.opacity = 0; return; }
      const base = this.host.getBoundingClientRect().top;
      const box = on.el.getBoundingClientRect();
      Object.assign(this.band.style, { opacity: 1, top: `${box.top - base - 2}px`, height: `${box.height + 4}px` });
    }

    /* Pop-ups */
    place(pop, rect, above) {
      pop.hidden = false;
      const base = this.host.getBoundingClientRect();
      const w = pop.offsetWidth;
      const h = pop.offsetHeight;
      const view = this.host.closest('.scroll')?.getBoundingClientRect() || base;
      const left = Math.min(Math.max(8, rect.left - base.left - (above ? w / 2 - rect.width / 2 : 0)), base.width - w - 8);
      const roomAbove = rect.top - view.top > h + 8;
      const roomBelow = view.bottom - rect.bottom > h + 8;
      const up = above ? roomAbove || !roomBelow : !roomBelow && roomAbove;
      pop.style.left = `${Math.max(4, left)}px`;
      pop.style.top = `${up ? rect.top - base.top - h - 7 : rect.bottom - base.top + 7}px`;
    }
    pic(figure) {
      this.shot = figure && this.sheet.contains(figure) ? figure : null;
      this.sheet.querySelectorAll('figure.on').forEach((f) => f.classList.remove('on'));
      if (!this.shot) { this.picbar.hidden = true; return; }
      this.shot.classList.add('on');
      const r = this.shot.querySelector('img').getBoundingClientRect();
      this.place(this.picbar, { left: r.left + 8, top: r.top + 44, bottom: r.top + 44, width: 0 }, false);
      this.picbar.style.top = `${r.top - this.host.getBoundingClientRect().top + 8}px`;
    }
    openMenu(filter = '', anchor) {
      const list = this.items.filter(([, name, cmd]) => `${name} ${cmd}`.toLowerCase().includes(filter));
      if (!list.length) { this.menu.hidden = true; return; }
      if (this.menu.hidden || this.filter !== filter) this.pick = 0;
      this.filter = filter;
      this.typed = !anchor;
      this.menu.innerHTML = list.map(([icon, name, cmd, key], i) => `<button role="menuitem" data-item="${cmd}" class="${i === this.pick ? 'on' : ''}">${I[icon]}<span>${name}</span><kbd>${key}</kbd></button>`).join('');
      const r = this.range();
      const at = anchor || (r && r.getClientRects()[0]) || this.block()?.getBoundingClientRect();
      if (at) this.place(this.menu, at, false);
      this.menu.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
    }
    choose(cmd) {
      this.menu.hidden = true;
      this.focus();
      if (this.typed) this.eat(this.before().match(/\/[\w ]*$/)?.[0].length || 0);
      this.run(cmd);
    }
    bubbleNow() {
      const r = this.range();
      const form = this.bubble.querySelector('form');
      if (!form.hidden) return;
      if (!r || r.collapsed || !r.toString().trim() || this.dragging || this.block()?.tagName === 'PRE') { this.bubble.hidden = true; return; }
      this.place(this.bubble, r.getBoundingClientRect(), true);
      for (const b of this.bubble.querySelectorAll('button')) {
        const c = b.dataset.cmd;
        const el = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
        b.classList.toggle('on', /^(bold|italic|underline|strikeThrough)$/.test(c) ? document.queryCommandState(c) : !!el.closest(c === 'link' ? 'a' : c) && this.sheet.contains(el.closest(c === 'link' ? 'a' : c)));
      }
    }
    closePops() { const open = !this.menu.hidden || !this.bubble.hidden || !this.picbar.hidden; this.menu.hidden = true; this.bubble.hidden = true; this.bubble.querySelector('form').hidden = true; this.pic(null); return open; }

    /* What typing turns into something */
    shortcuts() {
      const b = this.block();
      const text = this.before();
      const p = b?.tagName === 'P';
      const start = p && text.match(/^(#{1,3}|[-*]|1[.)]|\[[ x]?\]|>|```|---)( ?)$/);
      if (start && (start[2] || /^(```|---)$/.test(start[1]))) {
        const s = start[1];
        this.eat(text.length);
        if (s[0] === '#') this.setBlock(`h${s.length}`);
        else if (s === '>') this.setBlock('blockquote');
        else if (s === '```') this.setBlock('pre');
        else if (s === '---') { this.after('<hr><p><br></p>'); return; }
        else this.setList(s[0] === '[' ? 'todo' : s[0] === '1' ? 'ol' : 'ul');
        return;
      }
      if (b?.tagName === 'LI' && b.parentNode.tagName === 'UL' && /^\[[ x]?\] $/.test(text)) { this.eat(text.length); b.parentNode.classList.add('todo'); return; }
      if (b?.tagName === 'PRE') return;
      for (const [re, tag, len] of [[/`([^`\s](?:[^`]*[^`\s])?)`$/, 'code', 1], [/\*\*([^*\s](?:[^*]*[^*\s])?)\*\*$/, 'b', 2], [/==([^=\s](?:[^=]*[^=\s])?)==$/, 'mark', 2], [/~~([^~\s](?:[^~]*[^~\s])?)~~$/, 's', 2]]) {
        const m = text.match(re);
        if (m) { this.eat(m[1].length + len * 2); this.do('insertHTML', `<${tag}>${DN.esc(m[1])}</${tag}>\u200B`); return; }
      }
      const slash = text.match(/(?:^|\s)\/([a-z ]{0,16})$/i);
      if (slash) this.openMenu(slash[1].toLowerCase()); else if (this.typed) this.menu.hidden = true;
    }

    wire() {
      const { sheet } = this;
      const stop = (el) => el.addEventListener('pointerdown', (e) => { if (!e.target.closest('input')) e.preventDefault(); }); // keeps the selection
      [this.bubble, this.menu, this.picbar, this.rail].forEach(stop);
      // The page around us may have an editor of its own (YouTube's comment box), so this setting is only ours while we have the caret
      sheet.addEventListener('focus', () => { this.do('defaultParagraphSeparator', 'p'); this.do('styleWithCSS', false); });
      sheet.addEventListener('blur', () => { this.do('defaultParagraphSeparator', 'div'); });

      sheet.addEventListener('beforeinput', (e) => {
        if (e.inputType !== 'insertParagraph') return;
        const b = this.block();
        if (b?.tagName === 'PRE') {
          e.preventDefault();
          const all = b.textContent;
          if (/\n\n?$/.test(all) && this.before().replace(/\n$/, '') === all.replace(/\n+$/, '')) { b.textContent = all.replace(/\n+$/, ''); this.caret(b); this.after('<p><br></p>'); } else this.do('insertText', '\n');
          return;
        }
        if (b && /^(BLOCKQUOTE|H\d)$/.test(b.tagName) && !b.textContent.trim()) { e.preventDefault(); this.do('formatBlock', 'p'); this.changed(); return; }
        this.split = b;
      });
      sheet.addEventListener('input', (e) => {
        if (!sheet.firstElementChild) this.tidy();
        if (e.inputType === 'insertParagraph') {
          // Chrome copies the time and the tick to the new line
          const b = this.block();
          if (b) { b.removeAttribute('data-done'); if (!b.textContent.trim()) { b.removeAttribute('data-t'); if (b.tagName === 'BLOCKQUOTE' || /^H\d$/.test(b.tagName)) this.do('formatBlock', 'p'); } }
        } else if (e.inputType === 'insertText' || e.inputType === 'insertCompositionText') {
          if (!e.isComposing) this.shortcuts();
        } else if (!this.menu.hidden && this.typed) this.shortcuts();
        const b = this.block();
        const now = this.on.now();
        if (b && now !== undefined && !b.hasAttribute('data-t') && b.textContent.replace(/\u200B/g, '').trim() && !/^\s*\//.test(b.textContent)) b.setAttribute('data-t', DN.stamp(now));
        this.on.typing?.();
        this.changed();
      });
      sheet.addEventListener('compositionend', () => this.shortcuts());

      sheet.addEventListener('keydown', (e) => {
        if (!this.menu.hidden) {
          const all = [...this.menu.querySelectorAll('button')];
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); this.pick = (this.pick + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length; all.forEach((b, i) => b.classList.toggle('on', i === this.pick)); all[this.pick].scrollIntoView({ block: 'nearest' }); return; }
          if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); this.choose(all[this.pick].dataset.item); return; }
        }
        if (e.key === 'Escape') { if (this.closePops()) e.stopPropagation(); return; }
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'KeyH') { e.preventDefault(); this.run('mark'); return; }
        const b = this.block();
        if (e.key === 'Tab') {
          e.preventDefault();
          if (b?.tagName === 'LI') { this.do(e.shiftKey ? 'outdent' : 'indent'); this.nest(); this.changed(); } else if (b?.tagName === 'PRE') this.do('insertText', '  ');
        }
        if (e.key === 'Backspace' && b && this.range()?.collapsed && !this.before()) {
          if (/^(H\d|BLOCKQUOTE|PRE)$/.test(b.tagName)) { e.preventDefault(); this.do('formatBlock', 'p'); this.changed(); return; }
          if (b.tagName === 'LI' && !b.previousElementSibling && b.parentNode.parentNode === sheet) { e.preventDefault(); this.do(b.parentNode.tagName === 'OL' ? 'insertOrderedList' : 'insertUnorderedList'); this.tidy(); this.changed(); return; }
          const prev = b.previousElementSibling;
          if (b.parentNode === sheet && /^(FIGURE|HR)$/.test(prev?.tagName)) { e.preventDefault(); prev.remove(); this.changed(); }
        }
      });

      sheet.addEventListener('paste', (e) => {
        e.preventDefault();
        const data = e.clipboardData;
        const file = [...data.files].find((f) => f.type.startsWith('image/'));
        if (file && !data.getData('text/html').includes('<p')) { DN.shrink(file).then((src) => { if (src) this.picture(src); }); return; }
        const text = data.getData('text/plain');
        const r = this.range();
        if (this.block()?.tagName === 'PRE') { this.do('insertText', text); return; }
        if (/^https?:\/\/\S+$/.test(text.trim()) && r) { this.do('insertHTML', `<a href="${DN.esc(text.trim())}" target="_blank" rel="noopener">${DN.esc(r.collapsed ? text.trim() : r.toString())}</a>${r.collapsed ? '&nbsp;' : ''}`); this.changed(); return; }
        const html = DN.clean(data.getData('text/html') || text.split(/\r?\n\s*\r?\n/).map((p) => `<p>${DN.esc(p).replace(/\r?\n/g, '<br>')}</p>`).join(''));
        const box = document.createElement('div');
        box.innerHTML = html;
        const one = box.children.length === 1 && box.firstElementChild.tagName === 'P';
        this.do('insertHTML', one ? box.firstElementChild.innerHTML : html);
        this.tidy();
        this.changed();
      });
      sheet.addEventListener('drop', (e) => {
        const file = [...(e.dataTransfer?.files || [])].find((f) => f.type.startsWith('image/'));
        if (!file) return;
        e.preventDefault();
        DN.shrink(file).then((src) => { if (src) this.picture(src); });
      });

      sheet.addEventListener('click', (e) => {
        const chip = e.target.closest('.ts');
        if (chip) { this.on.seek(Number(chip.dataset.time)); return; }
        const a = e.target.closest('a');
        if (a && (e.ctrlKey || e.metaKey)) { window.open(a.href, '_blank', 'noopener'); return; }
        const li = e.target.closest('.todo > li');
        if (li && e.target === li && e.clientX < li.getBoundingClientRect().left + 24) { li.toggleAttribute('data-done'); this.changed(); return; }
        this.pic(e.target.closest('figure'));
      });
      sheet.addEventListener('pointerdown', (e) => { if (!e.target.closest('figure')) this.pic(null); this.dragging = true; this.menu.hidden = true; });
      window.addEventListener('pointerup', () => { if (this.dragging) { this.dragging = false; this.bubbleNow(); } });
      document.addEventListener('selectionchange', () => { const r = this.range(); if (!r) return; this.kept = r.cloneRange(); if (!this.dragging) this.bubbleNow(); });

      this.rail.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.on.seek(Number(b.dataset.t)); });
      this.menu.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.choose(b.dataset.item); });
      this.picbar.addEventListener('click', (e) => {
        const how = e.target.closest('button')?.dataset.pic;
        if (!how || !this.shot) return;
        const f = this.shot;
        if (how === 'x') { this.pic(null); f.remove(); this.tidy(); } else f.dataset.size = how;
        this.changed();
      });
      const form = this.bubble.querySelector('form');
      this.bubble.addEventListener('click', (e) => {
        const cmd = e.target.closest('button')?.dataset.cmd;
        if (!cmd) return;
        if (cmd === 'link') {
          const el = this.range()?.startContainer;
          const a = (el?.nodeType === 1 ? el : el?.parentNode)?.closest('a');
          if (a && this.sheet.contains(a)) { this.do('unlink'); this.changed(); return; }
          this.linking = this.range().cloneRange();
          form.hidden = false;
          form.firstElementChild.value = '';
          form.firstElementChild.focus();
          return;
        }
        this.run(cmd);
        this.bubbleNow();
      });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        let url = form.firstElementChild.value.trim();
        form.hidden = true;
        this.bubble.hidden = true;
        this.kept = this.linking;
        this.focus();
        if (!url) return;
        if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
        this.do('createLink', url);
        this.changed();
      });
      form.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); form.hidden = true; this.bubble.hidden = true; this.kept = this.linking; this.focus(); } });
    }
    /** Chrome indents by putting a list straight into a list; a list belongs inside the item above it */
    nest() {
      const r = this.range()?.cloneRange();
      for (const sub of this.sheet.querySelectorAll('ul > ul, ol > ol, ul > ol, ol > ul')) {
        if (sub.parentNode.className === 'todo') sub.className = 'todo';
        if (sub.previousElementSibling?.tagName === 'LI') {
          const own = [...sub.previousElementSibling.children].find((c) => LIST.test(c.tagName));
          if (own) { own.append(...sub.children); sub.remove(); } else sub.previousElementSibling.append(sub);
        }
      }
      if (r) { const s = this.selection(); s.removeAllRanges(); s.addRange(r); }
    }
  };

  /** A picture file or video as a small JPEG */
  DN.shrink = async (source, most = 1280) => {
    try {
      const pic = source instanceof Blob ? await createImageBitmap(source) : source;
      const w = pic.videoWidth || pic.width;
      const h = pic.videoHeight || pic.height;
      if (!w) return null;
      const k = Math.min(1, most / w);
      const c = document.createElement('canvas');
      c.width = Math.round(w * k);
      c.height = Math.round(h * k);
      c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.84);
    } catch { return null; }
  };
})();
