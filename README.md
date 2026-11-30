# ♠ Texas Hold'em — LAN Poker ♥

A complete **Texas Hold'em poker game you host on your own computer**. Friends on the same Wi-Fi / local network join from any browser — PC, laptop or phone. No accounts, no internet, nothing to install: it ships with a **portable Python**, so you just double-click `start_poker.bat`.

Play with friends, fill empty seats with **bots of three difficulty levels**.

![Game table](docs/screenshots/game.png)

---

## ✨ Features

### 🃏 Real Texas Hold'em
- Full rules: rotating **dealer button**, **small / big blinds** (heads-up rule included), four betting rounds — **Pre-flop, Flop, Turn, River** — and the **Showdown**.
- **Fold, Check, Call, Bet, Raise, All-in**, correct **minimum raises**, **side pots** for all-ins, uncalled bets returned, split pots with odd chips handled.
- **Turn timer** (Off / 15 / 20 / 30 / 45 s, set by the host): a small white circle beside the active player empties as time runs out; when it's empty the player automatically checks, or folds if facing a bet.
- **2 to 10 players** (the Texas Hold'em limits). Players who run out of chips can only watch; the last player with chips wins.
- Proper hand evaluation (best 5 of 7 cards) for all 10 hand ranks, from Royal Flush down to High Card, with kickers.

### 🎬 A table that feels alive
- Classic oval table with players seated around it — inspired by the old Java poker games on Nokia phones.
- **Dealer's deck** on the table: hole cards are thrown to each player one at a time **in the real dealing order** (clockwise from the dealer's left), and the flop, turn and river cards fly from the deck to the table — with a deliberately choppy, retro few-frame animation.
- **Stage banners** — PRE-FLOP, FLOP, TURN, RIVER, SHOWDOWN — announce every street.
- At the showdown the other players' cards **flip face up**, everyone gets 2 seconds to look, then a **result window** compares every hand: rank, best 5 cards, card value, and *why* the winner won (e.g. *"Flush beats Straight"*, *"both have One Pair — wins on kicker: K vs Q"*).
- **Everything is synchronised**: the server runs each hand as a timeline, so every screen sees the same banner / deal / flip at the same moment, and nobody can act until the dealer has finished.

### 💡 Helpers for players
- **Best-hand finder**: your best possible hand is computed live from your cards + the board. The cards that make it are highlighted on the table (gold = the combination, blue = kickers) and the hand is highlighted in the **Hand Rankings** panel (bottom-right).
- **Action log** (bottom-left): the last 4 moves, expandable to the full history.
- **How To Play** window on the start screen explaining the rules.

![Showdown](docs/screenshots/showdown.png)

### 🏠 Lobby
- **Lobby PIN code**: the first player on the server PC chooses a 4-digit PIN. Until a device enters it, the server sends it nothing but a bare PIN box - no game name, page, scripts, images or data - so nobody can tell what is behind it. Everyone in the lobby can see the PIN to share it, and the host can **Change PIN code** at any time (players already in the lobby stay). 5 wrong tries lock that device out for 30 seconds, doubling each time; kicked players have to enter the PIN again.
- Shows every player's **name, avatar and local IP**, with 10 seats.
- **Same starting chips for everyone**, plus small/big blinds, with a list of **popular tournament stacks** (WSOP Main Event 60,000 · Deep-stack 30,000 · Live tournament 20,000 · Online MTT 10,000 · Home game 5,000 · Sit & Go 1,500 · Turbo 500) — click one to apply it.
- **Host controls**: the player on the server PC is the host by default and can **Transfer Host** to another real player. The host changes settings, presses **START**, adds/removes bots and kicks players (kicked players see *"You have been kicked"*).
- During a game: **Quit Game** (wait in the lobby — you see who is still *Cooking* and who is *Out of chips*) and **Return All To Lobby** (host).

![Lobby](docs/screenshots/lobby.png)

