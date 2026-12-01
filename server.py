"""Texas Hold'em LAN web server (Python standard library only).

Run:  python server.py [--port 8000]
Then open the printed address in a browser. Other computers on the same network
use the LAN address. Press Ctrl+C to stop.

Text shown to players is produced by the browser (English / Vietnamese), so the server
sends *keys + data* for log lines and errors; the English text is included as a fallback.
"""
import argparse
import gzip
import hashlib
import json
import mimetypes
import os
import random
import secrets
import socket
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

BASE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE)  # needed for the embeddable (portable) Python
import poker  # noqa: E402
import bots  # noqa: E402

STATIC_DIR = os.path.join(BASE, "static")
AVATAR_DIR = os.path.join(BASE, "avatars")
PACK_SFX_DIR = os.path.join(BASE, "sfx_mp3")      # optional local sound pack
PACK_MUSIC_DIR = os.path.join(BASE, "music_midi")
AVATAR_EXT = (".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".bmp")

MIN_PLAYERS = 2    # Texas Hold'em needs at least 2 players...
MAX_PLAYERS = 10   # ...and a standard full-ring table seats at most 10
OFFLINE_AFTER = 15  # seconds without polling -> considered disconnected
AUTO_ACT_AFTER = 20  # disconnected player's turn is auto checked/folded after this
LONG_POLL = 15      # a browser's state request waits up to this long for something to change
TICK = 0.1          # housekeeping interval (timers, bots, deal phases) in seconds
PASS_COOKIE = "lp"       # cookie holding a device's access pass (neutral name on purpose)
PASS_MAX_AGE = 12 * 3600  # seconds a browser keeps it (passes also end when the server stops)
PIN_TRIES = 5            # wrong lobby PINs allowed from one device before it must wait
PIN_LOCK = (30, 300)     # first wait (s), doubling each time up to this maximum
TURN_TIMES = (0, 15, 20, 30, 45)  # host's choices for seconds per decision (0 = no limit)
PLAYER_BONUS = 10        # extra seconds per turn for real players (bots get the plain time)

# names/notes are translated in the browser by `key`
RECOMMENDED = [
    {"key": "wsop", "name": "WSOP Main Event", "note": "World Series of Poker flagship", "chips": 60000, "sb": 100, "bb": 200},
    {"key": "deep", "name": "Deep-stack live event", "note": "Big series side events", "chips": 30000, "sb": 100, "bb": 200},
    {"key": "live", "name": "Standard live tournament", "note": "Casino daily / weekly", "chips": 20000, "sb": 100, "bb": 200},
    {"key": "mtt", "name": "Online tournament (MTT)", "note": "Typical online starting stack", "chips": 10000, "sb": 50, "bb": 100},
    {"key": "home", "name": "Home game", "note": "Classic home-game stack", "chips": 5000, "sb": 25, "bb": 50},
    {"key": "sng", "name": "Sit & Go", "note": "Single-table tournament", "chips": 1500, "sb": 10, "bb": 20},
    {"key": "turbo", "name": "Turbo / Hyper", "note": "Fast, short stacks", "chips": 500, "sb": 10, "bb": 20},
]

# English fallback text for log entries (the browser has its own EN/VI templates)
LOG_EN = {
    "hand_start": "--- Hand #{n} --- Dealer: {dealer}",
    "post_sb": "{name} posts small blind {amount}",
    "post_bb": "{name} posts big blind {amount}",
    "street": "{stage}: {cards}",
    "fold": "{name} folds", "check": "{name} checks", "call": "{name} calls {amount}",
    "bet": "{name} bets {amount}", "raise": "{name} raises {by} to {to}",
    "uncalled": "Uncalled {amount} returned to {name}",
    "win_fold": "{name} wins {amount} (everyone else folded)",
    "shows": "{name} shows {cards}", "win_pot": "{names} win {amount}",
    "busted": "{name} is out of chips and now watching",
    "champion": "*** {name} wins the game with {chips} chips! ***",
    "joined": "{name} joined the lobby", "left": "{name} left the lobby",
    "now_host": "{name} is now the host", "host_transfer": "{by} made {name} the host",
    "bot_added": "{by} added {name} ({level} bot)", "bot_removed": "{name} (bot) was removed",
    "kicked": "{name} was kicked from the lobby",
    "settings": "Starting chips set to {chips} (blinds {sb}/{bb})",
    "game_started": "Game started: {n} players, {chips} chips each, blinds {sb}/{bb}",
    "auto_act": "{name} is disconnected - auto {action} ({to_call} to call)",
    "timeout": "{name} ran out of time - auto {action} ({to_call} to call)",
    "pin_changed": "{name} changed the lobby PIN code",
    "master_host": "{name} entered the Master Code and is now the host",
    "turn_time": "Turn timer set to {sec} seconds",
    "turn_time_off": "Turn timer turned off",
    "ended": "Everyone was returned to the lobby",
    "quit": "{name} quit the game",
    "all_quit": "Every player quit - back to the lobby",
}

# English fallback text for errors (the browser translates by code)
ERR_EN = {
    "not_joined": "You are not in the lobby - please join again",
    "enter_name": "Please enter a name",
    "lobby_full": "Lobby is full ({max} players max for Texas Hold'em)",
    "only_manager": "Only the host can do that",
    "lobby_only": "You can only do that in the lobby",
    "unknown_level": "Unknown bot difficulty",
    "player_gone": "That player is no longer in the lobby",
    "cant_remove_self": "You can't remove yourself - use Leave instead",
    "whole_numbers": "Chips and blinds must be whole numbers",
    "chips_range": "Starting chips must be between 100 and 100,000,000",
    "blinds_invalid": "Blinds must be positive and the small blind can't exceed the big blind",
    "bb_too_big": "Big blind must be at most half the starting chips",
    "turn_time_invalid": "Turn time must be Off, 15, 20, 30 or 45 seconds",
    "pin_required": "Enter the lobby PIN code first",
    "pin_wrong": "Wrong PIN code ({left} tries left)",
    "pin_locked": "Too many wrong tries - wait {sec} seconds",
    "pin_format": "The PIN code must be exactly 4 digits",
    "master_wrong": "Wrong Master Code ({left} tries left)",
    "master_format": "The Master Code must be exactly 6 digits",
    "host_exists": "This lobby already has a host",
    "game_running": "A game is already running",
    "need_players": "Need at least {min} players to start",
    "no_game": "No game is running",
    "bad_amount": "Invalid amount",
    "bad_host_target": "Only a real, online player can be made host",
    "bad_request": "Bad request",
}


def lan_ips():
    ips = []
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))  # no packet is sent; just picks the outgoing interface
        ips.append(s.getsockname()[0])
        s.close()
    except OSError:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = info[4][0]
            if ip not in ips:
                ips.append(ip)
    except OSError:
        pass
    return [ip for ip in ips if not ip.startswith("127.")]


