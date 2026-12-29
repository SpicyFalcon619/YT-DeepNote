// Notion (with a stand-in for its server), the library, playlists, two tabs and the side panel.
import fs from 'fs';
import { boot, sleep, ok, sum, evil, pic } from './page.mjs';
const jpg = 'data:image/png;base64,' + fs.readFileSync(new URL('../icons/icon128.png', import.meta.url)).toString('base64');
const rich = `<h1 data-t="12">Backpropagation</h1><p data-t="15">The <b>chain rule</b>, applied <mark>backwards</mark>. See <a href="https://example.com/a_b">notes</a> and 2 * 3 * 4.</p><ul class="todo"><li data-t="40" data-done="">Read chapter 6</li><li data-t="41">Do it by hand</li></ul><figure data-t="66" data-size="l"><img src="${jpg}" alt="Video frame"></figure><blockquote data-t="80">the gradient flows back</blockquote><ol><li data-t="95">forward<ul><li>inner</li></ul></li><li>backward</li></ol><pre data-t="110">for x in y:\n  go(x)</pre><p>End <span class="ts" data-time="119">1:59</span></p>`;
const E = (title, ch, edited, html, marks = []) => ({ bookmarks: marks, htmlNotes: html, edited, created: edited, videoData: { id: 'x', title, channel: ch, length: 754 } });
const D = 1798300000000;
const store = {
  yt_data_abc12345678: E('Neural networks, part 3: backpropagation', 'Quiet Maths', D, rich, [
    { id: '1', time: 65, name: 'Chain rule', color: '#f1c40f' },
    { id: '2', time: 100, name: 'Why it is fast', color: '#2ecc71' },
  ]),
  yt_data_def12345678: E(evil, 'Evil', D - 9e7, `<p>plain <img src=x onerror="window.HACK=1"></p><script>window.HACK=1</script>`),
  yt_data_ghi12345678: E('SQL joins explained', 'Data Desk', D - 2e8, '<h2>Inner join</h2><p>Only rows that match on both sides.</p>'),
  yt_data_empty: { bookmarks: [], htmlNotes: '<p class="block"><br></p>' },
  yt_data_beta: { bookmarks: [], notes: 'first beta\n\nplain text' },
};
const b = await boot({ store });
const get = b.get;
const step = async (name, f) => {
  try {
    await f();
  } catch (e) {
    ok(name, false, e.message.slice(0, 300));
  }
};
// Notion, with a stand-in for its server
const n = await b.sw.evaluate(
  async ({ jpg }) => {
    const calls = [];
    let busy = 1;
    const real = globalThis.fetch;
    let fail = null;
    globalThis.fetch = async (u, o = {}) => {
      if (u.startsWith('data:')) return real(u);
      const path = u.split('/v1/')[1];
      const body = o.body instanceof FormData ? { file: o.body.get('file').size } : o.body ? JSON.parse(o.body) : null;
      calls.push([o.method, path, body, o.headers['Notion-Version'], o.headers['Content-Type']]);
      const say = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'Retry-After': '0.01' } });
      if (fail && path.includes(fail)) return say({ code: 'validation_error', message: 'bad block' }, 400);
      if (busy-- > 0) return say({ code: 'rate_limited' }, 429);
      if (o.headers.Authorization !== 'Bearer good') return say({ code: 'unauthorized', message: 'x' }, 401);
      if (path.startsWith('databases/')) return say({ title: [{ plain_text: 'Study' }], data_sources: [{ id: 'ds1' }] });
      if (path.startsWith('data_sources/')) return say({ properties: { Topic: { type: 'title' }, Link: { type: 'url' } } });
      if (path === 'file_uploads') return say({ id: 'up1' });
      if (path === 'pages') return say({ id: 'pg1', url: 'https://notion.so/pg1' });
      return say({ id: 'k' });
    };
    const block = (i) => ({ object: 'block', type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: 'line ' + i } }] } });
    const r = await sync({
      token: 'good',
      database: 'd',
      title: 'T',
      url: 'https://y',
      blocks: [{ picture: jpg, time: '1:06' }, ...Array.from({ length: 230 }, (_, i) => block(i))],
      old: 'oldpage',
    });
    const sent = calls.splice(0);
    fail = 'blocks/';
    const e = await sync({ token: 'good', database: 'd', title: 'T', url: 'u', blocks: Array.from({ length: 150 }, (_, i) => block(i)) }).catch((x) => x.message);
    const after = calls.splice(0).map((c) => c.slice(0, 3));
    fail = null;
    const w = await sync({ token: 'wrong', database: 'd', title: 'T', url: 'u', blocks: [] }).catch((x) => x.message);
    globalThis.fetch = real;
    return { r, sent: sent.map(([m, p, x, v, t]) => [m, p, x?.children?.length ?? x, v, t]), page: sent.find((c) => c[1] === 'pages')[2], e, trashed: after.at(-1), w };
  },
  { jpg },
);
ok('notion result', n.r.ok && n.r.updated && n.r.id === 'pg1', JSON.stringify(n.r));
const appended = n.sent.filter((s) => s[1] === 'blocks/pg1/children').map((s) => s[2]);
ok('all 232 blocks', n.page.children.length + appended.reduce((a, x) => a + x, 0) === 232 && Math.max(...appended) <= 100, JSON.stringify(appended));
ok('columns found', n.page.properties.Topic && n.page.properties.Link.url === 'https://y' && n.page.parent.data_source_id === 'ds1');
ok('upload', n.sent.some((s) => s[1] === 'file_uploads/up1/send' && s[2].file > 1000 && !s[4]) && n.page.children[1].image.file_upload.id === 'up1');
ok('old page to the trash', n.sent.at(-1)[1] === 'pages/oldpage');
ok('half page removed', n.e === 'bad block' && n.trashed[1] === 'pages/pg1' && n.trashed[2].in_trash === true, JSON.stringify([n.e, n.trashed]));
ok('wrong key said', /does not accept/.test(n.w));
// The library
const h = b.watch(await b.c.newPage(), 'home');
await h.goto(`chrome-extension://${b.id}/home.html`);
await sleep(700);
await pic(h, 'lib');
const dl = async (f) => {
  const [d] = await Promise.all([h.waitForEvent('download'), f()]);
  return [d.suggestedFilename(), fs.readFileSync(await d.path())];
};
await step('list', async () => {
  ok('four videos', (await h.locator('#list [data-id]').count()) === 4, await h.locator('#list').innerText());
  ok('newest first', /Neural/.test(await h.locator('#list [data-id]').first().innerText()));
  await h.keyboard.press('/');
  await h.keyboard.type('chain');
  await sleep(200);
  ok('search', (await h.locator('#list [data-id]').count()) === 1 && (await h.locator('#list mark').count()) >= 1);
  await h.fill('#q', '');
  await h.click('#sort');
  ok('sort opens our own list', await h.locator('#orders').isVisible() && !(await h.locator('select').count()) && (await h.locator('#orders span').first().evaluate((e) => getComputedStyle(e).backgroundColor)) === 'rgba(0, 0, 0, 0)');
  await pic(h, 'sort');
  await h.keyboard.press('Escape');
  await h.locator('#sort').focus();
  await h.keyboard.press('ArrowDown');
  await h.keyboard.press('ArrowDown');
  await h.keyboard.press('Enter');
  ok('sorted by title with the keyboard', (await h.locator('#sort').innerText()).trim() === 'Title' && !(await h.locator('#orders').isVisible()));
  await sleep(100);
  await h.locator('#list button', { hasText: 'plain text' }).click();
  ok('first beta note', (await h.locator('.sheet').innerText()).includes('first beta'));
});
await step('markdown', async () => {
  await h.locator('#list button', { hasText: 'Neural' }).click();
  await sleep(200);
  const [name, z] = await dl(() => h.locator('[data-act=file]').click());
  ok('note and picture in the zip', z.includes('images/01.png') && z.includes('backpropagation.md'));
  ok('zip name', name === 'Neural networks, part 3 backpropagation.zip', name);
});
await step('copy', async () => {
  await h.locator('[data-act=copy]').click();
  await sleep(300);
  const t = await h.evaluate(() => navigator.clipboard.readText());
  ok('copy', /\*\*chain rule\*\*/.test(t) && /- \[x\]/.test(t) && /watch\?v=abc12345678&t=12s/.test(t), t);
});
await step('edit', async () => {
  await h.locator('.sheet h1').click();
  await h.keyboard.press('End');
  await h.keyboard.type(' in short');
  await sleep(900);
  ok('edited', /in short/.test((await get('yt_data_abc12345678')).htmlNotes));
  ok('list follows', (await h.locator('#list [aria-current]').count()) === 1);
});
await step('writing goes on after it was saved', async () => {
  await h.keyboard.type(' and');
  await sleep(1000);
  await h.keyboard.type(' sweet');
  await sleep(900);
  ok('caret stays', /in short and sweet/.test((await get('yt_data_abc12345678')).htmlNotes), (await get('yt_data_abc12345678')).htmlNotes.slice(0, 120));
});
await step('pad', async () => {
  await h.click('#brand');
  const t = await h.locator('#last').innerText();
  ok('last lines on the pad', /Neural networks/.test(t) && /for x in y|End/.test(t), t);
  ok('from the last moment', /Go on from 1:50/.test(t) && /t=110s/.test(await h.locator('#last .screen').getAttribute('href')), t);
  await h.locator('#last [data-open]').click();
  ok('pad opens the note', (await h.locator('.sheet').innerText()).includes('in short'));
});
await step('marks', async () => {
  await h.click('[data-go=marks]');
  ok('all marks', (await h.locator('.row-of').count()) === 2);
  await h.click('[data-kind=Question]');
  ok('one kind', (await h.locator('.row-of').count()) === 1 && /t=65s/.test(await h.locator('.row-of').getAttribute('href')));
  await h.click('[data-kind-all]');
  await h.fill('#q', 'fast');
  ok('search in marks', (await h.locator('.row-of').count()) === 1);
});
await step('to do', async () => {
  await h.click('[data-go=todo]');
  ok('open ones only', (await h.locator('.job').count()) === 1 && /by hand/.test(await h.locator('.job').innerText()));
  await h.locator('.job button').click();
  await sleep(200);
  ok('ticked in the note', ((await get('yt_data_abc12345678')).htmlNotes.match(/data-done/g) || []).length === 2 && (await h.locator('.job [aria-checked=true]').count()) === 1);
  await h.locator('.job button').click();
  await sleep(200);
  ok('and back', ((await get('yt_data_abc12345678')).htmlNotes.match(/data-done/g) || []).length === 1);
});
await step('settings here too', async () => {
  await h.click('#gear');
  await h.click('[data-theme=light]');
  await sleep(200);
  ok('theme kept', (await get('theme')) === 'light' && !(await h.locator('#lib').evaluate((e) => e.classList.contains('dark'))));
  await h.click('[data-theme=auto]');
});
await step('a link opens the video with notes', async () => {
  await h.click('#brand');
  await h.fill('#q', 'https://youtu.be/new12345678?si=x');
  const [v] = await Promise.all([b.c.waitForEvent('page'), h.locator('[data-new]').click()]);
  await v.waitForSelector('#notehead', { state: 'attached' });
  await sleep(2600);
  ok('right video', /v=new12345678/.test(v.url()));
  ok('notes open', await v.locator('.panel').isVisible());
  await v.close();
  await h.fill('#q', '');
  await h.locator('#list button', { hasText: 'Neural' }).click();
});
let backup;
await step('all', async () => {
  await h.click('#more');
  const [n1] = await dl(() => h.locator('[data-all=zip]').click());
  ok('all zip', /^Notehead .*zip$/.test(n1));
  await h.click('#more');
  const [, j] = await dl(() => h.locator('[data-all=backup]').click());
  backup = j;
  ok('backup', Object.keys(JSON.parse(j).notes).length === 4);
});
await step('delete', async () => {
  await h.locator('[data-act=remove]').click();
  await sleep(300);
  ok('deleted', !(await get('yt_data_abc12345678')));
  await h.locator('#toast .act').click();
  await sleep(300);
  ok('undo', !!(await get('yt_data_abc12345678')) && /in short/.test(await h.locator('.sheet').innerText()));
  await b.sw.evaluate(() => chrome.storage.local.remove('yt_data_ghi12345678'));
  await sleep(300);
  ok('list follows removal', (await h.locator('#list [data-id]').count()) === 3);
  await h.setInputFiles('#file', { name: 'b.json', mimeType: 'application/json', buffer: backup });
  await sleep(500);
  ok('restored', !!(await get('yt_data_ghi12345678')) && /1 note restored/.test(await h.locator('#toast').innerText()), await h.locator('#toast').innerText());
  await h.setInputFiles('#file', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from('{"x":1}') });
  await sleep(200);
  ok('wrong file said', /not a Notehead backup/.test(await h.locator('#toast').innerText()));
});
await h.setViewportSize({ width: 420, height: 800 });
await h
  .locator('#back')
  .click()
  .catch(() => {});