### 🤖 Bots
Fill any open seat with a computer player. Bots follow exactly the same rules and only choose legal moves. They estimate their winning chances with a quick Monte Carlo simulation, then play in their own style:

| Level | Style | On the clock |
|---|---|---|
| **Casual** | Loose and passive — calls too often, rarely raises, misjudges its hand now and then | Acts fast, but sometimes gets distracted and uses most of the timer — and once in a while lets it run out |
| **Experienced** | Solid and tight — plays by pot odds, value-bets, bluffs a little, respects big bets | Quick on easy spots, a few seconds longer on big decisions |
| **Veteran** | Tricky — uses position and stack size, push/fold when short, slow-plays monsters, semi-bluffs and bluff-raises | Same calm rhythm with any cards (no timing tells), tanks on big decisions, never runs out of time |

### 📱 Phones
- Phones play in **landscape** (a "turn your phone sideways" screen appears in portrait).
- **Dynamic scaling**: the table is laid out on a fixed design canvas and scaled to the screen, so every phone model shows the same layout — just bigger or smaller.
- Handles iPhone notches / home-indicator space, touch input, and an optional fullscreen button (Android).

![Phone](docs/screenshots/phone.png)

---

## 🚀 Quick start (Windows)

1. Download or clone this repository.
2. Double-click **`start_poker.bat`**.
3. The console shows the addresses, for example:
   ```
   On this computer:      http://localhost:8000
   From other computers:  http://192.168.1.23:8000
   ```
4. Open the first address on the server PC, join, and **choose the lobby PIN** (4 digits) when asked.
5. Everyone else on the same network opens the second address (phones too) and enters the PIN.
6. Press **Ctrl+C** in the console to stop the server.

> **Windows Firewall:** the first time, Windows may ask whether `python.exe` may accept network connections — allow it on **Private networks**, otherwise other devices can't connect.

**Options:** `start_poker.bat --port 9000` uses another port (if a port is busy the server tries the next one).

**Other systems (macOS / Linux):** the bundled Python is for Windows, but the app only needs **Python 3.10+** with no extra packages:
```bash
python3 server.py --port 8000
```

**Tip for iPhone:** Safari's address and tab bars take a lot of space in landscape — use *Share → Add to Home Screen* to play fullscreen.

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
| `static/app.js` | Client: lobby, table, animations, scaling, polling the server |
| `static/i18n.js` | All on-screen text + hand/log wording |
| `static/style.css` | Styling, including the phone layout |
| `avatars/` | Avatar images |
| `python/` | Portable Windows Python 3.14 (official *embeddable* package) |
| `docs/screenshots/` | Images used in this README |

### How it works
- The server (`server.py`) is a small threaded HTTP server built only on the Python standard library. Browsers poll `/api/state` a few times per second and send moves with `POST /api/...`.
- The server is the single source of truth: it shuffles, deals, validates every action, runs the bots and drives a **per-hand timeline** (stage banner → dealer animation → betting). Each client receives the current phase and how far into it the table is, so animations line up on every screen.
- Each player only ever receives their own hole cards until the showdown.
- Text is never sent as finished sentences: the server sends message keys and data, and each browser writes the sentences itself.

### Development notes
- No build step and no dependencies — edit the files and refresh the browser (restart the server after changing Python files).
- The page links its scripts with a version number based on the file's modification time, so phones always load the latest code after a refresh.
- For automated testing only, the environment variable `POKER_TEST_FAKE_IP=1` lets a request pretend to come from another computer (header `X-Fake-IP`). It is off by default and `start_poker.bat` never sets it.

---

## 📜 License

This project is released under the **[MIT License](LICENSE)** — free for anyone to use, copy, modify and share, including commercially. Just keep the copyright notice.

The bundled portable Python in `python/` is not covered by this license; it keeps its own PSF License (see below).

## 📄 Credits

- Portable Python: the official Windows embeddable package from [python.org](https://www.python.org/), distributed under the PSF License (see `python/LICENSE.txt`).
