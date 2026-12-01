'use strict';
/* Texas Hold'em client. All visible text goes through t() / helpers in i18n.js. */

// ------------------------------------------------------------------ helpers
const $ = (id) => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => Number(n || 0).toLocaleString('en-US');
const SUIT = { s: '♠', h: '♥', d: '♦', c: '♣' };
const avatarUrl = (a) => (a ? '/avatars/' + encodeURIComponent(a) : '');

let TOKEN = store.get('poker_token');
let CONFIG = null;
let STATE = null;
let joinAvatar = null;
let profileAvatar = null;
let logExpanded = false;
let ranksExpanded = false;  // phones: the rankings panel can open to show the example cards
let dismissedResult = null;
let busy = false;
let botPickSlot = null;     // lobby slot where the manager is choosing a bot difficulty
let transferMode = false;   // "Transfer Host" picking mode
let transferTarget = null;  // player clicked while picking
const sigs = {};

// Re-render a section only when its data actually changed (keeps inputs/sliders stable).
function changed(key, value) {
  const s = JSON.stringify([LANG, value]);
  if (sigs[key] === s) return false;
  sigs[key] = s;
  return true;
}

async function api(path, body, signal) {
  const opts = body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {};
  if (signal) opts.signal = signal;
  const res = await fetch(path, opts);
  const data = await res.json().catch(() => ({ error: 'Server error' }));
  if (!res.ok || data.error) {
    const err = new Error(data.error || 'Request failed');
    err.code = data.code;
    err.args = data.args;
    throw err;
  }
  return data;
}

let toastTimer = null;
function toast(msg, good = false) {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'toast' + (good ? ' good' : '');
  if (!good) sound('error');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
}
const toastErr = (e) => toast(errText(e));

// Card faces: the public-domain "Vector Playing Cards" set (static/cards; see README).
// Number cards and aces are SVG, the detailed J / Q / K pictures are WebP to keep them small.
// Our own big corner rank + suit is drawn over the picture's small one, so cards stay
// readable at phone size.
function cardFile(code) {
  const r = code[0] === 'T' ? '10' : code[0];
  return `/static/cards/${r}${code[1].toUpperCase()}.${'JQK'.includes(r) ? 'webp' : 'svg'}`;
}

function cardHTML(code, cls = '') {
  if (!code || code === 'XX') return `<div class="card back ${cls}"></div>`;
  const r = code[0] === 'T' ? '10' : code[0];
  const s = code[1];
  const red = s === 'h' || s === 'd' ? 'red' : '';
  return `<div class="card ${red} ${cls}" data-card="${code}"><img class="art" src="${cardFile(code)}" alt="" draggable="false">` +
    `<span class="cr${r === '10' ? ' ten' : ''}">${r}<i>${SUIT[s]}</i></span></div>`;
}

// Load every card picture once when the game opens, so a card flipping face up never
// shows up blank for a moment.
let cardsPreloaded = false;
function preloadCards() {
  if (cardsPreloaded) return;
  cardsPreloaded = true;
  for (const r of 'A23456789TJQK') for (const s of 'shdc') new Image().src = cardFile(r + s);
}

// highlight class for a card given a best-hand object
function hl(code, best) {
  if (!best || !code || code === 'XX') return '';
  if (best.core.includes(code)) return 'hl-core';
  if (best.cards.includes(code)) return 'hl-kick';
  return 'dim';
}

function showScreen(name) {
  const was = document.body.dataset.screen;
  for (const s of ['join', 'lobby', 'game']) $('screen-' + s).classList.toggle('hidden', s !== name);
  document.body.dataset.screen = name;
  if (name === 'game' && was !== 'game') { applyScale(); preloadCards(); }
}

function avatarGrid(el, selected, onPick) {
  const list = CONFIG.avatars;
  if (!list.length) {
    el.innerHTML = `<div class="hint">${esc(t('join.no_avatars'))}</div>`;
    return;
  }
  el.innerHTML = list.map((a) => `<button type="button" class="avatar-opt ${a === selected ? 'sel' : ''}" data-a="${esc(a)}"><img src="${avatarUrl(a)}" alt=""></button>`).join('');
  el.querySelectorAll('.avatar-opt').forEach((b) => b.addEventListener('click', () => {
    el.querySelectorAll('.avatar-opt').forEach((x) => x.classList.remove('sel'));
    b.classList.add('sel');
    onPick(b.dataset.a);
  }));
}

// ------------------------------------------------------------------ how to play
// text may contain <b>…</b>; everything else is escaped
const richText = (s) => esc(s).replace(/&lt;(\/?)b&gt;/g, '<$1b>');

function renderHowto() {
  const H = HOWTO[LANG] || HOWTO.en;
  $('howto-body').innerHTML = H.sections.map(([title, body]) => {
    let inner;
    if (body === 'RANKINGS') {
      inner = `<div class="howto-ranks">${(CONFIG ? CONFIG.hand_ranks : []).map((h, i) => `
        <div class="howto-rank"><span class="rank-no">${i + 1}</span>
          <span class="howto-rank-name"><b>${esc(rankName(h.key))}</b><small>${esc(t('handdesc.' + h.key))}</small></span>
          <span class="rank-ex">${h.example.map((c) => `<span class="mini ${c[1] === 'h' || c[1] === 'd' ? 'red' : ''}">${c[0] === 'T' ? '10' : c[0]}${SUIT[c[1]]}</span>`).join('')}</span>
        </div>`).join('')}</div>`;
    } else {
      inner = `<ul>${body.map((p) => `<li>${richText(p)}</li>`).join('')}</ul>`;
    }
    return `<section class="howto-sec"><h3>${esc(title)}</h3>${inner}</section>`;
  }).join('');
}
function openHowto() {
  renderHowto();
  $('howto-modal').classList.remove('hidden');
  $('howto-body').scrollTop = 0;
}
const closeHowto = () => $('howto-modal').classList.add('hidden');

// ------------------------------------------------------------------ language
function applyLanguage(lang) {
  if (lang) setLang(lang);
  document.documentElement.lang = LANG; // also on first load (CSS uses it, e.g. upright Chinese labels)
  applyStaticI18n();
  renderSoundButtons();
  if (!$('howto-modal').classList.contains('hidden')) renderHowto();
  document.querySelectorAll('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === LANG));
  if (CONFIG) buildRanksPanel();
  for (const k of Object.keys(sigs)) delete sigs[k]; // re-render everything in the new language
  if (STATE) render();
}

// ------------------------------------------------------------------ init + polling
async function init() {
  document.querySelectorAll('[data-flag]').forEach((el) => { el.innerHTML = FLAGS[el.dataset.flag]; });
  document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => applyLanguage(b.dataset.lang)));
  applyLanguage();
  try {
    CONFIG = await api('/api/config');
  } catch (e) {
    document.body.innerHTML = `<p style="padding:2em">${esc(t('conn.none'))}</p>`;
    return;
  }
  renderSoundButtons(); // now we know whether the sound pack (and its lobby theme) is there
  const lastAvatar = store.get('poker_avatar');
  joinAvatar = CONFIG.avatars.includes(lastAvatar) ? lastAvatar : CONFIG.avatars[Math.floor(Math.random() * CONFIG.avatars.length)];
  $('join-name').value = store.get('poker_name') || '';
  avatarGrid($('avatar-grid'), joinAvatar, (a) => { joinAvatar = a; });
  buildRanksPanel();
  bindEvents();
  // the first pings run while the page is still loading (slower, less exact): measure again
  // once things are quiet - the quickest ping is kept - then once a minute
  syncClock();
  setTimeout(syncClock, 3000);
  setTimeout(syncClock, 10000);
  setInterval(syncClock, 60000);
  poll();
}

let failures = 0;
let locked = false; // set when this device lost access: stop polling
// To keep polls small the server only sends what's new: log entries after the last one we
// have, and {"same": true} when nothing visible changed since our version.
// Long polling: once we are in the lobby we ask with wait=1 - the server holds the request
// until something changes and answers at once, then we ask again straight away. So every
// screen sees each action within a few ms instead of on its next 350 ms poll.
let LOG = [], logEpoch = '', stateVersion = '';

// ---- Clock sync: correct timers and animations for the network delay ------------------
// Every state says when the server sent it (now). To know how long it took to arrive we need
// the server's clock: like NTP, ping /api/time a few times and keep the quickest round trip -
// the server's time was read about half-way through it. serverOffset = server clock - ours.
let serverOffset = null;
let clockBest = null; // the quickest ping so far: {rtt, offset, at}
const clockNow = () => performance.timeOrigin + performance.now();
async function syncClock() {
  // a measurement older than 5 minutes is replaced (clocks drift a little)
  if (clockBest && clockNow() - clockBest.at > 300000) clockBest = null;
  for (let i = 0; i < 5; i++) {
    try {
      const t0 = clockNow();
      const r = await fetch('/api/time', { cache: 'no-store' }).then((x) => x.json());
      const t1 = clockNow();
      if (!clockBest || t1 - t0 < clockBest.rtt) clockBest = { rtt: t1 - t0, offset: r.now - (t0 + t1) / 2, at: t1 };
    } catch (e) { /* try again next time */ }
  }
  // only trust a clean measurement; while the page is still loading pings can queue behind
  // images, so without one try again soon
  if (clockBest && clockBest.rtt < 300) serverOffset = clockBest.offset;
  else setTimeout(syncClock, 2000);
}
// How long ago (ms) the server sent this state; the times in it are moved on by that much
// (ms_left counts down, ms_elapsed / ms_ago count up), so every screen runs them in step.
function ageState(st) {
  if (serverOffset == null || !st.now) return;
  const age = Math.max(0, Math.min(1000, clockNow() + serverOffset - st.now));
  if (PERF) PERF.age = age;
  (function walk(o) {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(walk); return; }
    for (const k of Object.keys(o)) {
      if (k === 'ms_left') o[k] = Math.max(0, o[k] - age);
      else if (k === 'ms_elapsed' || k === 'ms_ago') o[k] += age;
      else if (o[k] && typeof o[k] === 'object') walk(o[k]);
    }
  })(st);
}

// Only one poll runs at a time; pollNow() drops the one in flight and asks again at once.
let pollGen = 0, pollCtl = null, pollTimer = null;
function pollNow() {
  pollGen++;
  if (pollCtl) pollCtl.abort();
  clearTimeout(pollTimer);
  poll();
}
// A phone that was locked / in the background has usually lost its waiting request (iOS
// drops it silently) and its clock correction may be stale: catch up the moment it's back.
function catchUp() {
  if (document.hidden || locked) return;
  pollNow();
  syncClock();
}
document.addEventListener('visibilitychange', catchUp);
window.addEventListener('online', catchUp);
window.addEventListener('pageshow', (e) => { if (e.persisted) catchUp(); });

async function poll() {
  if (locked) return;
  const gen = pollGen;
  const ctl = new AbortController();
  pollCtl = ctl;
  const waiting = !!(STATE && STATE.you && stateVersion);
  const asked = performance.now();
  let next = 350;
  try {
    const last = LOG.length ? LOG[LOG.length - 1].n : 0;
    const q = `token=${encodeURIComponent(TOKEN || '')}&la=${last}&le=${encodeURIComponent(logEpoch)}` +
      `&v=${encodeURIComponent(stateVersion)}${waiting ? '&wait=1' : ''}`;
    const fresh = await api('/api/state?' + q, null, ctl.signal);
    if (gen !== pollGen) return; // replaced by pollNow() meanwhile
    if (PERF) PERF.got(fresh, performance.now() - asked);
    // ask again at once after a long poll; a quick "same" (server not holding) keeps 350 ms
    if (waiting && !(fresh.same && performance.now() - asked < 200)) next = 0;
    failures = 0;
    if (fresh.same && STATE) return; // nothing changed - keep what is on screen
    STATE = fresh;
    // this device's access ended (PIN changed / kicked): reload -> the server shows the PIN box
    if (STATE.locked) {
      if (!STATE.kicked) { location.replace('/'); return; }
      showScreen('join');
      $('kicked-modal').classList.remove('hidden'); // "You have been kicked" first, then the PIN box
      $('kicked-ok').addEventListener('click', () => location.replace('/'));
      locked = true;
      return;
    }
    ageState(STATE);
    stateVersion = STATE.version || '';
    if (STATE.log) {
      // moves without an animation (bet, call, fold, check ...): sounds from the new log entries
      if (STATE.log_mode === 'append' && STATE.log_epoch === logEpoch && STATE.phase === 'game') {
        logSounds(STATE.log);
      }
      LOG = STATE.log_mode === 'append' && STATE.log_epoch === logEpoch ? LOG.concat(STATE.log).slice(-300) : STATE.log;
      logEpoch = STATE.log_epoch || '';
    }
    STATE.log = LOG;
    const r0 = performance.now();
    render();
    if (PERF) PERF.rendered(performance.now() - r0);
  } catch (e) {
    if (gen !== pollGen) return; // aborted by pollNow(): the new poll carries on
    if (++failures === 3) toast(t('conn.lost'));
    next = 1000;
  } finally {
    if (gen === pollGen) pollTimer = setTimeout(poll, next);
  }
}

function render() {
  if (STATE.kicked && $('kicked-modal').classList.contains('hidden')) { $('kicked-modal').classList.remove('hidden'); sound('negative'); }
  if (!STATE.you) {
    if (TOKEN) { TOKEN = null; store.set('poker_token', null); }
    $('setpin-modal').classList.add('hidden');
    $('master-modal').classList.add('hidden');
    showScreen('join');
    return;
  }
  if (STATE.phase === 'game') {
    showScreen('game');
    renderGame();
  } else {
    showScreen('lobby');
    renderLobby();
  }
  updateMusic(); // the lobby theme plays only in the lobby
}

