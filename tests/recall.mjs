// Testing yourself, tags, search that lands on the hit, backups, names for old notes, and a very long note.
import fs from 'fs';
import { boot, sleep, ok, sum, pic } from './page.mjs';
const jpg = 'data:image/png;base64,' + fs.readFileSync(new URL('../icons/icon128.png', import.meta.url)).toString('base64');
const note = (o, html, title, marks = []) => ({ bookmarks: marks, htmlNotes: html, edited: 1798300000000 - o * 9e7, created: 1, ...(title ? { videoData: { id: 'x', title, channel: 'Class', length: 600 } } : {}) });
const b = await boot({ store: {
  yt_data_aaa12345678: note(0, `<h2 data-t="5">Trees</h2><p data-t="8">A tree with n nodes has <b>n - 1</b> edges.</p><ul><li data-t="20">What is a leaf?</li><li data-t="24">A node with one neighbour</li></ul><p>short</p><p data-t="60">Every connected graph has a spanning tree inside it #graphs</p>${`<figure data-size="l"><img src="${jpg}" alt="Video frame"></figure>`.repeat(4)}<p data-t="90">The word zebra stands far down</p>`, 'Graph theory'),
  yt_data_bbb12345678: note(1, '<p>Rows and columns #Tables #graphs, not a#b or #1</p>', 'Matrices'),
  yt_data_ccc12345678: { bookmarks: [{ id: '1', time: 4, name: 'old', color: '#ff0000' }], htmlNotes: '' },
} });
await b.c.route('**/oembed**', (r) => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ title: 'Named by <i>YouTube</i>', author_name: 'Old channel' }) }));
const h = b.watch(await b.c.newPage(), 'library');
await h.setViewportSize({ width: 1280, height: 720 });
await h.goto(`chrome-extension://${b.id}/home.html`);
await h.locator('#list [data-id]').first().waitFor();
const step = async (name, f) => { try { await f(); } catch (e) { ok(name, false, e.message.slice(0, 250)); } };

await step('names', async () => {
  await h.locator('#list b', { hasText: 'Named by <i>YouTube</i>' }).waitFor();
  ok('an old note gets its title and channel', (await b.get('yt_data_ccc12345678')).videoData.channel === 'Old channel');
});
await step('tags', async () => {
  ok('tags with their counts', /#graphs\s*2\s*#tables\s*1$/.test((await h.locator('#tags').innerText()).trim()), await h.locator('#tags').innerText());
  await h.locator('[data-tag=tables]').click();
  ok('one tag shows its notes', (await h.locator('#list [data-id]').count()) === 1);
  await h.locator('[data-tag=tables]').click();
  ok('and off again', (await h.locator('#list [data-id]').count()) === 3);
});
await step('test yourself', async () => {
  await h.locator('.ask').click();
  ok('a bold part is covered', (await h.locator('.card .cover').innerText()) === 'n - 1' && (await h.locator('.card .cover').evaluate((e) => getComputedStyle(e).color)) === 'rgba(0, 0, 0, 0)');
  ok('under its heading, with its time', /Trees/.test(await h.locator('.card small').innerText()) && (await h.locator('.card time').innerText()) === '0:08');
  await h.keyboard.press('Space');
  await sleep(300);
  ok('Space shows it', (await h.locator('.card .cover').evaluate((e) => getComputedStyle(e).color)) !== 'rgba(0, 0, 0, 0)');
  await h.keyboard.press('2');
  ok('a question is answered by the next line', (await h.locator('.card .cover').innerText()) === 'A node with one neighbour');
  await h.keyboard.press('Space');
  await h.keyboard.press('1');
  ok('of other lines the first words stand there', (await h.locator('.card p').evaluate((e) => e.childNodes[1].data)).startsWith('Every connected graph'), await h.locator('.card p').innerHTML());
  for (const k of ['Space', '2', 'Space', '2']) await h.keyboard.press(k);
  await sleep(500);
  ok('the end counts', /3 of 4 remembered/.test(await h.locator('.card.end').innerText()), await h.locator('#quiz').innerText());
  ok('a missed line leads back to its moment', (await h.locator('.card.end a').getAttribute('href')).endsWith('t=20s'));
  await pic(h, 'recall');
  const r = (await b.get('yt_data_aaa12345678')).recall;
  ok('it is kept with the note', r.of === 4 && r.knew === 3);
  await h.locator('[data-quiz=again]').click();
  await h.keyboard.press('Space');
  await h.keyboard.press('2');
  ok('the missed one again', /All 1 remembered/.test(await h.locator('.card.end').innerText()));
  await h.keyboard.press('Escape');
  await h.locator('.sheet').waitFor();
  ok('back in the note, which says how it went', /remembered 3 of 4/.test(await h.locator('#about').innerText()));
});
await step('search', async () => {
  await h.locator('#brand').click();
  await h.fill('#q', 'zebra');
  await h.locator('#list [data-id]').click();
  await sleep(500);
  const y = await h.evaluate(() => { const [r] = CSS.highlights.get('found'); return r.getBoundingClientRect().top; });
  ok('the note opens at what was found', y > 0 && y < 700, String(y));
  ok('and stays as it was', !/zebra<\/|<mark/.test(await h.locator('.sheet').innerHTML()) || /far down/.test(await h.locator('.sheet').innerText()));
});
await step('backup', async () => {
  await h.locator('#brand').click();
  ok('says there is none', /no backup yet/.test(await h.locator('#safe').innerText()));
  const [d] = await Promise.all([h.waitForEvent('download'), h.locator('#safe button').click()]);
  const all = JSON.parse(fs.readFileSync(await d.path(), 'utf8'));
  ok('all notes are in it', Object.keys(all.notes).length === 3 && all.notes.aaa12345678.recall.of === 4);
  await sleep(200);
  ok('says when', /Last backup: .*20/.test(await h.locator('#safe').innerText()), await h.locator('#safe').innerText());
});
await step('long note', async () => {
  const big = await h.evaluate(async () => { const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d'); const d = x.createImageData(1280, 720); for (let i = 0; i < d.data.length; i++) d.data[i] = i % 4 === 3 ? 255 : (i * 7919) % 251; x.putImageData(d, 0, 0); return c.toDataURL('image/jpeg', 0.84); });
  const html = Array.from({ length: 300 }, (_, i) => `<p data-t="${i * 11}">Line ${i} with some words in it to read</p>${i % 15 ? '' : `<figure data-t="${i * 11}" data-size="l"><img src="${big}" alt="Video frame"></figure>`}`).join('');
  await b.sw.evaluate(([k, v]) => chrome.storage.local.set({ [k]: v }), ['yt_data_long1234567', note(0, html, 'Long')]);
  await h.goto(`chrome-extension://${b.id}/home.html#long1234567`);
  await h.reload();
  await h.locator('.sheet figure').first().waitFor();
  await h.locator('.sheet p').nth(1).click();
  const slow = await h.evaluate(async () => {
    const s = document.querySelector('.sheet');
    const out = [];
    for (let i = 0; i < 20; i++) { const t = performance.now(); document.execCommand('insertText', false, 'a'); out.push(performance.now() - t); await new Promise((r) => requestAnimationFrame(r)); }
    s.blur();
    return out.sort((x, y) => x - y)[14];
  });
  console.log(`a letter in a note of 300 lines and 20 frames (${Math.round(html.length / 1e6)} MB): ${slow.toFixed(1)} ms`);
  ok('typing stays quick', slow < 40, String(slow));
});
sum(b.errors);
await b.c.close();
