// editor.js: the note itself. One editable sheet with a margin that shows when each line was written.
(() => {
  const DN = globalThis.DN;
  const svg = (d, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = DN.icons = {
    chev: svg('<path d="m7 10 5 5 5-5"/>', 14), tick: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 16),
    logo: '<svg width="24" height="24" viewBox="0 0 128 128" fill="none" aria-hidden="true"><rect x="4" y="4" width="120" height="120" rx="28" fill="#ff0033"/><path d="M42 30 102 64 42 98Z" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round"/><path d="M47 50H67M47 64H84M47 78H67" stroke="#0f0f0f" stroke-width="9" stroke-linecap="round"/></svg>',
    library: svg('<path d="M4 5v14M8 5v14"/><rect x="12" y="5" width="8" height="14" rx="1.5" transform="rotate(-8 16 12)"/>'),
    side: svg('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M15 4v16"/>'),
    max: svg('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>'), min: svg('<path d="M20 10h-6V4M4 14h6v6M14 10l7-7M10 14l-7 7"/>'),
    gear: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'), back: svg('<path d="m14 6-6 6 6 6"/>'), share: svg('<path d="M12 15V4M8 7.5 12 4l4 3.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>'),
    mark: svg('<path d="M7 4h10v16l-5-4-5 4z"/>'), clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'), camera: svg('<path d="M4 8h3.2L9 5.5h6L16.8 8H20v11H4z"/><circle cx="12" cy="13" r="3.2"/>'),
    said: svg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 11h4M14 11h3M7 15h7M17 15h0"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), chapters: svg('<path d="M5 6h2M5 12h2M5 18h2M11 6h8M11 12h8M11 18h5"/>'),
    h1: svg('<path d="M4 6v12M12 6v12M4 12h8M16.5 10.5 19 9v9"/>'), h2: svg('<path d="M4 6v12M12 6v12M4 12h8M16 11.2a2 2 0 1 1 3.6 1.2L16 18h4"/>'), ul: svg('<path d="M9 7h11M9 12h11M9 17h11M4.5 7h0M4.5 12h0M4.5 17h0" stroke-width="2.2"/>'),
    text: svg('<path d="M5 7V5h14v2M12 5v14M9 19h6"/>'), ol: svg('<path d="M10 7h10M10 12h10M10 17h10M4 5.5 5.5 5v4M4 14.5c0-1.4 2.4-1.4 2.4.1 0 1-2.4 2.4-2.4 2.4h2.6"/>'), todo: svg('<rect x="4" y="5" width="6" height="6" rx="1.4"/><path d="m5.6 8 1.2 1.2L9 7M14 8h6M14 16h6"/><rect x="4" y="13" width="6" height="6" rx="1.4"/>'),
    quote: svg('<path d="M5 5v14M10 8h9M10 12h9M10 16h6"/>'), code: svg('<path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5"/>'), rule: svg('<path d="M4 12h16"/>'), link: svg('<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.200 1.200M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.200-1.200"/>'),
    bold: svg('<path d="M7 5h6a3.500 3.500 0 0 1 0 7H7zM7 12h7a3.500 3.500 0 0 1 0 7H7z"/>'), italic: svg('<path d="M10 5h7M7 19h7M14 5l-4 14"/>'), under: svg('<path d="M7 4v7a5 5 0 0 0 10 0V4M6 20h12"/>'), strike: svg('<path d="M4 12h16M8 8.500C8 5 16 5 16.500 8M7.500 16c.5 3.500 9 3.500 9-.5 0-1.200-.7-2-1.500-2.500"/>'), pen: svg('<path d="m4 20 1-4L15.500 5.500l3 3L8 19zM13 8l3 3"/>'),
    trash: svg('<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13"/>', 16), check: svg('<path d="m5 12.500 4.500 4.500L19 7.500"/>', 14), play: svg('<path d="M8 5.500v13l10.500-6.500z"/>'), pause: svg('<path d="M8.500 6v12M15.500 6v12"/>'),
    again: svg('<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400L4.500 9M4.500 4.500V9H9"/>'), copy: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'), down: svg('<path d="M12 4v11M8 11.500 12 15l4-3.500M5 19.500h14"/>'), print: svg('<path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z"/>'), notion: svg('<path d="M5 4h11l3 3v13H5zM9 16V9l6 7V9"/>'), more: svg('<path d="M6 12h0M12 12h0M18 12h0" stroke-width="2.600"/>'), search: svg('<circle cx="11" cy="11" r="6"/><path d="m19.500 19.500-4-4"/>'), open: svg('<path d="M13 5h6v6M19 5l-8 8M17 14v5H5V7h5"/>'),
  };

  const LIST = /^(UL|OL)$/;
  const LINE = /^(P|H[1-3]|BLOCKQUOTE|PRE)$/;
  const BLOCKS = 'p,h1,h2,h3,blockquote,pre,ul,ol,li,figure,hr';
  // What must not be in a sheet; checked after every change
  const BROKEN = `[style],span:not(.ts),font,div,section,table,:is(p,h1,h2,h3,blockquote,pre) :is(${BLOCKS}),li :is(p,h1,h2,h3,blockquote,pre,figure,hr),:is(ul,ol) > :not(li),a a,:not(ul,ol) > li,:is(ul,ol,p,h1,h2,h3,li,blockquote,pre):empty,pre > :not(br)`;
  const line = (tag = 'p') => { const el = document.createElement(tag); el.append(document.createElement('br')); return el; };
  const isVoid = (el) => !el.textContent.replace(/[\u200B\uFEFF]/g, '').trim() && !el.querySelector('.ts,img');
  const inner = (li) => [...li.children].filter((c) => LIST.test(c.tagName)); // the lists inside an item

  DN.Editor = class {
    /** host: an empty element. on: { now(), seek(t), change(), command(name), canCapture } */
    constructor(host, on) {
      this.on = on;
      this.root = host.getRootNode();
      host.classList.add('paper');
      host.innerHTML = `<div class="rail" aria-label="Times"></div><div class="band"></div>
        <div class="sheet" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Your notes" spellcheck="true"></div>
        <div class="bubble pop" role="toolbar" aria-label="Format" hidden></div><div class="insert pop" role="menu" aria-label="Insert" hidden></div>
        <div class="picbar pop" role="toolbar" aria-label="Picture" hidden><button data-pic="s">Small</button><button data-pic="l">Large</button><button data-pic="x" title="Remove picture" aria-label="Remove picture">${I.trash}</button></div>
        <div class="picbar timebar pop" role="toolbar" aria-label="Time of this line" hidden></div>
        <small class="tip" hidden><kbd>Shift</kbd> <kbd>Enter</kbd> leaves the code</small>
        <div class="codes"></div><div class="langs pop" role="menu" aria-label="Language" hidden></div>`;
      this.host = host;
      [this.rail, this.band, this.sheet, this.bubble, this.menu, this.picbar, this.timebar, this.tip, this.codes, this.langs] = host.children;
      this.bubble.innerHTML = [['bold', 'Bold (Ctrl+B)', 'bold'], ['italic', 'Italic (Ctrl+I)', 'italic'], ['under', 'Underline (Ctrl+U)', 'underline'], ['strike', 'Strike through', 'strikeThrough'], ['pen', 'Highlight (Ctrl+Shift+H)', 'mark'], ['code', 'Code', 'code'], ['link', 'Link', 'link'], ['h1', 'Heading', 'h1'], ['quote', 'Quote', 'blockquote']]
        .map(([icon, title, cmd]) => `<button data-cmd="${cmd}" title="${title}" aria-label="${title}">${I[icon]}</button>`).join('') + '<form hidden><input type="text" placeholder="Paste a link, then Enter" aria-label="Link address" autocomplete="off" data-1p-ignore data-lpignore="true"></form>';
      this.items = [['text', 'Text', 'p', ''], ['h1', 'Heading', 'h1', '#'], ['h2', 'Small heading', 'h2', '##'], ['ul', 'Bullet list', 'ul', '-'], ['ol', 'Numbered list', 'ol', '1.'], ['todo', 'Checklist', 'todo', '[]'], ['quote', 'Quote', 'blockquote', '>'], ['code', 'Code', 'pre', '```'], ['rule', 'Divider', 'hr', '---'],
        ...(on.canCapture ? [['clock', 'Time', 'time', 'Alt T'], ['camera', 'Video frame', 'shot', 'Alt S'], ['said', 'What was just said', 'said', 'Alt Q'], ['chapters', 'Chapters as headings', 'chapters', '']] : [])];
      this.wire();
      new ResizeObserver(() => this.draw()).observe(this.sheet);
    }

    /* Content */
    get html() { return DN.clean(DN.markup(this.sheet.innerHTML)); }
    set html(value) { this.sheet.innerHTML = DN.clean(value) || '<p><br></p>'; this.dress(); this.trail(); this.pic(null); this.draw(); this.past = []; this.at = -1; this.remember(); }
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
    focus() { if (this.root.activeElement === this.sheet && this.range()) { this.ensure(); return; } // the caret is where it is; what was kept may be a moment old
      this.sheet.focus({ preventScroll: true }); if (this.kept && this.sheet.contains(this.kept.startContainer)) { const s = this.selection(); s.removeAllRanges(); s.addRange(this.kept); } this.ensure(); }
    do(cmd, value) { document.execCommand(cmd, false, value); }
    /** Text in the current block before the caret */
    before() { const r = this.range(); const b = this.block(); if (!r || !b) return ''; const x = document.createRange(); x.setStart(b, 0); x.setEnd(r.startContainer, r.startOffset); return x.toString().replace(/\u00A0/g, ' '); }
    eat(n) { const s = this.selection(); for (let i = 0; i < n; i++) s.modify('extend', 'backward', 'character'); this.do('delete'); }

    /** The words of an item without the lists inside it; of any other line, all of it */
    own(el) { const x = document.createRange(); x.selectNodeContents(el); const sub = inner(el)[0]; if (sub) x.setEndBefore(sub); return x; }
    /** The caret at the end of a line, or of the last line in a list */
    end(el) {
      const last = LIST.test(el.tagName) ? [...el.querySelectorAll('li')].at(-1) : el;
      if (/^(FIGURE|HR)$/.test(last.tagName)) return;
      const x = this.own(last);
      if (x.endContainer.childNodes[x.endOffset - 1]?.nodeName === 'BR') x.setEndBefore(x.endContainer.childNodes[x.endOffset - 1]);
      x.collapse(false);
      this.pickRange(x);
    }
    pickRange(x) { const s = this.selection(); s.removeAllRanges(); s.addRange(x); }
    /** A caret that stands between the lines goes into the nearest one */
    ensure() {
      if (!this.sheet.firstElementChild) this.sheet.append(line());
      const r = this.range();
      if (!r) { this.end(this.sheet.lastElementChild); return; }
      const at = r.startContainer;
      const chip = (at.nodeType === 1 ? at : at.parentNode).closest('.ts');
      if (chip) { const x = document.createRange(); x.setStartAfter(chip); x.collapse(true); this.pickRange(x); return; } // nothing is written into a time
      if (at !== this.sheet && !LIST.test(at.nodeName)) return;
      const next = at.children[Math.min(r.startOffset, at.children.length - 1)];
      if (!next || /^(FIGURE|HR)$/.test(next.tagName)) return;
      if (r.startOffset >= at.childNodes.length) this.end(next); else this.caret(LIST.test(next.tagName) ? next.querySelector('li') : next, false);
    }
    /** Where the selection is, by its nodes: they stay the same when lines are moved about */
    keep() { const r = this.range(); return r && { a: r.startContainer, i: r.startOffset, b: r.endContainer, j: r.endOffset, near: r.startContainer.childNodes[r.startOffset] || r.startContainer.lastChild }; }
    back(k) {
      if (!k) return;
      const here = (n) => n && n !== this.sheet && this.sheet.contains(n);
      const size = (n) => (n.nodeType === 3 ? n.length : n.childNodes.length);
      const r = document.createRange();
      if (here(k.a)) r.setStart(k.a, Math.min(k.i, size(k.a))); else if (here(k.near)) r.setStartBefore(k.near); else { this.ensure(); return; }
      r.collapse(true);
      if (here(k.b) && (k.a !== k.b || k.i !== k.j)) r.setEnd(k.b, Math.min(k.j, size(k.b)));
      this.pickRange(r);
      this.ensure();
    }

    /** The browser leaves styles behind when it joins lines, and now and then a block inside a block. This puts it right. */
    mend() {
      const { sheet } = this;
      this.dress();
      if (!sheet.firstChild) { sheet.append(line()); this.caret(sheet.firstChild, false); return; }
      const hollow = () => [...sheet.querySelectorAll('p,h1,h2,h3,li,blockquote,pre')].find((el) => (el.tagName !== 'LI' || !inner(el).length ? !el.textContent && !el.querySelector('br,img,.ts') : !this.own(el).toString() && !this.own(el).cloneContents().querySelector('br,img,.ts')));
      const loose = () => [...sheet.childNodes].some((n) => n.nodeType !== 1 || !/^(P|H[1-3]|UL|OL|BLOCKQUOTE|PRE|FIGURE|HR)$/.test(n.tagName));
      if (!loose() && !sheet.querySelector(BROKEN) && !hollow()) return;
      const k = this.keep();
      const unwrap = (el) => el.replaceWith(...el.childNodes);
      for (let turn = 0; turn < 8; turn++) {
        for (const el of [...sheet.querySelectorAll('*')]) {
          if (el.closest('figure') || el.parentElement?.className === 'ts') { el.removeAttribute('style'); continue; }
          el.removeAttribute('style');
          if (el.className === 'ts') continue;
          if (el.tagName === 'A' && el.parentElement.closest('a')) unwrap(el);
          else if (el.tagName === 'IMG') el.remove();
          else if (/^(DIV|SECTION|H[4-6])$/.test(el.tagName)) { const p = document.createElement('p'); p.append(...el.childNodes); el.replaceWith(p); }
          else if (!/^(B|I|U|S|STRONG|EM|STRIKE|DEL|CODE|MARK|A|BR|P|H[1-3]|BLOCKQUOTE|PRE|UL|OL|LI|FIGURE|HR)$/.test(el.tagName) || (el.parentElement?.closest('pre') && el.tagName !== 'BR' && !el.matches(BLOCKS))) unwrap(el);
          else if (!el.matches(BLOCKS) && el.tagName !== 'BR' && el.querySelector(BLOCKS)) unwrap(el);
        }
        for (const el of [...sheet.querySelectorAll('ul,ol')]) {
          for (const c of [...el.childNodes]) if (c.nodeName !== 'LI' && !LIST.test(c.nodeName)) { if (c.nodeType === 3 && !c.data.trim()) c.remove(); else { const li = document.createElement('li'); c.replaceWith(li); li.append(...(LINE.test(c.nodeName) ? c.childNodes : [c])); } }
          if (!el.children.length) { el.remove(); continue; }
          if (!LIST.test(el.parentNode.nodeName)) continue;
          const item = el.previousElementSibling;
          if (item?.tagName === 'LI') { const has = inner(item).at(-1); if (has) { has.append(...el.childNodes); el.remove(); } else item.append(el); } else unwrap(el);
        }
        for (const li of [...sheet.querySelectorAll('li')]) {
          if (!LIST.test(li.parentNode.nodeName)) { const p = document.createElement('p'); const subs = inner(li); p.append(...[...li.childNodes].filter((c) => !subs.includes(c))); li.replaceWith(p, ...subs); continue; }
          for (const c of [...li.children]) {
            if (/^(FIGURE|HR)$/.test(c.tagName)) this.top(li).after(c);
            else if (LINE.test(c.tagName)) c.replaceWith(...(c.previousSibling && c.previousSibling.nodeName !== 'BR' ? [document.createElement('br')] : []), ...c.childNodes);
          }
        }
        for (const el of [...sheet.querySelectorAll('p,h1,h2,h3,blockquote,pre')]) {
          if (![...el.children].some((c) => c.matches(BLOCKS))) continue;
          const parts = [];
          let run = null;
          for (const c of [...el.childNodes]) {
            if (c.nodeType === 1 && c.matches(BLOCKS)) { parts.push(c); run = null; continue; }
            if (!run) { run = el.cloneNode(false); parts.push(run); }
            run.append(c);
          }
          el.replaceWith(...parts.filter((x) => x.matches('ul,ol,figure,hr') || !isVoid(x) || parts.length === 1));
        }
        let run = null;
        for (const n of [...sheet.childNodes]) {
          if (n.nodeType === 1 && n.matches(BLOCKS)) { run = null; continue; }
          if (n.nodeType !== 1 && !(n.data || '').trim() && !run) { n.remove(); continue; }
          if (!run) { run = document.createElement('p'); n.before(run); }
          run.append(n);
        }
        for (let el = hollow(); el; el = hollow()) el.prepend(document.createElement('br'));
        if (!loose() && !sheet.querySelector(BROKEN)) break;
      }
      this.back(k);
    }

    /* Blocks */
    /** The browser's red spelling lines have no place in code */
    dress() { for (const pre of this.sheet.querySelectorAll('pre:not([spellcheck])')) pre.setAttribute('spellcheck', 'false'); }
    /** Every line the selection touches */
    units() {
      const r = this.range();
      if (!r) return [];
      if (r.collapsed) return [this.block()].filter(Boolean);
      const all = [...this.sheet.querySelectorAll('p,h1,h2,h3,li,blockquote,pre')].filter((el) => { const x = this.own(el); return r.compareBoundaryPoints(Range.END_TO_START, x) <= 0 && r.compareBoundaryPoints(Range.START_TO_END, x) > 0; });
      return all.length ? all : [this.block()].filter(Boolean);
    }
    setBlock(tag) {
      const all = this.units().filter((b) => b.tagName !== 'FIGURE');
      if (!all.length) return;
      const to = tag !== 'p' && all.every((b) => b.tagName.toLowerCase() === tag) ? 'p' : tag;
      if (all.length === 1) { const b = all[0].tagName === 'LI' ? this.lift(all[0]) : all[0]; if (b.tagName.toLowerCase() !== to) this.turn(b, to); return; }
      const lines = all.map((b) => (b.tagName === 'LI' ? this.lift(b) : b));
      if (to === 'pre') { // several lines become one piece of code
        const pre = document.createElement('pre');
        const t = lines[0].getAttribute('data-t');
        if (t !== null) pre.setAttribute('data-t', t);
        pre.textContent = lines.map((b) => this.code(b)).join('\n');
        lines[0].before(pre);
        lines.forEach((b) => b.remove());
        this.caret(pre);
        return;
      }
      const mark = lines.map((b) => { if (b.tagName.toLowerCase() === to) return b; const spot = document.createComment(''); b.before(spot); this.caret(b, false); this.turn(b, to); const el = spot.nextElementSibling; spot.remove(); return el; });
      const x = document.createRange();
      x.setStart(mark[0], 0);
      x.setEnd(mark.at(-1), mark.at(-1).childNodes.length);
      this.pickRange(x);
    }
    /** One block becomes another kind of block. The caret stays on its letter and the line keeps its time. */
    turn(b, tag) {
      const at = this.before().length;
      const t = b.getAttribute('data-t');
      const make = (kind) => { const el = document.createElement(kind); if (t !== null) el.setAttribute('data-t', t); return el; };
      if (b.tagName === 'PRE') { // every line of code becomes a line of its own
        const all = this.code(b).split('\n');
        const made = (tag === 'p' ? all : [all.join(' ')]).map((text) => { const el = make(tag); if (text) el.textContent = text; else el.append(document.createElement('br')); return el; });
        b.replaceWith(...made);
        let left = at;
        for (const el of made) { if (left <= el.textContent.length || el === made.at(-1)) { this.put(el, left); break; } left -= el.textContent.length + 1; }
        return;
      }
      const el = make(tag);
      if (tag === 'pre') { b.querySelectorAll('br').forEach((x) => x.replaceWith('\n')); el.textContent = b.textContent.replace(/[\u200B\uFEFF]/g, '').replace(/\n+$/, '') || '\n'; } else el.append(...b.childNodes);
      b.replaceWith(el);
      this.put(el, at);
    }
    /** The caret after so many letters of a block */
    put(el, letters) {
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const r = document.createRange();
      let left = letters;
      let n = walk.nextNode();
      while (n && left > n.length) { left -= n.length; n = walk.nextNode(); }
      if (n) r.setStart(n, left); else r.setStart(el, 0);
      r.collapse(true);
      const s = this.selection();
      s.removeAllRanges();
      s.addRange(r);
    }
    /** What stands in a code block. The browser needs one more line end after the last one to show an empty line; that one does not count. */
    code(b) { const own = b.cloneNode(true); own.querySelectorAll('br').forEach((x) => x.replaceWith('\n')); return own.textContent.replace(/[\u200B\uFEFF]/g, '').replace(/\n$/, ''); }
    codeLine(b) {
      const text = this.code(b);
      const at = Math.min(this.before().length, text.length);
      const line = text.slice(text.lastIndexOf('\n', at - 1) + 1, at);
      const named = at === text.length && !b.hasAttribute('data-lang') && DN.langOf(text); // ```python, as in Markdown
      if (named) { b.setAttribute('data-lang', named); this.write(b, '', 0); return; }
      if (at === text.length && !line.trim() && (!text.trim() || text.includes('\n'))) { this.leave(b); return; } // Enter on an empty last line
      const deeper = /[{([]\s*$/.test(line) || (/:\s*$/.test(line) && DN.lang(b).key === 'python');
      const more = `\n${line.match(/^[ \t]*/)[0]}${deeper ? '  ' : ''}`;
      this.write(b, text.slice(0, at) + more + text.slice(at), at + more.length);
    }
    /** New text for a code block, with the caret after so many letters */
    write(b, text, at) { b.textContent = /\n$/.test(text) || !text ? `${text}\n` : text; this.put(b, at); }
    /** A closing bracket on a line of its own stands under the line that opened it */
    closes(b, mark) {
      const text = this.code(b);
      const at = Math.min(this.before().length, text.length);
      const line = text.slice(text.lastIndexOf('\n', at - 1) + 1, at);
      if (!/^\s* {2}$/.test(line)) return false;
      this.write(b, text.slice(0, at - 2) + mark + text.slice(at), at - 1);
      return true;
    }
    /** Tab in code: two spaces at the caret, or every selected line moves */
    shift(b, out) {
      const text = this.code(b);
      const from = Math.min(this.before().length, text.length);
      const to = Math.min(from + this.range().toString().length, text.length);
      if (from === to && !out) { this.write(b, `${text.slice(0, from)}  ${text.slice(from)}`, from + 2); return; }
      const start = text.lastIndexOf('\n', from - 1) + 1;
      const lines = text.slice(start, to).split('\n');
      const now = lines.map((l) => (out ? l.replace(/^ {1,2}|^\t/, '') : `  ${l}`));
      const all = text.slice(0, start) + now.join('\n') + text.slice(to);
      b.textContent = /\n$/.test(all) || !all ? `${all}\n` : all;
      const a = Math.max(start, from + now[0].length - lines[0].length);
      const z = Math.max(a, to + now.join('').length - lines.join('').length);
      this.put(b, a);
      if (from !== to) { const x = document.createRange(); x.setStart(b.firstChild, a); x.setEnd(b.firstChild, z); this.pickRange(x); }
    }
    /** Out of any block, onto a fresh line below it */
    leave(b = this.block()) {
      const top = this.top(b);
      if (!top) return;
      if (top.tagName === 'PRE') {
        const text = this.code(top).replace(/\s+$/, '');
        if (!text) { top.textContent = ''; this.turn(top, 'p'); return; }
        top.textContent = text;
      }
      let next = top.nextElementSibling;
      if (!this.bare(next)) { next = document.createElement('p'); next.append(document.createElement('br')); top.after(next); }
      this.caret(next, false);
      next.scrollIntoView({ block: 'nearest' });
    }
    bare(el) { return el?.tagName === 'P' && !el.textContent.replace(/\u200B/g, '').trim() && !el.querySelector('img,.ts'); }
    /** Under a picture, a quote, code or a divider there is always a line to go on with */
    trail() {
      if (!/^(PRE|FIGURE|HR|BLOCKQUOTE)$/.test(this.sheet.lastElementChild?.tagName)) return;
      const p = document.createElement('p');
      p.append(document.createElement('br'));
      this.sheet.append(p);
    }

    /* Undo. The browser forgets its own list as soon as a block or a picture is put in, so this keeps one. */
    remember(typing) {
      this.shots ??= new Map(); // a picture is large and never changes, so a step only names it
      const html = [...this.sheet.childNodes].map((el) => {
        if (el.nodeName !== 'FIGURE') return DN.markup(el.outerHTML ?? '');
        const img = el.querySelector('img');
        const src = img?.getAttribute('src') || '';
        if (img && !Number.isInteger(img.shot)) { if (!this.shots.has(src)) this.shots.set(src, this.shots.size); img.shot = this.shots.get(src); }
        return `<figure contenteditable="false" data-size="${el.dataset.size || 'l'}"${el.dataset.t ? ` data-t="${el.dataset.t}"` : ''}><img src="shot:${img?.shot ?? 0}" alt="Video frame"></figure>`;
      }).join('');
      const top = this.past[this.at];
      const now = Date.now();
      if (top?.html === html) { top.caret = this.path() || top.caret; return; }
      this.past.length = this.at + 1;
      const step = { html, caret: this.path() };
      if (typing && this.at > 0 && top.typing && now - this.typedAt < 700 && now - top.since < 4000) Object.assign(top, step);
      else { this.past.push({ ...step, typing, since: now }); if (this.past.length > 120) this.past.shift(); this.at = this.past.length - 1; }
      this.typedAt = now;
    }
    path() {
      const r = this.range();
      if (!r) return null;
      const way = [];
      for (let n = r.startContainer; n !== this.sheet; n = n.parentNode) way.unshift([...n.parentNode.childNodes].indexOf(n));
      return { way, at: r.startOffset };
    }
    undo(by) {
      const step = this.past[this.at + by];
      if (!step) return;
      this.at += by;
      this.pic(null);
      const shots = [...this.shots.keys()];
      this.sheet.innerHTML = step.html.replace(/src="shot:(\d+)"/g, (_, i) => `src="${shots[i]}"`);
      let n = this.sheet;
      for (const i of step.caret?.way || []) n = n.childNodes[i] || n;
      const s = this.selection();
      const x = document.createRange();
      x.setStart(n, Math.min(step.caret?.at || 0, n.nodeType === 3 ? n.length : n.childNodes.length));
      s.removeAllRanges();
      s.addRange(x);
      this.closePops();
      this.draw();
      this.on.change();
    }
    kindOf(list) { return list.className === 'todo' ? 'todo' : list.tagName.toLowerCase(); }
    listOf(kind) { const el = document.createElement(kind === 'ol' ? 'ol' : 'ul'); if (kind === 'todo') el.className = 'todo'; return el; }
    setList(kind) {
      const all = this.units().filter((b) => b.tagName !== 'FIGURE');
      if (!all.length) return;
      const k = this.keep();
      if (all.every((b) => b.tagName === 'LI' && this.kindOf(b.parentNode) === kind)) { all.forEach((li) => { if (li.isConnected && li.tagName === 'LI') this.lift(li); }); this.back(k); return; }
      const lists = new Set();
      for (const b of all) {
        if (b.tagName === 'LI') {
          if (this.kindOf(b.parentNode) !== kind) { const el = this.listOf(kind); el.append(...b.parentNode.childNodes); b.parentNode.replaceWith(el); lists.add(el); }
          if (kind !== 'todo') b.removeAttribute('data-done');
          continue;
        }
        const li = document.createElement('li');
        if (b.hasAttribute('data-t')) li.setAttribute('data-t', b.getAttribute('data-t'));
        const parts = b.tagName === 'PRE' ? this.code(b).split('\n').flatMap((t, i) => (i ? [document.createElement('br'), t] : [t])) : b.childNodes;
        li.append(...parts);
        const el = this.listOf(kind);
        el.append(li);
        b.replaceWith(el);
        lists.add(el);
      }
      for (const el of lists) for (const other of [el.previousElementSibling, el.nextElementSibling]) { // two of a kind beside each other are one list
        if (!el.isConnected || !other || !LIST.test(other.tagName) || this.kindOf(other) !== kind) continue;
        if (other === el.previousElementSibling) el.prepend(...other.childNodes); else el.append(...other.childNodes);
        other.remove();
      }
      this.back(k);
    }
    /** One step to the right: under the item above it */
    indent(li) {
      const over = li.previousElementSibling;
      if (!over) return;
      const into = inner(over).at(-1) || over.appendChild(li.parentNode.cloneNode(false));
      into.append(li);
    }
    /** One step to the left; from the first level it becomes a line of text. What follows it stays below it. */
    outdent(li) {
      const list = li.parentNode;
      const over = list.parentNode;
      const rest = [];
      for (let n = li.nextElementSibling; n; n = n.nextElementSibling) rest.push(n);
      if (over.tagName === 'LI') {
        if (rest.length) (inner(li).at(-1) || li.appendChild(list.cloneNode(false))).append(...rest);
        over.after(li);
        if (!list.children.length) list.remove();
        return li;
      }
      const p = document.createElement('p');
      if (li.hasAttribute('data-t')) p.setAttribute('data-t', li.getAttribute('data-t'));
      const subs = inner(li);
      p.append(...[...li.childNodes].filter((c) => !subs.includes(c)));
      if (!p.firstChild) p.append(document.createElement('br'));
      list.after(p);
      p.after(...subs);
      if (rest.length) { const more = list.cloneNode(false); more.append(...rest); (subs.at(-1) || p).after(more); }
      li.remove();
      if (!list.children.length) list.remove();
      return p;
    }
    /** Out of its list altogether */
    lift(li) { let el = li; while (el.tagName === 'LI') el = this.outdent(el); return el; }
    step(out) {
      const all = this.units().filter((b) => b.tagName === 'LI');
      const k = this.keep();
      for (const li of all) if (!all.some((o) => o !== li && o.contains(li))) { if (out) this.outdent(li); else this.indent(li); }
      this.back(k);
    }

    /* Putting things in */
    /** What stands behind the caret in this block, taken out as a block of its own; null when there is nothing */
    split(top, from = this.range()) {
      const x = document.createRange();
      x.setStart(from.endContainer, from.endOffset);
      x.setEnd(top, top.childNodes.length);
      const rest = top.cloneNode(false);
      rest.append(x.extractContents());
      for (let li = rest.querySelector('li'); li && isVoid(li); li = rest.querySelector('li')) li.remove();
      for (const el of rest.querySelectorAll('ul,ol')) if (!el.children.length) el.remove();
      return isVoid(rest) ? null : rest;
    }
    /** Nodes in the line where the caret is, instead of what is selected */
    inline(...nodes) {
      if (!this.range()?.collapsed) { this.do('delete'); this.mend(); }
      this.ensure();
      let b = this.block();
      if (!b || /^(FIGURE|HR)$/.test(b.tagName)) { const p = line(); (b || this.sheet.lastElementChild).after(p); this.caret(p, false); b = p; }
      if (b.tagName === 'PRE') { const box = document.createElement('div'); box.append(...nodes); nodes = [document.createTextNode(box.textContent.replace(/[\u00A0\u200B]/g, ' '))]; }
      const blank = isVoid(b) && !inner(b).length;
      const r = this.range();
      const frag = document.createDocumentFragment();
      frag.append(...nodes);
      const last = frag.lastChild;
      if (!last) return;
      if (blank) { b.replaceChildren(frag); } else r.insertNode(frag);
      const x = document.createRange();
      if (last.nodeType === 3) x.setStart(last, last.length); else x.setStartAfter(last);
      x.collapse(true);
      this.pickRange(x);
    }
    /** A paste: whole lines go between the two halves of the line they land in */
    pour(html) {
      if (!this.range()?.collapsed) { this.do('delete'); this.mend(); }
      this.ensure();
      const box = document.createElement('div');
      box.innerHTML = html;
      const kids = [...box.children];
      if (!kids.length) return;
      const here = this.block();
      const top = here && this.top(here);
      if (kids.length === 1 && kids[0].tagName === 'P') { this.inline(...kids[0].childNodes); return; }
      if (!top || /^(FIGURE|HR)$/.test(top.tagName)) { (top || this.sheet.lastElementChild).after(...kids); this.end(kids.at(-1)); return; }
      if (here.tagName === 'LI' && kids.every((k) => LIST.test(k.tagName))) {
        const items = kids.flatMap((k) => [...k.children]);
        here.after(...items);
        if (isVoid(here)) here.remove();
        this.end(items.at(-1));
        return;
      }
      const rest = this.split(top);
      const blank = isVoid(top);
      if (!blank && kids[0].tagName === 'P' && top.tagName !== 'PRE') here.append(...kids.shift().childNodes);
      top.after(...kids, ...(rest ? [rest] : []));
      if (blank) top.remove();
      const last = kids.at(-1) || here;
      if (rest && last.tagName === 'P' && rest.tagName === 'P') { const letters = last.textContent.length; last.append(...rest.childNodes); rest.remove(); this.put(last, letters); } else this.end(last);
    }
    run(cmd) {
      if (['time', 'shot', 'said', 'chapters', 'mark-moment'].includes(cmd)) { this.on.command(cmd); return; }
      this.focus();
      if (cmd === 'ul' || cmd === 'ol' || cmd === 'todo') this.setList(cmd);
      else if (/^(p|h1|h2|h3|blockquote|pre)$/.test(cmd)) this.setBlock(cmd);
      else if (cmd === 'hr') this.after('<hr><p><br></p>');
      else if (this.block()?.tagName === 'PRE') return; // code has no looks of its own
      else if (cmd === 'mark' || cmd === 'code') this.wrap(cmd);
      else this.do(cmd);
      this.changed();
    }
    /** Marker or code on every line that is selected, or off again */
    wrap(tag) {
      const r = this.range();
      if (!r || r.collapsed) return;
      const parts = this.units().filter((b) => b.tagName !== 'PRE').map((b) => {
        const x = this.own(b);
        if (r.compareBoundaryPoints(Range.START_TO_START, x) > 0) x.setStart(r.startContainer, r.startOffset);
        if (r.compareBoundaryPoints(Range.END_TO_END, x) < 0) x.setEnd(r.endContainer, r.endOffset);
        return x;
      }).filter((x) => x.toString().trim());
      if (!parts.length) return;
      const around = (n) => { const el = (n.nodeType === 1 ? n : n.parentNode).closest(tag); return el && this.sheet.contains(el) ? el : null; };
      const has = parts.map((x) => { const all = [around(x.commonAncestorContainer), ...x.cloneContents().querySelectorAll(tag)].filter(Boolean); return all.length && (around(x.commonAncestorContainer) || x.cloneContents().textContent.trim() === all.map((e) => e.textContent).join('').trim()); });
      const made = [];
      const off = has.every(Boolean);
      const k = this.keep();
      for (const x of parts) {
        if (off) { const over = around(x.commonAncestorContainer); const root = x.commonAncestorContainer; for (const el of over ? [over] : [...root.querySelectorAll(tag)].filter((e) => x.intersectsNode(e))) el.replaceWith(...el.childNodes); continue; }
        const el = document.createElement(tag);
        const inside = x.extractContents();
        inside.querySelectorAll(tag).forEach((e) => e.replaceWith(...e.childNodes));
        if (tag === 'code') el.textContent = inside.textContent; else el.append(inside);
        x.insertNode(el);
        made.push(el);
      }
      if (!made.length) { this.back(k); return; }
      this.sheet.querySelectorAll('b:empty,i:empty,u:empty,s:empty,mark:empty,code:empty,a:empty').forEach((e) => e.remove());
      const all = document.createRange();
      all.setStart(made[0], 0);
      all.setEnd(made.at(-1), made.at(-1).childNodes.length);
      this.pickRange(all);
    }
    /** Puts blocks below the line the caret is in, also in the middle of a list, and leaves the caret in the last of them */
    after(html) {
      this.focus();
      const box = document.createElement('div');
      box.innerHTML = html;
      const nodes = [...box.childNodes];
      let here = this.block() || this.sheet.lastElementChild;
      if (here.tagName === 'LI' && isVoid(here)) here = this.lift(here);
      const top = this.top(here);
      if (here.tagName === 'LI') {
        const x = document.createRange();
        x.setStartAfter(here);
        const rest = this.split(top, x);
        if (rest?.tagName === 'OL') rest.setAttribute('start', (Number(top.getAttribute('start')) || 1) + top.children.length);
        top.after(...nodes, ...(rest ? [rest] : []));
      } else { top.after(...nodes); if (this.bare(top)) top.remove(); }
      const last = nodes.at(-1);
      this.caret(last, false);
      last.scrollIntoView({ block: 'nearest' });
      this.changed();
      return nodes[0];
    }
    time(t) {
      this.focus();
      const chip = document.createElement('span');
      Object.assign(chip, { className: 'ts', contentEditable: 'false', textContent: DN.time(t) });
      chip.dataset.time = Math.floor(t);
      this.inline(chip, document.createTextNode('\u00A0'));
      this.changed();
    }
    picture(src, t) { this.after(`<figure contenteditable="false" data-size="l"${t === undefined ? '' : ` data-t="${Math.floor(t)}"`}><img src="${src}" alt="Video frame"></figure><p><br></p>`); }
    /** A quote; one that goes on from the last one joins it */
    quote(text, t, joins) {
      const q = this.quoted;
      if (joins && q?.isConnected && q.tagName === 'BLOCKQUOTE') { q.append(` ${text}`); this.changed(); return; }
      this.quoted = this.after(`<blockquote data-t="${Math.floor(t)}">${DN.esc(text)}</blockquote><p><br></p>`);
    }
    outline(chapters) { this.after(`${chapters.map((c) => `<h2 data-t="${Math.floor(c.t)}">${DN.esc(c.title)}</h2><p><br></p>`).join('')}`); }

    /* The margin */
    changed(typing) { this.mend(); this.trail(); this.remember(typing); this.draw(); this.tipNow(); this.on.change(); }
    draw() { cancelAnimationFrame(this.frame); this.frame = requestAnimationFrame(() => this.paint()); }
    paint() {
      const base = this.host.getBoundingClientRect().top;
      this.stops = [...this.sheet.querySelectorAll('[data-t]')].map((el) => ({ el, t: Number(el.getAttribute('data-t')) }));
      const first = {}; // how far down the first line of each kind of block stands
      const down = (el) => {
        const kind = el.tagName + (el.parentNode === this.sheet ? '' : el.parentNode.className);
        if (!(kind in first)) { const c = getComputedStyle(el); first[kind] = el.tagName === 'FIGURE' ? 0 : (parseFloat(c.lineHeight) - 18) / 2 + parseFloat(c.paddingTop) || 0; }
        return first[kind];
      };
      const all = DN.shown(this.sheet).map(({ el, t }) => ({ el, t, y: el.getBoundingClientRect().top - base + down(el) })); // read everything first, then write
      const pres = [...this.sheet.querySelectorAll('pre')];
      const spots = pres.map((el) => { const r = el.getBoundingClientRect(); return [r.top - base, r.left - this.host.getBoundingClientRect().left, r.width]; });
      while (this.rail.children.length > all.length) this.rail.lastChild.remove();
      all.forEach(({ el, t, y }, n) => {
        const b = this.rail.children[n] || this.rail.appendChild(Object.assign(document.createElement('button'), { type: 'button' }));
        b.line = el;
        if (b.dataset.t !== String(t)) { b.textContent = DN.time(t); b.title = `Go to ${DN.time(t)}. Right-click to change it.`; b.dataset.t = t; }
        if (b.style.top !== `${y}px`) b.style.top = `${y}px`;
      });
      while (this.codes.children.length > pres.length) this.codes.lastChild.remove();
      pres.forEach((pre, n) => { // the head of a code block: its language, and copy
        let bar = this.codes.children[n];
        if (!bar) { bar = this.codes.appendChild(document.createElement('div')); bar.innerHTML = `<button data-code="lang" aria-haspopup="menu" title="Choose the language"><span></span>${I.chev}</button><button data-code="copy" title="Copy the code">Copy</button>`; }
        bar.pre = pre;
        const { name } = DN.lang(pre);
        const label = bar.querySelector('span');
        if (label.textContent !== name) label.textContent = name;
        const [top, left, width] = spots[n].map((v) => `${v}px`);
        Object.assign(bar.style, { top, left, width });
      });
      DN.colour(pres);
      this.host.classList.toggle('blank', this.empty);
      this.follow(this.last);
      if (this.shot) this.pic(this.shot);
      if (!this.tip.hidden) this.tipNow();
    }
    /** Shows which line belongs to the moment that is playing */
    follow(now) {
      this.last = now;
      let on = null;
      if (now !== undefined && this.stops) for (const s of this.stops) if (s.t <= now + 0.5 && (!on || s.t >= on.t)) on = s;
      if (!on || now - on.t > 90) { this.band.style.opacity = 0; this.lit(); return; }
      const base = this.host.getBoundingClientRect().top;
      const box = on.el.getBoundingClientRect();
      Object.assign(this.band.style, { opacity: 1, top: `${box.top - base}px`, height: `${box.height}px` });
      this.lit(on.t);
    }

    /** The time beside the line that is playing: the last one shown at or before it */
    lit(t = -1) { let on = null; for (const b of this.rail.children) { b.classList.remove('on'); if (Number(b.dataset.t) <= t) on = !on || Number(b.dataset.t) >= Number(on.dataset.t) ? b : on; } on?.classList.add('on'); }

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
    /** Corrects the time of one line */
    times(at) {
      const now = this.on.now();
      this.timebar.innerHTML = `<button data-by="-5" title="Five seconds earlier">-5 s</button><b>${DN.time(this.timed.getAttribute('data-t'))}</b><button data-by="5" title="Five seconds later">+5 s</button>${now === undefined ? '' : `<button data-by="now" title="The moment that is playing">Now, ${DN.time(now)}</button>`}<button data-by="x" title="This line has no time" aria-label="Take the time away">${I.trash}</button>`;
      if (at) { this.focus(); this.place(this.timebar, at, false); }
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
    closePops() { const open = !this.menu.hidden || !this.bubble.hidden || !this.picbar.hidden || !this.timebar.hidden || !this.langs.hidden; this.menu.hidden = true; this.langs.hidden = true; this.bubble.hidden = true; this.timebar.hidden = true; this.bubble.querySelector('form').hidden = true; this.pic(null); return open; }

    within(tag) { const n = this.range()?.startContainer; const el = (n?.nodeType === 1 ? n : n?.parentNode)?.closest(tag); return el && this.sheet.contains(el) ? el : null; }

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
        if (m) { this.eat(m[1].length + len * 2); const el = document.createElement(tag); el.textContent = m[1]; this.inline(el, document.createTextNode('\u200B')); return; }
      }
      const url = text.match(/(?:^|\s)((?:https?:\/\/|www\.)[^\s<>]+\.[^\s<>]*[^\s<>.,;:!?)])([.,;:!?)]*\s)$/);
      if (url && !this.within('a')) {
        this.eat(url[1].length + url[2].length);
        const a = document.createElement('a');
        Object.assign(a, { href: url[1][0] === 'w' ? `https://${url[1]}` : url[1], target: '_blank', rel: 'noopener', textContent: url[1] });
        this.inline(a, document.createTextNode(url[2].replace(/\s$/, '\u00A0')));
        return;
      }
      const slash = text.match(/(?:^|\s)\/([a-z ]{0,16})$/i);
      if (slash) this.openMenu(slash[1].toLowerCase()); else if (this.typed) this.menu.hidden = true;
    }

    wire() {
      const { sheet } = this;
      const stop = (el) => el.addEventListener('pointerdown', (e) => { if (!e.target.closest('input')) e.preventDefault(); }); // keeps the selection
      [this.bubble, this.menu, this.picbar, this.timebar, this.rail, this.codes, this.langs].forEach(stop);
      // The page around us may have an editor of its own (YouTube's comment box), so this setting is only ours while we have the caret
      sheet.addEventListener('focus', () => { this.do('defaultParagraphSeparator', 'p'); this.do('styleWithCSS', false); });
      sheet.addEventListener('blur', () => { this.do('defaultParagraphSeparator', 'div'); });

      sheet.addEventListener('beforeinput', (e) => {
        if (/^history/.test(e.inputType)) { e.preventDefault(); this.undo(e.inputType === 'historyUndo' ? -1 : 1); return; }
        const b = this.block();
        if (/^format/.test(e.inputType) && b?.tagName === 'PRE') { e.preventDefault(); return; }
        if (e.inputType === 'insertText' && b?.tagName === 'PRE' && /^[})\]]$/.test(e.data || '') && this.range().collapsed && this.closes(b, e.data)) { e.preventDefault(); this.changed(true); return; }
        if (e.inputType !== 'insertParagraph' && e.inputType !== 'insertLineBreak') return;
        if (e.inputType === 'insertParagraph' && b?.tagName === 'LI' && isVoid(b) && this.range().collapsed) { e.preventDefault(); const k = this.keep(); this.outdent(b); this.back(k); this.changed(); return; }
        if (b?.tagName === 'PRE') {
          e.preventDefault();
          if (!this.range().collapsed) this.do('delete');
          if (e.inputType === 'insertLineBreak') this.leave(b); else this.codeLine(b);
          this.changed();
          return;
        }
        if (e.inputType === 'insertParagraph' && b && /^(BLOCKQUOTE|H\d)$/.test(b.tagName) && !b.textContent.trim()) { e.preventDefault(); this.turn(b, 'p'); this.changed(); return; }
        if (e.inputType === 'insertParagraph' && b?.tagName === 'BLOCKQUOTE' && this.range().collapsed && this.before().length >= b.textContent.length) { e.preventDefault(); this.leave(b); this.changed(); }
      });
      sheet.addEventListener('input', (e) => {
        if (!e.isComposing) this.mend(); // while a word is being composed the browser must find its text where it left it
        if (e.inputType === 'insertParagraph') {
          // Chrome copies the time and the tick to the new line
          const b = this.block();
          if (b) { b.removeAttribute('data-done'); if (!b.textContent.trim()) { b.removeAttribute('data-t'); if (b.tagName === 'BLOCKQUOTE' || /^H\d$/.test(b.tagName)) this.turn(b, 'p'); } }
        } else if (e.inputType === 'insertText' || e.inputType === 'insertCompositionText') {
          if (!e.isComposing) this.shortcuts();
        } else if (!this.menu.hidden && this.typed) this.shortcuts();
        const b = this.block();
        const now = this.on.now();
        if (b && isVoid(b)) b.removeAttribute('data-t'); // new words in an emptied line belong to a new moment
        if (b && now !== undefined && !b.hasAttribute('data-t') && b.textContent.replace(/\u200B/g, '').trim() && !/^\s*\//.test(b.textContent)) b.setAttribute('data-t', DN.stamp(now));
        this.on.typing?.();
        if (e.isComposing) { this.draw(); this.on.change(); return; }
        this.changed(/^(insertText|insertCompositionText|deleteContentBackward)$/.test(e.inputType));
      });
      sheet.addEventListener('compositionend', () => { this.mend(); this.shortcuts(); this.changed(true); });

      sheet.addEventListener('keydown', (e) => {
        if (!this.menu.hidden) {
          const all = [...this.menu.querySelectorAll('button')];
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); this.pick = (this.pick + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length; all.forEach((b, i) => b.classList.toggle('on', i === this.pick)); all[this.pick].scrollIntoView({ block: 'nearest' }); return; }
          if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); this.choose(all[this.pick].dataset.item); return; }
        }
        if (e.key === 'Escape') { if (this.closePops()) e.stopPropagation(); else sheet.blur(); return; } // the second one gives the keys back to the page
        const ctrl = (e.ctrlKey || e.metaKey) && !e.altKey;
        if (ctrl && (e.code === 'KeyZ' || e.code === 'KeyY')) { e.preventDefault(); this.undo(e.code === 'KeyY' || e.shiftKey ? 1 : -1); return; }
        if (ctrl && !e.shiftKey && e.code === 'KeyA') { e.preventDefault(); const x = document.createRange(); x.setStart(sheet, 0); x.setEnd(sheet, sheet.childNodes.length); this.ensure(); if (!this.empty) this.pickRange(x); return; }
        if (this.shot && !ctrl && this.onPicture(e)) return;
        if (ctrl && e.key === 'Enter') { e.preventDefault(); this.leave(); this.changed(); return; }
        if (ctrl && e.code === 'KeyK') { e.preventDefault(); if (this.range()?.toString().trim()) { this.bubbleNow(); this.bubble.querySelector('[data-cmd=link]').click(); } return; }
        if (ctrl && e.shiftKey && e.code === 'KeyH') { e.preventDefault(); this.run('mark'); return; }
        const b = this.block();
        if (e.key === 'Tab') {
          e.preventDefault();
          if (b?.tagName === 'LI') { this.step(e.shiftKey); this.changed(); } else if (b?.tagName === 'PRE') { this.shift(b, e.shiftKey); this.changed(); }
        }
        if (e.key === 'ArrowUp' && this.top(b) === sheet.firstElementChild && /^(PRE|BLOCKQUOTE)$/.test(b?.tagName) && !/\n/.test(this.before())) { // nothing above it yet: make a line
          e.preventDefault();
          const p = document.createElement('p');
          p.append(document.createElement('br'));
          sheet.prepend(p);
          this.caret(p, false);
          this.changed();
          return;
        }
        if (e.key === 'Backspace' && b && this.range()?.collapsed && !this.before()) {
          if (/^(H\d|BLOCKQUOTE|PRE)$/.test(b.tagName)) { e.preventDefault(); this.turn(b, 'p'); this.changed(); return; }
          if (b.tagName === 'LI') { e.preventDefault(); this.step(true); this.changed(); return; }
          const prev = b.previousElementSibling;
          if (b.parentNode === sheet && /^(FIGURE|HR)$/.test(prev?.tagName)) { e.preventDefault(); prev.remove(); this.changed(); }
        }
      });

      const take = (data) => {
        const file = [...data.files].find((f) => f.type.startsWith('image/'));
        if (file && !data.getData('text/html').includes('<p')) { DN.shrink(file).then((src) => { if (src) this.picture(src); }); return; }
        const text = data.getData('text/plain').replace(/\r\n?/g, '\n');
        const html = data.getData('text/html');
        if (this.block()?.tagName === 'PRE' && this.range()) { this.inline(document.createTextNode(text)); this.changed(); return; }
        if (/^https?:\/\/\S+$/.test(text.trim())) {
          const a = document.createElement('a');
          const picked = this.range()?.toString();
          Object.assign(a, { href: text.trim(), target: '_blank', rel: 'noopener', textContent: picked?.trim() ? picked : text.trim() });
          this.inline(a, ...(picked ? [] : [document.createTextNode('\u00A0')]));
        } else this.pour(DN.clean(html || text.split(/\n\s*\n/).map((p) => `<p>${DN.esc(p).replace(/\n/g, '<br>')}</p>`).join('')));
        this.changed();
      };
      sheet.addEventListener('paste', (e) => { e.preventDefault(); take(e.clipboardData); });
      let mine = false; // text moved about inside the note is the browser's work; what comes from outside is cleaned like a paste
      sheet.addEventListener('dragstart', () => { mine = true; });
      sheet.addEventListener('dragend', () => { mine = false; });
      sheet.addEventListener('drop', (e) => {
        if (mine || !e.dataTransfer) return;
        e.preventDefault();
        const at = document.caretPositionFromPoint?.(e.clientX, e.clientY, { shadowRoots: this.root.host ? [this.root] : [] });
        if (at && sheet.contains(at.offsetNode)) { const x = document.createRange(); x.setStart(at.offsetNode, at.offset); x.collapse(true); this.pickRange(x); }
        sheet.focus({ preventScroll: true });
        take(e.dataTransfer);
      });

      sheet.addEventListener('click', (e) => {
        const chip = e.target.closest('.ts');
        if (chip) { this.on.seek(Number(chip.dataset.time)); return; }
        const a = e.target.closest('a');
        if (a && (e.ctrlKey || e.metaKey)) { window.open(a.href, '_blank', 'noopener'); return; }
        const li = e.target.closest('.todo > li');
        if (li && e.target === li && e.clientX < li.getBoundingClientRect().left + 24) { li.toggleAttribute('data-done'); this.changed(); return; }
        if (e.target === sheet && e.clientY > sheet.lastElementChild.getBoundingClientRect().bottom && !this.range()?.toString()) { // the empty paper below: a fresh line
          if (!this.bare(sheet.lastElementChild)) { const p = document.createElement('p'); p.append(document.createElement('br')); sheet.append(p); }
          this.caret(sheet.lastElementChild, false);
          this.changed();
          return;
        }
        this.pic(e.target.closest('figure'));
      });
      sheet.addEventListener('pointerdown', (e) => { if (!e.target.closest('figure')) this.pic(null); this.dragging = true; this.menu.hidden = true; this.timebar.hidden = true; this.langs.hidden = true; });
      window.addEventListener('pointerup', () => { if (this.dragging) { this.dragging = false; this.bubbleNow(); } });
      document.addEventListener('selectionchange', () => { const r = this.range(); if (!r) return; this.kept = r.cloneRange(); if (!this.dragging) this.bubbleNow(); this.tipNow(); });
      sheet.addEventListener('blur', () => { this.tip.hidden = true; });

      this.rail.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.on.seek(Number(b.dataset.t)); });
      this.codes.addEventListener('click', async (e) => {
        const b = e.target.closest('button');
        const pre = b?.closest('div').pre;
        if (!pre?.isConnected) return;
        if (b.dataset.code === 'lang') { this.pickLang(pre, b); return; }
        try { await navigator.clipboard.writeText(this.code(pre)); b.textContent = 'Copied'; } catch { b.textContent = 'Not copied'; }
        clearTimeout(b.timer);
        b.timer = setTimeout(() => { b.textContent = 'Copy'; }, 1400);
      });
      this.langs.addEventListener('click', (e) => {
        const k = e.target.closest('button')?.dataset.lang;
        if (k === undefined || !this.coding?.isConnected) return;
        if (k) this.coding.setAttribute('data-lang', k); else this.coding.removeAttribute('data-lang');
        this.langs.hidden = true;
        this.changed();
      });
      this.langs.addEventListener('keydown', (e) => {
        const all = [...this.langs.children];
        const i = all.indexOf(this.root.activeElement);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); all[(i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length].focus(); }
        if (e.key === 'Escape') { e.stopPropagation(); this.langs.hidden = true; this.focus(); }
      });
      this.rail.addEventListener('contextmenu', (e) => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); this.timed = b.line; this.times(b.getBoundingClientRect()); });
      this.timebar.addEventListener('click', (e) => {
        const by = e.target.closest('button')?.dataset.by;
        const el = this.timed;
        if (!by || !el?.isConnected) return;
        const t = Number(el.getAttribute('data-t'));
        if (by === 'now') el.setAttribute('data-t', Math.floor(this.on.now())); else if (by === 'x') el.removeAttribute('data-t'); else el.setAttribute('data-t', Math.max(0, t + Number(by)));
        this.changed();
        if (by === 'x' || by === 'now') { this.timebar.hidden = true; return; }
        this.on.seek(Number(el.getAttribute('data-t'))); // hear whether it is the right moment
        this.times();
      });
      this.menu.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.choose(b.dataset.item); });
      this.picbar.addEventListener('click', (e) => {
        const how = e.target.closest('button')?.dataset.pic;
        if (!how || !this.shot) return;
        const f = this.shot;
        if (how === 'x') { this.drop(f); return; } else f.dataset.size = how;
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
    /** Keys while a picture is chosen */
    onPicture(e) {
      const f = this.shot;
      const to = (el, end) => { this.pic(null); this.caret(el, end); };
      const line = () => { const p = document.createElement('p'); p.append(document.createElement('br')); return p; };
      if (e.key === 'Backspace' || e.key === 'Delete') this.drop(f);
      else if (e.key === 'Enter' || e.key === 'ArrowDown') { let next = f.nextElementSibling; if (e.key === 'Enter' ? !this.bare(next) : !next || /^(FIGURE|HR)$/.test(next.tagName)) { next = line(); f.after(next); } to(next, false); this.changed(); }
      else if (e.key === 'ArrowUp') { let prev = f.previousElementSibling; if (!prev || /^(FIGURE|HR)$/.test(prev.tagName)) { prev = line(); f.before(prev); } to(prev, true); this.changed(); }
      else return false;
      e.preventDefault();
      return true;
    }
    drop(f) {
      const near = f.nextElementSibling || f.previousElementSibling;
      this.pic(null);
      f.remove();
      this.sheet.focus({ preventScroll: true });
      if (near?.isConnected && !/^(FIGURE|HR)$/.test(near.tagName)) this.caret(near, false);
      this.changed();
    }
    /** The list of languages, under the name on the code block */
    pickLang(pre, button) {
      const same = this.coding === pre && !this.langs.hidden;
      this.closePops();
      if (same) return;
      this.coding = pre;
      const { key, picked, name } = DN.lang(pre);
      const auto = DN.guess(pre.textContent);
      this.langs.innerHTML = [['', auto ? `Automatic (${DN.LANGS.find(([k]) => k === auto)[1]})` : 'Automatic'], ...DN.LANGS].map(([k, n]) => `<button role="menuitemradio" data-lang="${k}" aria-checked="${k ? picked && k === key : !picked}">${I.tick}<span>${n}</span></button>`).join('');
      this.langs.hidden = false;
      const home = this.host.getBoundingClientRect();
      const r = button.getBoundingClientRect();
      const view = this.host.closest('.scroll, #page, .body')?.getBoundingClientRect() || { top: 0, bottom: innerHeight };
      const tall = this.langs.offsetHeight;
      const up = r.bottom + 4 + tall > Math.min(view.bottom, innerHeight) && r.top - 4 - tall > Math.max(view.top, 0);
      this.langs.style.left = `${r.left - home.left}px`;
      this.langs.style.top = `${(up ? r.top - 4 - tall : r.bottom + 4) - home.top}px`;
      this.langs.setAttribute('aria-label', `Language, now ${name}`);
      this.langs.querySelector('[aria-checked=true]').scrollIntoView({ block: 'nearest' });
    }
    /** Says how to get out, while the caret is in code */
    tipNow() {
      const b = this.block();
      this.tip.hidden = b?.tagName !== 'PRE';
      if (this.tip.hidden) return;
      this.tip.style.top = `${b.getBoundingClientRect().bottom - this.host.getBoundingClientRect().top + 5}px`;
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