// ------------------------------------------------------------------ lobby PIN / Master Code
// Devices without the PIN never get this app: the server sends them a bare PIN box
// (lock.html). The PIN and the Master Code are made at server start and shown in the
// server window. Entering the Master Code makes you the host; the host can change the PIN.
function openCodeModal(id) {
  $(id + '-input').value = '';
  $(id + '-error').textContent = '';
  $(id + '-modal').classList.remove('hidden');
  setTimeout(() => $(id + '-input').focus(), 0);
}

const digitsOnly = (el) => el.addEventListener('input', () => { el.value = el.value.replace(/\D/g, '').slice(0, el.maxLength); });

// ------------------------------------------------------------------ events
function bindEvents() {
  digitsOnly($('setpin-input'));

  const savePin = async () => {
    const pin = $('setpin-input').value;
    if (pin.length !== 4) { showErr('setpin-error', t('err.pin_format')); return; }
    try {
      await api('/api/set_pin', { token: TOKEN, pin });
      $('setpin-modal').classList.add('hidden');
      toast(t('setpin.done', { pin }), true);
    } catch (e) { showErr('setpin-error', errText(e)); }
  };
  $('setpin-save').addEventListener('click', savePin);
  $('setpin-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') savePin(); });
  $('setpin-cancel').addEventListener('click', () => $('setpin-modal').classList.add('hidden'));
  $('change-pin-btn').addEventListener('click', () => openCodeModal('setpin'));
  document.querySelectorAll('.sound-btn').forEach((b) => b.addEventListener('click', () => setSound(!SFX.on)));
  document.querySelectorAll('.music-btn').forEach((b) => b.addEventListener('click', () => setMusic(!SFX.music)));

  digitsOnly($('master-input'));
  const sendMaster = async () => {
    const code = $('master-input').value;
    if (code.length !== 6) { showErr('master-error', t('err.master_format')); return; }
    try {
      await api('/api/master', { token: TOKEN, code });
      $('master-modal').classList.add('hidden');
      toast(t('master.done'), true);
      sound('reward');
    } catch (e) { showErr('master-error', errText(e)); $('master-input').value = ''; }
  };
  $('master-ok').addEventListener('click', sendMaster);
  $('master-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMaster(); });
  $('master-cancel').addEventListener('click', () => $('master-modal').classList.add('hidden'));
  $('master-btn').addEventListener('click', () => openCodeModal('master'));

  const doJoin = async () => {
    const name = $('join-name').value.trim();
    if (!name) { showErr('join-error', t('join.need_name')); return; }
    try {
      const r = await api('/api/join', { name, avatar: joinAvatar });
      TOKEN = r.token;
      store.set('poker_token', TOKEN);
      store.set('poker_name', name);
      store.set('poker_avatar', joinAvatar);
      $('join-error').textContent = '';
    } catch (e) {
      showErr('join-error', errText(e));
      if (e.code === 'pin_required') location.replace('/'); // access ended: back to the PIN box
    }
  };
  $('join-btn').addEventListener('click', doJoin);
  document.querySelectorAll('.howto-open').forEach((b) => b.addEventListener('click', openHowto));
  $('howto-x').addEventListener('click', closeHowto);
  $('howto-ok').addEventListener('click', closeHowto);
  $('howto-modal').addEventListener('click', (e) => { if (e.target === $('howto-modal')) closeHowto(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeHowto(); });
  $('join-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') doJoin(); });

  $('leave-btn').addEventListener('click', async () => {
    try { await api('/api/leave', { token: TOKEN }); } catch (e) { /* ignore */ }
    TOKEN = null;
    store.set('poker_token', null);
  });

  // profile editing
  $('edit-profile-btn').addEventListener('click', () => {
    profileAvatar = STATE.you.avatar;
    $('profile-name').value = STATE.you.name;
    avatarGrid($('profile-avatars'), profileAvatar, (a) => { profileAvatar = a; });
    $('profile-modal').classList.remove('hidden');
  });
  $('profile-cancel').addEventListener('click', () => $('profile-modal').classList.add('hidden'));
  $('profile-save').addEventListener('click', async () => {
    try {
      const name = $('profile-name').value.trim();
      await api('/api/join', { token: TOKEN, name, avatar: profileAvatar });
      store.set('poker_name', name);
      store.set('poker_avatar', profileAvatar);
      $('profile-modal').classList.add('hidden');
    } catch (e) { toastErr(e); }
  });
  $('kicked-ok').addEventListener('click', () => $('kicked-modal').classList.add('hidden'));

  // Fullscreen + landscape lock for phones/tablets (where the browser supports it)
  const fsSupported = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  const touch = window.matchMedia('(pointer: coarse)').matches;
  document.querySelectorAll('.fs-btn').forEach((b) => {
    if (fsSupported && touch) b.classList.remove('hidden');
    b.addEventListener('click', toggleFullscreen);
  });

  // settings (host)
  $('set-turn').addEventListener('change', () => sendSettings(+$('set-chips').value, +$('set-sb').value, +$('set-bb').value));
  for (const id of ['set-chips', 'set-sb', 'set-bb']) {
    $(id).addEventListener('change', () => sendSettings(+$('set-chips').value, +$('set-sb').value, +$('set-bb').value));
    $(id).addEventListener('input', updateDepthNote);
  }
  $('start-btn').addEventListener('click', () => api('/api/start', { token: TOKEN }).catch(toastErr));

  // host transfer
  $('transfer-host-btn').addEventListener('click', () => { transferMode = !transferMode; transferTarget = null; renderLobby(); });
  $('transfer-cancel').addEventListener('click', () => { transferMode = false; transferTarget = null; renderLobby(); });

  // match / game
  const returnAll = () => {
    if (!confirm(t('game.return_confirm'))) return;
    api('/api/end', { token: TOKEN }).catch(toastErr);
  };
  $('return-all-btn').addEventListener('click', returnAll);
  $('match-return-btn').addEventListener('click', returnAll);
  $('quit-game-btn').addEventListener('click', () => {
    if (!confirm(t('game.quit_confirm'))) return;
    api('/api/quit', { token: TOKEN }).catch(toastErr);
  });
  $('log-toggle').addEventListener('click', () => expandPanel('log', !logExpanded));
  $('ranks-toggle').addEventListener('click', () => expandPanel('ranks', !ranksExpanded));
  document.querySelectorAll('.panel-close').forEach((b) =>
    b.addEventListener('click', () => expandPanel(b.dataset.close, false)));
  renderRanksPanel();
}

const compactMQ = window.matchMedia('(orientation: landscape) and (max-height: 540px)');

// ---- Dynamic scaling --------------------------------------------------------------
// The game screen is laid out on a fixed-height virtual canvas and scaled to the real
// screen, so every phone / monitor shows the same layout - just bigger or smaller.
// The canvas width follows the screen's aspect ratio (no black bars).
//   phones (landscape)  : canvas 360 px tall, at least 760 px wide
//   computers           : canvas 850 px tall, at least 1500 px wide
//   narrow windows <=900: not scaled (they use their own stacked layout)
const DESIGN = { phone: { h: 360, w: 760 }, desktop: { h: 850, w: 1500 } };
let SCALE = 1;
function applyScale() {
  const el = $('screen-game');
  const W = window.innerWidth, H = window.innerHeight;
  let s = 1;
  if (compactMQ.matches) s = Math.min(H / DESIGN.phone.h, W / DESIGN.phone.w);
  else if (W > 900) s = Math.min(H / DESIGN.desktop.h, W / DESIGN.desktop.w);
  s = Math.max(0.5, Math.min(2.5, s));
  SCALE = s;
  if (Math.abs(s - 1) < 0.01) {
    el.style.cssText = '';
  } else {
    el.style.cssText = `right:auto;bottom:auto;width:${W / s}px;height:${H / s}px;transform:scale(${s});transform-origin:0 0;`;
  }
  document.documentElement.style.setProperty('--ui-scale', s);
}

// End the table exactly where the action bar begins, whatever the device's safe-area
// insets (iPhone home indicator), browser zoom or font sizes are. Uses layout (unscaled)
// sizes so it works inside the scaled canvas.
let barMax = 0;
function fitTable() {
  const area = $('table-area'), bar = $('action-bar'), screen = $('screen-game');
  if (!bar.offsetHeight) return; // game screen not visible
  // only grows, so the table doesn't jump every turn; start from a typical "your turn" height
  barMax = Math.max(barMax, bar.offsetHeight, compactMQ.matches ? 74 : 150);
  const below = screen.clientHeight - (bar.offsetTop + bar.offsetHeight); // inset + margin under the bar
  // desktop seats have their status label underneath, so leave a bit more room there
  const bottom = Math.round(below + barMax + (compactMQ.matches ? 4 : 26)) + 'px';
  if (area.style.bottom !== bottom) {
    area.style.bottom = bottom;
    fitSeats(); // the table changed size: re-fit the seats, bets, deck and pot
  }
}
function relayout() {
  barMax = 0;
  if (ranksExpanded && !compactMQ.matches) expandPanel('ranks', false); // only phones expand it
  applyScale();
  fitTable();
  sigs.seats = null; // seat layout depends on the screen mode
}
if (window.ResizeObserver) new ResizeObserver(fitTable).observe(document.getElementById('action-bar'));
window.addEventListener('resize', relayout);
window.addEventListener('orientationchange', () => setTimeout(relayout, 300));
if (window.visualViewport) window.visualViewport.addEventListener('resize', relayout);

// Put the pot label next to the community cards wherever it touches nothing:
// try each spot around the cards in order of preference and keep the first free one.
// If every spot is covered (very crowded table on a small screen), show the pot in
// the top bar instead, where nothing can overlap it.
// The dealer's deck sits beside the community cards on whichever side is free of seats.
function placeDeck() {
  const deck = $('deck');
  if (!deck.offsetParent) return;
  const avoid = [...document.querySelectorAll('#seats .bet, #seats .seat-box, #seats .seat-cards, #seats .seat-status, #seats .me-tags')]
    .map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
  const PAD = (MIN_GAP + 0.5) * SCALE;
  for (const pos of ['right', 'left', 'top', 'bottom']) {
    deck.className = 'deck pos-' + pos;
    const r = deck.getBoundingClientRect();
    const bottom = deck.querySelector('.deck-label').getBoundingClientRect().bottom; // incl. the "DEALER" label
    if (!avoid.some((b) => r.left < b.right + PAD && r.right > b.left - PAD && r.top < b.bottom + PAD && bottom > b.top - PAD)) return;
  }
  // no free spot on a crowded small table: hide the deck rather than cover anything
  // (it keeps its place, so dealt cards still fly from there)
  deck.className = 'deck pos-right no-room';
}

// ---- Sound effects ---------------------------------------------------------------------
// The game plays sounds for events (deal, check, win ...). Each event maps to sound files:
//  - built in: Kenney's "Casino Audio" (CC0) card / chip sounds, qubodup's "Well Done" (CC0)
//    applause, and a few sounds made for this game (static/sounds/*.wav);
//  - an optional local sound pack: if the server PC has sfx_mp3/ and music_midi/ folders (see
//    README), those files are used instead. They are git-ignored and never published.
// Sounds are scheduled for the moment their animation happens (deal, card landing, chips
// reaching the pot), so every screen hears them together. Browsers only allow audio after the
// player has tapped / clicked once, so the files load on the first tap.
const SOUNDS_BUILTIN = {
  deal: { f: ['w/deal1', 'w/deal2', 'w/deal3', 'w/deal4'], v: 0.5 },
  throw: { f: ['w/deal1', 'w/deal2', 'w/deal3', 'w/deal4'], v: 0.35 },
  place: { f: ['w/place1', 'w/place2', 'w/place3'], v: 0.85 },
  shuffle: { f: ['w/shuffle'], v: 0.55 },
  flip: { f: ['w/flip'], v: 0.75 },
  pot1: { f: ['w/chip1', 'w/chip2', 'w/chip3'], v: 0.8 },
  pot2: { f: ['w/chips1', 'w/chips2', 'w/chips3'], v: 0.8 },
  pot3: { f: ['w/stack1', 'w/stack2', 'w/stack3'], v: 0.8 },
  fold: { f: ['w/fold1', 'w/fold2'], v: 0.6 },
  check: { f: ['w/knock'], v: 0.7 },
  turn: { f: ['w/turn'], v: 0.6 },
  tick: { f: ['w/tick'], v: 0.45 },
  win: [{ f: ['w/collect'], v: 0.7 }, { f: ['w/applause'], v: 0.6, d: 120, max: 2.6 }],
  winfold: [{ f: ['w/collect'], v: 0.7 }, { f: ['w/applause'], v: 0.4, d: 120, max: 2.6 }],
  lose: { f: ['w/ohh'], v: 0.75 },
  champion: [{ f: ['w/applause'], v: 1 }, { f: ['w/collect'], v: 0.7, d: 150 }],
};
const SOUNDS_PACK = {
  deal: { f: ['s/sfx_17', 's/sfx_18', 's/sfx_19'], v: 0.8 },
  throw: { f: ['s/sfx_17', 's/sfx_18', 's/sfx_19'], v: 0.8 },
  flip: { f: ['s/sfx_17', 's/sfx_18', 's/sfx_19'], v: 0.8 },
  shuffle: { f: ['s/sfx_10'], v: 0.8 },
  pot1: { f: ['s/sfx_02'], v: 0.8 }, pot2: { f: ['s/sfx_02'], v: 0.8 }, pot3: { f: ['s/sfx_02'], v: 0.8 },
  bet: { f: ['s/sfx_07'], v: 0.8 }, raise: { f: ['s/sfx_07'], v: 0.8 },
  call: { f: ['s/sfx_08'], v: 0.8 }, allin: { f: ['s/sfx_11'], v: 0.85 },
  fold: { f: ['s/sfx_12'], v: 0.8 },
  check: { f: ['s/sfx_21', 's/sfx_22', 's/sfx_23'], v: 0.8 },
  win: [{ f: ['s/sfx_14'], v: 0.85 }, { f: ['s/sfx_02'], v: 0.7, d: 150 }],
  winfold: [{ f: ['s/sfx_14'], v: 0.7 }, { f: ['s/sfx_02'], v: 0.7, d: 150 }],
  lose: { f: ['s/sfx_13'], v: 0.85 },
  turn: { f: ['s/sfx_24'], v: 0.75 },
  tick: { f: ['s/sfx_09'], v: 0.6 },
  slider: { f: ['s/sfx_06'], v: 0.5 },
  key: { f: ['s/sfx_20'], v: 0.5 },
  negative: { f: ['s/sfx_26'], v: 0.75 },
  confirm: { f: ['m/music_01'], v: 0.6 },
  cancel: { f: ['m/music_00'], v: 0.6 },
  error: { f: ['m/music_25'], v: 0.6 },
  reward: { f: ['m/music_05'], v: 0.65 },
  start: { f: ['m/music_03'], v: 0.55 },
  bust: { f: ['m/music_04'], v: 0.6 },
  champion: { f: ['m/music_30'], v: 0.7 },
  place2: { f: ['m/music_29'], v: 0.65 },
  place3: { f: ['m/music_31'], v: 0.65 },
  theme: { f: ['m/music_16'], v: 0.3 },
};
const SFX = {
  ctx: null, out: null, buf: {}, midi: {}, loading: false, set: SOUNDS_BUILTIN,
  on: store.get('poker_sound') !== 'off', music: store.get('poker_music') !== 'off', theme: null,
};

