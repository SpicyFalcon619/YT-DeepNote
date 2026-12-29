// Writing, marks, frames, quotes, keys, settings, full screen. Run with "light" for the light theme.
import { boot, sleep, ok, sum, pic as shot } from './page.mjs';
const b = await boot({
  dark: process.argv[2] !== 'light',
  store: {
    yt_data_def12345678: {
      bookmarks: [{ id: '1', time: 65, name: 'Old mark', color: '#e74c3c' }],
      htmlNotes: '<p class="block">An <b>old</b> note<img src=x onerror="window.HACK=1"></p><p class="block ul-item">one</p><p class="block ul-item">two</p>',
      videoData: { id: 'def12345678', title: 'Old' },
    },
  },
});
const n = process.argv[2] || 'dark';
const p = await b.open();
const pic = (x) => shot(p, `${n}-${x}`);
const step = async (name, f) => {
  try {
    await f();
  } catch (e) {
    ok(name, false, e.message.slice(0, 250));
    await pic(`fail-${name.replace(/\W/g, '')}`);
  }
};
const sheet = p.locator('.sheet');
const saved = async () => {
  await sleep(800);
  return b.get('yt_data_abc12345678');
};
const time = () => p.evaluate(() => document.querySelector('video').currentTime);
const jump = (t) =>
  p.evaluate((x) => {
    document.querySelector('video').currentTime = x;
  }, t);
