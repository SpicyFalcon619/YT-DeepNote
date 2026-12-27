// content.js: YouTube's side. Reads the player, puts the notes into the page and answers the side panel.
(() => {
  const DN = globalThis.DN;
  const $ = (q, from = document) => from.querySelector(q);
  const sleep = (ms) => new Promise((go) => setTimeout(go, ms));
  const alive = () => !!chrome.runtime?.id; // false after the extension was updated under an open page
  const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

  const videoId = () => new URLSearchParams(location.search).get('v') && location.pathname === '/watch' ? new URLSearchParams(location.search).get('v') : location.pathname.match(/^\/live\/([\w-]{6,})/)?.[1] || null;
  const movie = () => $('#movie_player');
  const video = () => $('#movie_player video.html5-main-video') || $('#movie_player video') || $('video');
  const isAd = () => !!movie()?.classList.contains('ad-showing');

  /* Captions: YouTube shows them line by line and grows a line word by word, so the last lines are kept with their times */
  const heard = [];
  const readCaptions = () => {
    if (isAd()) return;
    const t = video()?.currentTime || 0;
    for (const line of document.querySelectorAll('.ytp-caption-window-container .caption-visual-line')) {
      const now = text(line);
      if (!now) continue;
      const near = heard.slice(-4);
      if (near.some((h) => h.text === now || h.text.startsWith(now))) continue;
      const grown = near.find((h) => now.startsWith(h.text) && t - h.t < 12);
      if (grown) grown.text = now; else heard.push({ t, text: now });
    }
    if (heard.length > 200) heard.splice(0, 100);
  };

  const list = () => {
    const id = new URLSearchParams(location.search).get('list');
    const panel = id && [...document.querySelectorAll('ytd-playlist-panel-renderer')].find((p) => $('ytd-playlist-panel-video-renderer', p));
    if (!panel) return null;
    const videos = [...panel.querySelectorAll('ytd-playlist-panel-video-renderer')].map((v) => ({ id: new URL($('a[href*="v="]', v)?.href || location.href).searchParams.get('v'), title: text($('#video-title', v)) })).filter((v, i, all) => v.id && all.findIndex((x) => x.id === v.id) === i);
    return videos.length ? { id, title: text($('#header-description h3 a, .title', panel)) || 'Playlist', videos } : null;
  };

  /* What the panel may ask the page to do. The side panel asks for the same things through a port. */
  const player = {
    state() {
      const v = video();
      const id = videoId();
      const about = $('ytd-watch-flexy')?.getAttribute('video-id'); // the page's text follows a moment after the address
      const right = !about || about === id;
      return {
        id, ad: isAd(), time: v?.currentTime || 0, length: Number.isFinite(v?.duration) ? v.duration : 0, playing: !!v && !v.paused && !v.ended,
        title: right ? text($('ytd-watch-metadata h1 yt-formatted-string, h1.title yt-formatted-string')) || document.title.replace(/^\(\d+\)\s*/, '').replace(/ - YouTube$/, '') : '',
        channel: right ? text($('ytd-watch-metadata ytd-channel-name a, #owner ytd-channel-name a')) : '',
        list: list(),
      };
    },
    seek(t) { const v = video(); if (v && !isAd()) { v.currentTime = t; beat(); } },
    toggle() { const v = video(); if (v?.paused) player.play(); else v?.pause(); },
    play() { video()?.play()?.catch(() => {}); },
    pause() { video()?.pause(); },
    shot() { const v = video(); return v ? DN.shrink(v) : null; },
    async said(back) {
      readCaptions();
      const button = $('.ytp-subtitles-button');
      const now = video()?.currentTime || 0;
      const lines = heard.filter((h) => h.t >= now - back && h.t <= now + 0.5);
      if (lines.length) return { text: lines.map((h) => h.text).join(' '), t: lines[0].t };
      if (!button || button.offsetParent === null || button.getAttribute('aria-disabled') === 'true') return { none: true };
      return button.getAttribute('aria-pressed') === 'true' ? null : { off: true };
    },
    captions() { $('.ytp-subtitles-button')?.click(); },
    async chapters() {
      const out = [...document.querySelectorAll('ytd-macro-markers-list-item-renderer')].map((c) => ({ t: DN.seconds(text($('#time', c)) || 'x'), title: text($('.macro-markers, h3, h4', c)) })).filter((c) => c.title && Number.isFinite(c.t));
      const one = out.filter((c, i) => out.findIndex((x) => x.t === c.t) === i);
      if (one.length > 1) return one.sort((a, b) => a.t - b.t);
      const words = $('ytd-watch-metadata #description, #description')?.innerText || '';
      const found = [...words.matchAll(/^\W*((?:\d{1,2}:)?\d{1,2}:\d{2})\W+(.{2,120}?)\s*$/gm)].map((m) => ({ t: DN.seconds(m[1]), title: m[2] }));
      return found.length > 1 ? found : [];
    },
    go(id, listId) { const link = [...document.querySelectorAll('ytd-playlist-panel-video-renderer a[href*="v="]')].find((a) => new URL(a.href).searchParams.get('v') === id); if (link) link.click(); else location.href = `/watch?v=${encodeURIComponent(id)}${listId ? `&list=${encodeURIComponent(listId)}` : ''}`; },
    side() { chrome.runtime.sendMessage({ type: 'OPEN_SIDE_PANEL' }); },
    dark: () => document.documentElement.hasAttribute('dark'),
    /** The column beside the video: the notes cover suggestions, not the video */
    column() {
      const r = $('ytd-watch-flexy:not([theater]) #secondary')?.getBoundingClientRect();
      const v = movie()?.getBoundingClientRect();
      if (!r || !v || r.width < 300 || r.left < v.right - 4) return null;
      const y = Math.max(72, Math.min(v.top, 120));
      return { x: r.left, y, w: r.width - 8, h: Math.min(760, innerHeight - y - 16) };
    },
  };

  let panel = null;
  let host = null;
  let side = null; // the port of an open side panel
  let last = null;
  let seen = 0;

  /** Brings everything up to date with the player; runs four times a second and after a jump */
  function beat() {
    if (!panel) return;
    const s = player.state();
    if (s.id !== last) { last = s.id; heard.length = 0; if (!side) panel.load(s.id); if (!s.id) panel.show(false); }
    panel.tick(s);
    side?.postMessage({ state: s, dark: player.dark() });
    if (Date.now() - seen > 1000) { seen = Date.now(); furniture(); if (s.list && s.length && !s.ad && s.time / s.length > 0.9) DN.watched(s.list.id, s.id, true); }
  }

  /* Buttons in the player and ticks on its progress bar */
  function furniture() {
    if (!videoId()) return;
    const bar = $('#movie_player .ytp-right-controls');
    if (bar && !$('.dn-open')) {
      const make = (cls, label, icon, command) => {
        const b = document.createElement('button');
        b.className = `ytp-button ${cls}`;
        b.title = label;
        b.setAttribute('aria-label', label);
        b.innerHTML = `<span style="position:relative;display:grid;place-items:center;width:100%;height:100%">${icon}</span>`;
        b.addEventListener('click', (e) => { e.stopPropagation(); act(command); b.blur(); });
        return b;
      };
      const into = $('.ytp-right-controls-left', bar) || bar;
      into.prepend(make('dn-open', 'Notes (Alt+N)', DN.icons.logo.replace(/width="22" height="22"/, 'width="24" height="24"').replace('var(--accent)', '#ff3b3b'), 'notes'), make('dn-mark', 'Mark this moment (Alt+B)', DN.icons.mark.replace(/width="18" height="18"/, 'width="24" height="24"'), 'mark-moment'));
    }
    ticks();
  }
  let drawn = '';
  function ticks(marks = panel.entry.bookmarks) {
    const bar = $('#movie_player .ytp-progress-bar');
    const length = video()?.duration;
    if (!bar) return;
    const show = !isAd() && Number.isFinite(length) ? marks.filter((m) => m.time <= length) : [];
    const key = JSON.stringify([length, show]);
    if (key === drawn && $('.dn-ticks', bar) || !show.length && !$('.dn-ticks', bar)) return;
    drawn = key;
    $('.dn-ticks', bar)?.remove();
    const box = document.createElement('div');
    box.className = 'dn-ticks';
    box.style.cssText = 'position:absolute;inset:0;z-index:45;pointer-events:none';
    for (const m of show) {
      const i = document.createElement('i');
      i.title = `${DN.time(m.time)}  ${m.name}`;
      i.style.cssText = `position:absolute;left:${(m.time / length) * 100}%;bottom:-1px;width:4px;height:9px;margin-left:-2px;border-radius:2px;background:${DN.KINDS[DN.kind(m.color)][0]};box-shadow:0 0 0 1px rgba(0,0,0,.6);pointer-events:auto;cursor:pointer`;
      i.addEventListener('mousedown', (e) => { e.stopPropagation(); e.preventDefault(); player.seek(m.time); });
      i.addEventListener('click', (e) => e.stopPropagation());
      box.append(i);
    }
    bar.append(box);
  }

  function act(command) {
    if (!alive()) { panel?.toast('YT DeepNote was updated. Reload this page to go on.'); return; }
    if (side) { side.postMessage({ command }); return; }
    panel?.command(command);
  }

  /* In full screen the browser shows only what is inside the full-screen element */
  function screen() {
    const full = document.fullscreenElement;
    const home = full && !full.contains(document.body) ? full : document.body;
    if (host.parentNode !== home) home.append(host);
    if (full && panel.settings.hideInFullscreen && panel.open) { panel.away = true; panel.show(false); } else if (!full && panel.away) { panel.away = false; if (!side) panel.show(true); }
    panel.$('.toast').hidden = true;
    if (panel.open) setTimeout(() => panel.place(), 300);
  }

  function connect(port) {
    if (port.name !== 'dn-side') return;
    side = port;
    const was = panel.open;
    panel.flush().then(() => port.postMessage({ ready: true, state: player.state(), dark: player.dark() }));
    panel.paused = true;
    panel.show(false);
    port.onMessage.addListener(async ({ ask, what, args = [] }) => {
      if (!['seek', 'toggle', 'play', 'pause', 'shot', 'said', 'captions', 'chapters', 'go'].includes(what)) return;
      const value = await player[what](...args);
      if (ask) port.postMessage({ answer: ask, value });
    });
    port.onDisconnect.addListener(async () => {
      if (side !== port) return;
      side = null;
      panel.paused = false;
      await panel.load(videoId());
      if (was) panel.show(true);
    });
  }

  async function start() {
    const css = await (await fetch(chrome.runtime.getURL('panel.css'))).text();
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    host = document.createElement('div');
    host.id = 'yt-deepnote';
    host.style.cssText = 'all:initial;position:fixed;left:0;top:0;width:0;height:0;z-index:2300';
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.adoptedStyleSheets = [sheet];
    // YouTube listens for single letters (k, m, f, digits) on the page; what is typed here is not meant for it
    for (const type of ['keydown', 'keypress', 'keyup', 'paste', 'copy', 'cut']) host.addEventListener(type, (e) => e.stopPropagation());
    document.body.append(host);
    panel = await new DN.Panel(shadow, player).start();
    panel.on = { marks: ticks };
    chrome.runtime.onConnect.addListener(connect);
    chrome.runtime.onMessage.addListener((m) => { if (m.type === 'DN_DO') act(m.command); });

    addEventListener('keydown', (e) => {
      const command = DN.hotkey(e);
      if (!command || !videoId()) return;
      const at = e.composedPath()[0];
      if (at !== document.body && !e.composedPath().includes(host) && (at.isContentEditable || /^(INPUT|TEXTAREA)$/.test(at.tagName))) return; // a comment is being written
      e.preventDefault();
      e.stopImmediatePropagation();
      act(command);
    }, true);
    document.addEventListener('fullscreenchange', screen);
    new MutationObserver(() => { if (panel.settings.theme === 'auto') panel.look(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['dark'] });
    new MutationObserver((all) => { if (all.some((m) => (m.target.nodeType === 1 ? m.target : m.target.parentElement)?.closest?.('.ytp-caption-window-container'))) readCaptions(); }).observe(document.body, { subtree: true, childList: true, characterData: true });
    document.addEventListener('yt-navigate-finish', beat);
    const timer = setInterval(() => { if (alive()) beat(); else clearInterval(timer); }, 250);
    beat();

    // The first time only: open by itself, so nobody has to look for it
    const { met } = await chrome.storage.local.get('met');
    if (!met && videoId()) { await sleep(1200); panel.show(true); chrome.storage.local.set({ met: true }); }
  }
  start();
})();