// which files exist: the pack is used when the server has its folders (CONFIG.sound_pack)
function soundSet() {
  const pack = CONFIG && CONFIG.sound_pack;
  return pack && (pack.sfx.length || pack.music.length) ? SOUNDS_PACK : SOUNDS_BUILTIN;
}
function soundUrl(key) {
  const [kind, name] = key.split('/');
  return kind === 'w' ? `/static/sounds/${name}.wav` : kind === 's' ? `/pack/sfx/${name}.mp3` : `/pack/music/${name}.mid`;
}

function sfxUnlock() {
  try {
    if (!SFX.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      SFX.ctx = new AC();
      SFX.out = SFX.ctx.createGain();
      SFX.out.gain.value = 0.8;
      SFX.out.connect(SFX.ctx.destination);
    }
    if (SFX.ctx.state !== 'running') SFX.ctx.resume().then(updateMusic, () => {});
    if (!SFX.loading && CONFIG) {
      SFX.loading = true;
      SFX.set = soundSet();
      const pack = CONFIG.sound_pack || { sfx: [], music: [] };
      const keys = new Set();
      Object.values(SFX.set).forEach((d) => (Array.isArray(d) ? d : [d]).forEach((l) => l.f.forEach((k) => keys.add(k))));
      keys.forEach((k) => {
        const [kind, name] = k.split('/');
        if (kind === 's' && !pack.sfx.includes(name)) return;   // that file isn't in the pack
        if (kind === 'm' && !pack.music.includes(name)) return;
        fetch(soundUrl(k)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((a) => {
          if (kind === 'm') { SFX.midi[k] = parseMidi(a); if (k === 'm/music_16') updateMusic(); return null; }
          return new Promise((ok, bad) => SFX.ctx.decodeAudioData(a, ok, bad)).then((b) => { SFX.buf[k] = b; });
        }).catch(() => {});
      });
    }
  } catch (e) { /* no sound on this device */ }
}
['pointerdown', 'keydown', 'touchend'].forEach((ev) => document.addEventListener(ev, sfxUnlock, true));

// Play the sound(s) for `event`, `delay` ms from now. A sound that is more than a moment late
// (the page was busy or just woke up) is skipped instead of playing out of time.
function sound(event, delay = 0) {
  if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
  const def = SFX.set[event];
  if (!def) return;
  for (const l of Array.isArray(def) ? def : [def]) {
    const key = l.f[Math.floor(Math.random() * l.f.length)];
    const d = delay + (l.d || 0);
    if (d < -120) continue;
    if (SFX.midi[key]) playMidi(SFX.midi[key], d, l.v, SFX.out);
    else if (SFX.buf[key]) playBuf(SFX.buf[key], d, l.v, l.max || 0);
    if (window.__sfxLog) window.__sfxLog.push([event, key, Math.round(d), Date.now() + Math.max(0, d)]); // tests only
  }
}

function playBuf(buf, delay, vol, maxSec) {
  const ctx = SFX.ctx, at = ctx.currentTime + Math.max(0, delay) / 1000;
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = buf;
  g.gain.value = vol;
  src.connect(g);
  g.connect(SFX.out);
  src.start(at, delay < 0 ? -delay / 1000 : 0);
  if (maxSec && buf.duration > maxSec) { // shortened version with a fade-out
    g.gain.setValueAtTime(vol, at + maxSec - 0.4);
    g.gain.linearRampToValueAtTime(0, at + maxSec);
    src.stop(at + maxSec + 0.05);
  }
}

// ---- A small MIDI player: browsers can't play .mid files, so the notes are read from the
// file and played with simple synthesized instruments (like the old phone games did).
function parseMidi(ab) {
  const b = new Uint8Array(ab), dv = new DataView(ab);
  const tracks = dv.getUint16(10), div = dv.getUint16(12);
  const notes = [];
  let i = 14, length = 0;
  for (let tr = 0; tr < tracks && i + 8 <= b.length; tr++) {
    const end = i + 8 + dv.getUint32(i + 4);
    let j = i + 8, sec = 0, tempo = 500000, run = 0;
    const on = {}, prog = new Array(16).fill(0), vol = new Array(16).fill(100 / 127), expr = new Array(16).fill(1);
    const vlq = () => { let v = 0, c; do { c = b[j++]; v = (v << 7) | (c & 0x7f); } while (c & 0x80); return v; };
    while (j < end) {
      sec += (vlq() / div) * (tempo / 1e6);
      const st = b[j];
      if (st === 0xff) { const ty = b[j + 1]; j += 2; const l = vlq(); if (ty === 0x51) tempo = (b[j] << 16) | (b[j + 1] << 8) | b[j + 2]; j += l; continue; }
      if (st === 0xf0 || st === 0xf7) { j++; j += vlq(); continue; }
      if (st & 0x80) { run = st; j++; }
      const ch = run & 15, kind = run >> 4, d1 = b[j], d2 = b[j + 1];
      j += kind === 0xc || kind === 0xd ? 1 : 2;
      const id = ch * 128 + d1;
      if (kind === 0x9 && d2 > 0) {
        if (on[id]) { on[id].dur = Math.max(0.02, sec - on[id].t); notes.push(on[id]); }
        on[id] = { t: sec, ch, key: d1, vel: (d2 / 127) * vol[ch] * expr[ch], prog: prog[ch] };
      } else if (kind === 0x8 || kind === 0x9) {
        const n = on[id];
        if (n) { n.dur = Math.max(0.02, sec - n.t); notes.push(n); length = Math.max(length, sec); delete on[id]; }
      } else if (kind === 0xc) prog[ch] = d1;
      else if (kind === 0xb) { if (d1 === 7) vol[ch] = d2 / 127; else if (d1 === 11) expr[ch] = d2 / 127; }
    }
    Object.values(on).forEach((n) => { n.dur = 0.3; notes.push(n); length = Math.max(length, n.t + 0.3); });
    i = end;
  }
  notes.sort((a, z) => a.t - z.t);
  return { notes, length: notes.reduce((m, n) => Math.max(m, n.t + n.dur), length) };
}

// General-MIDI program -> a simple instrument (wave, envelope, filter)
function midiPatch(p) {
  if (p <= 7) return { w: 'triangle', a: 0.004, d: 0.7, s: 0, r: 0.15, g: 0.8 };            // pianos
  if (p <= 15) return { w: 'sine', a: 0.002, d: 0.5, s: 0, r: 0.2, g: 0.8 };                // bells
  if (p <= 23) return { w: 'square', a: 0.01, d: 0.1, s: 0.7, r: 0.1, g: 0.3 };             // organs
  if (p <= 31) return { w: 'square', a: 0.003, d: 0.25, s: 0.25, r: 0.08, g: 0.3 };         // guitars
  if (p <= 39) return { w: 'triangle', a: 0.005, d: 0.3, s: 0.5, r: 0.08, g: 0.9 };         // basses
  if (p <= 55) return { w: 'sawtooth', a: 0.05, d: 0.2, s: 0.8, r: 0.25, g: 0.22, lp: 2500 }; // strings
  if (p <= 63) return { w: 'sawtooth', a: 0.02, d: 0.15, s: 0.7, r: 0.12, g: 0.26, lp: 3000 }; // brass
  if (p <= 79) return { w: 'triangle', a: 0.02, d: 0.1, s: 0.8, r: 0.12, g: 0.6 };          // reeds, pipes
  if (p <= 87) return { w: p === 80 ? 'square' : 'sawtooth', a: 0.005, d: 0.1, s: 0.7, r: 0.08, g: 0.24, lp: 4000 }; // leads
  if (p <= 95) return { w: 'triangle', a: 0.12, d: 0.3, s: 0.7, r: 0.35, g: 0.5 };          // pads
  if (p <= 103) return { w: 'sine', a: 0.01, d: 0.4, s: 0.3, r: 0.3, g: 0.6 };              // effects
  if (p <= 119) return { w: 'square', a: 0.001, d: 0.06, s: 0, r: 0.03, g: 0.35 };          // percussive
  return { w: 'triangle', a: 0.01, d: 0.2, s: 0.4, r: 0.1, g: 0.4 };
}

let noiseBuffer = null;
function noise() {
  if (!noiseBuffer) {
    noiseBuffer = SFX.ctx.createBuffer(1, SFX.ctx.sampleRate, SFX.ctx.sampleRate);
    const d = noiseBuffer.getChannelData(0);
    for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
}

function midiNote(n, at, dest) {
  const ctx = SFX.ctx;
  if (n.ch === 9) return midiDrum(n.key, at, n.vel, dest);
  const P = midiPatch(n.prog);
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = P.w;
  o.frequency.value = 440 * Math.pow(2, (n.key - 69) / 12);
  const peak = P.g * n.vel * 0.5, end = at + n.dur;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(peak, at + P.a);
  g.gain.linearRampToValueAtTime(Math.max(peak * P.s, 0.0001), at + P.a + P.d);
  g.gain.setValueAtTime(Math.max(peak * P.s, 0.0001), Math.max(end, at + P.a + P.d));
  g.gain.linearRampToValueAtTime(0, Math.max(end, at + P.a + P.d) + P.r);
  let node = o;
  if (P.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = P.lp; o.connect(f); node = f; }
  node.connect(g);
  g.connect(dest);
  o.start(at);
  o.stop(Math.max(end, at + P.a + P.d) + P.r + 0.05);
}

function midiDrum(key, at, vel, dest) {
  const ctx = SFX.ctx, g = ctx.createGain();
  g.connect(dest);
  const tone = (f0, f1, len, amp) => {
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(f1, at + len);
    e.gain.setValueAtTime(amp * vel, at);
    e.gain.exponentialRampToValueAtTime(0.001, at + len);
    o.connect(e); e.connect(g); o.start(at); o.stop(at + len + 0.02);
  };
  const hiss = (type, freq, len, amp) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain();
    s.buffer = noise(); f.type = type; f.frequency.value = freq;
    e.gain.setValueAtTime(amp * vel, at);
    e.gain.exponentialRampToValueAtTime(0.001, at + len);
    s.connect(f); f.connect(e); e.connect(g); s.start(at); s.stop(at + len + 0.02);
  };
  if (key === 35 || key === 36) tone(150, 45, 0.18, 0.9);                       // bass drum
  else if (key === 38 || key === 40) { hiss('bandpass', 1800, 0.15, 0.5); tone(200, 120, 0.08, 0.4); } // snare
  else if (key === 42 || key === 44) hiss('highpass', 7000, 0.04, 0.3);        // closed hi-hat
  else if (key === 46) hiss('highpass', 7000, 0.25, 0.25);                      // open hi-hat
  else if (key === 49 || key === 57 || key === 52 || key === 55) hiss('highpass', 5000, 0.8, 0.25); // crash
  else if (key === 51 || key === 59 || key === 53) hiss('highpass', 6000, 0.35, 0.15); // ride
  else if (key >= 41 && key <= 50) tone(70 + (key - 41) * 14, 50 + (key - 41) * 8, 0.22, 0.6); // toms
  else hiss('bandpass', 2500, 0.06, 0.35);                                     // claps, sticks, others
}

// Plays a parsed MIDI song: short jingles are scheduled at once; a looping song (the lobby
// theme) is scheduled a little ahead at a time so it can be stopped any moment.
function playMidi(song, delay, vol, dest, loop = false) {
  const ctx = SFX.ctx, g = ctx.createGain();
  g.gain.value = vol;
  g.connect(dest);
  const t0 = ctx.currentTime + Math.max(0, delay) / 1000;
  const skip = delay < 0 ? -delay / 1000 : 0;
  if (!loop) {
    song.notes.forEach((n) => { if (n.t >= skip) midiNote(n, t0 + n.t - skip, g); });
    return null;
  }
  const player = { start: t0, next: 0, timer: null };
  const pump = () => {
    const ahead = ctx.currentTime + 1.2;
    while (true) {
      if (player.next >= song.notes.length) { player.start += song.length + 0.6; player.next = 0; }
      const n = song.notes[player.next];
      const at = player.start + n.t;
      if (at > ahead) break;
      if (at >= ctx.currentTime - 0.05) midiNote(n, Math.max(at, ctx.currentTime), g);
      player.next++;
    }
  };
  pump();
  player.timer = setInterval(pump, 300);
  player.stop = () => {
    clearInterval(player.timer);
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    setTimeout(() => g.disconnect(), 600);
  };
  return player;
}

// Lobby theme: plays while the lobby is open (if the pack has it and music is on)
function updateMusic() {
  const want = SFX.on && SFX.music && SFX.ctx && SFX.ctx.state === 'running' &&
    document.body.dataset.screen === 'lobby' && SFX.set.theme && SFX.midi[SFX.set.theme.f[0]];
  if (want && !SFX.theme) SFX.theme = playMidi(SFX.midi[SFX.set.theme.f[0]], 0, SFX.set.theme.v, SFX.out, true);
  else if (!want && SFX.theme) { SFX.theme.stop(); SFX.theme = null; }
}

function setSound(on) {
  SFX.on = on;
  store.set('poker_sound', on ? 'on' : 'off');
  renderSoundButtons();
  updateMusic();
  if (on) { sfxUnlock(); setTimeout(() => sound('pot1'), 60); }
}
function setMusic(on) {
  SFX.music = on;
  store.set('poker_music', on ? 'on' : 'off');
  renderSoundButtons();
  updateMusic();
}
function renderSoundButtons() {
  document.querySelectorAll('.sound-btn').forEach((b) => {
    b.textContent = SFX.on ? '🔊' : '🔇';
    b.title = t(SFX.on ? 'sound.on' : 'sound.off');
    b.classList.toggle('muted', !SFX.on);
  });
  const hasTheme = !!(CONFIG && CONFIG.sound_pack && CONFIG.sound_pack.music.includes('music_16'));
  document.querySelectorAll('.music-btn').forEach((b) => {
    b.classList.toggle('hidden', !hasTheme);
    b.textContent = '🎵';
    b.title = t(SFX.music ? 'music.on' : 'music.off');
    b.classList.toggle('muted', !SFX.music || !SFX.on);
  });
}

// UI sounds (only the sound pack has them): confirm / cancel buttons, typing, the bet slider
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('button');
  if (!b || b.closest('#action-bar') || b.matches('.sound-btn, .music-btn')) return;
  if (b.dataset.i18n === 'lobby.cancel' || /cancel|close|-x$/.test(b.id)) sound('cancel');
  else if (b.classList.contains('primary')) sound('confirm');
}, true);
document.addEventListener('keydown', (e) => {
  const el = e.target;
  if (el && el.tagName === 'INPUT' && el.type !== 'range' && (e.key.length === 1 || e.key === 'Backspace')) sound('key');
}, true);
let sliderSoundAt = 0;
function sliderSound() {
  const now = performance.now();
  if (now - sliderSoundAt > 70) { sliderSoundAt = now; sound('slider'); }
}
// an error message appears: the error sound
function showErr(id, text) {
  $(id).textContent = text;
  if (text) sound('error');
}

