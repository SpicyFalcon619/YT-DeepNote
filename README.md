<p align="center"><img src="icons/icon128.png" alt="YT DeepNote icon: a black notebook with a red play mark" width="96"></p>

<h1 align="center">YT DeepNote</h1>

<p align="center">
  <b>Notes for YouTube that remember when you wrote them.</b><br>
  Write beside the video. Every line keeps its moment, and one click brings you back to it.
</p>

<p align="center">
  <a href="https://github.com/SpicyFalcon619/YT-DeepNote/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/SpicyFalcon619/YT-DeepNote/actions/workflows/test.yml/badge.svg"></a>
  <img alt="Version 2.0.0" src="https://img.shields.io/badge/version-2.0.0-d92b2b">
  <img alt="Chrome 116 or newer" src="https://img.shields.io/badge/Chrome-116%2B-4285F4?logo=googlechrome&logoColor=white">
  <img alt="Manifest V3" src="https://img.shields.io/badge/manifest-V3-24292f">
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-2D766E">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-24292f"></a>
</p>

<p align="center">
  <a href="#install"><b>Install</b></a> ·
  <a href="#the-first-five-minutes">First five minutes</a> ·
  <a href="#keys">Keys</a> ·
  <a href="CHANGELOG.md">What is new</a> ·
  <a href="PRIVACY_POLICY.md">Privacy</a>
</p>

![A lecture playing with the notes beside it: times in the margin, a video frame, a quote and a checklist](docs/notes.jpg)

---

## Contents

