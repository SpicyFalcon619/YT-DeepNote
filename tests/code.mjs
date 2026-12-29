// Code in a note: its language, its colours, its buttons. And the small things around: messages that go away, no frame around the text.
import { boot, sleep, ok, sum, pic } from './page.mjs';
const b = await boot({ dark: process.env.LIGHT !== '1' });
const p = await b.open();
await p.keyboard.press('Alt+KeyN');
await sleep(300);
const sheet = p.locator('.sheet');
const type = (t) => p.keyboard.type(t);
const key = (k) => p.keyboard.press(k);
const name = () => p.locator('.codes [data-code=lang] span').first().innerText();
const code = () => sheet.locator('pre').first().evaluate((e) => e.textContent.replace(/\n$/, ''));
const step = async (what, f) => { try { await sheet.focus(); await key('Control+a'); await key('Backspace'); await key('Backspace'); await sheet.evaluate((s) => { const x = document.createElement('p'); x.append(document.createElement('br')); s.replaceChildren(x); }); await sheet.click({ position: { x: 100, y: 25 } }); await f(); } catch (e) { ok(what, false, e.message.slice(0, 300)); } };
/** The colours that are really on the screen inside the code */
const hues = async () => {
  const shot = (await sheet.locator('pre').first().screenshot()).toString('base64');
  return b.sw.evaluate(async (s) => {
    const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
    const c = new OffscreenCanvas(img.width, img.height).getContext('2d');
    c.drawImage(img, 0, 0);
    const { data } = c.getImageData(0, 32, img.width, img.height - 32);
    const found = new Set();
    for (let i = 0; i < data.length; i += 4) { const [r, g, bl] = [data[i], data[i + 1], data[i + 2]]; const hi = Math.max(r, g, bl); const lo = Math.min(r, g, bl); if (hi - lo < 50) continue; const h = hi === r ? ((g - bl) / (hi - lo) + 6) % 6 : hi === g ? (bl - r) / (hi - lo) + 2 : (r - g) / (hi - lo) + 4; found.add(Math.round(h * 2)); }
    return found.size;
  }, shot);
};