// Crowd / jingle when a hand ends: win (applause / jingle + chips to you) or lose at the
// showdown; when the game ends: champion, or where you placed.
let soundedResult; // the result already reacted to (undefined until the first game screen)
function resultSounds(g, you) {
  const res = g.result;
  const key = res && !g.phase && (g.stage === 'hand_over' || g.stage === 'game_over') ? res.hand_no + '|' + g.stage : null;
  if (soundedResult === undefined) { soundedResult = key; return; } // already on screen when the page opened
  if (!key || key === soundedResult) return;
  soundedResult = key;
  const inHand = (res.hands || []).some((h) => h.id === you.id);
  if (g.stage === 'game_over') {
    if (g.champion === you.id) sound('champion');
    else if (g.seats.some((s) => s.id === you.id)) sound(inHand ? 'place2' : 'place3'); // played the final hand: 2nd
    return;
  }
  if ((res.winners || []).includes(you.id)) sound(res.type === 'fold' ? 'winfold' : 'win');
  else if (res.type === 'showdown' && inHand) sound('lose');
}

// Sounds for moves that have no animation, from the newest log entries. Each entry says when
// the move happened on the server's clock (ms), so - like the chips - every screen plays the
// sound at that moment + ACTION_DELAY, corrected for its own network delay.
const ACTION_DELAY = 80;
function logSounds(entries) {
  const me = STATE.you && STATE.you.name;
  entries.slice(-3).forEach((e) => {
    const a = e.a || {};
    const delay = serverOffset != null && e.ms ? e.ms + ACTION_DELAY - (clockNow() + serverOffset) : 0;
    if (['bet', 'raise', 'call'].includes(e.k)) sound(a.allin ? 'allin' : e.k, delay);
    else if (e.k === 'fold') sound('fold', delay);
    else if (e.k === 'check') sound('check', delay);
    else if (e.k === 'busted') sound('bust', delay);
    else if (e.k === 'timeout' && a.name === me) sound('negative', delay);
  });
}

// ---- Chips flying to the pot ----------------------------------------------------------
// Whenever a player pays into the pot (blinds, call, bet, raise, all-in) a few chips jump from
// that player to the pot in a handful of steps (not a smooth slide). The server says how long
// ago each payment happened (ms_ago), so every browser runs the same animation on the same
// clock: a browser that hears about it a little later just starts a few frames in.
const CHIP_DELAY = 80;   // ms after the payment the chips start moving (covers network jitter)
const CHIP_DUR = 700;    // ms the flight takes
const CHIP_STEPS = 7;    // frames shown along the way
const chipSeen = new Set();

function playChipMoves(g) {
  const now = performance.now();
  for (const m of g.chip_moves || []) {
    if (chipSeen.has(m.key)) continue;
    chipSeen.add(m.key);
    const start = now - m.ms_ago + CHIP_DELAY;
    if (start + CHIP_DUR > now && !document.hidden) flyChips(m, start - now, g.bb);
  }
  if (chipSeen.size > 300) [...chipSeen].slice(0, 200).forEach((k) => chipSeen.delete(k));
}

function chipTarget() {
  const pot = $('pot');
  if (pot.textContent.trim() && pot.offsetParent && !pot.classList.contains('off-table')) return pot;
  if (!$('top-pot').classList.contains('hidden')) return $('top-pot');
  return $('community');
}

function flyChips(m, delay, bb) {
  const seat = document.querySelector(`#seats .seat[data-id="${CSS.escape(m.id)}"]`);
  const from = seat && (seat.querySelector('.avatar-wrap') || seat);
  const to = chipTarget();
  if (!from || !to || !from.offsetParent) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const size = 16 * SCALE;
  const x0 = a.left + a.width / 2 - size / 2, y0 = a.top + a.height / 2 - size / 2;
  const dx = b.left + b.width / 2 - size / 2 - x0, dy = b.top + b.height / 2 - size / 2 - y0;
  const count = m.n >= 10 * bb ? 3 : m.n >= 3 * bb ? 2 : 1; // bigger bets send a bigger stack
  for (let i = 0; i < count; i++) {
    const chip = document.createElement('div');
    chip.className = 'chip-icon fly-chip';
    Object.assign(chip.style, { left: x0 + 'px', top: y0 - i * 3 * SCALE + 'px', width: size + 'px', height: size + 'px' });
    document.body.appendChild(chip);
    const anim = chip.animate([
      { transform: 'translate(0, 0)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy + i * 3 * SCALE}px)`, opacity: 1, offset: 0.8 },
      { transform: `translate(${dx}px, ${dy + i * 3 * SCALE}px)`, opacity: 0 },
    ], { duration: CHIP_DUR, delay: delay + i * 60, easing: `steps(${CHIP_STEPS}, jump-none)`, fill: 'both' });
    anim.onfinish = anim.oncancel = () => chip.remove();
  }
  sound('pot' + count, delay + CHIP_DUR * 0.8); // the chips land in the pot
}

function placePot() {
  placeDeck(); // the pot then avoids the deck as well
  const pot = $('pot'), topPot = $('top-pot');
  if (!pot.textContent.trim() || !pot.offsetParent) { topPot.classList.add('hidden'); return; }
  const avoid = [...document.querySelectorAll('#seats .bet, #seats .seat-box, #seats .seat-cards, #seats .seat-status, #seats .me-tags, #deck:not(.no-room)')]
    .map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
  const order = compactMQ.matches
    ? ['left', 'right', 'top', 'bottom', 'top-left', 'top-right', 'bottom-left', 'bottom-right']
    : ['top', 'top-left', 'top-right', 'left', 'right', 'bottom', 'bottom-left', 'bottom-right'];
  const PAD = (MIN_GAP + 0.5) * SCALE;
  for (const pos of order) {
    pot.className = 'pot pos-' + pos;
    const r = pot.getBoundingClientRect();
    const hit = avoid.some((b) => r.left < b.right + PAD && r.right > b.left - PAD &&
                                  r.top < b.bottom + PAD && r.bottom > b.top - PAD);
    if (!hit) { topPot.classList.add('hidden'); placeTableMsg(); return; } // free spot found - keep it
  }
  pot.className = 'pot pos-top off-table';
  topPot.innerHTML = pot.innerHTML;
  topPot.classList.remove('hidden');
  placeTableMsg();
}

// The centre message ("Your turn!") is extra information: hide it if anything is in its way.
function placeTableMsg() {
  const msg = $('table-msg');
  msg.classList.remove('no-room');
  if (!msg.textContent.trim() || !msg.offsetParent) return;
  const r = msg.getBoundingClientRect(), gap = FIT_GAP * SCALE;
  const hit = [...document.querySelectorAll('#seats .bet, #seats .seat-box, #seats .seat-cards, #seats .seat-status, #seats .me-tags, #pot:not(.off-table), #deck:not(.no-room)')]
    .map((e) => e.getBoundingClientRect()).filter((b) => b.width && b.height)
    .some((b) => gapBetween(r, b) < gap);
  msg.classList.toggle('no-room', hit);
}

// ---- Seat fitting: keep every element at least MIN_GAP apart -----------------------------
// After the seats are drawn they are measured. If any two come too close (or touch the top
// bar, the corner panels, the action bar, the board or the screen edge), the track is first
// spread wider, then all seats shrink together a step at a time until everything has room.
// The size is chosen once per hand (it only shrinks during a hand), so nothing jumps around.
const SEAT_K = [1, 0.94, 0.88, 0.82, 0.76, 0.7, 0.64, 0.58, 0.53, 0.48];
const SEAT_SPREAD = [0, 3, 6, 9, 12]; // % added to the track's half-width
const ME_MIN_K = 0.86;                // my own seat (and cards) never gets smaller than this
const MIN_GAP = 2;                    // smallest allowed gap between table elements (design px)
const FIT_GAP = MIN_GAP + 0.5;         // the fitter aims a little wider than MIN_GAP: sub-pixel
                                      // rounding (text, 0.1 px positions) can never eat the gap
const ME_SLOTS = [1.7, 2.2, 2.7];     // my seat's share of the track (other seats: 1 each)
const TRACK = { compact: [42, 39], desktop: [44, 41] }; // track half-width / half-height, % of table area

// Where seat k sits on the track, as a fraction 0..1 of the way round (clockwise from me;
// k = 0 = me, always at the bottom centre).
function seatT(k, n, meSlot) {
  return k === 0 ? 0 : (meSlot / 2 + k - 0.5) / (n - 1 + meSlot);
}

// Seats sit on a racetrack path that follows the table's shape: straight top and bottom
// rows joined by half-circle ends. Seats are spaced evenly along it (by distance), so big
// tables get rows along the top and bottom. Returns the spot (% of the table area) and the
// outward direction there (ang, radians) - bets are placed from the seat toward the felt.
function trackPoint(t, rxPct, ryPct) {
  const area = $('table-area'), W = area.clientWidth || 1, H = area.clientHeight || 1;
  const A = (rxPct / 100) * W, B = (ryPct / 100) * H, R = Math.min(A, B), S = A - R;
  const arc = Math.PI * R;
  let d = ((t % 1) + 1) % 1 * (4 * S + 2 * arc), x, y, a;
  if (d < S) { x = -d; y = B; a = Math.PI / 2; }                                   // bottom row, going left
  else if ((d -= S) < arc) { a = Math.PI / 2 + d / R; x = -S + R * Math.cos(a); y = R * Math.sin(a); } // left end
  else if ((d -= arc) < 2 * S) { x = -S + d; y = -B; a = -Math.PI / 2; }           // top row
  else if ((d -= 2 * S) < arc) { a = 1.5 * Math.PI + d / R; x = S + R * Math.cos(a); y = R * Math.sin(a); } // right end
  else { d -= arc; x = S - d; y = B; a = Math.PI / 2; }                             // bottom row, back to me
  return { x: 50 + (x / W) * 100, y: 50 + (y / H) * 100, ang: a };
}
const PULL_IN = [1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7]; // how far a seat may move toward the centre
let seatFit = { key: null, ki: 0, si: 0, mi: 0 };

function gapBetween(a, b) { // screen px between two rectangles (negative = overlapping)
  return Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom);
}
function visRect(e) {
  if (!e || !e.offsetParent) return null;
  const r = e.getBoundingClientRect();
  return r.width >= 1 && r.height >= 1 ? r : null;
}

