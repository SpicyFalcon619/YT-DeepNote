# Privacy policy of Notehead

Last updated: 29 December 2026

Notehead keeps your notes on your own computer. There is no account, no server of ours, no analytics and no advertising. We cannot see your notes.

## What is stored, and where

| What | Where | Leaves your computer? |
|---|---|---|
| Notes, video frames, marks, playlist progress | Your browser's local extension storage | No, unless you export it or send it to Notion |
| Title, channel and length of the videos you take notes on | The same place | The same |
| Settings, and your Notion secret if you enter one | The same place | The secret goes to Notion only, to sign in |

## What the extension reads

On YouTube pages it reads the video's position, title, channel, chapters, playlist, transcript and the captions shown on the screen, to put times, names and quotes in your notes. The transcript is read when you open its tab or quote from it. Transcript and captions are kept in memory only, until you quote them or leave the video.

## Connections it makes

- **Notion** (`api.notion.com`): only if you connect it, and only when you press Send to Notion or Save and check. The note goes straight from your browser to Notion. [Notion's privacy policy](https://www.notion.com/privacy) applies there.
- **YouTube's picture server** (`i.ytimg.com`): the library shows the thumbnail of each video you have notes on.
- **YouTube** (`www.youtube.com/oembed`): when a note from the first version has no title, the library asks YouTube for the title and channel of that video, without your sign-in.

There are no other connections.

## Permissions

| Permission | Why |
|---|---|
| `storage`, `unlimitedStorage` | To keep your notes; frames need more room than Chrome's normal limit |
| `sidePanel` | To show the notes in Chrome's side panel |
| `youtube.com` | To show the notes beside the video and read its position |
| `api.notion.com` | To send notes to Notion when you ask for it |

## Deleting your data

Delete a note in the library, or remove the extension: Chrome then deletes everything it stored. Pages you sent to Notion stay in Notion.

## Changes and contact

Changes to this policy appear in this file with a new date. For questions, open an issue at [github.com/SpicyFalcon619/notehead/issues](https://github.com/SpicyFalcon619/notehead/issues).
