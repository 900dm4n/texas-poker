"""Computer opponents.

Every bot estimates its chance of winning (equity) with a quick Monte Carlo simulation
against the number of opponents still in the hand, then each difficulty turns that into
a decision with its own style:

  Casual       - loose & passive "calling station". Noisy read of its hand, calls far too
                 often, rarely raises, makes the odd random bet. Ignores position.
  Experienced  - solid, tight-aggressive. Accurate equity, respects pot odds, raises good
                 hands, value-bets, bluffs occasionally, gives credit to big bets.
  Veteran      - strong and tricky. Very accurate equity, uses position, stack-to-pot
                 ratio and short-stack push/fold, varies bet sizes, slow-plays monsters,
                 semi-bluffs draws, bluffs and bluff-raises in good spots, and reads big
                 bets as strength.

Bots only ever choose from the legal actions the table offers (see `_legalize`).

Bots also know about the turn timer and use it in their own way (see `think_time`):

  Casual       - impulsive: usually acts in 1-3 s, but sometimes gets distracted and takes
                 most of the clock - and once in a while even lets it run out.
  Experienced  - steady: quick on easy spots, takes a few more seconds on big decisions,
                 never uses more than about 60% of the clock.
  Veteran      - no timing tells: the same calm rhythm whatever its cards, tanks on big
                 decisions (and sometimes on easy ones, to stay unreadable), and always acts
                 a couple of seconds before the clock runs out.
"""
import random
from collections import Counter

from poker import RANKS, SUITS, VALUE

DIFFICULTIES = {
    "casual": {"name": "Casual", "desc": "Loose and passive - calls a lot, rarely bluffs",
               "iters": 150, "noise": 0.15},
    "experienced": {"name": "Experienced", "desc": "Solid, tight-aggressive, plays the odds",
                    "iters": 350, "noise": 0.03},
    "veteran": {"name": "Veteran", "desc": "Tricky pro - position, traps, bluffs and reads",
                "iters": 700, "noise": 0.0},
}

BOT_NAMES = {
    "casual": ["Lucky Lou", "Rookie Ray", "Chip Charlie", "Sunny Sue", "Happy Hal", "Daisy Deal",
               "Penny Pot", "Benny Bet"],
    "experienced": ["Grinder Gus", "Steady Stella", "Calm Carl", "Odds Olivia", "Solid Sam",
                    "Tight Tina", "Value Vic", "Patient Pat"],
    "veteran": ["The Professor", "Ice Queen", "Silent Shark", "Old Fox", "Iron Mike",
                "Madame River", "The Closer", "Viper"],
}

FULL_DECK = [r + s for r in RANKS for s in SUITS]


# --------------------------------------------------------------------------- fast 5-7 card evaluator

def _straight_high(vals):
    u = set(vals)
    if 14 in u:
        u.add(1)
    for hi in range(14, 4, -1):
        if hi in u and hi - 1 in u and hi - 2 in u and hi - 3 in u and hi - 4 in u:
            return hi
    return 0


def eval7(cards):
    """Strength of the best 5-card hand within 5..7 cards, as a comparable tuple."""
    vals = [VALUE[c[0]] for c in cards]
    suits = Counter(c[1] for c in cards)
    flush_suit = next((s for s, n in suits.items() if n >= 5), None)
    fvals = None
    if flush_suit:
        fvals = sorted((VALUE[c[0]] for c in cards if c[1] == flush_suit), reverse=True)
        sf = _straight_high(fvals)
        if sf:
            return (8, sf)
    counts = Counter(vals)
    quads = [v for v, n in counts.items() if n == 4]
    trips = sorted((v for v, n in counts.items() if n == 3), reverse=True)
    pairs = sorted((v for v, n in counts.items() if n == 2), reverse=True)
    if quads:
        q = quads[0]
        return (7, q, max(v for v in vals if v != q))
    if trips and (len(trips) > 1 or pairs):
        return (6, trips[0], max(trips[1:] + pairs))
    if fvals:
        return (5,) + tuple(fvals[:5])
    st = _straight_high(vals)
    if st:
        return (4, st)
    desc = sorted(vals, reverse=True)
    if trips:
        t = trips[0]
        return (3, t) + tuple(v for v in desc if v != t)[:2]
    if len(pairs) >= 2:
        a, b = pairs[0], pairs[1]
        return (2, a, b, max(v for v in vals if v != a and v != b))
    if pairs:
        p = pairs[0]
        return (1, p) + tuple(v for v in desc if v != p)[:3]
    return (0,) + tuple(desc[:5])