function applySeatParams(ki, si, mi = 0) {
  const compact = compactMQ.matches;
  const [rx0, ry] = compact ? TRACK.compact : TRACK.desktop, rx = rx0 + SEAT_SPREAD[si], k = SEAT_K[ki];
  const obst = fixedObstacles(), B = screenBounds(), gap = FIT_GAP * SCALE;
  document.querySelectorAll('#seats .seat').forEach((el) => {
    const p = trackPoint(seatT(+el.dataset.k, +el.dataset.n, ME_SLOTS[mi]), rx, ry);
    el.dataset.ang = p.ang;
    el.style.scale = String(el.classList.contains('me') ? Math.max(k, ME_MIN_K) : k);
    // a seat that runs into a corner panel, a bar, the board or the screen edge moves in
    // along its own line toward the centre (only as far as needed)
    for (const f of PULL_IN) {
      el.style.left = (50 + (p.x - 50) * f) + '%';
      el.style.top = (50 + (p.y - 50) * f) + '%';
      if (!el.classList.contains('me') && seatHitsFixed(el, obst, B, gap)) continue;
      break;
    }
  });
}

function seatHitsFixed(el, obst, B, gap) {
  return [...el.querySelectorAll('.seat-box, .seat-cards, .seat-status, .me-bet')].map(visRect).filter(Boolean)
    .some((r) => r.left < B.left || r.right > B.right || r.bottom > B.bottom || obst.some((o) => gapBetween(r, o) < gap));
}

function seatPartRects() {
  return [...document.querySelectorAll('#seats .seat')].map((el) =>
    [...el.querySelectorAll('.seat-box, .seat-cards, .seat-status, .me-bet')]
      .filter((e) => !e.classList.contains('seat-cards') || e.children.length)
      .map(visRect).filter(Boolean));
}

function fixedObstacles() {
  const els = [document.querySelector('#screen-game .topbar'), $('action-bar'), $('community')];
  if (!$('log-panel').classList.contains('expanded')) els.push($('log-panel'));
  if (!$('ranks-panel').classList.contains('expanded')) els.push($('ranks-panel'));
  return els.map(visRect).filter(Boolean);
}

// Where the fixed things (bars, board, corner panels) are; when it changes - e.g. the log
// fills in after the seats were placed - the seats are checked again.
function obstacleSig() {
  return fixedObstacles().map((r) => [r.left, r.top, r.right, r.bottom].map(Math.round).join()).join('|');
}

function screenBounds() { // the area seats must stay inside (clear of the notch / island)
  const sr = $('screen-game').getBoundingClientRect();
  const tb = getComputedStyle(document.querySelector('#screen-game .topbar'));
  return { left: sr.left + parseFloat(tb.paddingLeft) * SCALE, right: sr.right - parseFloat(tb.paddingRight) * SCALE, bottom: sr.bottom };
}

function seatConflicts() { // 0 = every gap is big enough; otherwise how badly things crowd
  const gap = FIT_GAP * SCALE, seats = seatPartRects(), obst = fixedObstacles(), B = screenBounds();
  const short = (a, b) => Math.max(0, gap - gapBetween(a, b));
  let score = 0;
  for (let i = 0; i < seats.length; i++) {
    for (const a of seats[i]) {
      for (let j = i + 1; j < seats.length; j++) for (const b of seats[j]) score += short(a, b);
      for (const o of obst) score += short(a, o);
      score += Math.max(0, B.left - a.left) + Math.max(0, a.right - B.right) + Math.max(0, a.bottom - B.bottom);
    }
  }
  return score;
}

// The size chosen at the start of a hand is remembered per table set-up (players, screen),
// so the next hand usually needs 1-2 checks instead of the full search.
const seatFitMemo = new Map();

function fitSeats() {
  if (PERF) return PERF.time('fit', fitSeatsNow);
  return fitSeatsNow();
}
function fitSeatsNow() {
  const g = STATE && STATE.game;
  if (!g || !document.querySelector('#seats .seat') || !$('table-area').offsetParent) return;
  const sg = $('screen-game');
  const setup = JSON.stringify([g.seats.length, compactMQ.matches, sg.clientWidth, sg.clientHeight, $('table-area').style.bottom]);
  const key = g.hand_no + '|' + setup;
  seatFit.obst = obstacleSig();
  if (seatFit.key !== key) {  // a new hand (or a new screen size)
    seatFit = { key, ki: 0, si: 0, mi: 0, obst: seatFit.obst };
    const memo = seatFitMemo.get(setup);
    if (memo) {
      // last hand's size - but first one step bigger, so seats can grow back after a
      // crowded hand; only a layout where nothing touches is used
      for (const ki of [memo.ki - 1, memo.ki]) {
        if (ki < 0) continue;
        applySeatParams(ki, memo.si, memo.mi);
        if (seatConflicts() === 0) {
          Object.assign(seatFit, { ki, si: memo.si, mi: memo.mi });
          seatFitMemo.set(setup, { ki, si: memo.si, mi: memo.mi });
          placeBets();
          placePot();
          return;
        }
      }
    }
    applySeatParams(0, 0, 0);
    if (seatConflicts() > 0) seatSearch();
    seatFitMemo.set(setup, { ki: seatFit.ki, si: seatFit.si, mi: seatFit.mi });
    placeBets();
    placePot();
    return;
  }
  // the same hand: only ever shrinks (e.g. cards turned face up at the showdown)
  applySeatParams(seatFit.ki, seatFit.si, seatFit.mi);
  if (seatConflicts() > 0) seatSearch();
  placeBets();
  placePot();
}

function seatSearch() {
  // biggest seats first; for each size try more room around my seat, then a wider track
  let best = null;
  search:
  for (let ki = seatFit.ki; ki < SEAT_K.length; ki++) {
    for (let mi = 0; mi < ME_SLOTS.length; mi++) {
      for (let si = 0; si < SEAT_SPREAD.length; si++) {
        applySeatParams(ki, si, mi);
        const sc = seatConflicts();
        if (!best || sc < best.sc - 0.01) best = { ki, si, mi, sc };
        if (sc === 0) break search;
      }
    }
  }
  Object.assign(seatFit, { ki: best.ki, si: best.si, mi: best.mi });
  applySeatParams(best.ki, best.si, best.mi);
}

// Bet chips start a fixed distance in front of their seat (toward the table centre) and slide
// further in / sideways until they are clear of every seat, the board and the other bets.
function placeBets() {
  const area = $('table-area'), W = area.clientWidth, H = area.clientHeight;
  const compact = compactMQ.matches, OX = compact ? 96 : 118, OY = compact ? 42 : 84;
  const gap = FIT_GAP * SCALE;
  const avoid = seatPartRects().flat().concat(fixedObstacles());
  const cands = [];
  for (let t = -30; t <= 120; t += 6) for (const s of [0, 12, -12, 24, -24, 36, -36, 48, -48, 60, -60]) cands.push([t, s]);
  // prefer the smallest move; moving back toward the seat counts double
  const cost = ([t, s]) => (t < 0 ? -2 * t : t) + Math.abs(s) * 1.5;
  cands.sort((a, b) => cost(a) - cost(b));
  document.querySelectorAll('#seats > .bet').forEach((bet) => {
    const seat = document.querySelector(`#seats .seat[data-id="${bet.dataset.for}"]`);
    if (!seat) return;
    const a = +seat.dataset.ang, k = parseFloat(seat.style.scale) || 1;
    const sx = parseFloat(seat.style.left) / 100 * W, sy = parseFloat(seat.style.top) / 100 * H;
    const bx = sx - OX * k * Math.cos(a), by = sy - OY * k * Math.sin(a);
    const len = Math.hypot(W / 2 - bx, H / 2 - by) || 1, ux = (W / 2 - bx) / len, uy = (H / 2 - by) / len;
    let best = null;
    for (const [t, s] of cands) {
      const x = bx + ux * t - uy * s, y = by + uy * t + ux * s;
      bet.style.left = x.toFixed(1) + 'px';
      bet.style.top = y.toFixed(1) + 'px';
      const r = bet.getBoundingClientRect();
      const sc = avoid.reduce((sum, o) => sum + Math.max(0, gap - gapBetween(r, o)), 0);
      if (!best || sc < best.sc - 0.01) best = { x, y, sc };
      if (sc === 0) break;
    }
    bet.style.left = best.x.toFixed(1) + 'px';
    bet.style.top = best.y.toFixed(1) + 'px';
    avoid.push(bet.getBoundingClientRect());
  });
}