def sound_pack():
    """The optional local sound pack: sfx_mp3/*.mp3 and music_midi/*.mid next to server.py.
    Not part of the project (git-ignored) - the built-in sounds are used without it."""
    def names(folder, ext):
        try:
            return sorted(f[:-len(ext)] for f in os.listdir(folder) if f.lower().endswith(ext))
        except OSError:
            return []
    return {"sfx": names(PACK_SFX_DIR, ".mp3"), "music": names(PACK_MUSIC_DIR, ".mid")}


def list_avatars():
    os.makedirs(AVATAR_DIR, exist_ok=True)
    return sorted(f for f in os.listdir(AVATAR_DIR) if f.lower().endswith(AVATAR_EXT))


class ApiError(Exception):
    def __init__(self, code, **args):
        msg = ERR_EN.get(code, code)
        try:
            msg = msg.format(**args)
        except (KeyError, IndexError):
            pass
        super().__init__(msg)
        self.code = code
        self.args_ = args


class App:
    def __init__(self):
        self.lock = threading.RLock()
        # Long polling: a browser asking for news waits on this until something changes,
        # so every screen gets each action at once instead of on its next poll.
        self.changed = threading.Condition(self.lock)
        self._sig = None
        self.players = {}   # id -> player dict
        self.tokens = {}    # secret token -> id
        self.order = []     # join order
        # Nobody is the host until a player enters the Master Code (printed in the server
        # window at startup). The host can also hand the role over with "Transfer Host".
        self.host_id = None
        self.settings = {"chips": 10000, "sb": 50, "bb": 100, "turn_time": 20}
        self.game = None
        self.game_ids = []
        self.quit_ids = set()  # players who quit the running match (they wait in the lobby)
        self.log_entries = []
        # every log entry is numbered, so a browser only downloads the entries it hasn't seen;
        # log_epoch changes when the log is cleared (new game), telling browsers to start over
        self.log_seq = 0
        self.log_epoch = secrets.token_hex(3)
        self.server_ip = (lan_ips() or ["127.0.0.1"])[0]
        self.local_ips = set(lan_ips())
        self.kicked = {}      # token -> time, so the kicked client can be told why
        # Lobby PIN (4 digits): devices must enter it before they can even see the join page.
        # Master Code (6 digits): entering it in the lobby makes that player the host.
        # Both are random for every server start and printed in the server window.
        self.pin = f"{secrets.randbelow(10 ** 4):04d}"
        self.master = f"{secrets.randbelow(10 ** 6):06d}"
        self.passes = {}      # access pass (given for a correct PIN) -> ip it was given to
        self.pin_fails = {}   # ip -> {"n": wrong tries, "locks": times locked, "until": time}
        self.master_fails = {}  # the same, for wrong Master Codes
        self.bot_key = None   # the turn a bot is currently "thinking" about
        self.bot_at = 0.0     # when that bot will act

    # ---- utilities
    def log(self, key, **args):
        tmpl = LOG_EN.get(key, key)
        flat = {k: (", ".join(map(str, v)) if isinstance(v, list) else v) for k, v in args.items()}
        try:
            msg = tmpl.format(**flat)
        except (KeyError, IndexError):
            msg = tmpl
        self.log_seq += 1
        # ms: exactly when it happened (server clock) - browsers time the move's sound from it
        self.log_entries.append({"n": self.log_seq, "t": time.strftime("%H:%M:%S"), "ms": int(time.time() * 1000),
                                 "k": key, "a": args, "msg": msg})
        del self.log_entries[:-1000]

    def _player(self, token):
        pid = self.tokens.get(token or "")
        if not pid or pid not in self.players:
            raise ApiError("not_joined")
        return self.players[pid]

    def _online(self, p):
        return bool(p.get("bot")) or time.time() - p["last_seen"] < OFFLINE_AFTER

    def _humans(self):
        return [self.players[pid] for pid in self.order if not self.players[pid].get("bot")]

    def is_local(self, ip):
        """True when the request comes from the computer running the server."""
        if not ip:
            return False
        if ip.startswith("127.") or ip in ("::1", "localhost"):
            return True
        if ip not in self.local_ips:  # the LAN address may have changed since startup
            self.local_ips |= set(lan_ips())
        return ip in self.local_ips

    def _server_pc(self, p):
        return not p.get("bot") and self.is_local(p.get("ip", ""))

    def can_manage(self, p, ip=None):
        """Only the host manages the lobby (the server PC has no special powers)."""
        return p["id"] == self.host_id

    def _require_manage(self, p, ip):
        if not self.can_manage(p, ip):
            raise ApiError("only_manager")


    def _remove(self, pid, key="left"):
        p = self.players.pop(pid, None)
        if not p:
            return
        self.tokens.pop(p["token"], None)
        self.order.remove(pid)
        self.quit_ids.discard(pid)
        self.log(key, name=p["name"])
        if self.host_id == pid:  # the host left: nobody is host until the Master Code is entered
            self.host_id = None

    def _end_game(self, key="ended"):
        if self.game:
            self.log(key)
        self.game = None
        self.game_ids = []
        self.quit_ids = set()

    # ---- lobby PIN / Master Code
    def has_access(self, ip, pass_):
        """May this device see the join page / join? The server PC always may."""
        return self.is_local(ip) or pass_ in self.passes

    @staticmethod
    def _check_code(fails, ip, given, secret, wrong_code):
        """Compare a typed code; wrong tries from one device are limited (then it must wait,
        30 s doubling up to 5 min)."""
        now = time.time()
        f = fails.setdefault(ip, {"n": 0, "locks": 0, "until": 0})
        if now < f["until"]:
            raise ApiError("pin_locked", sec=int(f["until"] - now) + 1)
        if not secrets.compare_digest(given, secret):
            f["n"] += 1
            if f["n"] >= PIN_TRIES:
                wait = min(PIN_LOCK[1], PIN_LOCK[0] * 2 ** f["locks"])
                f.update(n=0, locks=f["locks"] + 1, until=now + wait)
                raise ApiError("pin_locked", sec=wait)
            raise ApiError(wrong_code, left=PIN_TRIES - f["n"])
        fails.pop(ip, None)

    def check_pin(self, data, ip):
        """A device enters the lobby PIN. Right -> an access pass; wrong tries are limited."""
        with self.lock:
            self._check_code(self.pin_fails, ip, str(data.get("pin", "")).strip(), self.pin, "pin_wrong")
            pass_ = secrets.token_urlsafe(16)
            self.passes[pass_] = ip
            return {"pass": pass_}

    def _host_active(self):
        """Is there a host who is still connected? (Then nobody else may use the Master Code.)"""
        host = self.players.get(self.host_id)
        return bool(host) and self._online(host)

    def master_code(self, data, ip):
        """A player enters the Master Code and becomes the host - only while the lobby has
        no host (or the host has lost connection)."""
        with self.lock:
            p = self._player(data.get("token"))
            if self.host_id == p["id"]:
                return {"ok": True}
            if self._host_active():
                raise ApiError("host_exists")
            code = str(data.get("code", "")).strip()
            if len(code) != 6 or not code.isdigit() or not code.isascii():
                raise ApiError("master_format")
            self._check_code(self.master_fails, ip, code, self.master, "master_wrong")
            self.host_id = p["id"]
            self.log("master_host", name=p["name"])
            return {"ok": True}

    def set_pin(self, data, ip):
        """The host changes the lobby PIN."""
        with self.lock:
            p = self._player(data.get("token"))
            self._require_manage(p, ip)
            pin = str(data.get("pin", "")).strip()
            if len(pin) != 4 or not pin.isdigit() or not pin.isascii():
                raise ApiError("pin_format")
            if pin != self.pin:
                self.pin = pin
                # devices that only entered the old PIN must enter the new one; devices with
                # a player in the lobby keep theirs (so a page refresh doesn't lock them out)
                joined_ips = {q.get("ip") for q in self.players.values() if not q.get("bot")}
                self.passes = {k: v for k, v in self.passes.items() if v in joined_ips}
                self.log("pin_changed", name=p["name"])
            return {"ok": True}

    # ---- API
    def join(self, data, ip):
        name = str(data.get("name", "")).strip()[:16]
        if not name:
            raise ApiError("enter_name")
        avatars = list_avatars()
        avatar = data.get("avatar")
        if avatar not in avatars:
            avatar = avatars[0] if avatars else ""
        with self.lock:
            old = self.tokens.get(data.get("token") or "")
            if old in self.players:  # already joined: just update the profile
                p = self.players[old]
                p.update(name=name, avatar=avatar, ip=ip, last_seen=time.time())
                return {"token": p["token"], "id": p["id"]}
            if not self.is_local(ip) and data.get("pass") not in self.passes:  # PIN first
                raise ApiError("pin_required")
            if len(self.players) >= MAX_PLAYERS:
                raise ApiError("lobby_full", max=MAX_PLAYERS)
            taken = {p["name"].lower() for p in self.players.values()}
            base, n = name, 2
            while name.lower() in taken:
                name = f"{base[:13]} {n}"
                n += 1
            pid, token = secrets.token_hex(4), secrets.token_urlsafe(16)
            self.players[pid] = {"id": pid, "token": token, "name": name, "avatar": avatar,
                                 "ip": ip, "last_seen": time.time()}
            self.tokens[token] = pid
            self.order.append(pid)
            self.log("joined", name=name)
            return {"token": token, "id": pid}

    def leave(self, data):
        with self.lock:
            p = self._player(data.get("token"))
            if self.game and p["id"] in self.game_ids:
                self.game.remove_player(p["id"])
            self._remove(p["id"])
            return {"ok": True}

    def add_bot(self, data, ip):
        with self.lock:
            p = self._player(data.get("token"))
            self._require_manage(p, ip)
            if self.game:
                raise ApiError("lobby_only")
            level = data.get("difficulty")
            if level not in bots.DIFFICULTIES:
                raise ApiError("unknown_level")
            if len(self.players) >= MAX_PLAYERS:
                raise ApiError("lobby_full", max=MAX_PLAYERS)
            taken = {q["name"] for q in self.players.values()}
            names = [n for n in bots.BOT_NAMES[level] if n not in taken] or \
                    [f"Bot {i}" for i in range(1, 100) if f"Bot {i}" not in taken]
            used = {q["avatar"] for q in self.players.values()}
            avatars = list_avatars()
            avatar = random.choice([a for a in avatars if a not in used] or avatars or [""])
            pid = "bot" + secrets.token_hex(3)
            self.players[pid] = {"id": pid, "token": None, "name": random.choice(names), "avatar": avatar,
                                 "ip": "", "last_seen": time.time(), "bot": level}
            self.order.append(pid)
            self.log("bot_added", by=p["name"], name=self.players[pid]["name"], level=level)
            return {"ok": True, "id": pid}

    def kick(self, data, ip):
        """Remove a bot or a joined player (host only, lobby only)."""
        with self.lock:
            p = self._player(data.get("token"))
            self._require_manage(p, ip)
            if self.game:
                raise ApiError("lobby_only")
            target = self.players.get(data.get("id"))
            if not target:
                raise ApiError("player_gone")
            if target["id"] == p["id"]:
                raise ApiError("cant_remove_self")
            if target.get("bot"):
                self._remove(target["id"], "bot_removed")
            else:
                self.kicked[target["token"]] = time.time()
                # the kicked device has to enter the PIN again to come back
                self.passes = {k: v for k, v in self.passes.items() if v != target.get("ip")}
                self._remove(target["id"], "kicked")
            return {"ok": True}

    def transfer_host(self, data, ip):
        """The host hands the role to another real, online player."""
        with self.lock:
            p = self._player(data.get("token"))
            self._require_manage(p, ip)
            target = self.players.get(data.get("id"))
            if not target:
                raise ApiError("player_gone")
            if target.get("bot") or target["id"] == self.host_id or not self._online(target):
                raise ApiError("bad_host_target")
            self.host_id = target["id"]
            self.log("host_transfer", by=p["name"], name=target["name"])
            return {"ok": True}

    def update_settings(self, data, ip):
        with self.lock:
            p = self._player(data.get("token"))
            self._require_manage(p, ip)
            if self.game:
                raise ApiError("lobby_only")
            try:
                chips, sb, bb = int(data["chips"]), int(data["sb"]), int(data["bb"])
            except (KeyError, TypeError, ValueError):
                raise ApiError("whole_numbers")
            if not 100 <= chips <= 100_000_000:
                raise ApiError("chips_range")
            if sb < 1 or bb < 2 or sb > bb:
                raise ApiError("blinds_invalid")
            if bb * 2 > chips:
                raise ApiError("bb_too_big")
            try:
                turn = int(data.get("turn_time", self.settings["turn_time"]))
            except (TypeError, ValueError):
                raise ApiError("whole_numbers")
            if turn not in TURN_TIMES:
                raise ApiError("turn_time_invalid")
            old = self.settings
            self.settings = {"chips": chips, "sb": sb, "bb": bb, "turn_time": turn}
            if (chips, sb, bb) != (old["chips"], old["sb"], old["bb"]):
                self.log("settings", chips=chips, sb=sb, bb=bb)
            if turn != old["turn_time"]:
                self.log("turn_time", sec=turn) if turn else self.log("turn_time_off")
            return {"ok": True}

    def start(self, data, ip):
        with self.lock:
            p = self._player(data.get("token"))
            self._require_manage(p, ip)
            if self.game:
                raise ApiError("game_running")
            seated = [self.players[pid] for pid in self.order if self._online(self.players[pid])]
            if len(seated) < MIN_PLAYERS:
                raise ApiError("need_players", min=MIN_PLAYERS)
            seated = seated[:MAX_PLAYERS]
            st = self.settings
            self.log_entries = []
            self.log_epoch = secrets.token_hex(3)
            self.quit_ids = set()
            self.log("game_started", n=len(seated), chips=st["chips"], sb=st["sb"], bb=st["bb"])
            self.game = poker.Table([(q["id"], q["name"], q["avatar"]) for q in seated],
                                    st["chips"], st["sb"], st["bb"], self.log, st["turn_time"],
                                    bonus_ids=[q["id"] for q in seated if not q.get("bot")], bonus=PLAYER_BONUS)
            self.game_ids = [q["id"] for q in seated]
            self.game.start_hand()
            return {"ok": True}

    def action(self, data):
        with self.lock:
            p = self._player(data.get("token"))
            if not self.game:
                raise ApiError("no_game")
            try:
                amount = int(data.get("amount") or 0)
            except (TypeError, ValueError):
                raise ApiError("bad_amount")
            try:
                self.game.act(p["id"], str(data.get("action")), amount)
            except poker.GameError as e:
                err = ApiError(e.code, **e.args_)
                err.args = (str(e),)
                raise err
            return {"ok": True}

    def quit_game(self, data):
        """Leave the running match and wait in the lobby until everyone returns."""
        with self.lock:
            p = self._player(data.get("token"))
            if not self.game:
                raise ApiError("no_game")
            if p["id"] in self.quit_ids:
                return {"ok": True}
            if p["id"] in self.game_ids:
                self.game.remove_player(p["id"])
            self.quit_ids.add(p["id"])
            self.log("quit", name=p["name"])
            # every real player has quit: nobody left to play for, so end the match
            humans_in_game = [pid for pid in self.game_ids
                              if pid in self.players and not self.players[pid].get("bot")]
            if humans_in_game and all(pid in self.quit_ids for pid in humans_in_game):
                self._end_game("all_quit")
            return {"ok": True}

    def end_game(self, data, ip):
        """"Return All To Lobby" (host)."""
        with self.lock:
            p = self._player(data.get("token"))
            self._require_manage(p, ip)
            self._end_game()
            return {"ok": True}

    # ---- periodic housekeeping (runs in a background thread)
    def tick(self):
        job = None
        with self.lock:
            now = time.time()
            for pid in list(self.order):
                p = self.players[pid]
                seated = self.game is not None and pid in self.game_ids
                if not p.get("bot") and not seated and now - p["last_seen"] > OFFLINE_AFTER:
                    self._remove(pid)
            if not self._humans():  # nobody left to play with: clear out the bots
                for pid in list(self.order):
                    self._remove(pid)
                self.game, self.game_ids, self.quit_ids = None, [], set()
            g = self.game
            if g:
                g.tick()
                if g.current is not None:
                    s = g.seats[g.current]
                    p = self.players.get(s.id)
                    if p and p.get("bot"):
                        job = self._bot_job(g, s, p, now)
                    elif p is None or now - p["last_seen"] > AUTO_ACT_AFTER:
                        legal = g.legal(s.id)
                        act = "check" if legal["can_check"] else "fold"
                        self.log("auto_act", name=s.name, action=act, to_call=legal["to_call"])
                        g.act(s.id, act)
        if job:  # think outside the lock so the web server stays responsive
            key, pid, view = job
            action, amount = bots.decide(view)
            with self.lock:
                g = self.game
                if g and self._turn_key(g) == key:
                    try:
                        g.act(pid, action, amount)
                    except ValueError:
                        legal = g.legal(pid)
                        if legal:
                            g.act(pid, "check" if legal["can_check"] else "call")

    @staticmethod
    def _turn_key(g):
        return (id(g), g.hand_no, g.stage, g.current, g.current_bet, g.pot())

    def _bot_job(self, g, s, p, now):
        key = self._turn_key(g)
        if key != self.bot_key:  # new turn: start "thinking" (each level uses the clock its own way)
            self.bot_key = key
            legal = g.legal(s.id)
            t = bots.think_time(p["bot"], dict(legal, stack=s.chips, stage=g.stage), g.turn_left())
            self.bot_at = float("inf") if t is None else now + t  # None: let the timer run out
            return None
        if now < self.bot_at:
            return None
        self.bot_at = now + 5  # don't start a second decision for the same turn
        legal = g.legal(s.id)
        n = len(g.seats)
        live = [x for x in g.seats if x.in_hand and not x.folded]
        behind, i = 0, g.current
        while i != g.dealer:  # players still to act after this bot (position)
            i = (i + 1) % n
            x = g.seats[i]
            if x.in_hand and not x.folded and not x.all_in:
                behind += 1
        view = dict(legal, difficulty=p["bot"], hole=list(s.hole), board=list(g.community),
                    stage=g.stage, bb=g.bb, sb=g.sb, stack=s.chips, stack_bb=s.chips / g.bb,
                    n_opp=len(live) - 1, n_behind=behind)
        return key, s.id, view

    # ---- state for one viewer
    def _public_sig(self):
        """A fingerprint of everything any browser can see (timers left out). It changes
        when a seat, the lobby, the log, a countdown second or the game view changes."""
        players = [(q["id"], q["name"], q["avatar"], q.get("ip"), self._online(q)) for q in
                   (self.players[i] for i in self.order)]
        data = [players, self.host_id, self.settings, self.pin, sorted(self.quit_ids), self.game_ids,
                len(self.kicked), self.log_seq, self.log_epoch,
                _without_times(self._game_view(None)) if self.game else None]
        return hashlib.blake2b(json.dumps(data, default=str, separators=(",", ":")).encode(), digest_size=8).digest()

    def wake(self, check=False):
        """Wake the waiting state requests. check=True (housekeeping): only when something
        visible changed; after a player's request it always wakes them."""
        with self.lock:
            if check:
                sig = self._public_sig()
                if sig == self._sig:
                    return
                self._sig = sig
            self.changed.notify_all()

    def state(self, token, ip, pass_="", log_after=None, log_epoch=None, seen=None):
        """One browser's view. To keep each poll small:
        - only log entries newer than log_after are sent (all of them when log_epoch is stale);
        - when nothing visible changed since the version `seen`, just {"same": true} is sent.
        Times (ms_left / ms_elapsed / ms_ago) don't count as changes: browsers run their
        timers and animations from the moment they first got them."""
        out = self._state(token, ip)
        if out.get("you") is None:
            return out
        log = self.log_entries[-300:]
        full = log_epoch != self.log_epoch or log_after is None or (log and log_after < log[0]["n"] - 1)
        out["version"] = hashlib.blake2b(json.dumps(
            [_without_times(out), self.log_epoch, self.log_seq], separators=(",", ":")).encode(), digest_size=8).hexdigest()
        if seen and seen == out["version"] and not full:
            return {"same": True}
        # the browser words every entry itself from k + a, so the English msg stays here
        out["log"] = [{k: v for k, v in e.items() if k != "msg"} for e in log if full or e["n"] > log_after]
        out["log_mode"] = "full" if full else "append"
        out["log_epoch"] = self.log_epoch
        return out

    def _state(self, token, ip):
        with self.lock:
            me = None
            pid = self.tokens.get(token or "")
            if pid in self.players:
                me = self.players[pid]
                me["last_seen"] = time.time()
                me["ip"] = ip
            if me is None:
                # not in the lobby (and the device may see the join page - see do_GET)
                return {"you": None, "kicked": self.kicked.pop(token, None) is not None if token else False}
            players = []
            for qid in self.order:
                q = self.players[qid]
                server_pc = self._server_pc(q)
                players.append({"id": qid, "name": q["name"], "avatar": q["avatar"],
                                "ip": self.server_ip if server_pc else q["ip"],
                                "server_pc": server_pc,
                                "is_host": qid == self.host_id, "online": self._online(q),
                                "in_game": qid in self.game_ids, "quit": qid in self.quit_ids,
                                "bot": q.get("bot")})
            kicked = self.kicked.pop(token, None) is not None if token else False
            in_lobby = me is not None and me["id"] in self.quit_ids
            out = {
                "you": {"id": me["id"], "name": me["name"], "avatar": me["avatar"],
                        "is_host": me["id"] == self.host_id,
                        "server_pc": self.is_local(ip),
                        "can_manage": self.can_manage(me, ip),
                        "quit": in_lobby} if me else None,
                "kicked": kicked,
                "phase": "game" if self.game and not in_lobby else "lobby",
                "game_running": self.game is not None,
                "lobby": {"players": players, "max": MAX_PLAYERS, "min": MIN_PLAYERS,
                          "settings": self.settings, "host_id": self.host_id, "pin": self.pin,
                          "host_active": self._host_active()},
                "match": self._match_view() if self.game else None,
                "game": self._game_view(me["id"] if me else None) if self.game and not in_lobby else None,
            }
            return out

    def _match_view(self):
        """Who is still in the running match - shown to players waiting in the lobby."""
        g = self.game
        out = []
        for s in g.seats:
            status = "quit" if s.quit else "out" if s.busted else "playing"
            out.append({"id": s.id, "name": s.name, "avatar": s.avatar, "chips": s.chips,
                        "status": status, "bot": (self.players.get(s.id) or {}).get("bot")})
        return {"hand_no": g.hand_no, "stage": g.stage, "seats": out}

    def _game_view(self, viewer):
        g = self.game
        show_ids = set()
        if g.result and g.result["type"] == "showdown":
            show_ids = {h["id"] for h in g.result["hands"]}
        elif g.phase and g.phase["name"] == "reveal":
            show_ids = {s.id for s in g.live()}  # showdown: everyone's cards flip up
        phase = None
        if g.phase:
            now = time.time()
            phase = {"name": g.phase["name"], "stage": g.phase["stage"], "kind": g.phase["kind"],
                     "id": g.phase["id"],
                     "ms_elapsed": int((now - g.phase["start"]) * 1000),
                     "ms_left": max(0, int((g.phase["until"] - now) * 1000)),
                     "ms_total": int((g.phase["until"] - g.phase["start"]) * 1000)}
        # recent payments into the pot: each browser animates chips from the player to the pot,
        # timed from when it happened (ms_ago), so all screens show the same frame at once
        now = time.time()
        chip_moves = [{"key": f"{g.uid}-{m['seq']}", "id": m["id"], "n": m["n"],
                       "ms_ago": int((now - m["t"]) * 1000)} for m in g.chip_moves if now - m["t"] < 3]
        turn = None
        left = g.turn_left()
        if left is not None:  # the current player's clock (drawn as a small draining circle)
            turn = {"seq": g.turn_seq, "ms_left": int(left * 1000), "ms_total": g.turn_limit() * 1000}
        seats = []
        for i, s in enumerate(g.seats):
            p = self.players.get(s.id)
            if s.id == viewer or s.id in show_ids:
                cards = list(s.hole)
            elif s.hole and not s.folded:
                cards = ["XX", "XX"]  # face down
            else:
                cards = []
            seats.append({
                "id": s.id, "name": s.name, "avatar": s.avatar, "chips": s.chips, "bet": s.bet,
                "total": s.total, "folded": s.folded, "all_in": s.all_in, "busted": s.busted,
                "quit": s.quit, "in_hand": s.in_hand, "cards": cards, "last_action": s.last_action,
                "is_dealer": i == g.dealer, "is_sb": i == g.sb_idx, "is_bb": i == g.bb_idx,
                "is_current": i == g.current, "online": bool(p) and self._online(p),
                "bot": p.get("bot") if p else None,
            })
        me_seat = g.seats[g.seat_of(viewer)] if viewer and g.seat_of(viewer) is not None else None
        my_best = None
        if me_seat and me_seat.hole and not me_seat.folded and g.stage != "game_over":
            my_best = poker.best_hand(me_seat.hole + g.community)
        return {
            "hand_no": g.hand_no, "stage": g.stage, "sb": g.sb, "bb": g.bb,
            "phase": phase,
            "dealing": bool(phase and phase["name"] == "deal"),
            "turn": turn,
            "community": g.community, "pot": g.pot(), "seats": seats, "chip_moves": chip_moves,
            "current_id": g.seats[g.current].id if g.current is not None else None,
            "actions": g.legal(viewer) if viewer else None,
            "my_best": my_best,
            "is_player": me_seat is not None,
            "spectating": me_seat is None or me_seat.busted,
            "result": g.result,
            "next_hand_in": max(0, round(g.next_hand_at - time.time())) if g.next_hand_at and g.stage == "hand_over" else None,
            # precise countdown for the result window's draining bar
            "next_hand": {"ms_left": max(0, int((g.next_hand_at - time.time()) * 1000)),
                          "ms_total": int(g.next_hand_delay * 1000),
                          "final": g.final_hand()}  # the countdown leads to the champion screen
                         if g.next_hand_at and g.stage == "hand_over" else None,
            "champion": g.champion,
        }