def equity(hole, board, n_opp, iters, rng=random):
    """Chance (0..1) to win against n_opp random hands, ties counted as shares."""
    n_opp = max(1, min(n_opp, 8))
    known = set(hole) | set(board)
    deck = [c for c in FULL_DECK if c not in known]
    need = 5 - len(board)
    total = 0.0
    for _ in range(iters):
        draw = rng.sample(deck, need + 2 * n_opp)
        b = board + draw[:need]
        me = eval7(hole + b)
        opp = [eval7(draw[need + 2 * i: need + 2 * i + 2] + b) for i in range(n_opp)]
        best = max(opp)
        if me > best:
            total += 1
        elif me == best:
            total += 1 / (1 + sum(1 for o in opp if o == me))
    return total / iters


# --------------------------------------------------------------------------- decisions

NO_TIMER_CLOCK = 20  # with the turn timer off, bots pace themselves as if they had this long


def _spot(v):
    """How hard the decision looks before thinking about the cards: easy / normal / big."""
    to_call, stack, pot = v["to_call"], max(1, v["stack"]), max(1, v["pot"])
    if to_call == 0:
        return "easy"
    if to_call >= 0.35 * stack or (v["stage"] != "preflop" and to_call >= 0.75 * pot):
        return "big"
    if to_call <= 0.05 * stack:
        return "easy"
    return "normal"


def think_time(difficulty, v, time_left=None, rng=random):
    """Seconds this bot takes before acting, or None to let the turn timer run out
    (the table then checks or folds for it). v: the legal-actions view of the table
    (to_call, stack, pot, stage). time_left: seconds on the clock (None = no timer)."""
    clock = time_left if time_left else NO_TIMER_CLOCK
    pace = min(clock, 30)  # even with a long clock, tanking stays watchable
    spot = _spot(v)
    u = rng.uniform
    if difficulty == "veteran":
        if spot == "big" or rng.random() < 0.10:      # tank (sometimes just to hide tells)
            t = u(0.45, 0.8) * pace if spot == "big" else u(0.35, 0.6) * pace
        else:
            t = u(2.5, 5.0)                            # same rhythm with any cards
        cap = clock - 2.5
    elif difficulty == "experienced":
        t = {"easy": u(1.2, 3.0), "normal": u(2.5, 5.0), "big": u(5.0, 9.0)}[spot]
        cap = 0.6 * pace
    else:  # casual: quick, even when "distracted"
        if time_left and time_left <= 20 and rng.random() < 0.02:
            return None                                # "oops, wasn't paying attention" (short clocks only)
        if rng.random() < 0.15:
            t = u(4.0, 8.0)                            # distracted
        else:
            t = u(1.0, 3.0) + (u(1.0, 3.0) if spot == "big" else 0)
        cap = clock - 1.0
    return max(0.6, min(t, cap))


def decide(v, rng=random):
    """v: snapshot of the table from this bot's point of view. Returns (action, amount)."""
    cfg = DIFFICULTIES.get(v["difficulty"], DIFFICULTIES["casual"])
    n = max(1, v["n_opp"])
    eq = equity(v["hole"], v["board"], n, cfg["iters"], rng)
    eq = min(1.0, max(0.0, eq + rng.uniform(-cfg["noise"], cfg["noise"])))
    # Heads-up-equivalent strength, so thresholds work at any table size
    strength = eq ** (1.0 / n)
    style = {"casual": _casual, "experienced": _experienced, "veteran": _veteran}[v["difficulty"]]
    action, amount = style(v, eq, strength, rng)
    return _legalize(v, action, amount)


def _pot_odds(v):
    return v["to_call"] / (v["pot"] + v["to_call"]) if v["to_call"] else 0.0


def _size(v, frac):
    """'Raise to' amount for a bet/raise of `frac` x pot."""
    if v["current_bet"] == 0:
        return v["pot"] * frac
    return v["current_bet"] + frac * (v["pot"] + v["to_call"])


def _legalize(v, action, amount=0):
    to_call = v["to_call"]
    if action in ("raise", "allin") and not v["can_raise"]:
        action = "call"
    if action == "raise":
        step = max(1, v["sb"])
        amount = int(round(amount / step) * step)
        amount = max(v["min_to"], min(v["max_to"], amount))
        if amount >= v["max_to"]:
            return "allin", 0
        return "raise", amount
    if action == "allin":
        return "allin", 0
    if action == "call":
        return ("call", 0) if to_call > 0 else ("check", 0)
    if action == "check":
        return ("check", 0) if to_call == 0 else ("fold", 0)
    # fold: never fold when checking is free
    return ("fold", 0) if to_call > 0 else ("check", 0)


