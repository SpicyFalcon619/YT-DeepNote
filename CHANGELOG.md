# Changelog

# Notehead v2.1.0

**A new name.** YT DeepNote is now Notehead: *note* plus *playhead*. The old name was too close to Deepnote, a data notebook, and began with YouTube's own letters. Your notes, marks and settings stay where they are, and backups from YT DeepNote can still be restored.

**New**

- **A new logo** in YouTube's colours: a play button with a note written in it.
- **Transcript.** What is said, line by line, beside the video. It follows along, finds a word, jumps to a line and quotes it.
- **Test yourself.** Notehead covers the important part of each line and asks you. What you did not know leads back to its moment in the video.
- **A new library.** It opens with the video you stopped at and the last lines you wrote, then all your videos with their marks on the picture.
- **Marks from every video** in one place, by kind, and **to do from every video:** tick a line there and it is ticked in the note.
- **Tags.** Write `#calculus` in a note and find every note with it.
- **Paste a YouTube link** in the search to open that video with your notes.
- **A first page that explains itself,** instead of an empty white one. The settings can be opened from the library too.
- **Code looks like code:** coloured, with its language found by itself or picked by you, a copy button, and indents that follow the brackets. Markdown and Notion get the language too.
- **Correct the time of a line** with a right-click on it. `Ctrl K` makes a link, and an address you type becomes one.

**Better**

- `Alt Q` quotes whole sentences from the transcript. Captions no longer have to be on.
- The line that is playing is shown by a small playhead in the margin instead of a red band across the text.
- Search opens the note at the words it found.
- Messages go away sooner, and at once with their cross or `Escape`. They wait while the mouse is on them.
- The order of your videos is chosen from a list in Notehead's own look, and is remembered.
- The library says when your last backup was. Notes from the first version get their titles back.
- The notes find their place beside the video in YouTube's new layout too, and long notes with many frames stay quick.

**Fixed**

- **You can leave a code block.** Enter twice, `Shift Enter` or the arrow down; `Ctrl Enter` gets you out of anything.
- No white frame around the note you are writing in.
- Undo works after a frame, a quote or a list was put in.
- A frame or a quote put into the middle of a list stays there, and the numbers go on.
- Tab, Backspace and pasting in lists no longer mix up the note. Pasting several lines into a list or a quote keeps them apart.
- Text pasted at a time in the text is no longer lost, and code may begin with an empty line.
- Highlight and code work over several lines at once.
- The library no longer loads the note again after it saved it, so the cursor stays where you write.

# YT DeepNote v2.0.0

Rewritten from the first line. Notes, bookmarks, playlists and settings from version 1 are kept.

**New**

- **Times in the margin.** Every line remembers when you wrote it, and the line that belongs to the moment is lit while the video plays.
- **Quote what was just said** (`Alt Q`), from the captions of the last 15 seconds.
- **Marks have names and kinds:** important, idea, example, question, review. They are named after what was said.
- **Chapters as headings**, checklists, highlights, links, and a `/` menu for everything you can insert.
- **The library** replaces the dashboard: search in all notes, edit, print or PDF, export everything, backup and restore.
- Light theme, "like YouTube" theme, pause while typing, keys to play and jump without leaving the text.

**Better**

- The window opens over the suggestions, not over the video.
- Markdown export has working time links and real picture files.
- Notion gets formatting, checklists and pictures, finds the title column by itself, and sending again replaces the old page.
- Settings check the Notion connection and say in plain words what is wrong.
- Undo instead of "are you sure".

**Fixed**

- Marks in the side panel can be clicked. In version 1 nothing happened.
- No wrong times during advertisements.
- One permission fewer (`activeTab`), and no fonts loaded from Google.

# YT DeepNote v1.2.1

- **The Home dashboard shows your notes.** It looked for them under a name nothing saves to, so it was always empty. Notes you already have appear too; the ones saved before this version are named after the video's id until you open that video again and change something.
- **The packaged extension contains the dashboard.** The 1.2.0 package was missing its page.
- **Notion gets the whole note.** Notes over 2,000 characters were cut off, and long bookmark lists were refused.
- Video titles are shown as plain text everywhere, so a title with code in it cannot change the page.
- One permission fewer: `scripting` was asked for and never used.