APP = App()


# text types worth compressing; images like PNG / WebP are compressed already
COMPRESSIBLE = {"application/json", "text/javascript", "text/css", "text/html", "image/svg+xml", "text/plain"}
GZ_CACHE = {}  # (file path, etag) -> gzip bytes


def _without_times(o):
    """A copy of a state with the countdown / animation times left out (see App.state).
    chip_moves is left out too: a new one always comes with a bet / pot change anyway, and an
    old one dropping off the list 3 s later shouldn't make every browser update."""
    if isinstance(o, dict):
        return {k: _without_times(v) for k, v in o.items() if k not in ("ms_left", "ms_elapsed", "ms_ago", "chip_moves")}
    if isinstance(o, list):
        return [_without_times(v) for v in o]
    return o


class Handler(BaseHTTPRequestHandler):
    # HTTP/1.1 keeps each browser's connection open between polls (no new connection
    # 3 times a second). Every response sends Content-Length, which this needs.
    protocol_version = "HTTP/1.1"
    timeout = 30  # close connections that stay idle this long (long polls answer within 15 s)
    server_version = "TexasPoker/1.0"

    def log_message(self, *args):
        pass  # keep the console clean

    def _send(self, code, body, ctype, cache="no-cache", headers=(), gz_key=None):
        """Send a response. Text bigger than 1 KB is gzip-compressed for browsers that accept
        it (all do); a static file's compressed copy is kept (gz_key) so it is made once."""
        gz = (len(body) > 1024 and ctype.split(";")[0] in COMPRESSIBLE
              and "gzip" in (self.headers.get("Accept-Encoding") or ""))
        if gz:
            packed = GZ_CACHE.get(gz_key) if gz_key else None
            if packed is None:
                packed = gzip.compress(body, compresslevel=5)
                if gz_key:
                    if len(GZ_CACHE) > 300:
                        GZ_CACHE.clear()
                    GZ_CACHE[gz_key] = packed
            body = packed
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache)
        if gz:
            self.send_header("Content-Encoding", "gzip")
        if ctype.split(";")[0] in COMPRESSIBLE:
            self.send_header("Vary", "Accept-Encoding")
        for k, v in headers:
            self.send_header(k, v)
        self.end_headers()
        self._test_delay()  # the way back
        self.wfile.write(body)

    def _test_delay(self):
        """Test hook only (like X-Fake-IP): with POKER_TEST_FAKE_IP=1 a request can ask to be
        slowed down to simulate a slow network - half of X-Test-Delay before the request is
        handled, half before the reply is sent. Off by default."""
        if os.environ.get("POKER_TEST_FAKE_IP") == "1" and self.headers.get("X-Test-Delay"):
            time.sleep(min(2000, int(self.headers["X-Test-Delay"])) / 2000)

    def _json(self, obj, code=200, headers=()):
        self._send(code, json.dumps(obj).encode("utf-8"), "application/json; charset=utf-8", headers=headers)

    def _pass(self):
        """The access pass from this browser's cookie ("" if none)."""
        for part in (self.headers.get("Cookie") or "").split(";"):
            k, _, v = part.strip().partition("=")
            if k == PASS_COOKIE:
                return v
        return ""

    def _allowed(self):
        """Has this device entered the lobby PIN (or is it the server PC)?"""
        return APP.has_access(self._ip(), self._pass())

    def _lock_page(self):
        """The only thing a device without the PIN can load: a bare PIN box (lock.html).
        It deliberately says nothing about what is behind it - not even in its source."""
        with open(os.path.join(BASE, "lock.html"), "rb") as f:
            self._send(200, f.read(), "text/html; charset=utf-8", cache="no-store")

    def _file(self, root, rel, cache="no-cache"):
        path = os.path.realpath(os.path.join(root, unquote(rel)))
        if not path.startswith(os.path.realpath(root) + os.sep) or not os.path.isfile(path):
            return self._send(404, b"Not found", "text/plain")
        st = os.stat(path)
        etag = f'"{int(st.st_mtime)}-{st.st_size}"'
        if self.headers.get("If-None-Match") == etag:  # the browser's copy is still current
            self.send_response(304)
            self.send_header("ETag", etag)
            self.send_header("Cache-Control", cache)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        ctype = mimetypes.guess_type(path)[0] or "application/octet-stream"
        if path.endswith(".svg"):
            ctype = "image/svg+xml"
        elif path.endswith(".webp"):
            ctype = "image/webp"
        elif path.endswith(".wav"):
            ctype = "audio/wav"
        elif path.endswith(".mp3"):
            ctype = "audio/mpeg"
        elif path.endswith(".mid"):
            ctype = "audio/midi"
        elif path.endswith(".js"):
            ctype = "text/javascript; charset=utf-8"
        elif path.endswith((".css", ".html")):
            ctype += "; charset=utf-8"
        with open(path, "rb") as f:
            self._send(200, f.read(), ctype, cache=cache, headers=[("ETag", etag)], gz_key=(path, etag))

    def _index(self):
        """index.html with versioned asset links, so browsers (iPhone Safari especially)
        always load the current app.js / style.css / i18n.js after an update."""
        with open(os.path.join(STATIC_DIR, "index.html"), encoding="utf-8") as f:
            html = f.read()
        for name in ("app.js", "style.css", "i18n.js"):
            path = os.path.join(STATIC_DIR, name)
            if os.path.exists(path):
                v = int(os.path.getmtime(path))
                html = html.replace(f"/static/{name}\"", f"/static/{name}?v={v}\"")
        self._send(200, html.encode("utf-8"), "text/html; charset=utf-8", cache="no-store")

    def do_GET(self):
        self._test_delay()  # the way there
        url = urlparse(self.path)
        path = url.path
        if not self._allowed():
            # no PIN yet: nothing of the app is served - not the page, scripts, images or data
            if path in ("/", "/index.html"):
                return self._lock_page()
            if path == "/api/state":  # an open app page whose access ended: it reloads
                token = parse_qs(url.query).get("token", [""])[0]
                with APP.lock:  # a kicked player is still told why, before the PIN box
                    kicked = bool(token) and APP.kicked.pop(token, None) is not None
                return self._json({"locked": True, "kicked": True} if kicked else {"locked": True})
            return self._send(404, b"Not found", "text/plain")
        if path in ("/", "/index.html"):
            return self._index()
        if path.startswith("/static/"):
            rel = path[len("/static/"):]
            # app.js / style.css / i18n.js are linked as ?v=<file time>, so a copy can be kept
            # until the file changes; card pictures never change; anything else is checked
            if "v=" in url.query:
                cache = "public, max-age=31536000, immutable"
            elif rel.startswith(("cards/", "sounds/")):  # card pictures and sounds never change
                cache = "public, max-age=604800"
            else:
                cache = "no-cache"
            return self._file(STATIC_DIR, rel, cache)
        if path.startswith("/avatars/"):
            return self._file(AVATAR_DIR, path[len("/avatars/"):])
        if path.startswith("/pack/sfx/"):  # optional local sound pack (see README)
            return self._file(PACK_SFX_DIR, path[len("/pack/sfx/"):])
        if path.startswith("/pack/music/"):
            return self._file(PACK_MUSIC_DIR, path[len("/pack/music/"):])  # can be swapped any time
        if path == "/api/config":
            return self._json({"avatars": list_avatars(), "recommended": RECOMMENDED, "turn_times": TURN_TIMES, "player_bonus": PLAYER_BONUS, "sound_pack": sound_pack(),
                               "hand_ranks": poker.HAND_RANKS,
                               "bot_levels": [{"key": k, "name": d["name"], "desc": d["desc"]}
                                              for k, d in bots.DIFFICULTIES.items()],
                               "min_players": MIN_PLAYERS, "max_players": MAX_PLAYERS})
        if path == "/api/state":
            q = parse_qs(url.query)
            arg = lambda k: q.get(k, [None])[0]
            try:
                after = int(arg("la")) if arg("la") is not None else None
            except ValueError:
                after = None
            # wait=1: long poll - when nothing changed since the browser's version, hold the
            # request until something does (or LONG_POLL seconds pass), then answer at once
            deadline = time.time() + (LONG_POLL if arg("wait") == "1" else 0)
            with APP.lock:
                while True:
                    out = APP.state(arg("token") or "", self._ip(), self._pass(),
                                    log_after=after, log_epoch=arg("le"), seen=arg("v"))
                    left = deadline - time.time()
                    if not out.get("same") or left <= 0:
                        break
                    APP.changed.wait(min(1.0, left))  # also re-checks every second
            out["now"] = int(time.time() * 1000)  # send time: the browser works out how old this is
            return self._json(out)
        if path == "/api/time":  # clock sync ping (see syncClock in app.js)
            return self._json({"now": time.time() * 1000})
        self._send(404, b"Not found", "text/plain")

    def _ip(self):
        # Test hook only: with POKER_TEST_FAKE_IP=1 set, a request can pretend to come from
        # another computer (so automated tests can simulate remote players). Off by default.
        if os.environ.get("POKER_TEST_FAKE_IP") == "1" and self.headers.get("X-Fake-IP"):
            return self.headers["X-Fake-IP"]
        return self.client_address[0]

    def do_POST(self):
        self._test_delay()
        ip = self._ip()
        if urlparse(self.path).path == "/api/pin":  # right PIN -> access pass in a cookie
            try:
                length = int(self.headers.get("Content-Length") or 0)
                data = json.loads(self.rfile.read(length) or b"{}") if length else {}
                pass_ = APP.check_pin(data, ip)["pass"]
            except ApiError as e:
                return self._json({"error": str(e), "code": e.code, "args": e.args_}, 400)
            except (json.JSONDecodeError, ValueError):
                return self._json({"error": ERR_EN["bad_request"], "code": "bad_request", "args": {}}, 400)
            cookie = f"{PASS_COOKIE}={pass_}; Path=/; Max-Age={PASS_MAX_AGE}; HttpOnly; SameSite=Strict"
            return self._json({"ok": True}, headers=[("Set-Cookie", cookie)])
        routes = {"/api/join": lambda d: APP.join(dict(d, **{"pass": self._pass()}), ip),
                  "/api/leave": APP.leave,
                  "/api/settings": lambda d: APP.update_settings(d, ip),
                  "/api/start": lambda d: APP.start(d, ip),
                  "/api/action": APP.action,
                  "/api/quit": APP.quit_game,
                  "/api/end": lambda d: APP.end_game(d, ip),
                  "/api/add_bot": lambda d: APP.add_bot(d, ip),
                  "/api/kick": lambda d: APP.kick(d, ip),
                  "/api/transfer_host": lambda d: APP.transfer_host(d, ip),
                  "/api/master": lambda d: APP.master_code(d, ip),
                  "/api/set_pin": lambda d: APP.set_pin(d, ip)}
        fn = routes.get(urlparse(self.path).path)
        if not fn:
            return self._send(404, b"Not found", "text/plain")
        try:
            length = int(self.headers.get("Content-Length") or 0)
            data = json.loads(self.rfile.read(length) or b"{}") if length else {}
            result = fn(data)
            APP.wake()  # every waiting browser hears about it right away
            self._json(result)
        except ApiError as e:
            self._json({"error": str(e), "code": e.code, "args": e.args_}, 400)
        except json.JSONDecodeError:
            self._json({"error": ERR_EN["bad_request"], "code": "bad_request", "args": {}}, 400)