async function toggleFullscreen() {
  const d = document, el = d.documentElement;
  try {
    if (d.fullscreenElement || d.webkitFullscreenElement) {
      await (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      return;
    }
    await (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape').catch(() => {});
  } catch (e) { /* not supported (e.g. iPhone Safari) - the user can still rotate manually */ }
}

async function sendSettings(chips, sb, bb) {
  try {
    await api('/api/settings', { token: TOKEN, chips, sb, bb, turn_time: +$('set-turn').value });
  } catch (e) {
    toastErr(e);
    sigs.settings = null; // restore server values on next poll
  }
}

function updateDepthNote() {
  const chips = +$('set-chips').value, bb = +$('set-bb').value;
  $('depth-note').textContent = chips && bb ? t('set.depth', { chips: fmt(chips), bbs: fmt(Math.floor(chips / bb)) }) : '';
}

// ------------------------------------------------------------------ lobby
function canBeHost(p) {
  return !p.bot && !p.is_host && p.online;
}

function renderLobby() {
  const L = STATE.lobby, you = STATE.you, isHost = you.is_host;
  const canManage = you.can_manage;
  const running = STATE.game_running;
  if (!canManage || running) { transferMode = false; transferTarget = null; }

  if (changed('lobbyMe', you)) {
    $('lobby-me').innerHTML = `<img src="${avatarUrl(you.avatar)}" alt=""><span>${esc(you.name)}</span>${isHost ? `<b class="host-badge">${esc(t('lobby.host'))}</b>` : ''}`;
  }

  // lobby PIN: everyone in the lobby sees it; the host can change it. Everyone else gets
  // "Enter Master Code" (the code in the server window makes you the host).
  if (changed('lobbyPin', [L.pin, canManage, L.host_active])) {
    $('lobby-pin').classList.toggle('hidden', !L.pin);
    $('lobby-pin').innerHTML = L.pin ? `🔒 ${esc(t('lobby.pin'))} <b>${esc(L.pin)}</b>` : '';
    $('change-pin-btn').classList.toggle('hidden', !canManage || !L.pin);
    // while the lobby has a (connected) host, nobody else can use the Master Code
    $('master-btn').classList.toggle('hidden', canManage);
    $('master-btn').disabled = L.host_active;
    $('master-btn').title = L.host_active ? t('master.has_host') : '';
    if (canManage || L.host_active) $('master-modal').classList.add('hidden');
  }

  // host buttons
  const eligible = L.players.filter(canBeHost);
  $('transfer-host-btn').classList.toggle('hidden', !canManage || running);
  $('transfer-host-btn').classList.toggle('active', transferMode);
  $('transfer-bar').classList.toggle('hidden', !transferMode);
  if (transferMode) $('transfer-hint').textContent = eligible.length ? t('host.pick_hint') : t('host.no_one');

  if (changed('players', [L.players, you.id, canManage, botPickSlot, running, transferMode, transferTarget])) {
    $('slot-count').textContent = `${L.players.length} / ${L.max}`;
    let html = L.players.map((p, i) => {
      const pickable = transferMode && canBeHost(p);
      const rowCls = ['player-row', p.id === you.id ? 'is-me' : '', p.online ? '' : 'offline', p.bot ? 'is-bot' : '',
        transferMode ? (pickable ? 'pickable' : 'unpickable') : '', transferTarget === p.id ? 'picked' : ''].join(' ');
      const ip = p.bot ? '🤖 ' + esc(t('lobby.bot_ip', { level: t('bot.' + p.bot) }))
        : 'IP ' + esc(p.ip) + (p.server_pc ? ' ' + esc(t('lobby.server_pc')) : '');
      let right = '';
      if (transferMode && transferTarget === p.id) {
        right = `<button class="btn tiny primary set-host-btn" data-id="${p.id}">${esc(t('host.set'))}</button>`;
      } else if (!transferMode && canManage && !running && p.id !== you.id) {
        right = `<button class="btn tiny ghost kick-btn" data-id="${p.id}" data-bot="${p.bot ? 1 : ''}" data-name="${esc(p.name)}" title="${esc(t(p.bot ? 'lobby.remove_bot' : 'lobby.kick'))}">✕</button>`;
      }
      const status = running && p.quit ? t('lobby.quit_tag') : running && p.in_game ? t('lobby.in_match')
        : p.online ? t('lobby.ready') : t('lobby.offline');
      return `
      <div class="${rowCls}" data-id="${p.id}" ${transferMode && !pickable ? `title="${esc(t('host.not_eligible'))}"` : ''}>
        <div class="slot-no">${i + 1}</div>
        <img class="pl-avatar" src="${avatarUrl(p.avatar)}" alt="">
        <div class="pl-main">
          <div class="pl-name">${esc(p.name)}${p.id === you.id ? ` <small>${esc(t('lobby.you'))}</small>` : ''}${p.is_host ? ` <b class="host-badge">${esc(t('lobby.host'))}</b>` : ''}${p.bot ? ` <b class="bot-tag ${p.bot}">BOT</b>` : ''}</div>
          <div class="pl-ip">${ip}</div>
        </div>
        ${right}
        <div class="pl-status"><span class="dot ${p.online ? 'on' : ''}"></span>${esc(status)}</div>
      </div>`;
    }).join('');
    for (let i = L.players.length; i < L.max; i++) {
      let inner = `<div class="pl-empty">${esc(t('lobby.open_seat'))}</div>`;
      if (canManage && !running && !transferMode && botPickSlot === i) {
        inner = `<div class="bot-pick"><span class="pl-empty">${esc(t('lobby.bot_level'))}</span>
          ${CONFIG.bot_levels.map((b) => `<button class="btn tiny bot-level ${b.key}" data-level="${b.key}" title="${esc(t('botdesc.' + b.key))}">${esc(t('bot.' + b.key))}</button>`).join('')}
          <button class="btn tiny ghost" data-cancel="1">${esc(t('lobby.cancel'))}</button></div>`;
      } else if (canManage && !running && !transferMode) {
        inner += `<button class="btn tiny add-bot" data-slot="${i}">${esc(t('lobby.add_bot'))}</button>`;
      }
      html += `<div class="player-row empty ${transferMode ? 'unpickable' : ''}"><div class="slot-no">${i + 1}</div>${inner}</div>`;
    }
    const list = $('player-list');
    list.innerHTML = html;
    list.querySelectorAll('.add-bot').forEach((b) => b.addEventListener('click', () => { botPickSlot = +b.dataset.slot; renderLobby(); }));
    list.querySelectorAll('[data-cancel]').forEach((b) => b.addEventListener('click', () => { botPickSlot = null; renderLobby(); }));
    list.querySelectorAll('.bot-level').forEach((b) => b.addEventListener('click', async () => {
      botPickSlot = null;
      try { await api('/api/add_bot', { token: TOKEN, difficulty: b.dataset.level }); } catch (e) { toastErr(e); }
      renderLobby();
    }));
    list.querySelectorAll('.kick-btn').forEach((b) => b.addEventListener('click', () => {
      if (!b.dataset.bot && !confirm(t('lobby.kick_confirm', { name: b.dataset.name }))) return;
      api('/api/kick', { token: TOKEN, id: b.dataset.id }).catch(toastErr);
    }));
    list.querySelectorAll('.player-row.pickable').forEach((row) => row.addEventListener('click', (e) => {
      if (e.target.closest('.set-host-btn')) return;
      transferTarget = row.dataset.id;
      renderLobby();
    }));
    list.querySelectorAll('.set-host-btn').forEach((b) => b.addEventListener('click', async () => {
      try {
        await api('/api/transfer_host', { token: TOKEN, id: b.dataset.id });
        transferMode = false;
        transferTarget = null;
      } catch (e) { toastErr(e); }
      renderLobby();
    }));
  }

  // match in progress (players who quit or joined late wait here)
  $('match-panel').classList.toggle('hidden', !running);
  $('settings-panel').classList.toggle('hidden', running);
  if (running) renderMatchPanel(you, canManage);
  else renderSettings(L, canManage);
}

function renderMatchPanel(you, canManage) {
  const m = STATE.match;
  if (!changed('match', [m, you.quit, canManage])) return;
  $('match-hand').textContent = m ? t('match.hand', { n: m.hand_no }) : '';
  $('match-note').textContent = you.quit ? t('match.you_quit') : t('match.watching');
  $('match-return-btn').classList.toggle('hidden', !canManage);
  $('match-list').innerHTML = (m ? m.seats : []).map((s) => `
    <div class="match-row ${s.status}">
      <img class="pl-avatar" src="${avatarUrl(s.avatar)}" alt="">
      <div class="pl-main">
        <div class="pl-name">${esc(s.name)}${s.bot ? ` <b class="bot-tag ${s.bot}">BOT</b>` : ''}</div>
        <div class="pl-ip"><span class="chip-icon"></span> ${fmt(s.chips)}</div>
      </div>
      <span class="match-status ${s.status}">${esc(t('match.' + s.status))}</span>
    </div>`).join('');
}

function renderSettings(L, canManage) {
  if (changed('settings', [L.settings, canManage])) {
    const st = L.settings;
    for (const [id, v] of [['set-chips', st.chips], ['set-sb', st.sb], ['set-bb', st.bb]]) {
      const el = $(id);
      el.disabled = !canManage;
      if (document.activeElement !== el) el.value = v;
    }
    const turnSel = $('set-turn');
    turnSel.innerHTML = CONFIG.turn_times.map((n) =>
      `<option value="${n}">${esc(n ? t('set.turn_sec', { n }) : t('set.turn_off'))}</option>`).join('');
    turnSel.value = String(st.turn_time);
    turnSel.disabled = !canManage;
    $('turn-hint').textContent = t('set.turn_hint', { bonus: CONFIG.player_bonus ?? 10 });
    $('settings-note').textContent = canManage ? t('set.note_host') : t('set.note_guest');
    updateDepthNote();
    $('reco-list').innerHTML = CONFIG.recommended.map((r, i) => {
      const active = r.chips === st.chips && r.sb === st.sb && r.bb === st.bb;
      return `<button class="reco-item ${active ? 'active' : ''}" data-i="${i}" ${canManage ? '' : 'disabled'}>
        <div class="reco-top"><span class="reco-name">${esc(t('reco.' + r.key))}</span><span class="reco-chips">${fmt(r.chips)}</span></div>
        <div class="reco-sub"><span>${esc(t('reconote.' + r.key))}</span><span>${esc(t('set.reco_blinds', { sb: r.sb, bb: r.bb, bbs: fmt(r.chips / r.bb) }))}</span></div>
      </button>`;
    }).join('') + (canManage ? `<div class="hint">${esc(t('set.reco_click'))}</div>` : '');
    $('reco-list').querySelectorAll('.reco-item').forEach((b) => b.addEventListener('click', () => {
      const r = CONFIG.recommended[+b.dataset.i];
      sendSettings(r.chips, r.sb, r.bb);
    }));
  }

  const online = L.players.filter((p) => p.online).length;
  const host = L.players.find((p) => p.is_host);
  $('start-btn').disabled = !(canManage && online >= L.min);
  $('start-btn').classList.toggle('hidden', !canManage);
  $('start-note').textContent = !canManage
    ? (host ? t('set.wait_host', { name: host.name }) : t('set.no_host'))
    : online < L.min ? t('set.need', { min: L.min }) : t('set.ready', { n: online });
}

// ------------------------------------------------------------------ game
function buildRanksPanel() {
  $('ranks-list').innerHTML = CONFIG.hand_ranks.map((h, i) => `
    <div class="rank-row" data-key="${h.key}" title="${esc(t('handdesc.' + h.key))}">
      <span class="rank-no">${i + 1}</span>
      <span class="rank-name">${esc(rankName(h.key))}</span>
      <span class="rank-ex">${h.example.map((c) => `<span class="mini ${c[1] === 'h' || c[1] === 'd' ? 'red' : ''}">${c[0] === 'T' ? '10' : c[0]}${SUIT[c[1]]}</span>`).join('')}</span>
    </div>`).join('');
  sigs.ranksHl = null;
}

function renderGame() {
  const g = STATE.game, you = STATE.you;
  const mySeat = g.seats.find((s) => s.id === you.id);

  $('hand-info').textContent = t('game.hand', { n: g.hand_no });
  $('blind-info').textContent = t('game.blinds', { sb: fmt(g.sb), bb: fmt(g.bb) });
  $('stage-info').textContent = stageName(g.stage);
  $('me-info').innerHTML = mySeat
    ? (mySeat.busted ? esc(t('game.you_out')) : t('game.you_chips', { chips: fmt(mySeat.chips) }))
    : esc(t('game.spectating'));
  $('return-all-btn').classList.toggle('hidden', !you.can_manage);

  // which best hand to highlight on the table
  const res = g.result;
  const showdown = res && res.type === 'showdown' && (g.stage === 'hand_over' || g.stage === 'game_over');
  const tableBest = showdown ? res.hands[0] : g.my_best;

  syncTurnClock(g.turn, g.current_id === you.id);
  const seatsRedrawn = renderSeats(g, you, mySeat, tableBest, showdown);
  fitTable();
  if (seatsRedrawn) fitSeats();
  drawTurnTimer();
  const newDeal = planHoleDeal(g);
  if (seatsRedrawn || newDeal) applyHoleDeal();
  revealFlip(g, you);
  stageBanner(g);

  if (changed('board', [g.community, tableBest, g.pot, g.stage])) {
    // Update the 5 slots in place: only a slot whose card changed is rebuilt, so a card
    // that is still flying in from the deck isn't interrupted by a highlight/pot update.
    const box = $('community');
    if (box.children.length !== 5) box.innerHTML = '<div class="card slot" data-card=""></div>'.repeat(5);
    for (let i = 0; i < 5; i++) {
      const c = g.community[i] || '';
      const el = box.children[i];
      if ((el.dataset.card || '') !== c) {
        el.outerHTML = c ? cardHTML(c, hl(c, tableBest)) : '<div class="card slot" data-card=""></div>';
      } else if (c) {
        const flying = el.classList.contains('flying');
        el.className = `card ${c[1] === 'h' || c[1] === 'd' ? 'red' : ''} ${hl(c, tableBest)}${flying ? ' flying' : ''}`;
      }
    }
    $('pot').innerHTML = g.pot > 0 ? `<span class="chip-icon"></span>${esc(t('pot.label'))} <b>${fmt(g.pot)}</b>` : '';
  }
  dealBoard(g);

  // centre message
  let msg = '';
  if (g.stage === 'hand_over' && res) {
    msg = res.type === 'fold'
      ? t('table.fold_win', { name: res.winner_name, amount: fmt(res.amount) })
      : `${t('table.showdown')} ${res.pots.map((p) => p.winners.join(t('and')) + ' +' + fmt(p.amount)).join(' · ')}`;
    if (g.next_hand_in != null && !(g.next_hand && g.next_hand.final)) msg += t('table.next_in', { n: g.next_hand_in });
  } else if (g.phase && g.phase.name === 'deal') {
    msg = t('table.dealing');
  } else if (g.phase && g.phase.name === 'reveal') {
    msg = t('table.showdown');
  } else if (g.phase && g.phase.name === 'banner') {
    msg = '';
  } else if (g.current_id) {
    const cur = g.seats.find((s) => s.id === g.current_id);
    msg = cur.id === you.id ? t('table.your_turn') : t('table.waiting', { name: cur.name });
  }
  $('table-msg').textContent = msg;

  // compact (phone) layout shows the best hand in the top bar
  $('top-best').innerHTML = g.my_best ? `${esc(t('game.best'))} <b>${esc(rankName(g.my_best.key))}</b> · ${esc(describeHand(g.my_best))}` : '';

  renderActionBar(g, mySeat);
  fitTable();
  placePot();
  renderLog();
  renderRanksHighlight(g.my_best);
  playChipMoves(g);
  if (seatFit.key && $('table-area').offsetParent && obstacleSig() !== seatFit.obst) fitSeats();
  renderResult(g, showdown);
  renderGameOver(g, you);
  resultSounds(g, you);
}

// ---- Hand timeline (driven by the server, identical on every screen) ----------------
// The server runs each hand as a sequence of phases and tells every client which phase
// is on and how far into it we are (ms_elapsed / ms_left):
//   banner (PRE-FLOP)  -> deal "hole"  (dealer throws the hole cards)   -> betting
//   banner (FLOP/TURN/RIVER) -> deal "board" (dealer places the card(s)) -> betting
//   banner (SHOWDOWN)  -> reveal (other players' cards flip up) -> result 2 s after the flip
// Nobody can act during a phase. Animations here use the same timings as poker.py
// (Table.DEAL_GAP/DEAL_FLIGHT, BOARD_GAP/BOARD_FLIGHT) and start from the elapsed time,
// so all players see the same moment even if their screens refresh at different times.
// The animations always play (they are part of the game), even with reduced motion.
const HOLE_GAP = 110, HOLE_FLIGHT = 380, HOLE_STEPS = 5;     // dealer -> players
const BOARD_GAP = 320, BOARD_FLIGHT = 750, BOARD_STEPS = 7;  // dealer -> table
let bannerPhaseId = null, holePhaseId = null, boardPhaseId = null, revealPhaseId = null;
let holeDeal = null; // { start, list: [{ id, r, k }] } while hole cards are flying

const deckTop = () => $('deck').querySelector('.card:last-of-type').getBoundingClientRect();

function flyFromDeck(c, dr, { delay, duration, steps, tilt, scale }) {
  if (!c || !c.animate) return;
  const cr = c.getBoundingClientRect();
  // screen pixels -> the card's own pixels (canvas scaling x the seat's shrink, if any)
  const f = (c.offsetWidth && cr.width / c.offsetWidth) || SCALE;
  const dx = (dr.left + dr.width / 2 - (cr.left + cr.width / 2)) / f;
  const dy = (dr.top + dr.height / 2 - (cr.top + cr.height / 2)) / f;
  c.classList.add('flying'); // shows the card's back until it lands, then it "flips"
  c.animate([
    { transform: `translate(${dx}px, ${dy}px) rotate(${tilt}deg) scale(${scale})` },
    { transform: 'translate(0, 0) rotate(0deg) scale(1)' },
  ], { duration, delay, easing: `steps(${steps}, end)`, fill: 'backwards' })
    .finished.then(() => c.classList.remove('flying'), () => c.classList.remove('flying'));
}

// 1) Stage banner: shown for exactly the time the server's banner phase has left
function stageBanner(g) {
  const p = g.phase;
  if (!p || p.name !== 'banner' || p.id === bannerPhaseId) return;
  bannerPhaseId = p.id;
  if (p.ms_left < 250) return;
  if (p.stage === 'preflop') { // a new hand: the dealer shuffles (and the first one starts the game)
    if (g.hand_no === 1) sound('start');
    sound('shuffle');
  }
  const el = $('stage-banner');
  el.innerHTML = `<div class="sb-title"><span class="sb-suit">♠</span>${esc(t('banner.' + p.stage))}<span class="sb-suit red">♥</span></div>` +
    `<div class="sb-sub">${esc(t('banner.' + p.stage + '_sub', { n: g.hand_no }))}</div>`;
  el.className = 'stage-banner ' + p.stage;
  el.style.animationDuration = p.ms_left + 'ms';
  void el.offsetWidth; // restart the animation
  el.classList.add('show');
}

// 2) Hole cards: one at a time, clockwise from the player on the dealer's left
//    (heads-up: big blind first, dealer last), then a second round.
function planHoleDeal(g) {
  const p = g.phase;
  if (!p || p.name !== 'deal' || p.kind !== 'hole' || p.id === holePhaseId) return false;
  holePhaseId = p.id;
  const n = g.seats.length;
  const d = g.seats.findIndex((s) => s.is_dealer);
  const order = [];
  for (let k = 1; k <= n; k++) {
    const s = g.seats[(d + k) % n];
    if (s.in_hand && s.cards.length) order.push(s.id);
  }
  const list = [];
  for (const r of [0, 1]) order.forEach((id) => list.push({ id, r, k: list.length }));
  holeDeal = { start: performance.now() - p.ms_elapsed, list };
  list.forEach(({ k }) => sound('deal', holeDeal.start + k * HOLE_GAP - performance.now()));
  return true;
}

// (Re)start the flights on the current seat elements. Timing is measured from one start
// time, so a seat redrawn mid-deal continues exactly where its card was.
function applyHoleDeal() {
  if (!holeDeal) return;
  const now = performance.now();
  if (now > holeDeal.start + (holeDeal.list.length - 1) * HOLE_GAP + HOLE_FLIGHT) { holeDeal = null; return; }
  const dr = deckTop();
  for (const { id, r, k } of holeDeal.list) {
    const delay = holeDeal.start + k * HOLE_GAP - now;
    if (delay + HOLE_FLIGHT <= 0) continue; // this card already arrived
    const seat = document.querySelector(`#seats .seat[data-id="${id}"]`);
    const c = seat && seat.querySelectorAll('.seat-cards .card')[r];
    flyFromDeck(c, dr, { delay, duration: HOLE_FLIGHT, steps: HOLE_STEPS, tilt: r ? 14 : -14, scale: 0.8 });
  }
}

// 3) Table cards: the flop's 3 cards one after another, the turn / river one each
function dealBoard(g) {
  const p = g.phase;
  if (!p || p.name !== 'deal' || p.kind !== 'board' || p.id === boardPhaseId) return;
  boardPhaseId = p.id;
  const len = g.community.length;
  const count = p.stage === 'flop' ? 3 : 1;
  const cards = $('community').children;
  const dr = deckTop();
  for (let j = 0; j < count; j++) {
    const delay = j * BOARD_GAP - p.ms_elapsed;
    if (delay + BOARD_FLIGHT <= 0) continue;
    flyFromDeck(cards[len - count + j], dr, { delay, duration: BOARD_FLIGHT, steps: BOARD_STEPS, tilt: -12, scale: 1 });
    sound('throw', delay);
    sound('place', delay + BOARD_FLIGHT);
  }
}

// 4) Showdown: every other player's cards flip face up (choppy, a few frames)
function revealFlip(g, you) {
  const p = g.phase;
  if (!p || p.name !== 'reveal' || p.id === revealPhaseId) return;
  revealPhaseId = p.id;
  if (p.ms_elapsed > 600) return; // joined late: cards are already face up
  sound('flip');
  document.querySelectorAll(`#seats .seat:not(.me) .seat-cards .card:not(.back)`).forEach((c, i) => {
    if (!c.animate) return;
    // One animation: squeeze to nothing (showing the back), then open up showing the face.
    // No fill mode, so nothing lingers afterwards - the card stays fully visible.
    const delay = i * 40, FLIP = 440;
    c.classList.add('flying'); // back first...
    c.animate([
      { transform: 'scaleX(1)' }, { transform: 'scaleX(0)', offset: 0.5 }, { transform: 'scaleX(1)' },
    ], { duration: FLIP, delay, easing: 'steps(6, end)' });
    setTimeout(() => c.classList.remove('flying'), delay + FLIP / 2); // ...then the face
    // safety net: once the flip is over, make sure nothing at all is left on the card
    setTimeout(() => { c.getAnimations().forEach((a) => a.cancel()); c.classList.remove('flying'); }, delay + FLIP + 60);
  });
}

function renderSeats(g, you, mySeat, tableBest, showdown) {
  const winners = (g.result && (g.stage === 'hand_over' || g.stage === 'game_over')) ? g.result.winners : [];
  const wonBy = {};
  if (showdown) g.result.hands.forEach((h) => { wonBy[h.id] = h.won; });
  const compact = compactMQ.matches;
  if (!changed('seats', [g.seats, tableBest, winners, g.my_best, compact, !!g.turn])) return false;

  const n = g.seats.length;
  const myIdx = Math.max(0, g.seats.findIndex((s) => s.id === you.id));
  const [RX, RY] = compact ? TRACK.compact : TRACK.desktop;
  // bet chips sit a fixed pixel distance from their seat, toward the table centre,
  // so they clear the seat box + status label whatever the table size is
  const OX = compact ? 96 : 118, OY = compact ? 42 : 84;
  let html = '';
  g.seats.forEach((s, i) => {
    const k = (i - myIdx + n) % n;
    // my seat is wider (big cards, my status + bet beside it), so it gets a bigger slice
    // of the track and my neighbours sit a little further away
    const { x, y, ang } = trackPoint(seatT(k, n, ME_SLOTS[0]), RX, RY);
    const betPos = `left:calc(${x}% - ${(OX * Math.cos(ang)).toFixed(1)}px);top:calc(${y}% - ${(OY * Math.sin(ang)).toFixed(1)}px)`;
    const isMe = s.id === you.id;
    const cls = ['seat', isMe ? 'me' : '', s.is_current ? 'current' : '', s.folded ? 'folded' : '',
      s.all_in ? 'allin' : '', s.busted || s.quit ? 'busted' : '', winners.includes(s.id) ? 'winner' : '',
      s.online ? '' : 'offline', y < 50 ? 'top' : '', x > 52 && !isMe ? 'right' : '',
      // another player's cards are face up (showdown): show them big and in front
      !isMe && s.cards.some((c) => c && c !== 'XX') ? 'revealed' : ''].join(' ');
    const best = isMe && !showdown ? g.my_best : (showdown && winners.includes(s.id) ? g.result.hands.find((h) => h.id === s.id) : null);
    const cards = s.cards.map((c) => cardHTML(c, (isMe ? 'big ' : '') + hl(c, best))).join('');
    const badges = (s.is_dealer ? '<span class="badge dealer">D</span>' : '') +
      (s.is_sb ? '<span class="badge sb">SB</span>' : '') + (s.is_bb ? '<span class="badge bb">BB</span>' : '');
    let status = actionLabel(s.last_action);
    const shown = showdown && g.result.hands.find((h) => h.id === s.id);
    if (s.quit) status = t('seat.quit');
    else if (s.busted) status = t('seat.out');
    else if (wonBy[s.id] > 0 || (winners.includes(s.id) && !showdown)) status = t('seat.winner') + (wonBy[s.id] ? ' +' + fmt(wonBy[s.id]) : '');
    else if (shown) status = rankName(shown.key);
    html += `
      <div class="${cls}" data-id="${s.id}" data-k="${k}" data-n="${n}" data-ang="${ang}" style="left:${x}%;top:${y}%">
        <div class="seat-cards">${cards}</div>
        <div class="seat-box">
          <div class="avatar-wrap"><img src="${avatarUrl(s.avatar)}" alt="">${s.online ? '' : `<span class="off-tag">${esc(t('seat.offline'))}</span>`}</div>
          <div class="seat-meta">
            <div class="seat-name">${s.bot ? `<b class="bot-tag ${s.bot}" title="${esc(t('bot.' + s.bot))}">BOT</b> ` : ''}${esc(s.name)}${isMe ? ` <small>${esc(t('lobby.you'))}</small>` : ''}</div>
            <div class="seat-chips"><span class="chip-icon"></span>${fmt(s.chips)}</div>
          </div>
          ${s.is_current && g.turn ? '<div class="turn-timer"></div>' : ''}
          <div class="badges">${badges}</div>
        </div>
        ${isMe
          ? (status || s.bet > 0 ? `<div class="me-tags">${status ? `<div class="seat-status">${esc(status)}</div>` : ''}${s.bet > 0 ? `<div class="bet me-bet"><span class="chip-icon"></span>${fmt(s.bet)}</div>` : ''}</div>` : '')
          : (status ? `<div class="seat-status">${esc(status)}</div>` : '')}
      </div>`;
    // my own bet sits beside my seat box, so my (big) cards can never cover it
    if (s.bet > 0 && !isMe) html += `<div class="bet" data-for="${s.id}" style="${betPos}"><span class="chip-icon"></span>${fmt(s.bet)}</div>`;
  });
  $('seats').innerHTML = html;
  return true;
}

// ---- turn timer: the server says how much time the current player has left; the circle is
// redrawn a few times a second but only in TURN_STEPS chunks (deliberately choppy, like the deals)
const TURN_STEPS = 12;
let turnClock = null; // {seq, end (performance.now ms), total}

function syncTurnClock(turn, mine) {
  if (!turn) { turnClock = null; return; }
  const end = performance.now() + turn.ms_left;
  // same turn: keep the old end time unless it drifted (stops the circle jumping on every poll)
  if (turnClock && turnClock.seq === turn.seq && Math.abs(turnClock.end - end) < 600) return;
  if (mine && (!turnClock || turnClock.seq !== turn.seq)) sound('turn'); // it's your turn
  turnClock = { seq: turn.seq, end, total: turn.ms_total, mine, ticked: null };
}

function drawTurnTimer() {
  const el = document.querySelector('#seats .turn-timer');
  if (!el || !turnClock) return;
  const left = turnClock.end - performance.now();
  const frac = Math.min(1, Math.max(0, left / turnClock.total));
  if (turnClock.mine && left > 0 && left <= 5000) { // last 5 seconds of your turn: tick
    const sec = Math.ceil(left / 1000);
    if (turnClock.ticked !== sec) { turnClock.ticked = sec; sound('tick'); }
  }
  const p = (Math.ceil(frac * TURN_STEPS) / TURN_STEPS).toFixed(3);
  if (el.dataset.p !== p) { el.dataset.p = p; el.style.setProperty('--p', p); }
}
setInterval(drawTurnTimer, 250);

function bestLine(best) {
  if (!best) return '';
  return `<div class="best-line"><span class="best-label">${esc(t('bar.best'))}</span><b>${esc(rankName(best.key))}</b><span class="best-desc">${esc(describeHand(best))}</span></div>`;
}

function renderActionBar(g, mySeat) {
  const a = g.actions;
  const key = [a, g.current_id, g.stage, g.my_best && g.my_best.desc, g.spectating, !!mySeat, mySeat && mySeat.quit];
  if (!changed('actions', key)) return;
  busy = false;
  const bar = $('action-bar');

  if (!mySeat) {
    bar.innerHTML = `<div class="wait">${esc(t('bar.joined_mid'))}</div>`;
    return;
  }
  if (mySeat.busted) {
    bar.innerHTML = `<div class="wait">${esc(t('bar.busted'))}</div>`;
    return;
  }
  if (!a) {
    let w = '';
    if (mySeat.folded && g.stage !== 'hand_over') w = t('bar.folded');
    else if (mySeat.all_in && g.stage !== 'hand_over') w = t('bar.all_in');
    else if (g.current_id) w = t('table.waiting', { name: g.seats.find((s) => s.id === g.current_id).name });
    bar.innerHTML = bestLine(g.my_best) + (w ? `<div class="wait">${esc(w)}</div>` : '');
    return;
  }

  const callLbl = t(a.to_call >= mySeat.chips ? 'bar.call_allin' : 'bar.call', { n: fmt(a.to_call) });
  const step = Math.max(1, g.sb);
  bar.innerHTML = `
    ${bestLine(g.my_best)}
    <div class="your-turn">${esc(t('bar.your_turn'))} ${a.to_call > 0 ? `<span>${esc(t('bar.to_call', { n: fmt(a.to_call) }))}</span>` : ''}</div>
    <div class="act-row">
      <button class="btn act fold" data-act="fold">${esc(t('bar.fold'))}</button>
      ${a.can_check ? `<button class="btn act check" data-act="check">${esc(t('bar.check'))}</button>` : ''}
      ${a.can_call ? `<button class="btn act call" data-act="call">${esc(callLbl)}</button>` : ''}
      ${a.can_raise ? '<button class="btn act raise" id="raise-btn" data-act="raise"></button>' : ''}
      ${a.can_raise ? `<button class="btn act allin" data-act="allin">${esc(t('bar.allin', { n: fmt(a.max_to) }))}</button>` : ''}
    </div>
    ${a.can_raise && a.max_to > a.min_to ? `
    <div class="raise-row">
      <input type="range" id="raise-range" min="${a.min_to}" max="${a.max_to}" step="${step}" value="${a.min_to}">
      <input type="number" id="raise-num" min="${a.min_to}" max="${a.max_to}" value="${a.min_to}">
      <button class="btn tiny" data-q="min">${esc(t('bar.min'))}</button>
      <button class="btn tiny" data-q="0.5">${esc(t('bar.half'))}</button>
      <button class="btn tiny" data-q="0.75">${esc(t('bar.3q'))}</button>
      <button class="btn tiny" data-q="1">${esc(t('bar.pot'))}</button>
    </div>` : ''}`;

  let raiseTo = a.min_to;
  const clamp = (v) => Math.max(a.min_to, Math.min(a.max_to, Math.round(v)));
  const setRaise = (v) => {
    raiseTo = clamp(v);
    if ($('raise-range')) $('raise-range').value = raiseTo;
    if ($('raise-num') && document.activeElement !== $('raise-num')) $('raise-num').value = raiseTo;
    const rb = $('raise-btn');
    if (rb) rb.textContent = raiseTo >= a.max_to ? t('bar.allin', { n: fmt(a.max_to) }) : t(a.is_bet ? 'bar.bet' : 'bar.raise_to', { n: fmt(raiseTo) });
  };
  setRaise(a.min_to);
  if ($('raise-range')) {
    $('raise-range').addEventListener('input', (e) => { setRaise(+e.target.value); sliderSound(); });
    $('raise-num').addEventListener('input', (e) => setRaise(+e.target.value || a.min_to));
    $('raise-num').addEventListener('blur', () => { $('raise-num').value = raiseTo; });
    bar.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
      const q = b.dataset.q;
      if (q === 'min') return setRaise(a.min_to);
      const potAfterCall = a.pot + a.to_call;
      setRaise(a.current_bet + potAfterCall * +q);
    }));
  }
  bar.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', async () => {
    if (busy) return;
    let act = b.dataset.act, amount = 0;
    if (act === 'raise') { amount = raiseTo; if (raiseTo >= a.max_to) act = 'allin'; }
    busy = true;
    bar.querySelectorAll('button').forEach((x) => { x.disabled = true; });
    try {
      await api('/api/action', { token: TOKEN, action: act, amount });
    } catch (e) {
      toastErr(e);
      sigs.actions = null;
      busy = false;
      renderActionBar(STATE.game, mySeat);
    }
  }));
}

