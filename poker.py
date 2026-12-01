"""Texas Hold'em rules engine: cards, hand evaluation, betting rounds and side pots.

Cards are 2-character strings: rank + suit, e.g. "As" (ace of spades), "Td" (ten of diamonds).
"""
import itertools
import random
import time
from collections import Counter

RANKS = "23456789TJQKA"
SUITS = "shdc"
VALUE = {r: i + 2 for i, r in enumerate(RANKS)}
NAMES = {2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight",
         9: "Nine", 10: "Ten", 11: "Jack", 12: "Queen", 13: "King", 14: "Ace"}
PLURAL = {v: (n + "es" if n == "Six" else n + "s") for v, n in NAMES.items()}
SHORT = {v: (str(v) if v <= 10 else "JQKA"[v - 11]) for v in range(2, 15)}

# Best -> worst. Shown in the "Hand rankings" panel.
HAND_RANKS = [
    {"key": "royal_flush", "name": "Royal Flush", "example": ["As", "Ks", "Qs", "Js", "Ts"],
     "desc": "A, K, Q, J, 10 of the same suit"},
    {"key": "straight_flush", "name": "Straight Flush", "example": ["9h", "8h", "7h", "6h", "5h"],
     "desc": "Five in a row, same suit"},
    {"key": "four_kind", "name": "Four of a Kind", "example": ["Qs", "Qh", "Qd", "Qc", "7s"],
     "desc": "Four cards of the same rank"},
    {"key": "full_house", "name": "Full House", "example": ["Kh", "Kd", "Ks", "4c", "4h"],
     "desc": "Three of a kind plus a pair"},
    {"key": "flush", "name": "Flush", "example": ["Ad", "Jd", "8d", "5d", "2d"],
     "desc": "Five cards of the same suit"},
    {"key": "straight", "name": "Straight", "example": ["Tc", "9d", "8h", "7s", "6c"],
     "desc": "Five in a row, mixed suits"},
    {"key": "three_kind", "name": "Three of a Kind", "example": ["7h", "7d", "7c", "Ks", "2d"],
     "desc": "Three cards of the same rank"},
    {"key": "two_pair", "name": "Two Pair", "example": ["Jh", "Jc", "5s", "5d", "Ah"],
     "desc": "Two different pairs"},
    {"key": "pair", "name": "One Pair", "example": ["9s", "9c", "Ah", "Kd", "4s"],
     "desc": "Two cards of the same rank"},
    {"key": "high_card", "name": "High Card", "example": ["Ah", "Jd", "8c", "5s", "3h"],
     "desc": "Nothing else - highest card plays"},
]
RANK_NAME = {h["key"]: h["name"] for h in HAND_RANKS}
CAT_KEY = {0: "high_card", 1: "pair", 2: "two_pair", 3: "three_kind", 4: "straight",
           5: "flush", 6: "full_house", 7: "four_kind", 8: "straight_flush"}


def new_deck():
    deck = [r + s for r in RANKS for s in SUITS]
    random.SystemRandom().shuffle(deck)
    return deck


def card_text(c):
    return SHORT[VALUE[c[0]]] + {"s": "♠", "h": "♥", "d": "♦", "c": "♣"}[c[1]]


# --------------------------------------------------------------------------- evaluation

def _score(cards):
    """Strength of 1..5 cards as (category, tiebreak tuple). Bigger tuple = better hand."""
    vals = sorted((VALUE[c[0]] for c in cards), reverse=True)
    counts = Counter(vals)
    groups = sorted(counts.items(), key=lambda kv: (kv[1], kv[0]), reverse=True)
    tb = tuple(v for v, _ in groups)
    five = len(cards) == 5
    flush = five and len({c[1] for c in cards}) == 1
    straight = 0
    if five and len(counts) == 5:
        if vals[0] - vals[4] == 4:
            straight = vals[0]
        elif vals == [14, 5, 4, 3, 2]:
            straight = 5  # the "wheel": A-2-3-4-5
    top = groups[0][1]
    second = groups[1][1] if len(groups) > 1 else 0
    if straight and flush:
        return 8, (straight,)
    if top == 4:
        return 7, tb
    if top == 3 and second >= 2:
        return 6, tb
    if flush:
        return 5, tuple(vals)
    if straight:
        return 4, (straight,)
    if top == 3:
        return 3, tb
    if top == 2 and second == 2:
        return 2, tb
    if top == 2:
        return 1, tb
    return 0, tuple(vals)


