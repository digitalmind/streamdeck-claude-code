# Claude Terminal — Stream Deck plugin

A Stream Deck plugin that drives a Claude Code session running in iTerm2 from
your physical Stream Deck. Send slash commands, answer permission prompts, or
push arbitrary text into the active terminal session — all from a key press.

Works on every Stream Deck generation supported by the official SDK
(Mk1, Mk2, XL, +, Neo, Mini, Studio Mode).

## Actions

| Action | What the key does |
|---|---|
| **Slash Command** | Sends a `/command` (with Enter) to the active iTerm2 session. Preset dropdown (`/clear`, `/compact`, `/review`, `/help`, `/usage`) plus a custom-text override. The key icon changes to match the selected preset. |
| **Permission Response** | Sends a single digit (`1`, `2`, or `3`) — no Enter — to answer Claude's permission menu. Icon changes per choice (green check / green double-check / red X). |
| **Raw Send** | Sends arbitrary text with an optional appended Enter. Lets you set a custom button label. |

All three actions target the current session of the front iTerm2 window via
AppleScript (`tell current session of current window to write text ...`),
which writes through the PTY and is therefore picked up by whatever TUI is
running — Claude Code, vim, less, anything.

## Why iTerm2 (and not Terminal.app or Ghostty)?

iTerm2's AppleScript dictionary has `write text`, which injects characters
into the running session. Terminal.app's `do script` only spawns new shell
commands and so can't talk to a running TUI. Ghostty has no AppleScript
support today.

You could fall back to `System Events` keystroke injection for other
terminals, but that requires Accessibility permission, breaks if focus moves
mid-send, and isn't currently wired up here. Issue/PR welcome if you need it.

## Requirements

- macOS 12 or newer
- [Elgato Stream Deck app](https://www.elgato.com/downloads) 7.1 or newer
- [iTerm2](https://iterm2.com/) (front window must have a running session)
- Node 24 (the Stream Deck app ships its own — you only need a system Node for `npm install` while developing)

## Install (from source)

```bash
git clone <this-repo>
cd streamdeck-terminal
npm install
npm run build
streamdeck link com.mishigo.claude-terminal.sdPlugin
```

Open the Stream Deck app — "Claude Terminal" appears in the actions sidebar.
Drag any of the three actions onto a key and configure it in the right pane.

The first time the plugin sends keystrokes to iTerm2, macOS may prompt:
**"Stream Deck wants to control iTerm2"** — accept it
(System Settings → Privacy & Security → Automation).

## Develop

```bash
npm run watch
```

This rebuilds on every save and auto-restarts the plugin in Stream Deck.

If a code change doesn't seem to take effect, the running plugin process
may be stale — `streamdeck restart` is occasionally a no-op. Force a respawn:

```bash
PID=$(pgrep -f 'mishigo.claude-terminal/bin/plugin.js' | head -1)
[ -n "$PID" ] && kill -9 "$PID"
streamdeck restart com.mishigo.claude-terminal
```

Plugin runtime logs are written to
`com.mishigo.claude-terminal.sdPlugin/logs/`.

## Layout

```
streamdeck-terminal/
├── src/
│   ├── plugin.ts                  registers the three actions
│   ├── iterm.ts                   AppleScript bridge to iTerm2
│   └── actions/
│       ├── slash-command.ts       /command + Enter, with per-preset icons
│       ├── permission-response.ts 1 / 2 / 3, with per-choice icons
│       └── raw-send.ts            arbitrary text + optional Enter
├── com.mishigo.claude-terminal.sdPlugin/
│   ├── manifest.json              action metadata
│   ├── ui/                        property-inspector HTML
│   ├── imgs/                      static SVG icons (default keys + sidebar)
│   └── bin/plugin.js              built output (gitignored)
├── package.json
├── tsconfig.json
└── rollup.config.mjs
```

## Pack for distribution

```bash
streamdeck pack com.mishigo.claude-terminal.sdPlugin
```

Produces a `.streamDeckPlugin` bundle anyone can double-click to install.
