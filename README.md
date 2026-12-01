# ♠ Texas Hold'em — LAN Poker ♥

A complete **Texas Hold'em poker game you host on your own computer**. Friends on the same Wi-Fi / local network join from any browser — PC, laptop or phone. No accounts, no internet, nothing to install: it ships with a **portable Python**, so you just double-click `start_poker.bat`.

Play with friends, fill empty seats with **bots of three difficulty levels**.

![Game table](docs/screenshots/game.png)

---

## 🚀 Quick start (Windows)

1. Download or clone this repository.
2. Double-click **`start_poker.bat`**.
3. The console shows the addresses and the two codes (highlighted in colour), for example:
   ```
   On this computer:      http://localhost:8000
   From other computers:  http://192.168.1.23:8000
   LOBBY PIN CODE:   4826     give this to the players - they enter it to join
   MASTER CODE:     193047    keep it secret - enter it in the lobby to become the HOST
   ```
4. Everyone on the same network opens the second address (phones too), enters the **PIN** and joins. (The server PC itself can use the first address and doesn't need the PIN.)
5. Whoever should run the game presses **Enter Master Code** in the lobby and types the Master Code - they become the host and can add bots, change settings and press **START**.
6. Press **Ctrl+C** in the console to stop the server. New codes are made on every start.

> **Windows Firewall:** the first time, Windows may ask whether `python.exe` may accept network connections — allow it on **Private networks**, otherwise other devices can't connect.

**Options:** `start_poker.bat --port 9000` uses another port (if a port is busy the server tries the next one).

**Other systems (macOS / Linux):** the bundled Python is for Windows, but the app only needs **Python 3.10+** with no extra packages:
```bash
python3 server.py --port 8000
```

**Tip for iPhone:** Safari's address and tab bars take a lot of space in landscape — use *Share → Add to Home Screen* to play fullscreen.

---

## ✨ Features

### 🃏 Real Texas Hold'em
- Full rules: rotating **dealer button**, **small / big blinds** (heads-up rule included), four betting rounds — **Pre-flop, Flop, Turn, River** — and the **Showdown**.
- **Fold, Check, Call, Bet, Raise, All-in**, correct **minimum raises**, **side pots** for all-ins, uncalled bets returned, split pots with odd chips handled.
- **Turn timer** (Off / 15 / 20 / 30 / 45 s, set by the host; real players get **10 extra seconds**, bots don't): a small white circle beside the active player empties as time runs out; when it's empty the player automatically checks, or folds if facing a bet.
- **2 to 10 players** (the Texas Hold'em limits). Players who run out of chips can only watch; the last player with chips wins.
- Proper hand evaluation (best 5 of 7 cards) for all 10 hand ranks, from Royal Flush down to High Card, with kickers.

### 🎬 A table that feels alive
- A **racetrack-shaped table** (straight sides, round ends) with the seats spaced evenly around it — inspired by the old Java poker games on Nokia phones.
- **Classic playing cards**: traditional pips and court cards, with a big corner index so they stay readable on small phones.
- **Dealer's deck** on the table: hole cards are thrown to each player one at a time **in the real dealing order** (clockwise from the dealer's left), and the flop, turn and river cards fly from the deck to the table — with a deliberately choppy, retro few-frame animation.
- **Chips fly to the pot** whenever someone pays in: blinds, calls, bets, raises and all-ins.
- **Stage banners** — PRE-FLOP, FLOP, TURN, RIVER, SHOWDOWN — announce every street.
- At the showdown the other players' cards **flip face up**, everyone gets 2 seconds to look, then a **result window** compares every hand: rank, best 5 cards, card value, and *why* the winner won (e.g. *"Flush beats Straight"*, *"both have One Pair — wins on kicker: K vs Q"*). The final hand of a game is always shown before the champion is announced.
- **Nothing overlaps**: seats, cards, bets and panels always keep at least a 2 px gap. On crowded tables and small screens they spread out, move in or shrink together until everything fits.

### ⚡ Every screen in sync
- The server runs each hand as a timeline, so every screen sees the same banner, deal, flip and chip animation at the same moment, and nobody can act until the dealer has finished.
- Moves reach every screen **within a few milliseconds**: browsers keep a request waiting at the server, which answers the moment something changes.
- Each browser measures how far its clock is from the server's, so timers and animations stay in step even on a slow Wi-Fi connection.
- A phone that was locked or in the background catches up the moment it comes back.

### 🔊 Sounds (bring your own)
The game supports sound effects, jingles and a lobby theme, but **ships without any sound files**. Without them it plays normally, just silently (the 🔊 / 🎵 buttons stay hidden).

To add sound, put your own files next to `server.py`:
- **`sfx_mp3/`** — MP3 sound effects
- **`music_midi/`** — MIDI jingles and the lobby theme (played by a small built-in synthesizer)

Both folders are git-ignored, so they never get published — only use sounds you have the right to use. Any file can be left out; that moment is just silent.

| File | Plays when |
|---|---|
| `sfx_02.mp3` | Chips land in the pot; chips come to you when you win |
| `sfx_06.mp3` | The bet slider moves |
| `sfx_07.mp3` · `sfx_08.mp3` · `sfx_11.mp3` · `sfx_12.mp3` | Bet / raise · call · all-in · fold |
| `sfx_09.mp3` | Clock tick in the last 5 seconds of your turn |
| `sfx_10.mp3` | Shuffle at the start of a hand |
| `sfx_13.mp3` · `sfx_14.mp3` | You lose at the showdown · you win a hand |
| `sfx_17.mp3` – `sfx_19.mp3` | A card is dealt, thrown or flipped (one picked at random) |
| `sfx_20.mp3` | Typing in a name or code box |
| `sfx_21.mp3` – `sfx_23.mp3` | Check (one picked at random) |
| `sfx_24.mp3` · `sfx_26.mp3` | Your turn · your time ran out or you were kicked |
| `music_00.mid` · `music_01.mid` | Cancel · confirm buttons |
| `music_03.mid` · `music_04.mid` · `music_05.mid` | A game starts · a player is knocked out · you became the host |
| `music_16.mid` | Lobby theme (loops; 🎵 button) |
| `music_25.mid` | An error message |
| `music_30.mid` · `music_29.mid` · `music_31.mid` | Game over: you're the champion · you finished 2nd · you finished lower |

Sounds in a match follow the game's shared timeline: deals, table cards and chips play with their animations, and every move is timed from the moment it happened on the server, corrected for each screen's network delay — so everyone at the table hears them together. The 🔊 button (game top bar and lobby) turns sound on / off on that device, 🎵 the lobby theme.

### 💡 Helpers for players
- **Best-hand finder**: your best possible hand is computed live from your cards + the board. The cards that make it are highlighted on the table (gold = the combination, blue = kickers) and the hand is highlighted in the **Hand Rankings** panel (bottom-right).
- **Action log** (bottom-left): the last 4 moves, expandable to the full history.
- **How To Play** window on the start screen explaining the rules.

![Showdown](docs/screenshots/showdown.png)

### 🏠 Lobby
- **Lobby PIN code**: a random 4-digit PIN, made on every server start. Until a device enters it, the server sends it nothing but a bare PIN box — no game name, page, scripts, images or data.
  - Everyone in the lobby can see the PIN to share it; the host can **Change PIN code** (players already in the lobby stay).
  - 5 wrong tries lock that device out for 30 seconds, doubling each time. Kicked players have to enter the PIN again.
- **Master Code**: a secret random 6-digit code, shown only in the server window. Whoever enters it with **Enter Master Code** becomes the host.
  - While the lobby has a host, the button is greyed out for everyone else. It works again if the host leaves or loses connection.
  - Wrong tries are limited the same way as the PIN.
- Shows every player's **name, avatar and local IP**, with 10 seats.
- **Same starting chips for everyone**, plus small/big blinds, with a list of **popular tournament stacks** (WSOP Main Event 60,000 · Deep-stack 30,000 · Live tournament 20,000 · Online MTT 10,000 · Home game 5,000 · Sit & Go 1,500 · Turbo 500) — click one to apply it.
- **Host controls**: change settings, press **START**, add/remove bots, kick players (they see *"You have been kicked"*) and **Transfer Host** to another real player.
- During a game: **Quit Game** (wait in the lobby — you see who is still *Cooking* and who is *Out of chips*) and **Return All To Lobby** (host).

![Lobby](docs/screenshots/lobby.png)

### 🤖 Bots
Fill any open seat with a computer player. Bots follow exactly the same rules and only choose legal moves. They estimate their winning chances with a quick Monte Carlo simulation, then play in their own style:

| Level | Style | On the clock |
|---|---|---|
| **Casual** | Loose and passive — calls too often, rarely raises, misjudges its hand now and then | Quick — at most about 8 seconds even when distracted; on short timers (20 s or less) it very occasionally lets the clock run out |
| **Experienced** | Solid and tight — plays by pot odds, value-bets, bluffs a little, respects big bets | Quick on easy spots, a few seconds longer on big decisions |
| **Veteran** | Tricky — uses position and stack size, push/fold when short, slow-plays monsters, semi-bluffs and bluff-raises | Same calm rhythm with any cards (no timing tells), tanks on big decisions, never runs out of time |

### 📱 Phones
- Phones play in **landscape** (a "turn your phone sideways" screen appears in portrait).
- **Dynamic scaling**: the table is laid out on a fixed design canvas and scaled to the screen, so every phone model shows the same layout — just bigger or smaller.
- Handles iPhone notches and the Dynamic Island, the home-indicator space, touch input, and an optional fullscreen button (Android).
- The log and hand-rankings panels expand to full size, with a close button.

![Phone](docs/screenshots/phone.png)

---

## 📋 Requirements

- **Server:** Windows (bundled Python), or any system with Python 3.10+.
- **Players:** a recent browser — Chrome, Edge, Firefox or Safari. On iPhone / iPad: **iOS 16 or newer**.
- All devices on the **same local network**.

> **For home / local networks only.** The connection isn't encrypted (plain HTTP), so don't make the server reachable from the internet.

## 🛠️ Troubleshooting

| Problem | Fix |
|---|---|
| A phone can't open the address | Check it's on the **same Wi-Fi** as the server PC (not mobile data or a guest network), and that Windows Firewall allows `python.exe` on **Private networks**. |
| The address stopped working | The PC's local IP can change (e.g. after a router restart). Use the new address shown in the server window. |
| The PIN box appears again | The host changed the PIN, or you were kicked — enter the current PIN. |
| "Too many wrong tries" | Wait the time shown; the lock-out doubles with every 5 wrong tries (up to 5 minutes). |
| The server says a port is busy | It tries the next ports automatically; or start it with `--port 9000`. |
| The page looks broken on an iPhone | Update to iOS 16 or newer. |
| No sound | The game has no sound files of its own — add a sound pack (see **Sounds**). Then tap the page once (browsers only play sound after a tap), check the 🔊 button, and on iPhone turn off the silent switch. |

---

## 🖼️ Custom avatars

Put images (`.png .jpg .jpeg .gif .svg .webp .bmp`, square works best) into the **`avatars/`** folder. They show up in the avatar picker after a page refresh — no restart needed. The included avatars are simple placeholders.

---

## 🗂️ Project structure

| Path | What it is |
|---|---|
| `start_poker.bat` | Windows launcher (uses the bundled Python) |
| `server.py` | Web server, lobby, hosting/permissions, bots' turns, game state API — Python standard library only |
| `poker.py` | Game rules: deck, hand evaluator, betting, side pots, and the hand timeline (banners → dealing → betting → showdown) |
| `bots.py` | Computer players: fast 7-card evaluator, Monte Carlo equity, the three play styles |
| `lock.html` | The bare PIN box shown to devices that haven't entered the lobby PIN |
| `static/index.html` | The single-page web app |
| `static/app.js` | Client: lobby, table, animations, scaling, layout fitting, syncing with the server |
| `static/i18n.js` | All on-screen text + hand/log wording |
| `static/style.css` | Styling, including the phone layout |
| `static/cards/` | Card faces (public-domain artwork, see Credits) |
| `sfx_mp3/`, `music_midi/` | Your own sound pack — optional, not included, git-ignored (see **Sounds**) |
| `avatars/` | Avatar images |
| `python/` | Portable Windows Python 3.14 (official *embeddable* package) |
| `docs/screenshots/` | Images used in this README |

### How it works
- The server (`server.py`) is a small threaded HTTP server built only on the Python standard library. Moves are sent with `POST /api/...`.
- Browsers ask `/api/state` for news and the server **holds the request until something changes** (long polling), then answers at once. Replies are small: only new log entries are sent, a tiny `{"same": true}` when nothing changed, and text is gzip-compressed. Connections are kept open, and static files are cached.
- The server is the single source of truth: it shuffles, deals, validates every action, runs the bots and drives a **per-hand timeline** (stage banner → dealer animation → betting). Each state says how far into each phase the table is and when it was sent; browsers correct for the network delay with an NTP-style clock sync, so animations line up on every screen.
- Each player only ever receives their own hole cards until the showdown.
- Text is never sent as finished sentences: the server sends message keys and data, and each browser writes the sentences itself.

### Development notes
- No build step and no dependencies — edit the files and refresh the browser (restart the server after changing Python files).
- The page links its scripts with a version number based on the file's modification time, so phones always load the latest code after a refresh.
- Debug views: open the game with **`?debug=layout`** to outline any table elements that come closer than 2 px, or **`?debug=perf`** for a live readout of update delay, clock offset, redraw / seat-fitting times and data use.
- For automated testing only, the environment variable `POKER_TEST_FAKE_IP=1` lets a request pretend to come from another computer (header `X-Fake-IP`) or simulate a slow network (header `X-Test-Delay`, in ms). It is off by default and `start_poker.bat` never sets it.

---

## 📜 License

This project is released under the **[MIT License](LICENSE)** — free for anyone to use, copy, modify and share, including commercially. Just keep the copyright notice.

The bundled portable Python in `python/` is not covered by this license; it keeps its own PSF License (see below). The card faces in `static/cards/` are public domain (see below).

## 📄 Credits

- Card faces: [Vector Playing Cards](https://github.com/notpeter/Vector-Playing-Cards), originally by Byron Knoll, released into the public domain (or WTFPL where public domain isn't recognised). The J / Q / K pictures were converted to WebP to keep them small.
- Portable Python: the official Windows embeddable package from [python.org](https://www.python.org/), distributed under the PSF License (see `python/LICENSE.txt`).