await step('C', async () => {
  await type('```');
  await type('#include<stdio.h>');
  await sleep(80);
  ok('knows C from one line', (await name()) === 'C', await name());
  await key('Enter');
  await type('int main() {');
  await key('Enter');
  ok('Enter after a bracket goes in', (await code()) === '#include<stdio.h>\nint main() {\n  ', JSON.stringify(await code()));
  await type('printf("Hi %d", 42); // say it');
  await key('Enter');
  await type('}');
  ok('a closing bracket comes back out', (await code()) === '#include<stdio.h>\nint main() {\n  printf("Hi %d", 42); // say it\n}', JSON.stringify(await code()));
  await sleep(150);
  const n = await hues();
  ok('really coloured on the screen', n >= 4, String(n));
  ok('no red lines under code', (await sheet.locator('pre').getAttribute('spellcheck')) === 'false');
  await pic(p, 'code-c');
  await sleep(900);
  const { htmlNotes } = await b.get('yt_data_abc12345678');
  ok('only the text is saved', /<pre[^>]*>#include&lt;stdio.h&gt;\nint main\(\) \{\n {2}printf/.test(htmlNotes) && !/spellcheck|<span|style=/.test(htmlNotes), htmlNotes);
  await p.locator('.codes [data-code=copy]').click();
  ok('copy says so', await p.locator('.codes [data-code=copy]', { hasText: 'Copied' }).waitFor({ timeout: 1300 }).then(() => true, () => false));
  ok('copied the code', (await p.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, '') === await code());
});
await step('pick', async () => {
  await type('```');
  await type('python');
  await key('Enter');
  ok('```python names it', (await sheet.locator('pre').getAttribute('data-lang')) === 'python' && (await code()) === '', await code());
  await type('for i in range(3):');
  await key('Enter');
  await type('print(i)');
  ok('Python goes in after a colon', (await code()) === 'for i in range(3):\n  print(i)', JSON.stringify(await code()));
  await sleep(60);
  await p.locator('.codes [data-code=lang]').click();
  ok('the list shows what is picked', (await p.locator('.langs [aria-checked=true]').innerText()).trim() === 'Python');
  await pic(p, 'code-langs');
  await p.locator('.langs button', { hasText: 'Ruby' }).click();
  await sleep(80);
  ok('another language', (await name()) === 'Ruby' && !(await p.locator('.langs').isVisible()));
  await sheet.focus();
  await key('Control+z');
  await sleep(80);
  ok('undo brings the language back', (await name()) === 'Python');
  await sleep(900);
  ok('the picked language is saved', /<pre[^>]*data-lang="python"/.test((await b.get('yt_data_abc12345678')).htmlNotes));
  await p.locator('.codes [data-code=lang]').click();
  await key('Escape');
  ok('Escape closes the list', !(await p.locator('.langs').isVisible()));
});
await step('two blocks', async () => {
  await type('```');
  await type('SELECT name FROM users;');
  await key('Shift+Enter');
  await type('and then ```');
  await key('Enter');
  await type('```');
  await type('console.log("a")');
  await key('Shift+Enter');
  await type('plain');
  await sleep(100);
  ok('each has its own name', (await p.locator('.codes [data-code=lang] span').allInnerTexts()).join() === 'SQL,JavaScript', (await p.locator('.codes').innerText()));
  ok('the hint is gone outside', !(await p.locator('.tip').isVisible()));
  const off = await p.evaluate(() => { const r = document.querySelector('#notehead').shadowRoot; const bars = [...r.querySelectorAll('.codes > div')]; return [...r.querySelectorAll('pre')].map((x, i) => Math.round(Math.abs(x.getBoundingClientRect().top - bars[i].getBoundingClientRect().top))); }).catch((e) => e.message);
  ok('the names sit on their blocks', JSON.stringify(off) === '[0,0]', JSON.stringify(off));
});
await step('messages', async () => {
  const toast = p.locator('.toast');
  const mark = async () => { await key('Alt+KeyB'); await sleep(200); };
  await mark();
  ok('a message comes', await toast.isVisible());
  await pic(p, 'toast');
  await toast.locator('.shut').click();
  ok('the cross closes it', !(await toast.isVisible()));
  await mark();
  await key('Escape');
  ok('Escape closes it', !(await toast.isVisible()));
  await mark();
  await p.mouse.move(5, 300);
  await sleep(4600);
  ok('it goes by itself', !(await toast.isVisible()));
});
await step('no frame', async () => {
  await sheet.focus();
  ok('no frame around the text in the page', (await sheet.evaluate((e) => getComputedStyle(e).outlineStyle)) === 'none');
  const h = b.watch(await b.c.newPage(), 'library');
  await h.goto(`chrome-extension://${b.id}/home.html#abc12345678`);
  await h.locator('.sheet').click();
  await h.keyboard.type('x');
  ok('no frame around the text in the library', (await h.locator('.sheet').evaluate((e) => getComputedStyle(e).outlineStyle)) === 'none');
  await pic(h, 'library-code');
  await h.locator('#sort, #gear').last().focus();
  // what a note leaves with
  const out = await h.evaluate(async () => {
    const entry = { bookmarks: [], videoData: {}, htmlNotes: '<pre data-lang="java">int x = 5;</pre><pre>const a = 1;\nconsole.log(a)</pre><pre>just words</pre><pre>```\nx\n```</pre><pre data-lang="evil&quot;">x</pre>' };
    return { md: DN.markdown?.('x', entry)?.md || DN.toMarkdown?.('x', entry)?.md, notion: DN.toNotion('x', entry).filter((x) => x.type === 'code').map((x) => x.code.language).join(), clean: DN.clean(entry.htmlNotes) };
  });
  ok('Markdown names the language', /```java\nint x = 5;\n```/.test(out.md) && /```js\nconst a/.test(out.md) && /```\njust words\n```/.test(out.md) && /````\n```\nx\n```\n````/.test(out.md), out.md);
  ok('Notion gets the language', out.notion === 'java,javascript,plain text,plain text,plain text', out.notion);
  ok('only languages we know are kept', !out.clean.includes('evil') && out.clean.includes('data-lang="java"'));
  // every language: it is recognised, and its colours never change or swallow the text
  const wrong = await h.evaluate((all) => all.map(([k, t]) => { const g = DN.guess(t); const x = DN.tokens(t, k); return g !== k ? `${k}: ${g}` : !x.length && k ? `${k}: no colour` : x.some(([, a, z], i) => a >= z || (i && a < x[i - 1][2])) ? `${k}: overlap` : ''; }).filter(Boolean), [
    ['c', 'int x = 5;'], ['cpp', '#include <iostream>\nusing namespace std;'], ['java', 'System.out.println("x");'], ['python', 'def f(x):\n  return x'], ['js', 'const f = (x) => x * 2;'], ['ts', 'const a: number = 1;'], ['html', '<div class="a">x</div>'], ['css', '.a { color: blue; }'], ['json', '{ "a": 1 }'],
    ['sql', "select * from users where name = 'x'"], ['bash', 'sudo apt update'], ['csharp', 'Console.WriteLine("a");'], ['php', '<?php echo 1;'], ['go', 'package main'], ['rust', 'let mut x = 5;'], ['kotlin', 'fun main() {\n  println(1)\n}'], ['swift', 'import SwiftUI'], ['ruby', 'puts "hi"'], ['r', 'x <- c(1, 2)'], ['matlab', '% hello\nx = zeros(3)'], ['', 'the slope says which way is up'], ['', 'three']]);
  ok('recognises every language', !wrong.length, wrong.join('; '));
  const slow = await h.evaluate(() => { const t = performance.now(); for (const [k] of DN.LANGS) { DN.tokens('aaaa "x { /* '.repeat(2000), k); DN.guess('<a "[({ '.repeat(500)); } return performance.now() - t; });
  ok('odd text does not slow it down', slow < 1500, `${Math.round(slow)} ms`);
});
sum(b.errors);
await b.c.close();