class QuietHTTPServer(ThreadingHTTPServer):
    """Phones drop their open connection whenever they lock, sleep or leave the Wi-Fi - that's
    normal with kept-open connections, so it isn't printed as an error. Real errors still are."""

    def handle_error(self, request, client_address):
        if isinstance(sys.exc_info()[1], (ConnectionError, TimeoutError)):
            return
        super().handle_error(request, client_address)


def ticker():
    while True:
        try:
            APP.tick()
            APP.wake(check=True)
        except Exception as e:  # never let the housekeeping thread die
            print("tick error:", e)
        time.sleep(TICK)


def enable_colors():
    """Turn on colour codes in the Windows console (cmd.exe needs it switched on).
    Returns False when the output can't show colours (e.g. redirected to a file)."""
    if not sys.stdout.isatty():
        return False
    if os.name == "nt":
        try:
            import ctypes
            k32 = ctypes.windll.kernel32
            handle = k32.GetStdHandle(-11)  # standard output
            mode = ctypes.c_ulong()
            if not k32.GetConsoleMode(handle, ctypes.byref(mode)):
                return False
            k32.SetConsoleMode(handle, mode.value | 0x0004)  # ENABLE_VIRTUAL_TERMINAL_PROCESSING
        except (AttributeError, OSError):
            return False
    return True