- [Why](#why)
- [What it does](#what-it-does)
- [Install](#install)
- [The first five minutes](#the-first-five-minutes)
- [Keys](#keys)
- [The library](#the-library)
- [Send notes to Notion](#send-notes-to-notion)
- [Markdown export](#markdown-export)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Tests](#tests)
- [Privacy](#privacy)
- [Limits](#limits)
- [License](#license)

---

## Why

Learning from a video has a cost nobody counts: you pause, change the tab, write, come back, and a week later the note says "the trick with the matrix" and the video is 50 minutes long.

| What goes wrong | What YT DeepNote does |
|---|---|
| Notes and video are in different places | The notes sit beside the video, over the suggestions and never over the picture |
| A note does not say which moment it is about | Every line gets the time it was written, in the margin, by itself |
| A diagram takes a minute to redraw | One key puts the video frame into the note |
| You type a sentence the speaker just said, and miss the next one | One key quotes the last 15 seconds from the captions |
| Notes stay locked in the tool | Markdown with its pictures, Notion, print or PDF, and a full backup |

---

## What it does

**Writing**
- Times in the margin, set back three seconds, because you write after you hear. While the video plays, the line that belongs to the moment is lit.
- Headings, lists, checklists, quotes, code, highlights and links. Markdown habits work (`#`, `-`, `1.`, `[]`, `>`), and `/` lists everything you can insert.
- Video frames, small or large, inside the text.
- The chapters of the video as headings, ready to fill in.
- An option to pause the video while you type.

**Marks**
- `Alt B` marks a moment without stopping. It is named after what was said, if the captions are on, and shows as a coloured tick on the player's own progress bar.
- Five kinds: important, idea, example, question, review.

**Playlists**
- A checklist for a course: each video ticks itself off when 90% of it was watched.

**Comfort**
- A window you can move and resize, Chrome's side panel, or full screen. Light, dark or the same as YouTube, with your own accent colour.
- During an advertisement nothing gets a wrong time: the clock waits.
- Deleting something offers Undo instead of asking "are you sure".

| Insert with `/` | Marks and their kinds | Settings |
|---|---|---|
| ![The insert menu open in a note](docs/slash.jpg) | ![Four named marks with coloured kinds](docs/marks.jpg) | ![Theme, accent, writing options and the Notion steps](docs/settings.jpg) |

> The pictures show a sample page with a lesson video drawn for this repository ([`tests/lesson.py`](tests/lesson.py)).

---

## Install

It is not in the Chrome Web Store yet. It works in Chrome, Edge, Brave and other Chromium browsers, version 116 or newer.

1. [Download the code](https://github.com/SpicyFalcon619/YT-DeepNote/archive/refs/heads/main.zip) and unpack it, or clone the repository.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Choose **Load unpacked** and pick the folder.
4. Open a YouTube video. The first time, the notes open by themselves.

**Coming from version 1?** Replace the folder and press the reload arrow in `chrome://extensions`. Your notes, bookmarks and playlists are kept and converted when you open them. Do not remove the extension first: Chrome deletes the notes with it.

---

## The first five minutes

1. Press **Alt N**. The notebook opens beside the video.
2. Write a line. Its time appears in the margin; click it to go back there.
3. Something on the screen worth keeping? **Alt S** puts the frame in the note.
4. No time to write? **Alt B** marks the moment, and you go on listening.
5. Done: open the menu and copy the note, save it as Markdown or send it to Notion.

---

## Keys

| Key | What it does |
|---|---|
| `Alt N` | Open or close your notes |
| `Alt B` | Mark this moment |
| `Alt T` | Put the time in the text |
| `Alt S` | Put the video frame in the text |
| `Alt Q` | Quote what was just said (captions must be on) |
| `Alt J` / `Alt L` | Back or forward five seconds, without leaving the text |
| `Alt K` | Play or pause, without leaving the text |
| `/` | Everything you can insert |
| `Ctrl B`, `Ctrl I`, `Ctrl U`, `Ctrl Shift H` | Bold, italic, underline, highlight |

`Alt N` and `Alt B` can be changed at `chrome://extensions/shortcuts`.

---

## The library

![The library: every video on the left, the open note with its marks on the right](docs/library.jpg)

Every note you have, in one tab. Search titles, notes and marks together, edit in place, print or save as PDF. The menu exports everything as Markdown files, saves a backup, and brings one back; if a note exists in both places, the newer one stays.

Open it with the books icon in your notes, or with the extension's button on any page that is not a video.

---

## Send notes to Notion

1. Make an integration at [notion.so/my-integrations](https://www.notion.so/my-integrations) and copy its secret.
2. In Notion, open the database for your notes. In its menu choose **Connections** and add the integration.
3. In YT DeepNote open **Settings**, paste the secret and the link of the database, and press **Save and check**.

Each video becomes a page: the video on top, then your marks and notes with working time links, checklists as real checklists, and your frames as pictures. Sending it again replaces the page; the old one goes to Notion's trash.

---

## Markdown export

Made for Obsidian, Logseq and plain folders. A note with pictures comes as a zip with an `images` folder beside it.

```markdown
---
title: "Gradient descent, step by step"
source: https://www.youtube.com/watch?v=...
channel: "Sample lesson"
tags: [youtube]
---

## [0:06](https://www.youtube.com/watch?v=...&t=6s) Gradient descent

The slope says which way is **up**. Walk the other way.

- [x] [1:15](https://www.youtube.com/watch?v=...&t=75s) Work out one step by hand
```

---

## How it works

```mermaid
flowchart LR
    Y["YouTube page<br/>player, captions, chapters"] --> C["content.js<br/>reads the player"]
    C --> P["panel.js + editor.js<br/>the notebook, in a shadow root"]
    S["Chrome side panel<br/>sidepanel.js"] <-->|port| C
    S --> P2["the same panel.js + editor.js"]
    P --> D[("chrome.storage.local")]
    P2 --> D
    D --> L["Library<br/>home.js"]
    P --> B["background.js"]
    L --> B
    B -->|only if you connect it| N["Notion API"]
```

- **One panel, two places.** The window in the page and Chrome's side panel run the same code. Each hands it a small "player" object, so it does not know which one it is in.
- **Notes are cleaned, not trusted.** Whatever comes in (a paste, an old note, a backup) is rebuilt from a short list of allowed elements in [`core.js`](core.js). Video titles are only ever shown as text.
- **It keeps out of YouTube's way.** The notebook lives in a shadow root, so neither side's styles reach the other, and what you type never triggers YouTube's single-letter keys.
- **Notion's limits are handled:** 100 blocks and about 500 KB per request, 2,000 characters per piece of text, waiting when it is busy, and no half-finished page if something fails.
- **No framework, no build step, no dependencies.** The folder is the extension.

---

## Project structure

```text
manifest.json     permissions, scripts and keys
core.js           times, cleaning, storage, Markdown, Notion blocks, zip
editor.js         the sheet of paper: margin, blocks, shortcuts, menus
panel.js, .css    the notebook around it: marks, playlist, settings, sharing
content.js        YouTube's side: player, captions, chapters, progress bar
sidepanel.*       the same notebook in Chrome's side panel
home.*            the library
background.js     keys, the toolbar button, Notion
tests/            a stand-in YouTube page and the checks that run on it
```

---

## Tests

80 checks run in a real Chromium with the extension loaded, on a page built like YouTube's, including its rule against unsafe scripts. They cover writing, marks, frames, captions, full screen, two tabs at once, the side panel, notes from version 1, hostile titles, backups and Notion (with a stand-in for its server).

```bash
npm install
npx playwright-core install chromium
npm test
```

---

## Privacy

Notes, frames and settings stay in your browser. There is no account, no server and no tracking. The library loads video thumbnails from YouTube, and Notion is contacted only when you press the button. Details in the [privacy policy](PRIVACY_POLICY.md).

---

## Limits

- Quoting needs captions, and it can only quote what was shown while the video played.
- A few protected videos do not let their picture be copied.
- Chrome keeps the notes on this computer only. Save a backup from the library before you change computers or remove the extension.
- YouTube changes its page now and then. If something stops working, please [open an issue](https://github.com/SpicyFalcon619/YT-DeepNote/issues).

---

## License

[MIT](LICENSE). Made by Ahmad Maruf Hossain ([@SpicyFalcon619](https://github.com/SpicyFalcon619)). Not connected to YouTube, Google or Notion.
