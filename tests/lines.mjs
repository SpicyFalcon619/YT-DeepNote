// Getting from one line to the next: every kind of block, every way out of it, and undo.
import { boot, sleep, ok, sum, pic } from './page.mjs';
const b = await boot({});
const p = await b.open();
await p.keyboard.press('Alt+KeyN');
await sleep(300);
const sheet = p.locator('.sheet');
const key = (k) => p.keyboard.press(k);
const type = (t) => p.keyboard.type(t);
/** The blocks as "tag:text", without the time and the empty line at the end */
const now = () => sheet.evaluate((s) => [...s.children].map((e) => `${e.className || e.tagName.toLowerCase()}:${e.innerText.replace(/\u200b/g, '').replace(/\n$/, '')}`));
const clear = async () => { await sheet.focus(); await key('Control+a'); await key('Backspace'); await key('Backspace'); await sheet.evaluate((s) => { const x = document.createElement('p'); x.append(document.createElement('br')); s.replaceChildren(x); }); await sheet.click({ position: { x: 100, y: 25 } }); };
const is = async (name, ...want) => { const got = await now(); ok(name, JSON.stringify(got) === JSON.stringify(want), JSON.stringify(got)); };
const step = async (name, f) => { try { await clear(); await f(); } catch (e) { ok(name, false, e.message.slice(0, 250)); } };

await step('code', async () => {
  await type('```');
  await type('one');
  await key('Enter');
  await type('  two');
  await key('Enter');
  await type('three');
  await is('Enter adds a line and keeps the indent', 'pre:one\n  two\n  three', 'p:');
  ok('says how to leave', await p.locator('.tip').isVisible());
  await pic(p, 'code');
  await key('Enter');
  await key('Enter');
  await type('out');
  await is('Enter twice leaves', 'pre:one\n  two\n  three', 'p:out');
  ok('no hint outside', !(await p.locator('.tip').isVisible()));
});
await step('code, Shift Enter', async () => {
  await type('```');
  await type('John');
  await key('Shift+Enter');
  await type('fresh');
  await is('Shift Enter leaves at once', 'pre:John', 'p:fresh');
  await key('ArrowUp');
  await key('Home');
  await key('Enter');
  await is('Enter at the start makes room above', 'pre:\nJohn', 'p:fresh');
});
await step('code, empty', async () => {
  await type('```');
  await key('Enter');
  await type('x');
  await is('an empty code block goes away', 'p:x', 'p:');
});
await step('code, below', async () => {
  await type('```');
  await type('a');
  await key('ArrowDown');
  await type('below');
  await is('arrow down leaves', 'pre:a', 'p:below');
  const r = await sheet.boundingBox();
  await p.mouse.click(r.x + 150, r.y + r.height - 60);
  await type('clicked');
  await is('a click on the empty paper is a fresh line', 'pre:a', 'p:below', 'p:clicked');
});
await step('code to text', async () => {
  await type('```');
  await type('a');
  await key('Enter');
  await type('b');
  await p.locator('footer [data-do=insert]').click();
  await p.locator('.insert [data-item=p]').click();
  await type('!');
  await is('Text turns code back into lines', 'p:a', 'p:b!', 'p:');
});
await step('above', async () => {
  await type('```');
  await type('a');
  await key('ArrowUp');
  await type('top');
  await is('a line above code that comes first', 'p:top', 'pre:a', 'p:');
});
for (const [name, start, tag] of [['heading', '# ', 'h1'], ['quote', '> ', 'blockquote']])
  await step(name, async () => {
    await type(`${start}title`);
    await key('Enter');
    await type('next');
    await is(`Enter leaves a ${name}`, ...[`${tag}:title`, 'p:next']);
    await key('ArrowUp');
    await key('Home');
    await key('Backspace');
    await is(`Backspace at the start of a ${name} makes it text`, 'p:title', 'p:next');
  });
await step('lists', async () => {
  await type('- a');
  await key('Enter');
  await type('b');
  await key('Enter');
  await key('Enter');
  await type('out');
  await is('Enter twice leaves a list', 'ul:a\nb', 'p:out');
  await key('Enter');
  await type('[] job');
  await key('Control+Enter');
  await type('fresh');
  await is('Ctrl Enter leaves a checklist', 'ul:a\nb', 'p:out', 'todo:job', 'p:fresh');
  await key('Enter');
  await type('one');
  await key('Shift+Enter');
  await type('two');
  await key('Enter');
  await type('three');
  await is('Shift Enter is a line in the same paragraph', 'ul:a\nb', 'p:out', 'todo:job', 'p:fresh', 'p:one\ntwo', 'p:three');
});
await step('pictures', async () => {
  await type('before');
  await p.locator('footer [data-do=shot]').click();
  await sleep(500);
  await p.locator('footer [data-do=shot]').click();
  await sleep(500);
  await type('after');
  await is('frames', 'p:before', 'figure:', 'figure:', 'p:after');
  await sheet.locator('figure').first().click();
  await key('Enter');
  await type('between');
  await is('Enter on a picture writes below it', 'p:before', 'figure:', 'p:between', 'figure:', 'p:after');
  await sheet.locator('figure').first().click();
  await key('Delete');
  await is('Delete removes it', 'p:before', 'p:between', 'figure:', 'p:after');
  await key('Control+z');
  await is('undo brings the picture back', 'p:before', 'figure:', 'p:between', 'figure:', 'p:after');
  ok('with its pixels', /^data:image/.test(await sheet.locator('figure img').first().getAttribute('src')));
  await key('Control+y');
  await is('redo', 'p:before', 'p:between', 'figure:', 'p:after');
});
await step('undo', async () => {
  await type('hello');
  await sleep(800);
  await type(' world');
  await sleep(100);
  await key('Control+z');
  await is('undo takes back the last piece', 'p:hello');
  await type('!');
  await is('and the caret is where it was', 'p:hello!');
});
await step('what is playing', async () => {
  await type('line');
  await sleep(500);
  const w = await p.locator('.band').evaluate((e) => e.offsetWidth);
  ok('only the margin lights up', w <= 4, String(w));
  await pic(p, 'playing');
});
sum(b.errors);
await b.c.close();