def best_hand(cards):
    """Best poker hand that can be made from the given cards (2..7 of them).

    Returns a dict with the rank, a human description, the cards used ("cards") and
    the cards that actually form the combination ("core", e.g. the two cards of a pair).
    """
    cards = [c for c in cards if c]
    if not cards:
        return None
    k = min(5, len(cards))
    best = None
    for combo in itertools.combinations(cards, k):
        s = _score(combo)
        if best is None or s > best[0]:
            best = (s, combo)
    (cat, tb), combo = best
    key = "royal_flush" if cat == 8 and tb[0] == 14 else CAT_KEY[cat]

    counts = Counter(VALUE[c[0]] for c in combo)
    if cat in (4, 8) and tb[0] == 5:  # wheel: show the ace as the low card
        ordered = sorted(combo, key=lambda c: VALUE[c[0]] % 14, reverse=True)
    else:
        ordered = sorted(combo, key=lambda c: (counts[VALUE[c[0]]], VALUE[c[0]]), reverse=True)

    if cat in (4, 5, 6, 8):
        core_vals = None  # every card is part of the combination
    elif cat == 2:
        core_vals = {tb[0], tb[1]}
    else:  # quads, trips, pair, high card
        core_vals = {tb[0]}
    if core_vals is None:
        core = list(ordered)
    elif cat == 0:
        core = [ordered[0]]
    else:
        core = [c for c in ordered if VALUE[c[0]] in core_vals]
    kickers = [c for c in ordered if c not in core]

    hi = tb[0]
    desc = {
        8: "Royal Flush" if hi == 14 else f"Straight Flush, {NAMES[hi]}-high",
        7: f"Four {PLURAL[hi]}",
        6: f"Full House, {PLURAL[hi]} full of {PLURAL[tb[1]]}" if len(tb) > 1 else "",
        5: f"Flush, {NAMES[hi]}-high",
        4: f"Straight, {NAMES[hi]}-high",
        3: f"Three {PLURAL[hi]}",
        2: f"Two Pair, {PLURAL[hi]} and {PLURAL[tb[1]]}" if len(tb) > 1 else "",
        1: f"Pair of {PLURAL[hi]}",
        0: f"High Card, {NAMES[hi]}",
    }[cat]
    if kickers:
        desc += " (kicker " + ", ".join(SHORT[VALUE[c[0]]] for c in kickers) + ")"

    return {
        "key": key,
        "rank_name": RANK_NAME[key],
        "rank_index": next(i for i, h in enumerate(HAND_RANKS) if h["key"] == key),
        "desc": desc,
        "kick": [VALUE[c[0]] for c in kickers],
        "cards": ordered,
        "core": core,
        "value": sum(VALUE[c[0]] for c in ordered),
        "strength": [cat, list(tb)],
    }


def _strength(h):
    return (h["strength"][0], tuple(h["strength"][1]))


def explain(win, lose):
    """Why hand `win` beats hand `lose` (both from best_hand).
    Returns (english_text, data) - data lets the client explain it in any language."""
    (wc, wt), (lc, lt) = _strength(win), _strength(lose)
    if wc != lc or win["key"] != lose["key"]:
        return (f"{win['rank_name']} beats {lose['rank_name']}",
                {"type": "beats", "win": win["key"], "lose": lose["key"]})
    for i, (a, b) in enumerate(zip(wt, lt)):
        if a != b:
            if wc in (4, 8):
                label = "higher straight"
            elif wc == 1:
                label = "higher pair" if i == 0 else "kicker"
            elif wc == 2:
                label = ["higher top pair", "higher second pair", "kicker"][min(i, 2)]
            elif wc == 3:
                label = "higher three of a kind" if i == 0 else "kicker"
            elif wc == 6:
                label = "higher three of a kind" if i == 0 else "higher pair"
            elif wc == 7:
                label = "higher four of a kind" if i == 0 else "kicker"
            else:
                label = "higher card" if i == 0 else "kicker"
            return (f"both have {win['rank_name']} - wins on {label}: {SHORT[a]} vs {SHORT[b]}",
                    {"type": "kicker", "rank": win["key"], "label": label, "a": a, "b": b})
    return "identical hands", {"type": "identical"}