ok('button in player', (await p.locator('.dn-open').count()) === 1);
ok('closed at first', !(await p.locator('.panel').isVisible()));
await step('open', async () => {
  await p.keyboard.press('Alt+KeyN');
  await sheet.waitFor();
  await sleep(300);
  ok('caret in sheet', await p.evaluate(() => document.querySelector('#notehead').shadowRoot.activeElement?.className === 'sheet'));
  await pic('blank');
  const r = await p.locator('.panel').boundingBox();
  const m = await p.locator('#movie_player').boundingBox();
  ok('does not cover the video', r.x >= m.x + m.width, JSON.stringify([r, m]));
});
await step('write', async () => {
  await jump(20);
  await sleep(400);
  await p.keyboard.type('# How gradients flow', { delay: 8 });
  await p.keyboard.press('Enter');
  await p.keyboard.type('The slope tells you **where** to go and `lr` how far', { delay: 8 });
  await p.keyboard.press('Enter');
  ok('page keys untouched', (await p.evaluate(() => KEYS.length)) <= 1, JSON.stringify(await p.evaluate(() => KEYS)));
  await jump(41);
  await sleep(300);
  await p.keyboard.type('- small steps', { delay: 8 });
  await p.keyboard.press('Enter');
  await p.keyboard.type('big steps', { delay: 8 });
  await p.keyboard.press('Enter');
  await p.keyboard.press('Enter');
  await p.keyboard.type('[] try it at home', { delay: 8 });
  await p.keyboard.press('Enter');
  await p.keyboard.press('Enter');
  const e = await saved();
  e.htmlNotes = e.htmlNotes.replace(/&nbsp;/g, ' ');
  ok(
    'html',
    /<h1 data-t="1[78]">How gradients flow<\/h1>/.test(e.htmlNotes) &&
      /<b>where<\/b>/.test(e.htmlNotes) &&
      /<code>lr<\/code>/.test(e.htmlNotes) &&
      /<ul><li data-t="3[89]">small steps<\/li><li[^>]*>big steps<\/li><\/ul>/.test(e.htmlNotes) &&
      /<ul class="todo">/.test(e.htmlNotes),
    e.htmlNotes,
  );
  ok('meta', e.videoData.channel === 'Test Channel' && e.videoData.title.startsWith('Lesson "1" <img') && e.edited > 0 && e.created > 0, JSON.stringify(e.videoData));
  ok('rail', (await p.locator('.rail button').count()) >= 2);
  ok('saved said', (await p.locator('.saved').innerText()) === 'Saved');
});
await step('captions', async () => {
  await p.evaluate(() => document.querySelector('ytd-video-description-transcript-section-renderer').remove()); // a video without a transcript
  await p.locator('footer [data-do=said]').click();
  await p.locator('.toast').waitFor();
  ok('captions off said', /captions/i.test(await p.locator('.toast').innerText()));
  await p.locator('.toast button').click();
  await jump(50);
  await sleep(300);
  await p.evaluate(() => caption(['the loss']));
  await sleep(120);
  await p.evaluate(() => caption(['the loss goes down']));
  await sleep(120);
  await p.evaluate(() => caption(['the loss goes down', 'when you follow it']));
  await sleep(300);
  await p.locator('footer [data-do=said]').click();
  await sleep(300);
  ok('quote', (await sheet.locator('blockquote').innerText()) === 'the loss goes down when you follow it', await sheet.innerHTML());
});
await step('frame', async () => {
  await p.locator('footer [data-do=shot]').click();
  await sleep(700);
  const src = await sheet.locator('figure img').getAttribute('src');
  ok('frame', src?.startsWith('data:image/jpeg') && src.length > 4000, src?.length);
  await p.keyboard.press('Alt+KeyT');
  await sleep(200);
  ok('time chip', (await sheet.locator('.ts').count()) === 1);
  await p.keyboard.type('the picture above', { delay: 5 });
  await sleep(300);
  await pic('notes');
});
await step('mark', async () => {
  await jump(60);
  await sleep(200);
  await p.evaluate(() => caption(['remember the chain rule']));
  await sleep(400);
  await p.keyboard.press('Alt+KeyB');
  await sleep(300);
  await p.locator('.toast button').click();
  await sleep(200);
  await p.keyboard.type('Chain rule');
  let e = await saved();
  ok('mark', e.bookmarks.length === 1 && e.bookmarks[0].name === 'Chain rule' && Math.abs(e.bookmarks[0].time - 58) < 2, JSON.stringify(e.bookmarks));
  await p.locator('.marks .kind').click();
  await p.locator('.kinds button', { hasText: 'Question' }).click();
  e = await saved();
  ok('kind', e.bookmarks[0].color === '#f1c40f');
  ok('tick on the bar', (await p.locator('.dn-ticks i').count()) === 1);
  await jump(10);
  await p.locator('.marks .t').click();
  await sleep(300);
  ok('seek', Math.abs((await time()) - e.bookmarks[0].time) < 2);
  await pic('marks');
  await p.locator('.marks li').hover();
  await p.locator('.marks .x').click();
  ok('gone', (await p.locator('.marks li').count()) === 0);
  await p.locator('.toast button').click();
  ok('undo', (await p.locator('.marks li').count()) === 1);
});
await step('keys', async () => {
  await p.locator('#comment').click();
  await p.keyboard.press('Alt+KeyK');
  ok('comment box left alone', await p.evaluate(() => !document.querySelector('video').paused));
  await p.evaluate(() => document.activeElement.blur());
  await p.keyboard.press('Alt+KeyK');
  await sleep(200);
  ok('pause', await p.evaluate(() => document.querySelector('video').paused));
  const t = await time();
  await p.keyboard.press('Alt+KeyJ');
  await sleep(200);
  ok('back 5', Math.abs(t - 5 - (await time())) < 0.6);
  await p.keyboard.press('Alt+KeyK');
});
await step('slash', async () => {
  await p.locator('[data-view=notes]').click();
  await sheet.locator('p').last().click();
  await p.keyboard.press('Control+End');
  await p.keyboard.press('Enter');
  await p.keyboard.type('/', { delay: 20 });
  await sleep(200);
  ok('menu', await p.locator('.insert').isVisible());
  await pic('slash');
  await p.keyboard.type('chap', { delay: 20 });
  await p.keyboard.press('Enter');
  await sleep(300);
  ok('chapters', (await sheet.locator('h2').count()) === 3, await sheet.innerText());
  ok('slash eaten', !/\/chap/.test(await sheet.innerText()));
});
await step('bubble', async () => {
  await sheet
    .locator('h2')
    .nth(1)
    .dblclick({ position: { x: 45, y: 10 } });
  await sleep(250);
  ok('bubble', await p.locator('.bubble').isVisible());
  await pic('bubble');
  await p.locator('.bubble [data-cmd=mark]').click();
  await sleep(200);
  ok('highlight', (await sheet.locator('mark').count()) === 1);
});
await step('ad', async () => {
  await p.evaluate(() => document.querySelector('#movie_player').classList.add('ad-showing'));
  await sleep(400);
  ok('ad shown', (await p.locator('.clock').innerText()) === 'Ad');
  await p.locator('footer [data-do=time]').click();
  ok('ad said', /ad is playing/i.test(await p.locator('.toast').innerText()));
  await p.evaluate(() => document.querySelector('#movie_player').classList.remove('ad-showing'));
});
await step('settings', async () => {
  await p.locator('[data-do=menu]').click();
  await p.locator('[data-do=settings]').click();
  await sleep(200);
  await pic('settings');
  await p.locator('[data-accent="#2f7df6"]').click();
  await p.locator('[data-set=pauseTyping]').check();
  await sleep(200);
  ok('setting kept', (await b.get('accentColor')) === '#2f7df6' && (await b.get('pauseTyping')) === true);
  await p.locator('[data-view=notes]').click();
  await sheet.locator('p').first().click();
  await p.keyboard.type('x');
  await sleep(150);
  ok('pauses while typing', await p.evaluate(() => document.querySelector('video').paused));
  await sleep(2300);
  ok('goes on', await p.evaluate(() => !document.querySelector('video').paused));
});
await step('move', async () => {
  const a = await p.locator('.panel').boundingBox();
  await p.mouse.move(a.x + 20, a.y + 5 + 8);
  await p.mouse.move(a.x + a.width / 2, a.y + 10);
  const h = await p.locator('.logo').boundingBox();
  await p.mouse.move(h.x + 5, h.y + 5);
  await p.mouse.down();
  await p.mouse.move(h.x - 295, h.y + 45, { steps: 5 });
  await p.mouse.up();
  const c = await p.locator('.panel').boundingBox();
  ok('moved', Math.abs(a.x - 300 - c.x) < 3, JSON.stringify([a, c]));
  await p.mouse.move(c.x + 2, c.y + 200);
  await p.mouse.down();
  await p.mouse.move(c.x - 98, c.y + 200, { steps: 4 });
  await p.mouse.up();
  const d = await p.locator('.panel').boundingBox();
  ok('resized', Math.abs(d.width - c.width - 100) < 3);
  await sleep(200);
  ok('place kept', (await b.get('box'))?.w > c.width);
  for (const x of [1, 0]) {
    await p.locator('[data-do=menu]').click();
    await p.locator('[data-do=max]').click();
    await sleep(200);
    if (x) await pic('big');
  }
});
await step('fullscreen', async () => {
  await p.evaluate(() => {
    document.querySelector('#movie_player').onclick = (e) => {
      if (e.target.tagName === 'VIDEO') e.currentTarget.requestFullscreen();
    };
  });
  await p.locator('[data-do=close]').click();
  await p.locator('.dn-open').click();
  await sleep(200);
  ok('player button opens', await p.locator('.panel').isVisible());
  await p.locator('video').click({ position: { x: 20, y: 20 } });
  await sleep(600);
  ok('away in full screen', !(await p.locator('.panel').isVisible()));
  await p.keyboard.press('Alt+KeyN');
  await sleep(500);
  ok('comes when called', await p.locator('.panel').isVisible());
  await p.evaluate(() => document.exitFullscreen());
  await sleep(500);
  ok('still there', await p.locator('.panel').isVisible());
});
ok('no foreign code ran', !(await p.evaluate(() => window.HACK)));
await step('old note', async () => {
  await p.evaluate(() => {
    history.pushState({}, '', '/watch?v=def12345678&list=PL1');
    document.querySelector('ytd-watch-flexy').setAttribute('video-id', 'def12345678');
    document.dispatchEvent(new Event('yt-navigate-finish'));
  });
  await sleep(700);
  ok('old note read', /An old note/.test(await sheet.innerText()) && (await sheet.locator('ul li').count()) === 2, await sheet.innerHTML());
  ok('first note kept', /gradients/.test((await b.get('yt_data_abc12345678')).htmlNotes));
});
sum(b.errors);
await b.c.close();
