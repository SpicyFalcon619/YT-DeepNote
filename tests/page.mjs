// A stand-in for a YouTube page: the same elements, the same rule against unsafe scripts, and a real video.
import { chromium } from 'playwright-core';
import fs from 'fs';
import os from 'os';
import path from 'path';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const evil = 'Lesson "1" <img src=x onerror="window.HACK=1"> & more';
const movie = fs.readFileSync(new URL('lesson.webm', import.meta.url));
const pageHtml = (id, list, dark) => `<!doctype html><html ${dark ? 'dark' : ''}><head><title>(2) ${esc(evil)} - YouTube</title><style>
body{margin:0;background:${dark ? '#0f0f0f' : '#fff'};color:${dark ? '#eee' : '#111'};font-family:Arial}#mast{height:56px;border-bottom:1px solid #8883}ytd-watch-flexy{display:flex;gap:24px;padding:24px}#primary{flex:1;min-width:0}#secondary{width:402px}#movie_player{position:relative;background:#000;aspect-ratio:16/9}video{width:100%;height:100%}
.ytp-chrome-bottom{position:absolute;left:12px;right:12px;bottom:0}.ytp-progress-bar{position:relative;height:5px;background:#fff5}.ytp-right-controls{display:flex;justify-content:flex-end;height:48px;color:#fff}.ytp-button{width:48px;border:0;background:none;color:#fff}.ytp-caption-window-container{position:absolute;bottom:70px;left:0;right:0;text-align:center}.sg{height:94px;margin-bottom:8px;background:#8882;border-radius:8px}</style></head><body><div id="mast"></div>
<ytd-watch-flexy video-id="${id}"><div id="primary"><div id="movie_player" class="html5-video-player"><video class="html5-main-video" muted></video><div class="ytp-caption-window-container"></div><div class="ytp-chrome-bottom"><div class="ytp-progress-bar"></div><div class="ytp-right-controls"><div class="ytp-right-controls-left"><button class="ytp-button ytp-subtitles-button" aria-pressed="false">CC</button></div></div></div></div>
<ytd-watch-metadata><h1><yt-formatted-string>${esc(evil)}</yt-formatted-string></h1><ytd-channel-name><a>Test Channel</a></ytd-channel-name><div id="description">Intro text<br>0:00 Start<br>0:30 The middle part<br>1:10 The end<ytd-video-description-transcript-section-renderer><button>Show transcript</button></ytd-video-description-transcript-section-renderer></div></ytd-watch-metadata><ytd-engagement-panel-section-list-renderer target-id="PAmodern_transcript_view" visibility="ENGAGEMENT_PANEL_VISIBILITY_HIDDEN" hidden></ytd-engagement-panel-section-list-renderer><textarea id="comment"></textarea></div>
<div id="secondary">${list ? `<ytd-playlist-panel-renderer><div id="header-description"><h3><a>My list</a></h3></div>${['abc12345678', 'def12345678', 'ghi12345678'].map((v) => `<ytd-playlist-panel-video-renderer><a href="/watch?v=${v}&list=PL1"><span id="video-title">${esc(evil)} ${v}</span></a></ytd-playlist-panel-video-renderer>`).join('')}</ytd-playlist-panel-renderer>` : '<div class="sg"></div>'.repeat(6)}</div></ytd-watch-flexy>
<script>window.KEYS=[];document.addEventListener('keydown',e=>KEYS.push(e.key));const v=document.querySelector('video');fetch('/v.webm').then(r=>r.blob()).then(b=>{v.src=URL.createObjectURL(b);v.play()});document.querySelector('.ytp-subtitles-button').onclick=e=>e.currentTarget.setAttribute('aria-pressed','true');
window.script=[['0:00','The slope says which way'],['0:03','is up. Walk the other way.'],['0:06','Small steps near the bottom,'],['0:09','because the slope is small there.'],['0:20','And that is all.']];
document.querySelector('ytd-video-description-transcript-section-renderer button').onclick=()=>{const b=document.querySelector('ytd-engagement-panel-section-list-renderer');b.hidden=false;b.setAttribute('visibility','ENGAGEMENT_PANEL_VISIBILITY_EXPANDED');setTimeout(()=>b.replaceChildren(...script.map(([t,x])=>{const r=document.createElement('transcript-segment-view-model');const a=document.createElement('div');a.className='ytwTranscriptSegmentViewModelTimestamp';a.textContent=t;const c=document.createElement('span');c.className='ytAttributedStringHost';c.textContent=x;r.append(a,c);return r})),200)};
window.caption=(t)=>{const c=document.querySelector('.ytp-caption-window-container');c.replaceChildren(...t.map(x=>{const d=document.createElement('span');d.className='caption-visual-line';d.textContent=x;return d}))}</script></body></html>`;
export async function boot({ dark = true, size = [1366, 768], store } = {}) {
  const full = path.resolve(import.meta.dirname, '..');
  const c = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'ytx-')), {
    ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chromium' }),
    headless: true,
    viewport: { width: size[0], height: size[1] },
    colorScheme: dark ? 'dark' : 'light',
    permissions: ['clipboard-read', 'clipboard-write'],
    args: [`--disable-extensions-except=${full}`, `--load-extension=${full}`, '--autoplay-policy=no-user-gesture-required'],
  });
  await c.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'chrome-extension:') return r.continue();
    if (u.pathname === '/v.webm') return r.fulfill({ contentType: 'video/webm', body: movie });
    if (/youtube\.com$/.test(u.hostname) && /^\/(watch|results|$)/.test(u.pathname))
      return r.fulfill({
        contentType: 'text/html',
        headers: { 'content-security-policy': "require-trusted-types-for 'script'" },
        body: pageHtml(u.searchParams.get('v') || '', u.searchParams.get('list'), dark),
      });
    return r.abort();
  });
  const sw = c.serviceWorkers()[0] || (await c.waitForEvent('serviceworker', { timeout: 15000 }));
  await sw.evaluate((s) => chrome.storage.local.set(s), { met: true, ...store });
  const errors = [];
  const watch = (p, n) => {
    p.on('pageerror', (x) => errors.push(`${n}: ${String(x.stack || x).slice(0, 300)}`));
    p.on('console', (m) => m.type() === 'error' && !/ERR_FAILED|Failed to load|inline event handler/.test(m.text()) && errors.push(`${n}: ${m.text().slice(0, 300)}`));
    p.setDefaultTimeout(6000);
    return p;
  };
  const get = (id) => sw.evaluate(async (k) => (await chrome.storage.local.get(k))[k], id);
  return {
    c,
    sw,
    id: sw.url().split('/')[2],
    errors,
    watch,
    get,
    async open(q = 'v=abc12345678') {
      const p = watch(await c.newPage(), 'page');
      await p.goto(`https://www.youtube.com/watch?${q}`);
      await p.waitForSelector('#notehead', { state: 'attached' });
      await sleep(900);
      return p;
    },
  };
}
let good = 0;
let bad = 0;
export const ok = (name, v, more = '') => {
  if (v) good++;
  else {
    bad++;
    console.log('BAD', name, more);
  }
};
export const pic = (p, name) => (process.env.PICTURES ? p.screenshot({ path: path.join(process.env.PICTURES, `${name}.png`) }) : null);
export const sum = (errors) => {
  console.log(`${good} good, ${bad} bad`);
  if (errors.length) console.log('errors', errors);
  process.exitCode = bad || errors.length ? 1 : 0;
};