def _casual(v, eq, s, r):
    po = _pot_odds(v)
    if v["to_call"] == 0:
        if eq > 0.65 and r.random() < 0.5:
            return "raise", _size(v, r.uniform(0.3, 0.5))
        if r.random() < 0.10:
            return "raise", v["min_to"]  # random "fun" bet
        return "check", 0
    if eq > 0.8 and r.random() < 0.35:
        return "raise", v["min_to"]
    if eq + 0.15 >= po:
        return "call", 0
    cheap = v["to_call"] <= max(v["bb"] * 2, v["pot"] * 0.25)
    if cheap and r.random() < 0.85:
        return "call", 0
    if v["to_call"] >= v["stack"] * 0.5 and eq < 0.6:
        return "fold", 0
    return ("call", 0) if r.random() < 0.25 else ("fold", 0)


def _experienced(v, eq, s, r):
    preflop = v["stage"] == "preflop"
    bb = v["bb"]
    # big bets usually mean a real hand: give them some credit
    if v["to_call"]:
        eq *= 1 - 0.15 * min(1.0, v["to_call"] / max(v["pot"], 1))
    po = _pot_odds(v)

    if preflop:
        unopened = v["current_bet"] <= bb
        if unopened:
            if s > 0.60:
                return "raise", bb * 3
            if v["to_call"] == 0:
                return "check", 0
            return ("call", 0) if s > 0.52 and v["to_call"] <= bb else ("fold", 0)
        if s > 0.76:
            return "raise", v["current_bet"] * 3
        if s > 0.62 or eq >= po + 0.04:
            return "call", 0
        return "fold", 0

    if v["to_call"] == 0:
        if s > 0.66:
            return "raise", _size(v, r.uniform(0.5, 0.75))
        if v["n_opp"] <= 2 and r.random() < 0.08:
            return "raise", _size(v, 0.5)  # occasional bluff
        return "check", 0
    if s > 0.80:
        return "raise", _size(v, 0.75)
    if eq >= po + 0.04:
        return "call", 0
    return "fold", 0


def _veteran(v, eq, s, r):
    preflop = v["stage"] == "preflop"
    river = v["stage"] == "river"
    bb = v["bb"]
    s += 0.04 if v["n_behind"] == 0 else 0.02 if v["n_behind"] == 1 else 0.0  # position
    if v["to_call"]:
        eq *= 1 - 0.25 * min(1.0, v["to_call"] / max(v["pot"], 1))
    po = _pot_odds(v)
    spr = v["stack"] / max(v["pot"], 1)

    if preflop:
        unopened = v["current_bet"] <= bb
        if v["stack_bb"] <= 12:  # short stack: push or fold
            if s > (0.58 if unopened else 0.66):
                return "allin", 0
            return "check", 0
        if unopened:
            open_th = 0.55 if v["n_behind"] <= 2 else 0.59
            if s > open_th:
                return "raise", bb * r.choice([2.5, 3, 3])
            if v["to_call"] == 0:
                return "check", 0
            return ("call", 0) if s > 0.5 and v["to_call"] <= bb / 2 else ("fold", 0)
        if s > 0.77:
            if spr < 3:
                return "allin", 0
            return "raise", v["current_bet"] * r.uniform(2.8, 3.3)
        if v["n_opp"] == 1 and s > 0.55 and r.random() < 0.05:
            return "raise", v["current_bet"] * 3  # light 3-bet
        if s > 0.62 or eq >= po + 0.02:
            return "call", 0
        return "fold", 0

    implied = 0.0 if river else 0.03
    if v["to_call"] == 0:
        if s > 0.92 and not river and r.random() < 0.25:
            return "check", 0  # slow-play a monster
        if s > 0.68:
            if spr < 1.5:
                return "allin", 0
            frac = r.uniform(0.9, 1.2) if river and s > 0.85 else r.uniform(0.55, 0.85)
            return "raise", _size(v, frac)
        if v["n_opp"] <= 2:
            bluff = 0.10 if river else 0.12
            if v["n_behind"] == 0:
                bluff += 0.08
            if not river and 0.3 < eq < 0.55:
                bluff += 0.15  # semi-bluff with a draw
            if r.random() < bluff:
                return "raise", _size(v, r.uniform(0.5, 0.75))
        return "check", 0
    if s > 0.82:
        if spr < 2:
            return "allin", 0
        return "raise", _size(v, r.uniform(0.7, 1.0))
    if eq + implied >= po:
        return "call", 0
    if v["n_opp"] == 1 and not river and r.random() < 0.04:
        return "raise", _size(v, 0.8)  # bluff-raise
    return "fold", 0