# YT DeepNote v1.2.0 Release

We've supercharged YT DeepNote with a highly-requested feature for course-takers: The Playlist Tracker, along with massive under-the-hood stability improvements for data sync and usability!

## What's New in v1.2.0

### 1. YouTube Playlist Progress Tracker
When navigating to a YouTube playlist, YT DeepNote now silently scrapes the series and adds a brand new **Playlist Progress** section to your UI.
- Displays a dynamic progress bar for your entire playlist.
- A beautiful checklist allows you to manually tick off videos you've finished.
- **Auto-Completion:** A smart `timeupdate` hook checks when you pass the 90% completion mark of any video and automatically marks it as done.
- The Side Panel seamlessly fetches playlist data from your active YouTube tab to stay perfectly synced.

### 2. Custom 8-Way Window Resizing
We ripped out the standard, restrictive CSS resize handles. The floating UI now acts like a native desktop window—you can drag and resize it from any of the 4 edges or 4 corners!

### 3. Collapsible UI Sections
You can now click on the section titles (e.g., "Bookmarks", "Playlist Progress") to collapse their contents, freeing up valuable screen real estate while you focus on note-taking.

### 4. Cross-Tab Live Storage Syncing
We implemented a robust `chrome.storage.onChanged` listener. If you have YT DeepNote open in the Side Panel and on the floating YouTube tab simultaneously, typing in one will instantly and magically sync the characters to the other.

### 5. Persistent Image Resizing
Resizing images via native browser handles (dragging the image corners) inside the WYSIWYG editor previously failed to save. We added a `mouseup` interceptor that accurately captures native resizing bounds and saves them.
- Our custom Markdown exporter now intelligently exports `<img>` tags with explicit width measurements (e.g., `<img width="400">`) instead of standard Markdown `![]()` syntax, ensuring your images look perfect in Notion/Obsidian.

---

# YT DeepNote v1.1.0 Release

Congratulations! The beta tags have been dropped, and YT DeepNote v1.1.0 is officially wrapped up and pushed to your main branch. This version introduces massive improvements to the architecture and user experience.

## What's New in v1.1.0

### 1. Chrome Side Panel Integration
The "Dock" button no longer relies on a simulated sidebar. It now triggers Chrome's Native Side Panel API (`chrome.sidePanel`), shifting your entire WYSIWYG note-taking environment into a resilient, permanent browser sidebar.
- It stays open even if you navigate between different YouTube videos.
- It fetches video timestamps and screenshots remotely via Chrome Extension Messaging.
- It seamlessly syncs with your floating UI when toggled.

### 2. Full Space Editor Mode
The editor toolbar now features an Expand icon that collapses the video title and bookmarks list, letting your Markdown editor stretch to use 100% of the available vertical space. Perfect for deep focus and long essays.

### 3. Native Markdown Preview
We implemented a sleek, developer-styled monospace Markdown Preview. A single click hides the visual editor and shows you the raw, export-ready syntax highlighting of your notes. 

### 4. Smart Format Highlighting
The formatting toolbar is now dynamic. As you click or type anywhere in your notes, the Bold, Italic, and Underline buttons instantly glow or fade based on the formatting of the text underneath your cursor—even accommodating edge-case selections.

### 5. Seamless "Fullscreen" Settings
By default, the floating red launcher and the immersive UI now intelligently hide themselves when you enter true Fullscreen mode in YouTube, protecting your cinematic experience. You can toggle this behavior at any time from the new checkbox in the settings menu.

## Quality of Life Fixes
- **Bookmark Overflows:** The bookmarks list now features an elegant internal scrollbar to prevent it from pushing the UI off-screen.
- **Color Picker Scaling:** The active red bookmark circle now expands beautifully without being cropped by container edges.
- **Drag Safety:** Added rigorous screen-boundary constraints to ensure the floating UI can never be dragged out-of-bounds or lost under your browser tabs.
- **Connection Recovery:** Clicking the 'X' to close the native Side Panel immediately communicates with the YouTube tab to restore your floating red launcher.
