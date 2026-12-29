// A storm on the editor: thousands of random steps, and after each one the note must still be sound.
import { boot, sleep, ok, sum } from './page.mjs';
const SEED = Number(process.env.SEED || 7);
const RUNS = Number(process.env.RUNS || 60);
const STEPS = Number(process.env.STEPS || 30);
let n = SEED;
const dice = (k) => { n = (n * 1103515245 + 12345) % 2147483648; return Math.floor((n / 2147483648) * k); };
const one = (list) => list[dice(list.length)];
const b = await boot({});
const p = await b.open();
await p.keyboard.press('Alt+KeyN');
await sleep(300);
const sheet = p.locator('.sheet');
await p.evaluate(() => document.querySelector('video').pause());

/** What must hold whatever was done */
const check = () => sheet.evaluate((s) => {
  const wrong = [];
  const root = s.getRootNode();
  for (const el of s.childNodes) if (el.nodeType !== 1) { if (el.data.trim()) wrong.push(`bare text "${el.data.slice(0, 20)}"`); } else if (!/^(P|H1|H2|H3|UL|OL|BLOCKQUOTE|PRE|FIGURE|HR)$/.test(el.tagName)) wrong.push(`a ${el.tagName} at the top`);
  for (const el of s.querySelectorAll('*')) {
    if (/^(P|H\d|BLOCKQUOTE|PRE|FIGURE|HR)$/.test(el.tagName) && el.parentNode !== s) wrong.push(`${el.tagName} inside ${el.parentNode.tagName}`);
    if (/^(UL|OL)$/.test(el.tagName) && el.parentNode !== s && el.parentNode.tagName !== 'LI') wrong.push(`list inside ${el.parentNode.tagName}`);
    if (el.tagName === 'LI' && !/^(UL|OL)$/.test(el.parentNode.tagName)) wrong.push(`LI inside ${el.parentNode.tagName}`);
    if (el.tagName === 'FONT' || (el.getAttribute('style') && el.tagName !== 'IMG')) wrong.push(`${el.tagName} with a style ${el.getAttribute('style')}`);
    if (/^(UL|OL)$/.test(el.tagName) && !el.children.length) wrong.push('an empty list');
  }
  const last = s.lastElementChild;
  if (last && /^(PRE|FIGURE|HR|BLOCKQUOTE)$/.test(last.tagName)) wrong.push(`${last.tagName} is last: no way on`);
  const sel = root.getSelection ? root.getSelection() : getSelection();
  if (!sel.rangeCount || !s.contains(sel.getRangeAt(0).startContainer)) wrong.push('the caret is gone');
  else if (sel.getRangeAt(0).startContainer === s && !s.querySelector('figure,hr')) wrong.push('the caret stands outside every line');
  return { wrong, html: s.innerHTML, words: [...s.querySelectorAll('*')].length ? s.textContent.replace(/[\s\u200b]+/g, '') : '', none: !sel.rangeCount || sel.getRangeAt(0).collapsed };
});
const paste = (html, text) => sheet.evaluate((s, [h, t]) => { const d = new DataTransfer(); if (h) d.setData('text/html', h); d.setData('text/plain', t); s.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, [html, text]);
const word = () => one(['alpha', 'beta ', 'gamma', 'x', 'a b', 'snow']);
const STEP = {
  type: () => p.keyboard.type(word()), type2: () => p.keyboard.type(word()), type3: () => p.keyboard.type(word()),
  enter: () => p.keyboard.press('Enter'), enter2: () => p.keyboard.press('Enter'), softEnter: () => p.keyboard.press('Shift+Enter'), leave: () => p.keyboard.press('Control+Enter'),
  back: () => p.keyboard.press('Backspace'), back2: () => p.keyboard.press('Backspace'), del: () => p.keyboard.press('Delete'),
  up: () => p.keyboard.press('ArrowUp'), down: () => p.keyboard.press('ArrowDown'), left: () => p.keyboard.press('ArrowLeft'), home: () => p.keyboard.press('Home'), end: () => p.keyboard.press('End'),
  pick: () => p.keyboard.press('Shift+ArrowUp'), pickLeft: () => p.keyboard.press('Shift+Home'), pickAll: () => (dice(4) ? null : p.keyboard.press('Control+a')),
  tab: () => p.keyboard.press('Tab'), untab: () => p.keyboard.press('Shift+Tab'), undo: () => p.keyboard.press('Control+z'), redo: () => p.keyboard.press('Control+y'),
  bold: () => p.keyboard.press('Control+b'), light: () => p.keyboard.press('Control+Shift+KeyH'),
  head: () => p.keyboard.type('# '), list: () => p.keyboard.type('- '), nums: () => p.keyboard.type('1. '), todo: () => p.keyboard.type('[] '), quote: () => p.keyboard.type('> '), code: () => p.keyboard.type('```'), rule: () => p.keyboard.type('---'),
  time: () => p.keyboard.press('Alt+KeyT'), frame: () => (dice(3) ? null : p.keyboard.press('Alt+KeyS')),
  pasteLine: () => paste('', 'pasted words'), pasteTwo: () => paste('', 'first para\n\nsecond para'), pasteHtml: () => paste('<h2>Head</h2><p>para <b>bold</b></p><ul><li>one<ul><li>in</li></ul></li><li>two</li></ul><pre>code\n  more</pre>', 'x'), pasteLink: () => paste('', 'https://example.com/a'),
  esc: async () => { await p.keyboard.press('Escape'); await sheet.focus(); },
};
const names = Object.keys(STEP);
const SAFE = /^(enter2?|softEnter|leave|up|down|left|home|end|tab|untab|bold|light|esc|pick|pickLeft|pickAll|frame)$/; // none of these may cost a letter
let words = '';
let none = true;
const seen = new Map();
const until = Date.now() + 44000;
let steps = 0;
const notes = [];
outer: for (let run = 0; run < RUNS; run++) {
  await sheet.evaluate((s) => { const x = document.createElement('p'); x.append(document.createElement('br')); s.replaceChildren(x); s.focus(); const sel = s.getRootNode().getSelection(); const r = document.createRange(); r.setStart(x, 0); sel.removeAllRanges(); sel.addRange(r); });
  const way = [];
  words = '';
  none = true;
  let before = '';
  let broke = false;
  for (let i = 0; i < STEPS; i++) {
    if (Date.now() > until) break outer;
    const name = one(names);
    way.push(name);
    await STEP[name]();
    if (name === 'frame') await sleep(60);
    steps++;
    const now = await check();
    const { wrong, html } = now;
    if (SAFE.test(name) && now.words !== words && (none || !/nter/.test(name))) wrong.push(`${name} changed the words from ${words.slice(0, 200)} to ${now.words.slice(0, 200)}`);
    words = now.words;
    none = now.none;
    if (wrong.length) {
      const key = wrong[0].replace(/".*"/, '');
      if (!seen.has(key)) seen.set(key, `${wrong.join('; ')}\n   way: ${way.slice(-6).join(' ')}\n   before: ${before.replace(/src="[^"]+"/g, 'src').slice(0, 420)}\n   after:  ${html.replace(/src="[^"]+"/g, 'src').slice(0, 420)}`);
      broke = true;
      break;
    }
    before = html;
  }
  if (broke) continue;
  notes.push(before.replace(/(<pre[^>]*>)\n/g, '$1\n\n'));
  const same = async () => (await sheet.evaluate((s) => s.innerHTML)).replace(/ class="[^"]*"(?= contenteditable="false" data-size)|(?<=<figure[^>]*) class="[^"]*"|alt="[^"]*"/g, '');
  const was = await same();
  for (let i = 0; i < 6; i++) await p.keyboard.press('Control+z');
  for (let i = 0; i < 6; i++) await p.keyboard.press('Control+y');
  const is = await same();
  if (is !== was && !seen.has('undo')) seen.set('undo', `undo and redo do not come back\n   way: ${way.join(' ')}\n   was: ${was.slice(0, 400)}\n   is:  ${is.slice(0, 400)}`);
}
// What is saved must say the same as what was on the screen, and saving it twice changes nothing
const lib = await b.c.newPage();
await lib.goto(`chrome-extension://${b.id}/home.html`);
const lost = await lib.evaluate((all) => {
  const words = (h) => { // letters only
    const x = new DOMParser().parseFromString(h, 'text/html').body; return x.textContent.replace(/[\s\u200b]+/g, ''); };
  const shape = (h) => [...new DOMParser().parseFromString(h, 'text/html').body.children].filter((e) => e.textContent.trim() || e.querySelector('img') || e.tagName === 'HR').map((e) => e.tagName).join(' ');
  return all.map((h) => { const once = DN.clean(h); if (DN.clean(once) !== once) return ['twice', h, once]; if (words(once) !== words(h)) return ['words', h, once]; if (shape(once) !== shape(h)) return ['shape', h, once]; return null; }).filter(Boolean);
}, notes);
for (const [how, from, to] of lost) if (!seen.has(how)) seen.set(how, `saving changes the note (${how})\n   screen: ${from.replace(/src="[^"]+"/g, 'src').slice(0, 500)}\n   saved:  ${to.replace(/src="[^"]+"/g, 'src').slice(0, 500)}`);
for (const [key, what] of seen) ok(key, false, what);
ok(`${steps} steps`, steps > 200, String(steps));
console.log(`${steps} steps, seed ${SEED}`);
sum(b.errors);
await b.c.close();