// Open / close the log or rankings corner panel. Only one is open at a time, so on a phone
// they never cover each other (or the whole table).
function expandPanel(name, on) {
  if (name === 'log') { logExpanded = on; if (on) ranksExpanded = false; }
  else { ranksExpanded = on; if (on) logExpanded = false; }
  sigs.log = null;
  if (STATE && STATE.log) renderLog();
  renderRanksPanel();
}

function renderRanksPanel() {
  $('ranks-panel').classList.toggle('expanded', ranksExpanded);
  $('ranks-toggle').textContent = ranksExpanded ? '▼' : '▲';
}

function renderLog() {
  const log = STATE.log;
  const compact = compactMQ.matches;
  if (!changed('log', [log.length, log.length && log[log.length - 1], logExpanded, compact])) return;
  const panel = $('log-panel');
  panel.classList.toggle('expanded', logExpanded);
  $('log-toggle').textContent = logExpanded ? (compact ? '▼' : t('log.collapse')) : (compact ? `▲ ${log.length}` : t('log.expand', { n: log.length }));
  const items = logExpanded ? log : log.slice(-4);
  $('log-list').innerHTML = items.map((e) => {
    const cls = e.k === 'hand_start' ? 'sep' : ['win_fold', 'win_pot', 'champion'].includes(e.k) ? 'win' : '';
    return `<div class="log-item ${cls}"><span class="t">${e.t}</span>${esc(logText(e))}</div>`;
  }).join('') || `<div class="log-item muted">${esc(t('log.empty'))}</div>`;
  const list = $('log-list');
  list.scrollTop = list.scrollHeight;
}