await sleep(200);
await pic(h, 'lib-s');
await h.setViewportSize({ width: 1366, height: 768 });
await h.locator('#list button', { hasText: 'Neural' }).click();
await h.emulateMedia({ media: 'print' });
await sleep(300);
await pic(h, 'print');
ok('library clean', !(await h.evaluate(() => window.HACK)));
await h.emulateMedia({ media: 'screen' });
await step('first visit', async () => {
  const kept = await b.sw.evaluate(async () => { const all = await chrome.storage.local.get(null); await chrome.storage.local.remove(Object.keys(all).filter((k) => k.startsWith('yt_data_'))); return all; });
  await sleep(300);
  await h.click('#brand');
  ok('says how to begin', /remember when you wrote them/.test(await h.locator('#start').innerText()));
  await h.fill('#start input', 'hello');
  await h.locator('#start form button').click();
  ok('wrong link said', /not the link/.test(await h.locator('.wrong').innerText()));
  await b.sw.evaluate((all) => chrome.storage.local.set(all), kept);
  await sleep(400);
  ok('notes come back', (await h.locator('#list [data-id]').count()) === 4);
});
// Playlist, side panel, two tabs
const p = await b.open('v=abc12345678&list=PL1');
const sheet = p.locator('.sheet');
await step('playlist', async () => {
  await p.locator('.dn-open').click();
  await p.locator('[data-view=list]').click();
  await sleep(300);
  ok('three videos', (await p.locator('.videos li').count()) === 3 && (await p.locator('.plan').innerText()).includes('My list'));
  await p.locator('.videos .tick').nth(1).click();
  await sleep(300);
  ok('ticked', (await get('playlists')).PL1.completed.join() === 'def12345678' && (await p.locator('[data-view=list] i').innerText()) === '1/3');
  await p.evaluate(() => {
    document.querySelector('video').currentTime = 110;
  });
  await sleep(1500);
  ok('done by itself at 90%', (await get('playlists')).PL1.completed.includes('abc12345678'));
  await pic(p, 'list');
  await p.locator('[data-view=notes]').click();
});
await step('two tabs', async () => {
  const q = await b.open('v=abc12345678');
  await q.keyboard.press('Alt+KeyN');
  await sleep(300);
  await q.locator('.sheet h1').click();
  await q.keyboard.press('End');
  await q.keyboard.type(' XY');
  await sleep(1000);
  ok('other tab follows', /XY/.test(await sheet.innerText()));
  await q.close();
});
await step('side panel', async () => {
  await p.bringToFront();
  const s = b.watch(await b.c.newPage(), 'side');
  await s.setViewportSize({ width: 380, height: 760 });
  await s.addInitScript(() => {
    const q = chrome.tabs.query.bind(chrome.tabs);
    chrome.tabs.query = async (o) => (o.currentWindow ? (await q({})).filter((t) => /watch/.test(t.url || '')).slice(0, 1) : q(o));
  });
  await s.goto(`chrome-extension://${b.id}/sidepanel.html`);
  await sleep(1200);
  ok('side shows the note', /Backpropagation/.test(await s.locator('.sheet').innerText()));
  ok('page panel away', !(await p.locator('.panel').isVisible()));
  await s.locator('.rail button').first().click();
  await sleep(400);
  ok('side seeks', Math.abs((await p.evaluate(() => document.querySelector('video').currentTime)) - 12) < 2);
  await s.locator('footer [data-do=shot]').click();
  await sleep(900);
  ok('side frame', (await s.locator('.sheet figure').count()) === 2);
  await p.evaluate(() => document.activeElement?.blur());
  await b.sw.evaluate(async () => {
    const [t] = (await chrome.tabs.query({})).filter((x) => /watch/.test(x.url || ''));
    await chrome.tabs.sendMessage(t.id, { type: 'DN_DO', command: 'mark-moment' });
  });
  await sleep(1000);
  ok('key goes to the side', (await get('yt_data_abc12345678')).bookmarks.length === 3);
  await pic(s, 'side');
  await s.close();
  await sleep(700);
  ok('back in the page', (await p.locator('.panel').isVisible()) && (await sheet.locator('figure').count()) === 2);
});
await step('share', async () => {
  await p.locator('[data-do=menu]').click();
  await pic(p, 'share');
  await p.locator('[data-do=notion]').click();
  await sleep(400);
  ok('asks to connect', /Connect Notion/.test(await p.locator('.toast').innerText()));
  await p.fill('[data-notion=notionToken]', 'x');
  await p.fill('[data-notion=notionDbId]', 'https://www.notion.so/me/Study-0123456789abcdef0123456789abcdef?v=fedcba98765432100123456789abcdef');
  await p.locator('[data-do=connect]').click();
  await p.locator('.says', { hasText: 'reached' }).waitFor({ timeout: 6000 }).catch(() => {});
  ok('id from the link', (await get('notionDbId')) === '0123456789abcdef0123456789abcdef');
  ok('no network said', /reached/.test(await p.locator('.says').innerText()), await p.locator('.says').innerText());
});
ok('no foreign code ran', !(await p.evaluate(() => window.HACK)));
sum(b.errors);
await b.c.close();
