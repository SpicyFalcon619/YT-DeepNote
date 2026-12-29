// panel.js: the window you write in. The page and the side panel both use it; each hands it a "player" to talk to.
(() => {
  const DN = globalThis.DN;
  const I = DN.icons;
  const { esc, time } = DN;
  const CODES = { KeyN: 'notes', KeyB: 'mark-moment', KeyT: 'time', KeyS: 'shot', KeyQ: 'said', KeyJ: 'back', KeyK: 'toggle', KeyL: 'forward' };
  /** The command behind a key press, if there is one */
  DN.hotkey = (e) => (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey ? CODES[e.code] : undefined);

  const HTML = (side) => `
    <section class="panel" ${side ? '' : 'role="dialog"'} aria-label="Notehead">
      <header>
        <span class="logo" title="Notehead">${I.logo}</span>
        <nav role="tablist">
          <button role="tab" data-view="notes">Notes</button><button role="tab" data-view="marks">Marks<i></i></button><button role="tab" data-view="said">Transcript</button><button role="tab" data-view="list" hidden>List<i></i></button>
        </nav>
        <button class="ic" data-do="library" title="All your notes" aria-label="All your notes">${I.library}</button>
        <button class="ic" data-do="menu" title="Save, share and settings" aria-label="Save, share and settings" aria-haspopup="menu">${I.more}</button>
        ${side ? '' : `<button class="ic" data-do="close" title="Close (Alt+N)" aria-label="Close">${I.close}</button>`}
        <div class="share pop" role="menu" hidden>
          <button role="menuitem" data-do="copy">${I.copy}<span>Copy the note</span></button><button role="menuitem" data-do="file">${I.down}<span>Save as Markdown</span></button>
          <button role="menuitem" data-do="notion">${I.notion}<span>Send to Notion</span></button><button role="menuitem" data-do="read">${I.open}<span>Open in the library</span></button><hr>
          ${side ? '' : `<button role="menuitem" data-do="side">${I.side}<span>Move to the side panel</span></button><button role="menuitem" data-do="max">${I.max}<span>Larger window</span></button>`}
          <button role="menuitem" data-do="settings">${I.gear}<span>Settings</span></button>
        </div>
      </header>
      <div class="now"><button class="play" data-do="toggle" aria-label="Play or pause">${I.play}</button><b class="clock">0:00</b>
        <div class="line" role="slider" tabindex="0" aria-label="Position in the video" aria-valuemin="0"><span class="done"></span><span class="ticks"></span></div><b class="long"></b></div>
      <div class="scroll" data-pane="notes"><div class="host"></div></div>
      <div class="scroll" data-pane="marks" hidden></div>
      <div class="scroll" data-pane="said" hidden></div>
      <div class="scroll" data-pane="list" hidden></div>
      <div class="scroll" data-pane="settings" hidden></div>
      <div class="scroll off" data-pane="off" hidden><h2>Open a YouTube video</h2><p>Your notes for it appear here, and the times you write down lead back to the video.</p><button class="solid" data-do="library">See all your notes</button></div>
      <footer>
        <button data-do="mark-moment" title="Mark this moment (Alt+B)">${I.mark}<span>Mark</span></button><button data-do="time" title="Put the time in the text (Alt+T)">${I.clock}<span>Time</span></button>
        <button data-do="shot" title="Put the video frame in the text (Alt+S)">${I.camera}<span>Frame</span></button><button data-do="said" title="Quote what was just said (Alt+Q)">${I.said}<span>Quote</span></button>
        <button class="ic" data-do="insert" title="Insert (type / in the text)" aria-label="Insert">${I.plus}</button><small class="saved" role="status"></small>
      </footer>
      ${side ? '' : ['n', 'e', 's', 'w', 'ne', 'nw', 'se', 'sw'].map((d) => `<i class="grip ${d}" data-grip="${d}"></i>`).join('')}
    </section>
    <div class="toast" role="status" hidden></div>`;

  DN.Panel = class {
    /** root: where to draw (a shadow root or an element). player: see content.js and sidepanel.js. */
    constructor(root, player, side = false) {
      this.player = player;
      this.side = side;
      this.el = document.createElement('div');
      this.el.className = `dn${side ? ' side open' : ''}`;
      this.el.innerHTML = HTML(side);
      root.append(this.el);
      this.$ = (q) => this.el.querySelector(q);
      this.box = this.$('.panel');
      this.state = {};
      this.entry = DN.entry();
      this.view = 'notes';
      this.editor = new DN.Editor(this.$('.host'), {
        canCapture: true,
        now: () => (this.state.ad ? undefined : this.state.time),
        seek: (t) => player.seek(t),
        change: () => this.changed(),
        command: (name) => this.command(name),
        typing: () => this.typing(),
      });
      this.editor.html = '';
      this.wire();
    }
    async start() {
      this.settings = await DN.store.settings();
      this.look();
      DN.store.watch((changes) => {
        const set = Object.keys(DN.DEFAULTS).filter((key) => changes[key]);
        for (const key of set) this.settings[key] = changes[key].newValue ?? DN.DEFAULTS[key];
        if (set.length) this.look();
        const mine = this.id && changes[DN.store.key(this.id)];
        // Written by another tab or the library: take it over unless there is unsaved writing here
        if (mine && !this.dirty && !this.paused && DN.print(mine.newValue) !== this.wrote) this.fill(DN.entry(mine.newValue));
        if (changes.playlists) this.drawList();
      });
      return this;
    }
    get open() { return this.el.classList.contains('open'); }

    /* Look */
    look() {
      const s = this.settings;
      const dark = s.theme === 'auto' ? this.player.dark() : s.theme === 'dark';
      this.el.classList.toggle('dark', dark);
      this.el.classList.toggle('no-times', !s.showTimes);
      this.el.style.setProperty('--accent', s.accentColor);
      this.el.style.setProperty('--on-accent', DN.ink(s.accentColor));
      this.editor.draw();
      this.on?.settings?.(s);
    }
    show(open) {
      if (open === this.open) return;
      this.el.classList.toggle('open', open);
      if (open) { this.place(); this.editor.draw(); } else { this.flush(); this.editor.closePops(); this.$('.share').hidden = true; }
      this.on?.open?.(open);
    }
    place(box = this.settings.box) {
      if (this.side) return;
      const w = innerWidth;
      const h = innerHeight;
      const b = box || this.player.column?.() || { x: w - 418, y: 72, w: 402, h: Math.min(720, h - 96) };
      const s = { w: Math.min(Math.max(320, b.w), w - 16), h: Math.min(Math.max(300, b.h), h - 16) };
      s.x = Math.min(Math.max(8, b.x), w - s.w - 8);
      s.y = Math.min(Math.max(8, b.y), h - s.h - 8);
      this.at = s;
      Object.assign(this.box.style, { left: `${s.x}px`, top: `${s.y}px`, width: `${s.w}px`, height: `${s.h}px` });
    }
    go(view) {
      this.view = view;
      const off = !this.id;
      for (const p of this.el.querySelectorAll('[data-pane]')) p.hidden = p.dataset.pane !== (off && view !== 'settings' ? 'off' : view);
      for (const t of this.el.querySelectorAll('[role=tab]')) t.setAttribute('aria-selected', String(t.dataset.view === view));
      this.el.classList.toggle('idle', off);
      if (view === 'marks') this.drawMarks();
      if (view === 'list') this.drawList();
      if (view === 'said') this.drawSaid();
      if (view === 'settings') this.drawSettings();
      if (view === 'notes') this.editor.draw();
    }
    toast(text, label, act) {
      const t = this.$('.toast');
      clearTimeout(this.toasting);
      t.innerHTML = `<span>${esc(text)}</span>${label ? `<button>${esc(label)}</button>` : ''}`;
      t.hidden = false;
      const r = this.open && this.box.getBoundingClientRect(); // over the notes, not over the video
      t.style.left = r ? `${r.left + r.width / 2}px` : '';
      t.style.maxWidth = r ? `${r.width - 24}px` : '';
      t.style.bottom = r ? `${innerHeight - r.bottom + 60}px` : '';
      const off = () => { t.hidden = true; };
      if (label) t.querySelector('button').onclick = () => { off(); act(); };
      this.toasting = setTimeout(off, label ? 7000 : 3200);
    }

    /* The saved video */
    async load(id) {
      await this.flush();
      this.id = id || null;
      clearTimeout(this.resume); // the next video is not the one that was waiting
      this.held = false;
      this.said = null;
      this.view = this.view === 'settings' ? 'settings' : 'notes';
      if (!id) { this.entry = DN.entry(); this.go(this.view); return; }
      const entry = await DN.store.get(id);
      if (this.id !== id) return;
      this.fill(entry);
      this.go(this.view);
      this.$('[data-pane=notes]').scrollTop = 0;
    }
    fill(entry) {
      this.entry = entry;
      if (this.editor.html !== entry.htmlNotes) this.editor.html = entry.htmlNotes;
      this.drawMarks();
      this.say('');
    }
    say(text) { this.$('.saved').textContent = text; }
    changed(marks) {
      if (!this.id) return;
      this.dirty = true;
      if (marks) this.drawMarks();
      this.say('Saving');
      clearTimeout(this.saving);
      this.saving = setTimeout(() => this.flush(), 600);
    }
    /** Writes what is new. It always belongs to the video it was written for, also when the page has moved on. */
    async flush() {
      clearTimeout(this.saving);
      if (!this.dirty || !this.id) return;
      this.dirty = false;
      const { id, entry } = this;
      entry.htmlNotes = this.editor.empty ? '' : this.editor.html;
      const m = this.state.id === id ? this.state : null;
      if (m?.title) entry.videoData = { id, title: m.title, ...(m.channel ? { channel: m.channel } : {}), ...(m.length ? { length: Math.round(m.length) } : {}) };
      else entry.videoData ||= { id };
      entry.edited = Date.now();
      entry.created ||= entry.edited;
      try {
        if (DN.hasContent(entry)) { this.wrote = DN.print(entry); await DN.store.set(id, entry); } else { this.wrote = undefined; await DN.store.remove(id); }
        if (this.id === id && !this.dirty) this.say('Saved');
      } catch (e) {
        if (this.id === id) this.dirty = true;
        this.say('Not saved');
        this.toast(chrome.runtime?.id ? `Could not save: ${e.message}` : 'Notehead was updated. Copy anything new, then reload this page.');
      }
    }

    /* The video */
    /** state: { id, title, channel, time, length, playing, ad, list } */
    tick(state) {
      const was = this.state;
      this.state = state;
      if (!state.id) return;
      this.$('.clock').textContent = state.ad ? 'Ad' : time(state.time);
      if (state.length !== was.length || state.id !== was.id) { this.$('.long').textContent = state.length ? time(state.length) : ''; this.drawTicks(); }
      if (state.playing !== was.playing) this.$('.play').innerHTML = state.playing ? I.pause : I.play;
      const part = state.length && !state.ad ? Math.min(1, state.time / state.length) : 0;
      this.$('.done').style.transform = `scaleX(${part})`;
      const line = this.$('.line');
      line.setAttribute('aria-valuemax', Math.round(state.length || 0));
      line.setAttribute('aria-valuenow', Math.round(state.time || 0));
      line.setAttribute('aria-valuetext', time(state.time));
      if (this.open && this.view === 'said') this.followSaid();
      if (this.open && this.view === 'notes') this.editor.follow(state.ad ? undefined : state.time);
      const list = state.list;
      if (list?.id !== was.list?.id || list?.videos.length !== was.list?.videos.length || list && state.id !== was.id) this.drawList();
    }
    typing() {
      if (!this.settings.pauseTyping || (!this.state.playing && !this.held)) return;
      if (this.state.playing) { this.held = true; this.player.pause(); }
      clearTimeout(this.resume);
      this.resume = setTimeout(() => { this.held = false; this.player.play(); }, 1800);
    }
    /** Three seconds back while it plays, the exact frame when it stands still */
    moment() { return this.state.playing ? DN.stamp(this.state.time) : Math.floor(this.state.time || 0); }

    async command(name) {
      const { player, editor, state } = this;
      if (name === 'notes') { this.show(!this.open); if (this.open) { this.go('notes'); editor.focus(); } return; }
      if (name === 'toggle') { player.toggle(); return; }
      if (name === 'back' || name === 'forward') { player.seek(Math.max(0, (state.time || 0) + (name === 'back' ? -5 : 5))); return; }
      if (!this.id) return;
      if (state.ad && name !== 'chapters') { this.toast('An ad is playing. Try again when the video is back.'); return; }
      const t = this.moment();
      if (name === 'mark-moment') {
        const heard = await player.said(6);
        const mark = { id: `${Date.now()}`, time: t, name: heard?.text ? heard.text.slice(0, 70).replace(/\s+\S*$/, '') || heard.text.slice(0, 70) : `Mark at ${time(t)}`, color: this.lastKind || DN.KINDS[0][0] };
        this.entry.bookmarks.push(mark);
        this.entry.bookmarks.sort((a, b) => a.time - b.time);
        this.changed(true);
        if (this.open && this.view === 'marks') this.rename(mark.id);
        else this.toast(`Marked ${time(t)}`, 'Name it', () => { this.show(true); this.go('marks'); this.rename(mark.id); });
        return;
      }
      if (!this.open) this.show(true);
      if (this.view !== 'notes') this.go('notes');
      if (name === 'time') editor.time(t);
      if (name === 'shot') {
        const at = state.time;
        const src = await player.shot();
        if (src) editor.picture(src, at); else this.toast('This video does not let its picture be copied.');
      }
      if (name === 'said') {
        const heard = await player.said(8, true);
        if (heard?.text) editor.quote(heard.text, heard.t);
        else if (heard?.off) this.toast('This reads the captions. They are off.', 'Turn them on', () => player.captions());
        else this.toast(heard?.none ? 'This video has neither a transcript nor captions.' : 'Nothing was said just now.');
      }
      if (name === 'chapters') {
        const list = await player.chapters();
        if (list?.length) editor.outline(list); else this.toast('This video has no chapters.');
      }
    }

    /* Marks */
    drawTicks() {
      const { length } = this.state;
      this.$('.ticks').innerHTML = length ? this.entry.bookmarks.filter((b) => b.time <= length).map((b) => `<i style="left:${(b.time / length) * 100}%;background:${DN.KINDS[DN.kind(b.color)][0]}"></i>`).join('') : '';
      this.on?.marks?.(this.entry.bookmarks);
    }
    drawMarks() {
      const all = this.entry.bookmarks;
      this.$('[data-view=marks] i').textContent = all.length || '';
      this.drawTicks();
      const pane = this.$('[data-pane=marks]');
      if (this.view !== 'marks') return;
      const kept = pane.querySelector('input:focus')?.closest('li')?.dataset.id;
      if (kept && all.some((b) => b.id === kept)) return; // a name is being typed
      pane.innerHTML = all.length ? `<ol class="marks">${all.map((b) => `<li data-id="${esc(b.id)}"><button class="t" data-seek="${Number(b.time) || 0}" title="Go to this moment">${time(b.time)}</button>
          <button class="kind" title="${DN.KINDS[DN.kind(b.color)][1]}: change" aria-label="Kind: ${DN.KINDS[DN.kind(b.color)][1]}" style="--c:${DN.KINDS[DN.kind(b.color)][0]}"></button>
          <input value="${esc(b.name)}" aria-label="Name of the mark at ${time(b.time)}" maxlength="200" autocomplete="off" data-1p-ignore data-lpignore="true"><button class="ic x" title="Remove" aria-label="Remove">${I.trash}</button></li>`).join('')}</ol>`
        : '<div class="none"><h2>No marks yet</h2><p>Press <kbd>Alt B</kbd> when something matters. The moment gets a coloured tick on the video, and a name you can change here.</p></div>';
    }
    rename(id) { const f = this.$(`[data-pane=marks] li[data-id="${CSS.escape(id)}"] input`); f?.focus(); f?.select(); }

    /* What is said, line by line */
    async drawSaid() {
      const pane = this.$('[data-pane=said]');
      if (this.said) return;
      const { id } = this;
      this.said = { lines: [], at: -1 };
      pane.innerHTML = '<div class="none"><p>Reading the transcript</p></div>';
      const lines = await this.player.transcript();
      if (this.id !== id) return;
      if (!lines?.length) { this.said = null; pane.innerHTML = '<div class="none"><h2>No transcript</h2><p>YouTube has none for this video, or it is still being made.</p></div>'; return; }
      this.said = { lines, at: -1, last: -9 };
      pane.innerHTML = `<div class="seek">${I.search}<input type="text" placeholder="Find a word" aria-label="Find in the transcript" autocomplete="off" spellcheck="false"><small role="status"></small></div>
        <ol class="said">${lines.map((l, i) => `<li><button class="t" data-seek="${l.t}">${time(l.t)}</button><button class="words" data-seek="${l.t}">${esc(l.text)}</button><button class="ic" data-quote="${i}" title="Quote this in your note" aria-label="Quote this line in your note">${I.quote}</button></li>`).join('')}</ol>`;
      pane.querySelector('input').addEventListener('input', (e) => this.findSaid(e.target.value));
      const still = () => { this.said && (this.said.touched = Date.now()); };
      pane.onwheel = still;
      pane.onpointerdown = still;
      this.followSaid();
    }
    findSaid(text) {
      const q = text.trim().toLowerCase();
      const rows = this.$('ol.said').children;
      let n = 0;
      this.said.lines.forEach((l, i) => {
        const at = q ? l.text.toLowerCase().indexOf(q) : -1;
        rows[i].hidden = !!q && at < 0;
        if (at >= 0) n++;
        rows[i].children[1].innerHTML = at < 0 ? esc(l.text) : `${esc(l.text.slice(0, at))}<mark>${esc(l.text.slice(at, at + q.length))}</mark>${esc(l.text.slice(at + q.length))}`;
      });
      this.$('.seek small').textContent = q ? `${n} ${n === 1 ? 'line' : 'lines'}` : '';
      if (!q) { this.said.at = -1; this.said.touched = 0; this.followSaid(); }
    }
    /** Keeps the line that is spoken in sight, unless you are looking around yourself */
    followSaid() {
      const s = this.said;
      if (!s?.lines.length || this.state.ad) return;
      let i = s.lines.findIndex((l) => l.t > (this.state.time || 0) + 0.3) - 1;
      if (i === -2) i = s.lines.length - 1;
      if (i === s.at) return;
      const rows = this.$('ol.said').children;
      rows[s.at]?.classList.remove('on');
      s.at = i;
      const row = rows[i];
      if (!row) return;
      row.classList.add('on');
      const pane = this.$('[data-pane=said]');
      if (Date.now() - (s.touched || 0) > 5000 && !this.$('.seek input').value) pane.scrollTo({ top: row.offsetTop - pane.clientHeight / 2.6, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches || !s.settled || Math.abs(row.offsetTop - pane.scrollTop) > 1500 ? 'auto' : 'smooth' });
      s.settled = true;
    }

    /* Playlist */
    async drawList() {
      const list = this.state.list;
      const tab = this.$('[data-view=list]');
      tab.hidden = !list;
      if (!list) { if (this.view === 'list') this.go('notes'); return; }
      const done = new Set((await DN.store.playlists())[list.id]?.completed || []);
      const n = list.videos.filter((v) => done.has(v.id)).length;
      tab.querySelector('i').textContent = `${n}/${list.videos.length}`;
      if (this.view !== 'list') return;
      this.$('[data-pane=list]').innerHTML = `<div class="plan"><h2>${esc(list.title)}</h2><p>${n} of ${list.videos.length} watched</p><div class="bar"><span style="transform:scaleX(${list.videos.length ? n / list.videos.length : 0})"></span></div></div>
        <ol class="videos">${list.videos.map((v) => `<li class="${v.id === this.id ? 'on' : ''}"><button class="tick" role="checkbox" aria-checked="${done.has(v.id)}" data-watch="${esc(v.id)}" aria-label="Watched: ${esc(v.title)}">${I.check}</button><button class="name" data-video="${esc(v.id)}">${esc(v.title)}</button></li>`).join('')}</ol>`;
    }

    /* Settings */
    drawSettings() { this.$('[data-pane=settings]').innerHTML = DN.prefs(this.settings, { side: this.side }); }
    set(patch) { Object.assign(this.settings, patch); this.look(); DN.store.saveSettings(patch); }
    connect() { return DN.connect(this.$('[data-pane=settings]'), (patch) => this.set(patch)); }

    /* Share */
    async share(how) {
      await this.flush();
      const { id, entry } = this;
      if (how === 'read') { chrome.runtime.sendMessage({ type: 'OPEN_LIBRARY', id }); return; }
      if (!id || !DN.hasContent(entry)) { this.toast('There is nothing to share yet.'); return; }
      const whole = { ...entry, videoData: entry.videoData || { id, title: this.state.title } };
      try {
        if (how === 'copy') { await DN.copy(id, whole); this.toast('Copied, with working time links.'); }
        if (how === 'file') { DN.download(id, whole); this.toast('Saved to your downloads.'); }
        if (how === 'notion') {
          this.toast('Sending to Notion');
          const r = await DN.notion(id, whole);
          if (r?.need) { this.go('settings'); this.toast('Connect Notion first: three steps, further down.'); this.$('[data-notion]').scrollIntoView({ block: 'center' }); return; }
          if (!r?.ok) throw new Error(r?.error || 'Notion did not answer.');
          entry.notion = { id: r.id, url: r.url };
          if (this.id === id) this.changed(); else await DN.store.set(id, { ...entry });
          this.toast(r.updated ? 'Your Notion page is up to date.' : 'Your note is in Notion.', 'Open', () => window.open(r.url, '_blank', 'noopener'));
        }
      } catch (e) { this.toast(e.message); }
    }

    wire() {
      const { el } = this;
      const menu = this.$('.share');
      el.addEventListener('pointerdown', (e) => {
        if (!e.target.closest('.share, [data-do=menu]')) menu.hidden = true;
        if (e.target.closest('footer button')) e.preventDefault(); // the caret stays in the text
      });
      el.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b || !el.contains(b) || b.closest('.host') || b.closest('.toast')) return;
        const d = b.dataset;
        if (d.view) this.go(d.view);
        else if (d.quote) { const i = Number(d.quote); const l = this.said.lines[i]; this.editor.quote(l.text, l.t, this.said.last === i - 1); this.said.last = i; this.toast('Quoted in your note'); }
        else if (d.seek) this.player.seek(Number(d.seek));
        else if (d.watch) DN.watched(this.state.list.id, d.watch);
        else if (d.video) this.player.go(d.video, this.state.list?.id);
        else if (d.theme) { this.set({ theme: d.theme }); this.drawSettings(); }
        else if (d.accent) { this.set({ accentColor: d.accent }); this.drawSettings(); }
        else if (b.matches('.kind')) this.kinds(b);
        else if (b.matches('.x')) {
          const id = b.closest('li').dataset.id;
          const gone = this.entry.bookmarks.find((m) => m.id === id);
          this.entry.bookmarks = this.entry.bookmarks.filter((m) => m !== gone);
          this.changed(true);
          const video = this.id;
          this.toast('Mark removed', 'Undo', () => { if (this.id !== video) return; this.entry.bookmarks.push(gone); this.entry.bookmarks.sort((a, z) => a.time - z.time); this.changed(true); });
        } else if (d.do) {
          if (d.do === 'menu') menu.hidden = !menu.hidden;
          else {
            menu.hidden = true;
            if (d.do === 'library') chrome.runtime.sendMessage({ type: 'OPEN_LIBRARY' });
            else if (d.do === 'side') this.player.side();
            else if (d.do === 'max') this.larger();
            else if (d.do === 'close') this.show(false);
            else if (d.do === 'settings') this.go(this.view === 'settings' ? 'notes' : 'settings');
            else if (d.do === 'connect') this.connect();
            else if (d.do === 'insert') { if (this.view !== 'notes') this.go('notes'); this.editor.focus(); this.editor.openMenu('', b.getBoundingClientRect()); }
            else if (['copy', 'file', 'notion', 'read'].includes(d.do)) this.share(d.do);
            else this.command(d.do);
          }
        }
      });
      el.addEventListener('input', (e) => {
        const f = e.target;
        const row = f.closest?.('.marks li');
        if (row) { const m = this.entry.bookmarks.find((x) => x.id === row.dataset.id); if (m) { m.name = f.value; this.changed(); } }
      });
      el.addEventListener('change', (e) => { const key = e.target.dataset?.set; if (key) this.set({ [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }); });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.matches?.('.marks input')) e.target.blur();
        if (e.key === 'Escape') { if (!menu.hidden) menu.hidden = true; else if (this.view === 'settings') this.go('notes'); }
        if (e.target.matches?.('.line') && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); this.command(e.key === 'ArrowLeft' ? 'back' : 'forward'); }
      });
      const line = this.$('.line');
      line.addEventListener('pointerdown', (e) => {
        if (!this.state.length || this.state.ad) return;
        const r = line.getBoundingClientRect();
        this.player.seek(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * this.state.length);
      });
      addEventListener('pagehide', () => this.flush());
      document.addEventListener('visibilitychange', () => { if (document.hidden) this.flush(); });
      if (!this.side) this.moves();
    }
    kinds(button) {
      const row = button.closest('li');
      const open = row.querySelector('.kinds');
      this.el.querySelectorAll('.kinds').forEach((k) => k.remove());
      if (open) return;
      const box = document.createElement('div');
      box.className = 'kinds';
      box.innerHTML = DN.KINDS.map(([c, name]) => `<button data-kind="${c}" style="--c:${c}">${name}</button>`).join('');
      box.addEventListener('click', (e) => {
        const c = e.target.closest('button')?.dataset.kind;
        e.stopPropagation();
        const m = this.entry.bookmarks.find((x) => x.id === row.dataset.id);
        if (!c || !m) return;
        m.color = c;
        this.lastKind = c;
        this.changed(true);
      });
      row.append(box);
    }

    /* Moving and sizing */
    larger() {
      const big = this.box.classList.toggle('big');
      const b = this.$('[data-do=max]');
      b.innerHTML = big ? `${I.min}<span>Smaller window</span>` : `${I.max}<span>Larger window</span>`;
      this.editor.draw();
    }
    moves() {
      let from = null;
      this.box.addEventListener('pointerdown', (e) => {
        const grip = e.target.dataset?.grip;
        const head = e.target.closest('header') && !e.target.closest('button, .pop');
        if (e.button || (!grip && !head) || this.box.classList.contains('big')) return;
        e.preventDefault();
        from = { x: e.clientX, y: e.clientY, box: { ...this.at }, grip };
        this.box.setPointerCapture(e.pointerId);
        this.box.classList.add('moving');
      });
      this.box.addEventListener('pointermove', (e) => {
        if (!from) return;
        const dx = e.clientX - from.x;
        const dy = e.clientY - from.y;
        const b = { ...from.box };
        const g = from.grip;
        if (!g) { b.x += dx; b.y += dy; } else {
          if (g.includes('e')) b.w = Math.max(320, b.w + dx);
          if (g.includes('s')) b.h = Math.max(300, b.h + dy);
          if (g.includes('w')) { const w = Math.max(320, b.w - dx); b.x += b.w - w; b.w = w; }
          if (g.includes('n')) { const h = Math.max(300, b.h - dy); b.y += b.h - h; b.h = h; }
        }
        from.moved = true;
        this.place(b);
      });
      const end = () => { if (!from) return; const { moved } = from; from = null; this.box.classList.remove('moving'); if (moved) this.set({ box: this.at }); };
      this.box.addEventListener('pointerup', end);
      this.box.addEventListener('pointercancel', end);
      this.$('header').addEventListener('dblclick', (e) => { if (!e.target.closest('button, .pop')) this.set({ box: null }), this.place(null); });
      addEventListener('resize', () => { if (this.open) this.place(); });
    }
  };

  /** Ticks a playlist video off, or sets it when done is given */
  DN.watched = async (list, video, done) => {
    const all = await DN.store.playlists();
    const one = all[list] || { completed: [] };
    const has = one.completed.includes(video);
    if (done === has) return;
    one.completed = has ? one.completed.filter((v) => v !== video) : [...one.completed, video];
    await DN.store.savePlaylists({ ...all, [list]: one });
  };
})();