# --------------------------------------------------------------------------- table / betting

class GameError(ValueError):
    """A rule violation. `code` + `args_` let the client show it in any language."""
    def __init__(self, code, message, **args):
        super().__init__(message)
        self.code = code
        self.args_ = args


def _short_hand(h):
    """Compact hand description the client can put into words in any language."""
    return {"key": h["key"], "tb": h["strength"][1], "kick": h["kick"], "desc": h["desc"]}


class Seat:
    def __init__(self, pid, name, avatar, chips):
        self.id = pid
        self.name = name
        self.avatar = avatar
        self.chips = chips
        self.busted = False
        self.quit = False      # left the match (counts as out)
        self.reset()

    def reset(self):
        self.hole = []
        self.bet = 0          # chips put in during the current betting round
        self.total = 0        # chips put in during the whole hand
        self.folded = False
        self.all_in = False
        self.acted = False
        self.in_hand = not self.busted and not self.quit
        self.last_action = None   # {"k": fold|check|call|bet|raise|allin|sb|bb|quit, "n": amount}


class Table:
    STAGES = ["preflop", "flop", "turn", "river"]
    # ---- Timeline of every hand (the same for every player's screen) --------------------
    #   PRE-FLOP banner -> dealer throws the hole cards -> betting
    #   FLOP / TURN / RIVER banner -> dealer places the card(s) -> betting
    #   SHOWDOWN banner -> other players' cards flip up -> result 2 s after the flip
    # While a banner shows or the dealer works, nobody can act (self.current is None).
    # The browser animates with the same timings (app.js), using the time left in each phase.
    BANNER_TIME = 2.8                    # a stage banner stays on screen this long
    DEAL_GAP, DEAL_FLIGHT = 0.11, 0.38   # hole cards: gap between cards, flight time
    BOARD_GAP, BOARD_FLIGHT = 0.32, 0.75 # table cards: gap between cards, flight time
    REVEAL_TIME = 2.5                    # flip animation (0.5 s) + 2 s to look at everyone's cards
    SETTLE = 0.2                         # small pause after the last card lands

    def __init__(self, players, chips, sb, bb, log, turn_time=0, bonus_ids=(), bonus=0):
        """players: list of (id, name, avatar) in seating order. log: callable(key, **args).
        turn_time: seconds each player has to act (0 = no limit).
        bonus_ids / bonus: these players (the humans) get `bonus` extra seconds per turn."""
        self.turn_time = turn_time
        self.bonus_ids, self.bonus = set(bonus_ids), bonus
        # Every payment into the pot (blinds, calls, bets, raises, all-ins), with the time it
        # happened, so every browser can play the "chips fly to the pot" animation in sync.
        self.uid = "%08x" % random.getrandbits(32)
        self.chip_seq = 0
        self.chip_moves = []
        self.turn_start = 0.0  # when the current player's turn began
        self.turn_seq = 0      # counts turns, so clients can tell one turn from the next
        self.phase = None      # {"name": banner|deal|reveal, "stage", "kind", "start", "until", "id"}
        self.phase_seq = 0
        self.seats = [Seat(pid, name, av, chips) for pid, name, av in players]
        self.sb, self.bb = sb, bb
        self.log = log
        self.dealer = random.randrange(len(self.seats)) - 1
        self.sb_idx = self.bb_idx = None
        self.hand_no = 0
        self.stage = "starting"
        self.community = []
        self.deck = []
        self.current = None
        self.current_bet = 0
        self.min_raise = bb
        self.result = None
        self.next_hand_at = None
        self.champion = None

    # Whose turn it is. Every time a turn starts (current gets a seat), the turn clock restarts.
    @property
    def current(self):
        return self._current

    @current.setter
    def current(self, i):
        self._current = i
        if i is not None:
            self.turn_start = time.time()
            self.turn_seq += 1

    def turn_limit(self):
        """Seconds the current player has for this turn (0 = no clock)."""
        if self._current is None or not self.turn_time:
            return 0
        extra = self.bonus if self.seats[self._current].id in self.bonus_ids else 0
        return self.turn_time + extra

    def turn_left(self, now=None):
        """Seconds left for the current player, or None when there is no turn clock."""
        limit = self.turn_limit()
        if not limit:
            return None
        return max(0.0, self.turn_start + limit - (now or time.time()))

    # ---- helpers
    def seat_of(self, pid):
        for i, s in enumerate(self.seats):
            if s.id == pid:
                return i
        return None

    def _next(self, i, pred):
        n = len(self.seats)
        for k in range(1, n + 1):
            j = (i + k) % n
            if pred(self.seats[j]):
                return j
        return None

    @staticmethod
    def _can_act(s):
        return s.in_hand and not s.folded and not s.all_in

    def _needs_action(self, s):
        return self._can_act(s) and (not s.acted or s.bet < self.current_bet)

    def live(self):
        return [s for s in self.seats if s.in_hand and not s.folded]

    def pot(self):
        return sum(s.total for s in self.seats)

    def _pay(self, s, amount):
        amount = max(0, min(amount, s.chips))
        s.chips -= amount
        s.bet += amount
        s.total += amount
        if s.chips == 0:
            s.all_in = True
        if amount:
            self.chip_seq += 1
            self.chip_moves.append({"seq": self.chip_seq, "id": s.id, "n": amount, "t": time.time()})
            del self.chip_moves[:-30]
        return amount

    # ---- hand flow
    def start_hand(self):
        alive = [s for s in self.seats if not s.busted and not s.quit]
        if len(alive) < 2:
            self._game_over()
            return
        self.hand_no += 1
        for s in self.seats:
            s.reset()
        self.community = []
        self.result = None
        self.next_hand_at = None
        self.phase = None
        self.deck = new_deck()
        in_hand = lambda s: s.in_hand
        self.dealer = self._next(self.dealer, in_hand)
        if len(alive) == 2:  # heads-up: dealer posts the small blind
            self.sb_idx = self.dealer
        else:
            self.sb_idx = self._next(self.dealer, in_hand)
        self.bb_idx = self._next(self.sb_idx, in_hand)
        self.log("hand_start", n=self.hand_no, dealer=self.seats[self.dealer].name)

        sbs, bbs = self.seats[self.sb_idx], self.seats[self.bb_idx]
        paid = self._pay(sbs, self.sb)
        sbs.last_action = {"k": "sb", "n": paid}
        self.log("post_sb", name=sbs.name, amount=paid, allin=sbs.all_in)
        paid = self._pay(bbs, self.bb)
        bbs.last_action = {"k": "bb", "n": paid}
        self.log("post_bb", name=bbs.name, amount=paid, allin=bbs.all_in)
        self.current_bet = self.bb
        self.min_raise = self.bb
        self.stage = "preflop"
        self._set_phase("banner", "preflop", self.BANNER_TIME)  # then the dealer deals (tick)

    # ---- timeline phases
    def _set_phase(self, name, stage, duration, kind=None):
        now = time.time()
        self.phase_seq += 1
        self.phase = {"name": name, "stage": stage, "kind": kind, "start": now,
                      "until": now + duration, "id": self.phase_seq}
        self.current = None  # nobody can act during a phase

    def _deal_hole_cards(self):
        """One card at a time, clockwise from the player on the dealer's left, two rounds."""
        in_hand = lambda s: s.in_hand
        players = [s for s in self.seats if s.in_hand]
        for _ in range(2):
            i = self.dealer
            for _ in range(len(players)):
                i = self._next(i, in_hand)
                self.seats[i].hole.append(self.deck.pop())
        n_cards = 2 * len(players)
        self._set_phase("deal", "preflop", (n_cards - 1) * self.DEAL_GAP + self.DEAL_FLIGHT + self.SETTLE, "hole")

    def _deal_board(self, stage):
        self.deck.pop()  # burn
        new = [self.deck.pop() for _ in range(3 if stage == "flop" else 1)]
        self.stage = stage
        self.community += new
        self.log("street", stage=stage, cards=new)
        for s in self.seats:
            if s.in_hand and not s.folded and not s.all_in:
                s.last_action = None
        self._set_phase("deal", stage, (len(new) - 1) * self.BOARD_GAP + self.BOARD_FLIGHT + self.SETTLE, "board")

    def _phase_done(self, p):
        if p["name"] == "banner":
            if p["stage"] == "preflop":
                self._deal_hole_cards()
            elif p["stage"] == "showdown":
                self._set_phase("reveal", "showdown", self.REVEAL_TIME)  # cards flip up
            else:
                self._deal_board(p["stage"])
        elif p["name"] == "deal":
            if p["kind"] == "hole":
                self._proceed(self.bb_idx)  # every player has both cards: betting starts
            elif len([x for x in self.seats if self._can_act(x)]) <= 1:
                self._next_street()  # nobody left to bet: next banner (board runs out)
            else:
                self.current = self._next(self.dealer, self._needs_action)
        elif p["name"] == "reveal":
            self._showdown()

    def _proceed(self, after_idx):
        live = self.live()
        if len(live) == 1:
            self._win_uncontested(live[0])
            return
        if all(not self._needs_action(s) for s in self.seats if self._can_act(s)) or \
                self._only_one_can_act_and_matched():
            self._next_street()
            return
        self.current = self._next(after_idx, self._needs_action)

    def _only_one_can_act_and_matched(self):
        actors = [s for s in self.seats if self._can_act(s)]
        return len(actors) == 0 or (len(actors) == 1 and actors[0].bet >= self.current_bet)

    def _next_street(self):
        for s in self.seats:
            s.bet = 0
            s.acted = False
        self.current_bet = 0
        self.min_raise = self.bb
        self.current = None
        # the next stage's banner shows first; the dealer acts when it disappears (tick)
        nxt = {"preflop": "flop", "flop": "turn", "turn": "river", "river": "showdown"}[self.stage]
        self._set_phase("banner", nxt, self.BANNER_TIME)

    # ---- player actions
    def legal(self, pid):
        i = self.seat_of(pid)
        if i is None or i != self.current:
            return None
        s = self.seats[i]
        to_call = max(0, self.current_bet - s.bet)
        max_to = s.bet + s.chips
        can_raise = (not s.acted) and s.chips > to_call
        min_to = min(self.current_bet + self.min_raise, max_to)
        return {
            "to_call": min(to_call, s.chips),
            "can_check": to_call == 0,
            "can_call": to_call > 0,
            "can_fold": True,
            "can_raise": can_raise,
            "is_bet": self.current_bet == 0,
            "min_to": min_to,
            "max_to": max_to,
            "current_bet": self.current_bet,
            "my_bet": s.bet,
            "pot": self.pot(),
        }

    def act(self, pid, action, amount=0):
        if self.current is None or self.seats[self.current].id != pid:
            raise GameError("not_turn", "It's not your turn")
        s = self.seats[self.current]
        to_call = max(0, self.current_bet - s.bet)

        if action == "fold":
            s.folded = True
            s.last_action = {"k": "fold"}
            self.log("fold", name=s.name)
        elif action == "check":
            if to_call > 0:
                raise GameError("cant_check", f"You can't check - {to_call} to call", amount=to_call)
            s.last_action = {"k": "check"}
            self.log("check", name=s.name)
        elif action == "call" or (action == "allin" and s.chips <= to_call):
            if to_call == 0:
                raise GameError("nothing_to_call", "Nothing to call - check instead")
            paid = self._pay(s, to_call)
            s.last_action = {"k": "allin" if s.all_in else "call", "n": paid}
            self.log("call", name=s.name, amount=paid, allin=s.all_in)
        elif action in ("raise", "bet", "allin"):
            max_to = s.bet + s.chips
            target = max_to if action == "allin" else int(amount)
            target = min(target, max_to)
            if s.acted or s.chips <= to_call:
                raise GameError("cant_raise", "You can't raise now - only call or fold")
            if target <= self.current_bet:
                raise GameError("raise_above", f"Raise must be above {self.current_bet}", amount=self.current_bet)
            raise_size = target - self.current_bet
            if raise_size < self.min_raise and target < max_to:
                raise GameError("min_raise", f"Minimum raise is to {self.current_bet + self.min_raise}",
                                amount=self.current_bet + self.min_raise)
            was_bet = self.current_bet == 0
            if raise_size >= self.min_raise:  # full raise re-opens the betting
                self.min_raise = raise_size
                for o in self.seats:
                    if o is not s and self._can_act(o):
                        o.acted = False
            self.current_bet = target
            self._pay(s, target - s.bet)
            if was_bet:
                s.last_action = {"k": "bet", "n": target}
                self.log("bet", name=s.name, amount=target, allin=s.all_in)
            else:
                s.last_action = {"k": "raise", "n": target}
                self.log("raise", name=s.name, by=raise_size, to=target, allin=s.all_in)
            if s.all_in:
                s.last_action = {"k": "allin", "n": target}
        else:
            raise GameError("unknown_action", "Unknown action")
        s.acted = True
        self._proceed(self.current)

    # ---- ending a hand
    def _return_uncalled(self):
        contributors = sorted(self.seats, key=lambda s: s.total, reverse=True)
        if len(contributors) < 2:
            return
        top, second = contributors[0], contributors[1]
        extra = top.total - second.total
        if extra > 0:
            top.total -= extra
            top.chips += extra
            if top.chips > 0:
                top.all_in = False
            self.log("uncalled", amount=extra, name=top.name)

    def _win_uncontested(self, w):
        self._return_uncalled()
        amount = self.pot()
        w.chips += amount
        self.log("win_fold", name=w.name, amount=amount)
        self.result = {
            "type": "fold",
            "hand_no": self.hand_no,
            "summary": f"{w.name} wins {amount} - everyone else folded",
            "winner_name": w.name, "amount": amount,
            "pots": [{"name": "Pot", "index": 0, "amount": amount, "winners": [w.name],
                      "explain": "Everyone else folded", "why": {"type": "fold"}}],
            "hands": [],
            "winners": [w.id],
        }
        self._end_hand(4)

    def _build_pots(self):
        live = self.live()
        levels = sorted({s.total for s in live if s.total > 0})
        pots, prev = [], 0
        for lvl in levels:
            amount = sum(max(0, min(s.total, lvl) - prev) for s in self.seats)
            elig = [s for s in live if s.total >= lvl]
            if amount > 0:
                if pots and [x.id for x in pots[-1]["eligible"]] == [x.id for x in elig]:
                    pots[-1]["amount"] += amount
                else:
                    pots.append({"amount": amount, "eligible": elig})
            prev = lvl
        leftover = sum(max(0, s.total - prev) for s in self.seats)
        if leftover and pots:
            pots[-1]["amount"] += leftover
        return pots

    def _showdown(self):
        self.stage = "showdown"
        self.current = None
        self._return_uncalled()
        live = self.live()
        hands = {s.id: best_hand(s.hole + self.community) for s in live}
        for s in live:
            self.log("shows", name=s.name, cards=list(s.hole), hand=_short_hand(hands[s.id]))
        n = len(self.seats)
        order = lambda s: (self.seat_of(s.id) - self.dealer - 1) % n  # left of dealer first
        won = {s.id: 0 for s in live}
        pot_results = []
        pots = self._build_pots()
        for pi, pot in enumerate(pots):
            elig = sorted(pot["eligible"], key=lambda s: _strength(hands[s.id]), reverse=True)
            best = _strength(hands[elig[0].id])
            winners = sorted([s for s in elig if _strength(hands[s.id]) == best], key=order)
            share, rem = divmod(pot["amount"], len(winners))
            for k, w in enumerate(winners):
                amt = share + (1 if k < rem else 0)
                w.chips += amt
                won[w.id] += amt
            losers = [s for s in elig if s not in winners]
            name = "Main pot" if pi == 0 else f"Side pot {pi}"
            if len(elig) == 1:
                why = f"{winners[0].name} is the only player in this pot"
                why_d = {"type": "only", "name": winners[0].name}
            elif not losers:
                why = f"Split pot - identical {hands[winners[0].id]['rank_name']}"
                why_d = {"type": "split", "rank": hands[winners[0].id]["key"]}
            else:
                text, why_d = explain(hands[winners[0].id], hands[losers[0].id])
                why = f"{winners[0].name if len(winners) == 1 else 'Split'}: " + text
                why_d = dict(why_d, winner=winners[0].name if len(winners) == 1 else None, loser=losers[0].name)
                if len(winners) == 1:
                    why += f" ({losers[0].name})"
            names = " & ".join(w.name for w in winners)
            self.log("win_pot", names=[w.name for w in winners], pot=pi, amount=pot["amount"],
                     hand=_short_hand(hands[winners[0].id]))
            pot_results.append({"name": name, "index": pi, "amount": pot["amount"],
                                "winners": [w.name for w in winners], "explain": why, "why": why_d})

        ranked = sorted(live, key=lambda s: _strength(hands[s.id]), reverse=True)
        self.result = {
            "type": "showdown",
            "hand_no": self.hand_no,
            "board": list(self.community),
            "pots": pot_results,
            "hands": [dict(hands[s.id], id=s.id, name=s.name, avatar=s.avatar, hole=s.hole,
                           won=won[s.id]) for s in ranked],
            "winners": [sid for sid, amt in won.items() if amt > 0],
        }
        self._end_hand(10)

    def _end_hand(self, delay):
        self.current = None
        self.phase = None
        for s in self.seats:
            s.bet = 0
            if s.in_hand and s.chips == 0 and not s.busted:
                s.busted = True
                self.log("busted", name=s.name)
        # Always show this hand's result first - even when it decided the match. The champion
        # is announced only when the result's countdown runs out (see tick).
        self.stage = "hand_over"
        self.next_hand_at = time.time() + delay
        self.next_hand_delay = delay

    def final_hand(self):
        """True when the hand just played ended the match (fewer than 2 players have chips)."""
        return len([s for s in self.seats if not s.busted and not s.quit]) < 2

    def _game_over(self):
        self.stage = "game_over"
        self.current = None
        alive = [s for s in self.seats if not s.busted and not s.quit]
        if alive:
            self.champion = alive[0].id
            self.log("champion", name=alive[0].name, chips=alive[0].chips)

    def remove_player(self, pid):
        """A player quits the match: they fold now (if in a hand) and sit out for good."""
        i = self.seat_of(pid)
        if i is None:
            return
        s = self.seats[i]
        if s.quit:
            return
        s.quit = True  # set first, so a hand that ends now already counts them as out
        if self.stage in self.STAGES and s.in_hand and not s.folded:
            if i == self.current:
                self.act(pid, "fold")
            else:
                s.folded = True
                self.log("fold", name=s.name)
                live = self.live()
                if len(live) == 1:
                    self._win_uncontested(live[0])
        s.last_action = {"k": "quit"}
        # between hands: if fewer than 2 players are left, the match is over now
        if self.stage == "hand_over" and len([x for x in self.seats if not x.busted and not x.quit]) < 2:
            self._game_over()

    def tick(self):
        now = time.time()
        p = self.phase
        if p and self.stage in self.STAGES and now >= p["until"]:
            self.phase = None
            self._phase_done(p)
        left = self.turn_left(now)
        if left is not None and left <= 0:  # out of time: check if possible, otherwise fold
            s = self.seats[self.current]
            legal = self.legal(s.id)
            act = "check" if legal["can_check"] else "fold"
            # to_call says why: nothing to call -> check; facing a bet -> fold (no free check)
            self.log("timeout", name=s.name, action=act, to_call=legal["to_call"])
            self.act(s.id, act)
        if self.stage == "hand_over" and self.next_hand_at and now >= self.next_hand_at:
            if self.final_hand():
                self._game_over()
            else:
                self.start_hand()