def main():
    parser = argparse.ArgumentParser(description="Texas Hold'em LAN server")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--host", default="0.0.0.0")
    args = parser.parse_args()

    httpd = None
    for port in range(args.port, args.port + 20):
        try:
            httpd = QuietHTTPServer((args.host, port), Handler)
            break
        except OSError:
            continue
    if not httpd:
        print(f"Could not open a port between {args.port} and {args.port + 19}")
        sys.exit(1)
    httpd.daemon_threads = True
    port = httpd.server_address[1]
    threading.Thread(target=ticker, daemon=True).start()

    line = "=" * 60
    print(line)
    print("  TEXAS HOLD'EM POKER SERVER is running")
    print(line)
    print(f"  On this computer:      http://localhost:{port}")
    ips = lan_ips()
    if ips:
        print(f"  From other computers:  http://{ips[0]}:{port}")
    for ip in ips[1:]:
        print(f"  (other network adapter) http://{ip}:{port}")
    print(line)
    print(f"  Avatars folder: {AVATAR_DIR}")
    print(line)
    # bold bright yellow PIN, bold bright green Master Code
    pin_c, master_c, off = ("\033[1;93m", "\033[1;92m", "\033[0m") if enable_colors() else ("", "", "")
    print(f"  LOBBY PIN CODE:  {pin_c}  {APP.pin}  {off}    give this to the players - they enter it to join")
    print(f"  MASTER CODE:     {master_c} {APP.master} {off}    keep it secret - enter it in the lobby to become the HOST")
    print("  (new codes are made every time the server starts)")
    print(line)
    print("  Press Ctrl+C to stop the server.")
    print(line, flush=True)
    try:
        httpd.serve_forever(poll_interval=0.3)
    except KeyboardInterrupt:
        print("\nShutting down... bye!")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