function renderRanksHighlight(best) {
  if (!changed('ranksHl', best && best.key)) return;
  document.querySelectorAll('#ranks-list .rank-row').forEach((r) => r.classList.toggle('hit', !!best && r.dataset.key === best.key));
}

function renderResult(g, showdown) {
  const panel = $('result-panel');
  const res = g.result;
  const show = showdown && dismissedResult !== res.hand_no && g.stage !== 'game_over';
  syncNextHandClock(show ? g.next_hand : null);
  if (!changed('result', [show, res, !!g.next_hand])) { drawNextHandBar(); return; }
  $('result-overlay').classList.toggle('hidden', !show);
  if (!show) return;
  const rows = res.hands.map((h) => `
    <div class="rp-row ${h.won > 0 ? 'won' : ''}">
      <img class="rp-av" src="${avatarUrl(h.avatar)}" alt="">
      <div class="rp-name">${esc(h.name)}${h.won > 0 ? `<span class="won-amt">+${fmt(h.won)}</span>` : ''}</div>
      <div class="rp-cards"><small>${esc(t('res.hole'))}</small>${h.hole.map((c) => cardHTML(c, 'sm ' + hl(c, h))).join('')}</div>
      <div class="rp-cards"><small>${esc(t('res.best5'))}</small>${h.cards.map((c) => cardHTML(c, 'sm ' + (h.core.includes(c) ? 'hl-core' : 'hl-kick'))).join('')}</div>
      <div class="rp-rank"><b>#${h.rank_index + 1} ${esc(rankName(h.key))}</b><span>${esc(describeHand(h))}</span><span class="val">${esc(t('res.value', { n: h.value }))}</span></div>
    </div>`).join('');
  const pots = res.pots.map((p) => `
    <div class="rp-pot"><b>${esc(potName(p.index || 0))} ${fmt(p.amount)}</b> → ${esc(p.winners.join(t('and')))}<div class="why">${esc(explainWhy(p.why) || p.explain)}</div></div>`).join('');
  panel.innerHTML = `
    <div class="rp-head"><span>${esc(t('res.title', { n: res.hand_no }))}</span><button class="btn tiny" id="rp-close">${esc(t('res.hide'))}</button></div>
    <div class="rp-board"><small>${esc(t('res.board'))}</small>${res.board.map((c) => cardHTML(c, 'sm')).join('')}</div>
    <div class="rp-list">${rows}</div>
    <div class="rp-pots">${pots}</div>
    <div class="rp-note">${esc(t('res.note'))}</div>
    ${g.next_hand ? `<div class="rp-foot"><span class="rp-next"></span><div class="rp-bar"><i></i></div></div>` : ''}`;
  $('rp-close').addEventListener('click', () => { dismissedResult = res.hand_no; sigs.result = null; renderResult(g, showdown); });
  drawNextHandBar();
}

// "Next hand in Ns" + a bar that drains in a few chunky steps (same style as the turn timer)
let nextHandClock = null; // {end (performance.now ms), total}
function syncNextHandClock(nh) {
  if (!nh) { nextHandClock = null; return; }
  const end = performance.now() + nh.ms_left;
  if (nextHandClock && Math.abs(nextHandClock.end - end) < 600) return; // keep it steady between polls
  nextHandClock = { end, total: nh.ms_total, final: nh.final };
}
function drawNextHandBar() {
  const bar = document.querySelector('#result-panel .rp-bar');
  if (!bar || !nextHandClock) return;
  const left = Math.max(0, nextHandClock.end - performance.now());
  const p = (Math.ceil((left / nextHandClock.total) * TURN_STEPS) / TURN_STEPS).toFixed(3);
  if (bar.dataset.p !== p) { bar.dataset.p = p; bar.style.setProperty('--p', p); }
  const txt = t(nextHandClock.final ? 'res.final' : 'res.next', { n: Math.ceil(left / 1000) });
  const label = document.querySelector('#result-panel .rp-next');
  if (label.textContent !== txt) label.textContent = txt;
}
setInterval(drawNextHandBar, 250);

function renderGameOver(g, you) {
  const panel = $('gameover-panel');
  const over = g.stage === 'game_over';
  const hostActive = STATE.lobby.host_active;
  if (!changed('gameover', [over, g.champion, you.can_manage, hostActive])) return;
  panel.classList.toggle('hidden', !over);
  if (!over) return;
  const champ = g.seats.find((s) => s.id === g.champion);
  panel.innerHTML = `
    <div class="go-card panel">
      <div class="go-title">${esc(t('over.title'))}</div>
      ${champ ? `<img src="${avatarUrl(champ.avatar)}" alt=""><div class="go-name">${esc(champ.name)}</div><div>${t('over.wins', { chips: fmt(champ.chips) })}</div>` : ''}
      ${you.can_manage ? `<button class="btn primary big" id="go-lobby">${esc(t('over.back'))}</button>`
        : `<div class="hint">${esc(t('over.wait'))}</div>${hostActive ? '' : `<button class="btn small" id="go-master">${esc(t('lobby.master'))}</button>`}`}
    </div>`;
  if (you.can_manage) $('go-lobby').addEventListener('click', () => api('/api/end', { token: TOKEN }).catch(toastErr));
  // no host (e.g. the host left during the game): anyone with the Master Code can take over
  else if (!hostActive) $('go-master').addEventListener('click', () => openCodeModal('master'));
}

// ---- Layout check ----------------------------------------------------------------
// Lists every pair of table elements closer than MIN_GAP (in design px, i.e. before the
// dynamic scaling). Parts of the same seat may touch (cards rest on the seat box) and pop-ups
// drawn over the table are ignored. Open the page with ?debug=layout to outline problems in red.
function layoutParts() {
  const parts = [];
  const add = (el, group, name) => {
    if (!el || !el.offsetParent) return;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || +cs.opacity === 0) return;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    parts.push({ el, group, name, r });
  };
  const q = (s) => document.querySelector(s);
  add(q('#screen-game .topbar'), 'topbar', 'topbar');
  if (!$('log-panel').classList.contains('expanded')) add($('log-panel'), 'log', 'log');
  if (!$('ranks-panel').classList.contains('expanded')) add($('ranks-panel'), 'ranks', 'ranks');
  add($('action-bar'), 'bar', 'action-bar');
  if ($('pot').textContent.trim() && !$('pot').classList.contains('off-table')) add($('pot'), 'pot', 'pot');
  add($('deck'), 'deck', 'deck');
  add(q('#deck .deck-label'), 'deck', 'deck-label');
  add($('community'), 'board', 'board');
  if ($('table-msg').textContent.trim()) add($('table-msg'), 'msg', 'table-msg');
  document.querySelectorAll('#seats .seat').forEach((seat) => {
    const id = 'seat:' + seat.dataset.id;
    add(seat.querySelector('.seat-box'), id, id + ' box');
    if (seat.querySelector('.seat-cards .card')) add(seat.querySelector('.seat-cards'), id, id + ' cards');
    seat.querySelectorAll('.seat-status, .me-bet').forEach((e) => add(e, id, id + ' ' + (e.classList.contains('bet') ? 'bet' : 'status')));
  });
  document.querySelectorAll('#seats > .bet').forEach((e, i) => add(e, 'bet' + i, 'bet ' + e.textContent.trim()));
  return parts;
}
function layoutCheck(minGap = MIN_GAP) {
  const parts = layoutParts(), issues = [];
  for (let i = 0; i < parts.length; i++) {
    for (let j = i + 1; j < parts.length; j++) {
      const a = parts[i], b = parts[j];
      if (a.group === b.group) continue;
      const dx = Math.max(b.r.left - a.r.right, a.r.left - b.r.right);
      const dy = Math.max(b.r.top - a.r.bottom, a.r.top - b.r.bottom);
      const gap = Math.max(dx, dy) / SCALE; // negative = overlapping
      if (gap < minGap) issues.push({ a: a.name, b: b.name, gap: Math.round(gap * 10) / 10, ea: a.el, eb: b.el });
    }
  }
  return issues;
}
window.layoutCheck = layoutCheck;
if (/[?&]debug=layout/.test(location.search)) {
  setInterval(() => {
    document.querySelectorAll('.layout-bad').forEach((e) => e.classList.remove('layout-bad'));
    if (document.body.dataset.screen === 'game') layoutCheck().forEach((x) => { x.ea.classList.add('layout-bad'); x.eb.classList.add('layout-bad'); });
  }, 500);
}

init();

// ---- Performance readout -----------------------------------------------------------------
// Open the page with ?debug=perf to see, live on any device: how long updates take to arrive,
// the clock correction, how long redraws and seat fitting take. Nothing runs without it.
var PERF = null;
if (/[?&]debug=perf/.test(location.search)) {
  const box = document.createElement('div');
  box.id = 'perf-box';
  document.body.appendChild(box);
  const keep = (arr, v) => { arr.push(v); if (arr.length > 60) arr.shift(); };
  const stats = (arr) => arr.length
    ? `${arr[arr.length - 1].toFixed(1)} / ${(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1)} / ${Math.max(...arr).toFixed(1)}`
    : '-';
  PERF = {
    age: null, waits: [], renders: [], fits: [], same: 0, updates: 0, bytes: 0, since: performance.now(),
    got(fresh, ms) { if (fresh.same) this.same++; else this.updates++; keep(this.waits, ms); this.bytes += JSON.stringify(fresh).length; },
    rendered(ms) { keep(this.renders, ms); },
    time(name, fn) { const t = performance.now(); const r = fn(); keep(this.fits, performance.now() - t); return r; },
  };
  setInterval(() => {
    const min = (performance.now() - PERF.since) / 60000;
    box.textContent = [
      'PERF (last / avg / max ms)',
      `update arrived after: ${PERF.age == null ? '-' : PERF.age.toFixed(0) + ' ms'}`,
      `clock offset: ${serverOffset == null ? 'measuring' : serverOffset.toFixed(0) + ' ms'}${clockBest ? ` (ping ${clockBest.rtt.toFixed(0)} ms)` : ''}`,
      `redraw: ${stats(PERF.renders)}`,
      `seat fit: ${stats(PERF.fits)}`,
      `updates/min: ${(PERF.updates / Math.max(min, 1 / 60)).toFixed(0)}  same: ${PERF.same}`,
      `data: ${(PERF.bytes / 1024 / Math.max(min, 1 / 60)).toFixed(1)} KB/min`,
    ].join('\n');
  }, 500);
}
