'use strict';
/* =========================================================================
   Translations (English / Tiếng Việt / 中文)

   Vietnamese poker terms follow what Vietnamese players and rule guides use:
     hands  : Thùng phá sảnh Rồng (royal flush), Thùng phá sảnh (straight flush),
              Tứ quý (four of a kind), Cù lũ (full house), Thùng (flush), Sảnh (straight),
              Sám cô (three of a kind), Thú / Hai đôi (two pair), Đôi (pair), Mậu thầu (high card)
     actions: Bỏ bài (fold), Xem bài (check), Theo (call), Cược (bet), Tố (raise), Tất tay (all-in)
     blinds : Mù nhỏ / Mù lớn      cards: Át, Già (K), Đầm (Q), Bồi (J)
   Words Vietnamese players normally keep in English stay English:
     Pot, Pre-flop, Flop, Turn, River, kicker, chip, bot, Sit & Go, BB

   Chinese (Simplified, Mandarin) uses the usual mainland poker terms:
     hands  : 皇家同花顺, 同花顺, 四条, 葫芦, 同花, 顺子, 三条, 两对, 一对, 高牌
     actions: 弃牌 (fold), 过牌 (check), 跟注 (call), 下注 (bet), 加注 (raise), 全下 (all-in)
     streets: 翻牌前, 翻牌, 转牌, 河牌, 摊牌     pot: 底池 / 主池 / 边池     kicker: 踢脚
     cards  : A, K, Q, J and numbers, as Chinese players write them
   ========================================================================= */

const I18N = {
  en: {
    'lang.label': 'Language',
    // join
    'join.sub': 'LAN poker for 2 – 10 players',
    'join.name': 'Your name',
    'join.name_ph': 'e.g. Ace Hunter',
    'join.avatar': 'Choose your avatar',
    'join.btn': 'Join lobby',
    'join.need_name': 'Please enter your name.',
    'join.no_avatars': 'No images in the "avatars" folder.',
    // lobby
    'lobby.title': 'Lobby',
    'lobby.edit_profile': 'Edit profile',
    'lobby.pin': 'Lobby PIN', 'lobby.change_pin': 'Change PIN code', 'lobby.master': 'Enter Master Code',
    'setpin.title': 'Change the lobby PIN code',
    'setpin.text': 'Players on other devices must enter this 4-digit code before they can join. Players already in the lobby stay.',
    'setpin.save': 'Save PIN',
    'setpin.done': 'Lobby PIN changed to {pin}',
    'master.title': 'Enter Master Code',
    'master.text': 'The 6-digit Master Code is shown in the server window. Entering it makes you the host.',
    'master.ok': 'Become host', 'master.done': 'You are now the host',
    'master.has_host': 'This lobby already has a host',
    'err.host_exists': 'This lobby already has a host',
    'set.no_host': 'No host yet - enter the Master Code to become the host.',
    'lobby.leave': 'Leave',
    'lobby.players': 'Players',
    'lobby.players_hint': "Texas Hold'em is played with 2 to 10 players.",
    'lobby.you': '(you)',
    'lobby.host': 'HOST',
    'lobby.ready': 'Ready',
    'lobby.offline': 'Offline',
    'lobby.server_pc': '(server PC)',
    'lobby.open_seat': 'Open seat',
    'lobby.add_bot': '+ Add bot',
    'lobby.bot_level': 'Bot level:',
    'lobby.cancel': 'Cancel',
    'lobby.remove_bot': 'Remove bot',
    'lobby.kick': 'Kick player',
    'lobby.kick_confirm': 'Kick {name} from the lobby?',
    'lobby.bot_ip': 'Bot - {level}',
    'lobby.in_match': 'In the match',
    'lobby.quit_tag': 'Quit',
    'host.transfer': 'Transfer Host',
    'host.pick_hint': 'Choose a player to become the host:',
    'host.set': 'Set as host',
    'host.not_eligible': 'Bots and offline players can’t be chosen',
    'host.no_one': 'No eligible players - only real players who are online can be chosen.',
    // settings
    'set.title': 'Game settings',
    'set.chips': 'Starting chips',
    'set.chips_same': '(same for ALL players)',
    'set.sb': 'Small blind',
    'set.bb': 'Big blind',
    'set.turn': 'Time per turn', 'set.turn_off': 'Off (no limit)', 'set.turn_sec': '{n} seconds',
    'set.turn_hint': 'Players get {bonus} extra seconds (bots don’t). When time runs out the player checks if they can, otherwise folds.',
    'set.depth': 'Each player starts with {chips} chips = {bbs} big blinds.',
    'set.note_host': 'Changes apply instantly for everyone.',
    'set.note_guest': 'Only the host can change the settings.',
    'set.reco_title': 'Popular tournament stacks',
    'set.reco_blinds': 'blinds {sb}/{bb} · {bbs} BB',
    'set.reco_click': 'Click one to use it.',
    'set.start': 'START',
    'set.wait_host': 'Waiting for the host ({name}) to press START…',
    'set.need': 'Need at least {min} players to start.',
    'set.ready': '{n} players ready - press START to deal!',
    // match in progress (players waiting in the lobby)
    'match.title': 'Match in progress',
    'match.hand': 'Hand #{n}',
    'match.you_quit': 'You quit this match. You can play again when everyone returns to the lobby.',
    'match.watching': 'A match is in progress. You will play in the next one.',
    'match.playing': 'Cooking',
    'match.out': 'Out of chips',
    'match.quit': 'Quit',
    'match.return_all': 'Return All To Lobby',
    // game top bar
    'game.quit': 'Quit Game',
    'game.quit_confirm': 'Quit this match? You will wait in the lobby until the match ends and everyone returns.',
    'game.return_all': 'Return All To Lobby',
    'game.return_confirm': 'End the match for everyone and return to the lobby?',
    'game.hand': 'Hand #{n}',
    'game.blinds': 'Blinds {sb} / {bb}',
    'game.you_chips': 'You: <b>{chips}</b> chips',
    'game.you_out': 'You are out - spectating',
    'game.spectating': 'Spectating',
    'game.best': 'Best:',
    'stage.preflop': 'Pre-flop', 'stage.flop': 'Flop', 'stage.turn': 'Turn', 'stage.river': 'River',
    'stage.showdown': 'Showdown', 'stage.hand_over': 'Hand over', 'stage.game_over': 'Game over',
    'stage.starting': 'Starting',
    'deck.label': 'Dealer',
    'table.dealing': 'Dealing cards…',
    // stage banners
    'banner.preflop': 'PRE-FLOP', 'banner.preflop_sub': 'Hand #{n} · 2 hole cards each',
    'banner.flop': 'FLOP', 'banner.flop_sub': 'The first 3 community cards',
    'banner.turn': 'TURN', 'banner.turn_sub': '4th community card · Fourth Street',
    'banner.river': 'RIVER', 'banner.river_sub': '5th & final community card · Fifth Street',
    'banner.showdown': 'SHOWDOWN', 'banner.showdown_sub': 'Players reveal their hands',
    'table.your_turn': 'Your turn!',
    'table.waiting': 'Waiting for {name}…',
    'table.fold_win': '{name} wins {amount} - everyone else folded',
    'table.showdown': 'Showdown!',
    'table.next_in': ' — next hand in {n}s',
    // seats
    'seat.offline': 'offline',
    'seat.out': 'OUT',
    'seat.winner': 'WINNER',
    'seat.quit': 'QUIT',
    'act.fold': 'Fold', 'act.check': 'Check', 'act.call': 'Call {n}', 'act.bet': 'Bet {n}',
    'act.raise': 'Raise {n}', 'act.allin': 'All-in {n}', 'act.sb': 'SB {n}', 'act.bb': 'BB {n}', 'act.quit': 'Quit',
    // action bar
    'bar.best': 'Your best hand',
    'bar.your_turn': 'YOUR TURN',
    'bar.to_call': '— {n} to call',
    'bar.fold': 'Fold', 'bar.check': 'Check', 'bar.call': 'Call {n}', 'bar.call_allin': 'Call all-in {n}',
    'bar.bet': 'Bet {n}', 'bar.raise_to': 'Raise to {n}', 'bar.allin': 'All-in {n}',
    'bar.min': 'Min', 'bar.half': '½ Pot', 'bar.3q': '¾ Pot', 'bar.pot': 'Pot',
    'bar.joined_mid': 'You joined during a game - watching. You will be dealt in next game.',
    'bar.busted': 'You are out of chips - you can only watch now.',
    'bar.folded': 'You folded this hand.',
    'bar.all_in': 'You are ALL-IN.',
    'pot.label': 'Pot',
    // panels
    'log.title': 'Action log',
    'log.expand': 'Expand ▲ ({n})',
    'log.collapse': 'Collapse ▼',
    'log.empty': 'No actions yet.',
    'ranks.title': 'Hand rankings',
    'ranks.order': 'best → worst', 'ranks.expand': 'Expand ▲',
    'ranks.you': '  ◀ you',
    // showdown
    'res.title': 'Hand #{n} — Showdown',
    'res.hide': 'Hide ✕',
    'res.board': 'Board',
    'res.hole': 'Hole',
    'res.best5': 'Best 5',
    'res.value': 'Card value: {n}',
    'res.note': 'Hands are compared by rank first (see ranking list), then by the card values that make the hand, then kickers.',
    'res.next': 'Next hand in {n}s',
    'res.final': 'Final hand! The champion is announced in {n}s',
    'pot.main': 'Main pot', 'pot.side': 'Side pot {n}',
    'pot.main_l': 'main pot', 'pot.side_l': 'side pot {n}',
    'why.fold': 'Everyone else folded',
    'why.only': '{name} is the only player in this pot',
    'why.split': 'Split pot - identical {rank}',
    'why.split_prefix': 'Split',
    'why.beats': '{win} beats {lose}',
    'why.kicker': 'both have {rank} - wins on {label}: {a} vs {b}',
    'why.identical': 'identical hands',
    'label.higher straight': 'higher straight', 'label.higher pair': 'higher pair', 'label.kicker': 'kicker',
    'label.higher top pair': 'higher top pair', 'label.higher second pair': 'higher second pair',
    'label.higher three of a kind': 'higher three of a kind', 'label.higher four of a kind': 'higher four of a kind',
    'label.higher card': 'higher card',
    // game over
    'over.title': '🏆 Game over 🏆',
    'over.wins': 'wins with <b>{chips}</b> chips!',
    'over.back': 'Back to lobby',
    'over.wait': 'Waiting for the host to return to the lobby…',
    // modals / misc
    'profile.title': 'Edit profile',
    'profile.name': 'Name',
    'profile.avatar': 'Avatar',
    'profile.save': 'Save',
    'kicked.title': 'You have been kicked',
    'kicked.text': 'The host removed you from the lobby.',
    'ok': 'OK',
    'rotate.title': 'Turn your phone sideways',
    'rotate.text': 'The poker table needs landscape mode.',
    'rotate.btn': 'Fullscreen landscape',
    'conn.lost': 'Lost connection to the server - retrying...',
    'conn.none': 'Cannot reach the poker server.',
    // hands
    'hand.royal_flush': 'Royal Flush', 'hand.straight_flush': 'Straight Flush', 'hand.four_kind': 'Four of a Kind',
    'hand.full_house': 'Full House', 'hand.flush': 'Flush', 'hand.straight': 'Straight',
    'hand.three_kind': 'Three of a Kind', 'hand.two_pair': 'Two Pair', 'hand.pair': 'One Pair', 'hand.high_card': 'High Card',
    'handdesc.royal_flush': 'A, K, Q, J, 10 of the same suit', 'handdesc.straight_flush': 'Five in a row, same suit',
    'handdesc.four_kind': 'Four cards of the same rank', 'handdesc.full_house': 'Three of a kind plus a pair',
    'handdesc.flush': 'Five cards of the same suit', 'handdesc.straight': 'Five in a row, mixed suits',
    'handdesc.three_kind': 'Three cards of the same rank', 'handdesc.two_pair': 'Two different pairs',
    'handdesc.pair': 'Two cards of the same rank', 'handdesc.high_card': 'Nothing else - highest card plays',
    // bots
    'bot.casual': 'Casual', 'bot.experienced': 'Experienced', 'bot.veteran': 'Veteran',
    'botdesc.casual': 'Loose and passive - calls a lot, rarely bluffs',
    'botdesc.experienced': 'Solid, tight-aggressive, plays the odds',
    'botdesc.veteran': 'Tricky pro - position, traps, bluffs and reads',
    // tournament presets
    'reco.wsop': 'WSOP Main Event', 'reconote.wsop': 'World Series of Poker flagship',
    'reco.deep': 'Deep-stack live event', 'reconote.deep': 'Big series side events',
    'reco.live': 'Standard live tournament', 'reconote.live': 'Casino daily / weekly',
    'reco.mtt': 'Online tournament (MTT)', 'reconote.mtt': 'Typical online starting stack',
    'reco.home': 'Home game', 'reconote.home': 'Classic home-game stack',
    'reco.sng': 'Sit & Go', 'reconote.sng': 'Single-table tournament',
    'reco.turbo': 'Turbo / Hyper', 'reconote.turbo': 'Fast, short stacks',
    // log
    'log.hand_start': '--- Hand #{n} --- Dealer: {dealer}',
    'log.post_sb': '{name} posts small blind {amount}{allin}',
    'log.post_bb': '{name} posts big blind {amount}{allin}',
    'log.street': '{stage}: {cards}',
    'log.fold': '{name} folds', 'log.check': '{name} checks',
    'log.call': '{name} calls {amount}{allin}',
    'log.bet': '{name} bets {amount}{allin}',
    'log.raise': '{name} raises {by} to {to}{allin}',
    'log.allin_suffix': ' and is ALL-IN',
    'log.uncalled': 'Uncalled {amount} returned to {name}',
    'log.win_fold': '{name} wins {amount} (everyone else folded)',
    'log.shows': '{name} shows {cards} - {hand}',
    'log.win_pot': '{names} wins {pot} of {amount} - {hand}',
    'log.win_pot_split': '{names} split {pot} of {amount} - {hand}',
    'log.busted': '{name} is out of chips and now watching',
    'log.champion': '*** {name} wins the game with {chips} chips! ***',
    'log.joined': '{name} joined the lobby', 'log.left': '{name} left the lobby',
    'log.now_host': '{name} is now the host', 'log.host_transfer': '{by} made {name} the host',
    'log.bot_added': '{by} added {name} ({level} bot)', 'log.bot_removed': '{name} (bot) was removed',
    'log.kicked': '{name} was kicked from the lobby',
    'log.settings': 'Starting chips set to {chips} (blinds {sb}/{bb})',
    'log.game_started': 'Game started: {n} players, {chips} chips each, blinds {sb}/{bb}',
    'log.auto_act': '{name} is disconnected - auto {action}{why}',
    'log.timeout': '{name} ran out of time - auto {action}{why}',
    'sound.on': 'Sound on - tap to mute', 'sound.off': 'Sound off - tap to turn it on',
    'music.on': 'Lobby music on - tap to turn it off', 'music.off': 'Lobby music off - tap to turn it on',
    'log.why_check': ' (nothing to call)', 'log.why_fold': ' (facing a bet: {amount} to call, so no check)',
    'log.turn_time': 'Turn timer set to {sec} seconds', 'log.turn_time_off': 'Turn timer turned off',
    'log.pin_changed': '{name} changed the lobby PIN code',
    'log.master_host': '{name} entered the Master Code and is now the host',
    'log.auto_check': 'check', 'log.auto_fold': 'fold',
    'log.ended': 'Everyone was returned to the lobby',
    'log.quit': '{name} quit the game',
    'log.all_quit': 'Every player quit - back to the lobby',
    'and': ' & ',
    // errors
    'err.not_joined': 'You are not in the lobby - please join again',
    'err.enter_name': 'Please enter a name',
    'err.lobby_full': 'Lobby is full ({max} players max for Texas Hold\'em)',
    'err.only_manager': 'Only the host can do that',
    'err.lobby_only': 'You can only do that in the lobby',
    'err.unknown_level': 'Unknown bot difficulty',
    'err.player_gone': 'That player is no longer in the lobby',
    'err.cant_remove_self': 'You can\'t remove yourself - use Leave instead',
    'err.whole_numbers': 'Chips and blinds must be whole numbers',
    'err.chips_range': 'Starting chips must be between 100 and 100,000,000',
    'err.blinds_invalid': 'Blinds must be positive and the small blind can\'t exceed the big blind',
    'err.bb_too_big': 'Big blind must be at most half the starting chips',
    'err.turn_time_invalid': 'Turn time must be Off, 15, 20, 30 or 45 seconds',
    'err.pin_required': 'Enter the lobby PIN code first',
    'err.pin_wrong': 'Wrong PIN code ({left} tries left)',
    'err.pin_locked': 'Too many wrong tries - wait {sec} seconds',
    'err.pin_format': 'The PIN code must be exactly 4 digits',
    'err.master_wrong': 'Wrong Master Code ({left} tries left)',
    'err.master_format': 'The Master Code must be exactly 6 digits',
    'err.game_running': 'A game is already running',
    'err.need_players': 'Need at least {min} players to start',
    'err.no_game': 'No game is running',
    'err.bad_amount': 'Invalid amount',
    'err.bad_host_target': 'Only a real, online player can be made host',
    'err.bad_request': 'Bad request',
    'err.not_turn': 'It\'s not your turn',
    'err.cant_check': 'You can\'t check - {amount} to call',
    'err.nothing_to_call': 'Nothing to call - check instead',
    'err.cant_raise': 'You can\'t raise now - only call or fold',
    'err.raise_above': 'Raise must be above {amount}',
    'err.min_raise': 'Minimum raise is to {amount}',
    'err.unknown_action': 'Unknown action',
  },

  vi: {
    'lang.label': 'Ngôn ngữ',
    'join.sub': 'Poker mạng LAN cho 2 – 10 người',
    'join.name': 'Tên của bạn',
    'join.name_ph': 'VD: Thần Bài',
    'join.avatar': 'Chọn ảnh đại diện',
    'join.btn': 'Vào phòng chờ',
    'join.need_name': 'Vui lòng nhập tên.',
    'join.no_avatars': 'Thư mục "avatars" chưa có ảnh nào.',
    'lobby.title': 'Phòng chờ',
    'lobby.edit_profile': 'Sửa hồ sơ',
    'lobby.pin': 'Mã PIN phòng', 'lobby.change_pin': 'Đổi mã PIN', 'lobby.master': 'Nhập Mã Chủ',
    'setpin.title': 'Đổi mã PIN của phòng',
    'setpin.text': 'Người chơi trên thiết bị khác phải nhập mã 4 chữ số này trước khi vào phòng. Người đã ở trong phòng không bị ảnh hưởng.',
    'setpin.save': 'Lưu mã PIN',
    'setpin.done': 'Đã đổi mã PIN phòng thành {pin}',
    'master.title': 'Nhập Mã Chủ',
    'master.text': 'Mã Chủ gồm 6 chữ số hiện trong cửa sổ máy chủ. Nhập đúng mã để trở thành chủ phòng.',
    'master.ok': 'Làm chủ phòng', 'master.done': 'Bạn đã là chủ phòng',
    'master.has_host': 'Phòng đã có chủ phòng',
    'err.host_exists': 'Phòng đã có chủ phòng',
    'set.no_host': 'Chưa có chủ phòng - nhập Mã Chủ để trở thành chủ phòng.',
    'lobby.leave': 'Rời phòng',
    'lobby.players': 'Người chơi',
    'lobby.players_hint': 'Texas Hold\'em chơi từ 2 đến 10 người.',
    'lobby.you': '(bạn)',
    'lobby.host': 'CHỦ PHÒNG',
    'lobby.ready': 'Sẵn sàng',
    'lobby.offline': 'Mất kết nối',
    'lobby.server_pc': '(máy chủ)',
    'lobby.open_seat': 'Ghế trống',
    'lobby.add_bot': '+ Thêm bot',
    'lobby.bot_level': 'Cấp độ bot:',
    'lobby.cancel': 'Hủy',
    'lobby.remove_bot': 'Xóa bot',
    'lobby.kick': 'Mời ra khỏi phòng',
    'lobby.kick_confirm': 'Mời {name} ra khỏi phòng chờ?',
    'lobby.bot_ip': 'Bot - {level}',
    'lobby.in_match': 'Đang trong ván',
    'lobby.quit_tag': 'Đã thoát',
    'host.transfer': 'Chuyển chủ phòng',
    'host.pick_hint': 'Chọn người chơi sẽ làm chủ phòng:',
    'host.set': 'Đặt làm chủ phòng',
    'host.not_eligible': 'Không thể chọn bot hoặc người chơi đang mất kết nối',
    'host.no_one': 'Chưa có ai đủ điều kiện - chỉ chọn được người chơi thật đang trực tuyến.',
    'set.title': 'Cài đặt ván chơi',
    'set.chips': 'Chip khởi điểm',
    'set.chips_same': '(như nhau cho TẤT CẢ người chơi)',
    'set.sb': 'Mù nhỏ',
    'set.bb': 'Mù lớn',
    'set.turn': 'Thời gian mỗi lượt', 'set.turn_off': 'Tắt (không giới hạn)', 'set.turn_sec': '{n} giây',
    'set.turn_hint': 'Người chơi được thêm {bonus} giây (bot thì không). Hết giờ, người chơi sẽ tự động xem bài nếu được, nếu không thì bỏ bài.',
    'set.depth': 'Mỗi người bắt đầu với {chips} chip = {bbs} mù lớn.',
    'set.note_host': 'Thay đổi được áp dụng ngay cho mọi người.',
    'set.note_guest': 'Chỉ chủ phòng mới đổi được cài đặt.',
    'set.reco_title': 'Mức chip giải đấu phổ biến',
    'set.reco_blinds': 'mù {sb}/{bb} · {bbs} BB',
    'set.reco_click': 'Bấm vào một mức để áp dụng.',
    'set.start': 'BẮT ĐẦU',
    'set.wait_host': 'Đang chờ chủ phòng ({name}) bấm BẮT ĐẦU…',
    'set.need': 'Cần ít nhất {min} người để bắt đầu.',
    'set.ready': '{n} người đã sẵn sàng - bấm BẮT ĐẦU để chia bài!',
    'match.title': 'Ván đang diễn ra',
    'match.hand': 'Ván #{n}',
    'match.you_quit': 'Bạn đã thoát ván này. Bạn có thể chơi tiếp khi mọi người quay về phòng chờ.',
    'match.watching': 'Một ván đang diễn ra. Bạn sẽ được chơi ở ván sau.',
    'match.playing': 'Đang chiến',
    'match.out': 'Hết chip',
    'match.quit': 'Đã thoát',
    'match.return_all': 'Đưa tất cả về phòng chờ',
    'game.quit': 'Thoát ván',
    'game.quit_confirm': 'Thoát ván này? Bạn sẽ chờ ở phòng chờ cho đến khi ván kết thúc và mọi người quay về.',
    'game.return_all': 'Đưa tất cả về phòng chờ',
    'game.return_confirm': 'Kết thúc ván cho tất cả mọi người và quay về phòng chờ?',
    'game.hand': 'Ván #{n}',
    'game.blinds': 'Mù {sb} / {bb}',
    'game.you_chips': 'Bạn: <b>{chips}</b> chip',
    'game.you_out': 'Bạn đã hết chip - đang xem',
    'game.spectating': 'Đang xem',
    'game.best': 'Bài mạnh nhất:',
    'stage.preflop': 'Pre-flop', 'stage.flop': 'Flop', 'stage.turn': 'Turn', 'stage.river': 'River',
    'stage.showdown': 'Lật bài', 'stage.hand_over': 'Hết ván', 'stage.game_over': 'Kết thúc trận',
    'stage.starting': 'Đang bắt đầu',
    'deck.label': 'Chia bài',
    'table.dealing': 'Đang chia bài…',
    // Vietnamese players keep Pre-flop / Flop / Turn / River in English; showdown = "lật bài / ngửa bài"
    'banner.preflop': 'PRE-FLOP', 'banner.preflop_sub': 'Ván #{n} · Mỗi người nhận 2 lá bài tẩy',
    'banner.flop': 'FLOP', 'banner.flop_sub': '3 lá bài chung đầu tiên',
    'banner.turn': 'TURN', 'banner.turn_sub': 'Lá bài chung thứ 4',
    'banner.river': 'RIVER', 'banner.river_sub': 'Lá bài chung thứ 5 - lá cuối cùng',
    'banner.showdown': 'LẬT BÀI', 'banner.showdown_sub': 'Showdown - ngửa bài so tay',
    'table.your_turn': 'Đến lượt bạn!',
    'table.waiting': 'Đang chờ {name}…',
    'table.fold_win': '{name} thắng {amount} - mọi người khác đã bỏ bài',
    'table.showdown': 'Lật bài!',
    'table.next_in': ' — ván mới sau {n}s',
    'seat.offline': 'mất kết nối',
    'seat.out': 'HẾT CHIP',
    'seat.winner': 'THẮNG',
    'seat.quit': 'ĐÃ THOÁT',
    'act.fold': 'Bỏ bài', 'act.check': 'Xem bài', 'act.call': 'Theo {n}', 'act.bet': 'Cược {n}',
    'act.raise': 'Tố {n}', 'act.allin': 'Tất tay {n}', 'act.sb': 'Mù nhỏ {n}', 'act.bb': 'Mù lớn {n}', 'act.quit': 'Đã thoát',
    'bar.best': 'Bài mạnh nhất của bạn',
    'bar.your_turn': 'ĐẾN LƯỢT BẠN',
    'bar.to_call': '— cần {n} để theo',
    'bar.fold': 'Bỏ bài', 'bar.check': 'Xem bài', 'bar.call': 'Theo {n}', 'bar.call_allin': 'Theo tất tay {n}',
    'bar.bet': 'Cược {n}', 'bar.raise_to': 'Tố lên {n}', 'bar.allin': 'Tất tay {n}',
    'bar.min': 'Tối thiểu', 'bar.half': '½ Pot', 'bar.3q': '¾ Pot', 'bar.pot': 'Pot',
    'bar.joined_mid': 'Bạn vào giữa ván - đang xem. Bạn sẽ được chia bài ở ván sau.',
    'bar.busted': 'Bạn đã hết chip - giờ chỉ có thể xem.',
    'bar.folded': 'Bạn đã bỏ bài ván này.',
    'bar.all_in': 'Bạn đã TẤT TAY.',
    'pot.label': 'Pot',
    'log.title': 'Nhật ký',
    'log.expand': 'Mở rộng ▲ ({n})',
    'log.collapse': 'Thu gọn ▼',
    'log.empty': 'Chưa có hành động nào.',
    'ranks.title': 'Thứ hạng bài',
    'ranks.order': 'mạnh → yếu', 'ranks.expand': 'Mở rộng ▲',
    'ranks.you': '  ◀ bạn',
    'res.title': 'Ván #{n} — Lật bài',
    'res.hide': 'Ẩn ✕',
    'res.board': 'Bài chung',
    'res.hole': 'Bài tẩy',
    'res.best5': '5 lá tốt nhất',
    'res.value': 'Tổng điểm lá: {n}',
    'res.note': 'So bài theo thứ hạng trước (xem bảng thứ hạng), sau đó so giá trị các lá tạo nên bộ bài, rồi đến kicker.',
    'res.next': 'Ván mới sau {n}s',
    'res.final': 'Ván cuối! Công bố nhà vô địch sau {n}s',
    'pot.main': 'Pot chính', 'pot.side': 'Pot phụ {n}',
    'pot.main_l': 'pot chính', 'pot.side_l': 'pot phụ {n}',
    'why.fold': 'Mọi người khác đã bỏ bài',
    'why.only': '{name} là người duy nhất trong pot này',
    'why.split': 'Chia pot - cùng {rank}',
    'why.split_prefix': 'Chia pot',
    'why.beats': '{win} thắng {lose}',
    'why.kicker': 'cả hai đều có {rank} - thắng nhờ {label}: {a} so với {b}',
    'why.identical': 'bài giống hệt nhau',
    'label.higher straight': 'sảnh cao hơn', 'label.higher pair': 'đôi cao hơn', 'label.kicker': 'kicker',
    'label.higher top pair': 'đôi trên cao hơn', 'label.higher second pair': 'đôi dưới cao hơn',
    'label.higher three of a kind': 'bộ ba cao hơn', 'label.higher four of a kind': 'tứ quý cao hơn',
    'label.higher card': 'lá cao hơn',
    'over.title': '🏆 Kết thúc trận 🏆',
    'over.wins': 'vô địch với <b>{chips}</b> chip!',
    'over.back': 'Về phòng chờ',
    'over.wait': 'Đang chờ chủ phòng đưa mọi người về phòng chờ…',
    'profile.title': 'Sửa hồ sơ',
    'profile.name': 'Tên',
    'profile.avatar': 'Ảnh đại diện',
    'profile.save': 'Lưu',
    'kicked.title': 'Bạn đã bị mời ra khỏi phòng',
    'kicked.text': 'Chủ phòng đã mời bạn ra khỏi phòng chờ.',
    'ok': 'OK',
    'rotate.title': 'Hãy xoay ngang điện thoại',
    'rotate.text': 'Bàn poker cần chế độ màn hình ngang.',
    'rotate.btn': 'Toàn màn hình ngang',
    'conn.lost': 'Mất kết nối với máy chủ - đang thử lại...',
    'conn.none': 'Không kết nối được với máy chủ poker.',
    'hand.royal_flush': 'Thùng phá sảnh Rồng', 'hand.straight_flush': 'Thùng phá sảnh', 'hand.four_kind': 'Tứ quý',
    'hand.full_house': 'Cù lũ', 'hand.flush': 'Thùng', 'hand.straight': 'Sảnh',
    'hand.three_kind': 'Sám cô', 'hand.two_pair': 'Thú (Hai đôi)', 'hand.pair': 'Đôi', 'hand.high_card': 'Mậu thầu',
    'handdesc.royal_flush': 'A, K, Q, J, 10 cùng chất', 'handdesc.straight_flush': '5 lá liên tiếp cùng chất',
    'handdesc.four_kind': '4 lá cùng giá trị', 'handdesc.full_house': 'Một bộ ba và một đôi',
    'handdesc.flush': '5 lá cùng chất', 'handdesc.straight': '5 lá liên tiếp, khác chất',
    'handdesc.three_kind': '3 lá cùng giá trị', 'handdesc.two_pair': 'Hai đôi khác nhau',
    'handdesc.pair': '2 lá cùng giá trị', 'handdesc.high_card': 'Không có bộ nào - so lá cao nhất',
    'bot.casual': 'Giải trí', 'bot.experienced': 'Có kinh nghiệm', 'bot.veteran': 'Lão làng',
    'botdesc.casual': 'Chơi lỏng, thụ động - hay theo, ít khi bluff',
    'botdesc.experienced': 'Chắc tay, chọn bài kỹ và quyết đoán, chơi theo xác suất',
    'botdesc.veteran': 'Cao thủ khó lường - tận dụng vị trí, gài bẫy, bluff và đọc bài',
    'reco.wsop': 'WSOP Main Event', 'reconote.wsop': 'Giải chính của World Series of Poker',
    'reco.deep': 'Giải live deep-stack', 'reconote.deep': 'Giải phụ của các series lớn',
    'reco.live': 'Giải live tiêu chuẩn', 'reconote.live': 'Giải hằng ngày / hằng tuần ở casino',
    'reco.mtt': 'Giải online (MTT)', 'reconote.mtt': 'Mức chip online phổ biến',
    'reco.home': 'Chơi tại nhà', 'reconote.home': 'Mức chip chơi tại nhà kinh điển',
    'reco.sng': 'Sit & Go', 'reconote.sng': 'Giải đấu một bàn',
    'reco.turbo': 'Turbo / Hyper', 'reconote.turbo': 'Nhanh, ít chip',
    'log.hand_start': '--- Ván #{n} --- Người chia bài: {dealer}',
    'log.post_sb': '{name} đặt mù nhỏ {amount}{allin}',
    'log.post_bb': '{name} đặt mù lớn {amount}{allin}',
    'log.street': '{stage}: {cards}',
    'log.fold': '{name} bỏ bài', 'log.check': '{name} xem bài',
    'log.call': '{name} theo {amount}{allin}',
    'log.bet': '{name} cược {amount}{allin}',
    'log.raise': '{name} tố thêm {by} lên {to}{allin}',
    'log.allin_suffix': ' và TẤT TAY',
    'log.uncalled': 'Trả lại {amount} không ai theo cho {name}',
    'log.win_fold': '{name} thắng {amount} (mọi người khác bỏ bài)',
    'log.shows': '{name} lật bài {cards} - {hand}',
    'log.win_pot': '{names} thắng {pot} {amount} - {hand}',
    'log.win_pot_split': '{names} chia {pot} {amount} - {hand}',
    'log.busted': '{name} đã hết chip và chuyển sang xem',
    'log.champion': '*** {name} vô địch với {chips} chip! ***',
    'log.joined': '{name} đã vào phòng chờ', 'log.left': '{name} đã rời phòng chờ',
    'log.now_host': '{name} giờ là chủ phòng', 'log.host_transfer': '{by} đã chuyển quyền chủ phòng cho {name}',
    'log.bot_added': '{by} đã thêm {name} (bot {level})', 'log.bot_removed': 'Đã xóa bot {name}',
    'log.kicked': '{name} đã bị mời ra khỏi phòng',
    'log.settings': 'Chip khởi điểm: {chips} (mù {sb}/{bb})',
    'log.game_started': 'Bắt đầu: {n} người chơi, mỗi người {chips} chip, mù {sb}/{bb}',
    'log.auto_act': '{name} mất kết nối - tự động {action}{why}',
    'log.timeout': '{name} hết giờ - tự động {action}{why}',
    'sound.on': 'Đang bật âm thanh - chạm để tắt', 'sound.off': 'Đang tắt âm thanh - chạm để bật',
    'music.on': 'Đang bật nhạc phòng chờ - chạm để tắt', 'music.off': 'Đang tắt nhạc phòng chờ - chạm để bật',
    'log.why_check': ' (không có cược phải theo)', 'log.why_fold': ' (đang có cược: phải theo {amount}, không thể xem bài)',
    'log.turn_time': 'Thời gian mỗi lượt: {sec} giây', 'log.turn_time_off': 'Đã tắt đồng hồ đếm giờ',
    'log.pin_changed': '{name} đã đổi mã PIN của phòng',
    'log.master_host': '{name} đã nhập Mã Chủ và trở thành chủ phòng',
    'log.auto_check': 'xem bài', 'log.auto_fold': 'bỏ bài',
    'log.ended': 'Mọi người đã được đưa về phòng chờ',
    'log.quit': '{name} đã thoát ván',
    'log.all_quit': 'Tất cả người chơi đã thoát - quay về phòng chờ',
    'and': ' & ',
    'err.not_joined': 'Bạn không còn trong phòng chờ - vui lòng vào lại',
    'err.enter_name': 'Vui lòng nhập tên',
    'err.lobby_full': 'Phòng chờ đã đầy (tối đa {max} người cho Texas Hold\'em)',
    'err.only_manager': 'Chỉ chủ phòng mới làm được việc này',
    'err.lobby_only': 'Chỉ làm được việc này ở phòng chờ',
    'err.unknown_level': 'Cấp độ bot không hợp lệ',
    'err.player_gone': 'Người chơi này không còn trong phòng chờ',
    'err.cant_remove_self': 'Bạn không thể tự mời mình ra - hãy dùng nút Rời phòng',
    'err.whole_numbers': 'Chip và mức mù phải là số nguyên',
    'err.chips_range': 'Chip khởi điểm phải từ 100 đến 100.000.000',
    'err.blinds_invalid': 'Mức mù phải lớn hơn 0 và mù nhỏ không được lớn hơn mù lớn',
    'err.bb_too_big': 'Mù lớn tối đa bằng một nửa chip khởi điểm',
    'err.turn_time_invalid': 'Thời gian mỗi lượt phải là Tắt, 15, 20, 30 hoặc 45 giây',
    'err.pin_required': 'Hãy nhập mã PIN của phòng trước',
    'err.pin_wrong': 'Sai mã PIN (còn {left} lần thử)',
    'err.pin_locked': 'Nhập sai quá nhiều lần - chờ {sec} giây',
    'err.pin_format': 'Mã PIN phải gồm đúng 4 chữ số',
    'err.master_wrong': 'Sai Mã Chủ (còn {left} lần thử)',
    'err.master_format': 'Mã Chủ phải gồm đúng 6 chữ số',
    'err.game_running': 'Đang có một ván diễn ra',
    'err.need_players': 'Cần ít nhất {min} người để bắt đầu',
    'err.no_game': 'Không có ván nào đang diễn ra',
    'err.bad_amount': 'Số chip không hợp lệ',
    'err.bad_host_target': 'Chỉ có thể chọn người chơi thật đang trực tuyến làm chủ phòng',
    'err.bad_request': 'Yêu cầu không hợp lệ',
    'err.not_turn': 'Chưa đến lượt bạn',
    'err.cant_check': 'Không thể xem bài - cần {amount} để theo',
    'err.nothing_to_call': 'Không có gì để theo - hãy xem bài',
    'err.cant_raise': 'Bây giờ không thể tố - chỉ có thể theo hoặc bỏ bài',
    'err.raise_above': 'Mức tố phải lớn hơn {amount}',
    'err.min_raise': 'Mức tố tối thiểu là lên {amount}',
    'err.unknown_action': 'Hành động không hợp lệ',
  },

  zh: {
    'lang.label': '语言',
    // join
    'join.sub': '局域网扑克，2 – 10 名玩家',
    'join.name': '你的名字',
    'join.name_ph': '例如：王牌猎手',
    'join.avatar': '选择头像',
    'join.btn': '进入大厅',
    'join.need_name': '请输入你的名字。',
    'join.no_avatars': '"avatars" 文件夹里没有图片。',
    // lobby
    'lobby.title': '大厅',
    'lobby.edit_profile': '编辑资料',
    'lobby.pin': '大厅 PIN', 'lobby.change_pin': '修改 PIN 码', 'lobby.master': '输入主控码',
    'setpin.title': '修改大厅 PIN 码',
    'setpin.text': '其他设备上的玩家必须先输入这个 4 位数字码才能加入。已在大厅的玩家不受影响。',
    'setpin.save': '保存 PIN',
    'setpin.done': '大厅 PIN 已改为 {pin}',
    'master.title': '输入主控码',
    'master.text': '6 位数主控码显示在服务器窗口中。输入正确即可成为房主。',
    'master.ok': '成为房主', 'master.done': '你现在是房主了',
    'master.has_host': '这个大厅已经有房主了',
    'err.host_exists': '这个大厅已经有房主了',
    'set.no_host': '还没有房主 - 输入主控码即可成为房主。',
    'lobby.leave': '离开',
    'lobby.players': '玩家',
    'lobby.players_hint': '德州扑克可供 2 至 10 名玩家进行。',
    'lobby.you': '（你）',
    'lobby.host': '房主',
    'lobby.ready': '已就绪',
    'lobby.offline': '离线',
    'lobby.server_pc': '（服务器电脑）',
    'lobby.open_seat': '空座位',
    'lobby.add_bot': '+ 添加机器人',
    'lobby.bot_level': '机器人等级：',
    'lobby.cancel': '取消',
    'lobby.remove_bot': '移除机器人',
    'lobby.kick': '踢出玩家',
    'lobby.kick_confirm': '要把 {name} 踢出大厅吗？',
    'lobby.bot_ip': '机器人 - {level}',
    'lobby.in_match': '对局中',
    'lobby.quit_tag': '已退出',
    'host.transfer': '转让房主',
    'host.pick_hint': '选择一名玩家成为房主：',
    'host.set': '设为房主',
    'host.not_eligible': '不能选择机器人或离线玩家',
    'host.no_one': '没有可选的玩家 - 只能选择在线的真人玩家。',
    // settings
    'set.title': '游戏设置',
    'set.chips': '初始筹码',
    'set.chips_same': '（所有玩家相同）',
    'set.sb': '小盲注',
    'set.bb': '大盲注',
    'set.turn': '每回合时间', 'set.turn_off': '关闭（不限时）', 'set.turn_sec': '{n} 秒',
    'set.turn_hint': '真人玩家额外多 {bonus} 秒（机器人没有）。时间用完时，能过牌就自动过牌，否则自动弃牌。',
    'set.depth': '每名玩家初始 {chips} 筹码 = {bbs} 个大盲注。',
    'set.note_host': '修改会立即对所有人生效。',
    'set.note_guest': '只有房主可以修改设置。',
    'set.reco_title': '热门锦标赛筹码',
    'set.reco_blinds': '盲注 {sb}/{bb} · {bbs} BB',
    'set.reco_click': '点击即可使用。',
    'set.start': '开始',
    'set.wait_host': '等待房主（{name}）点击开始…',
    'set.need': '至少需要 {min} 名玩家才能开始。',
    'set.ready': '{n} 名玩家已就绪 - 点击开始发牌！',
    // match in progress (players waiting in the lobby)
    'match.title': '对局进行中',
    'match.hand': '第 {n} 手',
    'match.you_quit': '你已退出本局。等所有人回到大厅后即可再玩。',
    'match.watching': '一局正在进行中。你将参加下一局。',
    'match.playing': '对局中',
    'match.out': '筹码输光',
    'match.quit': '已退出',
    'match.return_all': '全员返回大厅',
    // game top bar
    'game.quit': '退出游戏',
    'game.quit_confirm': '退出本局吗？你将在大厅等待，直到本局结束、所有人返回。',
    'game.return_all': '全员返回大厅',
    'game.return_confirm': '为所有人结束本局并返回大厅吗？',
    'game.hand': '第 {n} 手',
    'game.blinds': '盲注 {sb} / {bb}',
    'game.you_chips': '你：<b>{chips}</b> 筹码',
    'game.you_out': '你已出局 - 观战中',
    'game.spectating': '观战中',
    'game.best': '最佳：',
    'stage.preflop': '翻牌前', 'stage.flop': '翻牌', 'stage.turn': '转牌', 'stage.river': '河牌',
    'stage.showdown': '摊牌', 'stage.hand_over': '本手结束', 'stage.game_over': '游戏结束',
    'stage.starting': '即将开始',
    'deck.label': '荷官',
    'table.dealing': '发牌中…',
    // stage banners
    'banner.preflop': '翻牌前', 'banner.preflop_sub': '第 {n} 手 · 每人 2 张底牌',
    'banner.flop': '翻牌', 'banner.flop_sub': '前 3 张公共牌',
    'banner.turn': '转牌', 'banner.turn_sub': '第 4 张公共牌',
    'banner.river': '河牌', 'banner.river_sub': '第 5 张，也是最后一张公共牌',
    'banner.showdown': '摊牌', 'banner.showdown_sub': '玩家亮出手牌',
    'table.your_turn': '轮到你了！',
    'table.waiting': '等待 {name}…',
    'table.fold_win': '{name} 赢得 {amount} - 其他人都弃牌了',
    'table.showdown': '摊牌！',
    'table.next_in': ' — {n} 秒后开始下一手',
    // seats
    'seat.offline': '离线',
    'seat.out': '出局',
    'seat.winner': '赢家',
    'seat.quit': '已退出',
    'act.fold': '弃牌', 'act.check': '过牌', 'act.call': '跟注 {n}', 'act.bet': '下注 {n}',
    'act.raise': '加注 {n}', 'act.allin': '全下 {n}', 'act.sb': '小盲 {n}', 'act.bb': '大盲 {n}', 'act.quit': '已退出',
    // action bar
    'bar.best': '你的最佳牌型',
    'bar.your_turn': '轮到你',
    'bar.to_call': '— 需跟注 {n}',
    'bar.fold': '弃牌', 'bar.check': '过牌', 'bar.call': '跟注 {n}', 'bar.call_allin': '全下跟注 {n}',
    'bar.bet': '下注 {n}', 'bar.raise_to': '加注到 {n}', 'bar.allin': '全下 {n}',
    'bar.min': '最小', 'bar.half': '½ 底池', 'bar.3q': '¾ 底池', 'bar.pot': '底池',
    'bar.joined_mid': '你在游戏中途加入 - 正在观战。下一局会给你发牌。',
    'bar.busted': '你的筹码已输光 - 现在只能观战。',
    'bar.folded': '你这手已弃牌。',
    'bar.all_in': '你已全下。',
    'pot.label': '底池',
    // panels
    'log.title': '行动记录',
    'log.expand': '展开 ▲（{n}）',
    'log.collapse': '收起 ▼',
    'log.empty': '还没有任何行动。',
    'ranks.title': '牌型大小',
    'ranks.order': '大 → 小', 'ranks.expand': '展开 ▲',
    'ranks.you': '  ◀ 你',
    // showdown
    'res.title': '第 {n} 手 — 摊牌',
    'res.hide': '隐藏 ✕',
    'res.board': '公共',
    'res.hole': '底牌',
    'res.best5': '最佳',
    'res.value': '牌面点数：{n}',
    'res.note': '先比牌型大小（见牌型列表），再比组成牌型的牌点，最后比踢脚。',
    'res.next': '{n} 秒后开始下一手',
    'res.final': '最后一手！{n} 秒后公布冠军',
    'pot.main': '主池', 'pot.side': '边池 {n}',
    'pot.main_l': '主池', 'pot.side_l': '边池 {n}',
    'why.fold': '其他人都弃牌了',
    'why.only': '{name} 是这个底池里唯一的玩家',
    'why.split': '平分底池 - 同样的{rank}',
    'why.split_prefix': '平分',
    'why.beats': '{win} 大于 {lose}',
    'why.kicker': '双方都是{rank} - 凭{label}获胜：{a} 对 {b}',
    'why.identical': '牌完全相同',
    'label.higher straight': '更大的顺子', 'label.higher pair': '更大的对子', 'label.kicker': '踢脚',
    'label.higher top pair': '更大的高对', 'label.higher second pair': '更大的第二对',
    'label.higher three of a kind': '更大的三条', 'label.higher four of a kind': '更大的四条',
    'label.higher card': '更大的单牌',
    // game over
    'over.title': '🏆 游戏结束 🏆',
    'over.wins': '以 <b>{chips}</b> 筹码获胜！',
    'over.back': '返回大厅',
    'over.wait': '等待房主返回大厅…',
    // modals / misc
    'profile.title': '编辑资料',
    'profile.name': '名字',
    'profile.avatar': '头像',
    'profile.save': '保存',
    'kicked.title': '你已被踢出',
    'kicked.text': '房主把你移出了大厅。',
    'ok': '好的',
    'rotate.title': '请把手机横过来',
    'rotate.text': '扑克牌桌需要横屏显示。',
    'rotate.btn': '全屏横屏',
    'conn.lost': '与服务器的连接已断开 - 正在重试…',
    'conn.none': '无法连接到扑克服务器。',
    // hands
    'hand.royal_flush': '皇家同花顺', 'hand.straight_flush': '同花顺', 'hand.four_kind': '四条',
    'hand.full_house': '葫芦', 'hand.flush': '同花', 'hand.straight': '顺子',
    'hand.three_kind': '三条', 'hand.two_pair': '两对', 'hand.pair': '一对', 'hand.high_card': '高牌',
    'handdesc.royal_flush': '同花色的 A、K、Q、J、10', 'handdesc.straight_flush': '同花色的五张连牌',
    'handdesc.four_kind': '四张相同点数的牌', 'handdesc.full_house': '三条加一对',
    'handdesc.flush': '五张同花色的牌', 'handdesc.straight': '五张连牌，花色不限',
    'handdesc.three_kind': '三张相同点数的牌', 'handdesc.two_pair': '两个不同的对子',
    'handdesc.pair': '两张相同点数的牌', 'handdesc.high_card': '什么都没有 - 比最大的单牌',
    // bots
    'bot.casual': '休闲', 'bot.experienced': '老练', 'bot.veteran': '高手',
    'botdesc.casual': '松散被动 - 经常跟注，很少诈唬',
    'botdesc.experienced': '稳健、紧凶，按赔率打牌',
    'botdesc.veteran': '狡猾的职业玩家 - 讲究位置、设陷阱、诈唬、读牌',
    // tournament presets
    'reco.wsop': 'WSOP 主赛事', 'reconote.wsop': '世界扑克系列赛的旗舰赛事',
    'reco.deep': '深筹码现场赛', 'reconote.deep': '大型系列赛的边赛',
    'reco.live': '标准现场锦标赛', 'reconote.live': '赌场每日 / 每周赛',
    'reco.mtt': '线上锦标赛（MTT）', 'reconote.mtt': '常见的线上初始筹码',
    'reco.home': '家庭局', 'reconote.home': '经典家庭局筹码',
    'reco.sng': '坐满即玩（Sit & Go）', 'reconote.sng': '单桌锦标赛',
    'reco.turbo': '快速 / 超快速', 'reconote.turbo': '节奏快，筹码浅',
    // log
    'log.hand_start': '--- 第 {n} 手 --- 庄家：{dealer}',
    'log.post_sb': '{name} 下小盲注 {amount}{allin}',
    'log.post_bb': '{name} 下大盲注 {amount}{allin}',
    'log.street': '{stage}：{cards}',
    'log.fold': '{name} 弃牌', 'log.check': '{name} 过牌',
    'log.call': '{name} 跟注 {amount}{allin}',
    'log.bet': '{name} 下注 {amount}{allin}',
    'log.raise': '{name} 加注 {by}，到 {to}{allin}',
    'log.allin_suffix': '，全下',
    'log.uncalled': '未被跟注的 {amount} 退还给 {name}',
    'log.win_fold': '{name} 赢得 {amount}（其他人都弃牌了）',
    'log.shows': '{name} 亮牌 {cards} - {hand}',
    'log.win_pot': '{names} 赢得{pot} {amount} - {hand}',
    'log.win_pot_split': '{names} 平分{pot} {amount} - {hand}',
    'log.busted': '{name} 筹码输光，现在观战',
    'log.champion': '*** {name} 以 {chips} 筹码赢得比赛！***',
    'log.joined': '{name} 加入了大厅', 'log.left': '{name} 离开了大厅',
    'log.now_host': '{name} 现在是房主', 'log.host_transfer': '{by} 把房主转让给了 {name}',
    'log.bot_added': '{by} 添加了 {name}（{level}机器人）', 'log.bot_removed': '{name}（机器人）已被移除',
    'log.kicked': '{name} 被踢出了大厅',
    'log.settings': '初始筹码设为 {chips}（盲注 {sb}/{bb}）',
    'log.game_started': '游戏开始：{n} 名玩家，每人 {chips} 筹码，盲注 {sb}/{bb}',
    'log.auto_act': '{name} 已断线 - 自动{action}{why}',
    'log.timeout': '{name} 超时 - 自动{action}{why}',
    'sound.on': '声音已开启 - 点击静音', 'sound.off': '声音已关闭 - 点击开启',
    'music.on': '大厅音乐已开启 - 点击关闭', 'music.off': '大厅音乐已关闭 - 点击开启',
    'log.why_check': '（无需跟注）', 'log.why_fold': '（面对下注：需跟注 {amount}，不能过牌）',
    'log.turn_time': '回合计时设为 {sec} 秒', 'log.turn_time_off': '回合计时已关闭',
    'log.pin_changed': '{name} 修改了大厅 PIN 码',
    'log.master_host': '{name} 输入了主控码，现在是房主',
    'log.auto_check': '过牌', 'log.auto_fold': '弃牌',
    'log.ended': '所有人已返回大厅',
    'log.quit': '{name} 退出了游戏',
    'log.all_quit': '所有玩家都退出了 - 返回大厅',
    'and': '、',
    // errors
    'err.not_joined': '你不在大厅里 - 请重新加入',
    'err.enter_name': '请输入名字',
    'err.lobby_full': '大厅已满（德州扑克最多 {max} 名玩家）',
    'err.only_manager': '只有房主可以这样做',
    'err.lobby_only': '只能在大厅里这样做',
    'err.unknown_level': '未知的机器人难度',
    'err.player_gone': '该玩家已不在大厅里',
    'err.cant_remove_self': '你不能移除自己 - 请使用“离开”',
    'err.whole_numbers': '筹码和盲注必须是整数',
    'err.chips_range': '初始筹码必须在 100 到 100,000,000 之间',
    'err.blinds_invalid': '盲注必须为正数，且小盲注不能大于大盲注',
    'err.bb_too_big': '大盲注最多为初始筹码的一半',
    'err.turn_time_invalid': '回合时间必须是关闭、15、20、30 或 45 秒',
    'err.pin_required': '请先输入大厅 PIN 码',
    'err.pin_wrong': 'PIN 码错误（还剩 {left} 次机会）',
    'err.pin_locked': '错误次数太多 - 请等待 {sec} 秒',
    'err.pin_format': 'PIN 码必须正好是 4 位数字',
    'err.master_wrong': '主控码错误（还剩 {left} 次机会）',
    'err.master_format': '主控码必须正好是 6 位数字',
    'err.game_running': '已有一局正在进行',
    'err.need_players': '至少需要 {min} 名玩家才能开始',
    'err.no_game': '没有正在进行的游戏',
    'err.bad_amount': '金额无效',
    'err.bad_host_target': '只能把在线的真人玩家设为房主',
    'err.bad_request': '请求无效',
    'err.not_turn': '还没轮到你',
    'err.cant_check': '不能过牌 - 需跟注 {amount}',
    'err.nothing_to_call': '无需跟注 - 请过牌',
    'err.cant_raise': '现在不能加注 - 只能跟注或弃牌',
    'err.raise_above': '加注必须高于 {amount}',
    'err.min_raise': '最少加注到 {amount}',
    'err.unknown_action': '未知操作',
  },
};

// "How To Play" window. Each section: [title, [paragraphs / bullet points]].
// A section whose list is the string 'RANKINGS' shows the hand ranking table.
// Text may contain <b>…</b> (rendered as bold); everything else is plain text.
const HOWTO = {
  en: {
    btn: 'How To Play', title: "How to play Texas Hold'em", ok: 'Got it!',
    sections: [
      ['🎯 Goal', [
        'Win chips from the other players. When a player runs out of chips they can only watch - the <b>last player with chips wins</b> the game.',
        'Each player gets <b>2 private cards</b> (hole cards). Up to <b>5 shared cards</b> (community cards) are placed in the middle of the table. Your hand is the <b>best 5 cards</b> you can make from your 2 cards + the 5 shared cards.',
      ]],
      ['🔘 Dealer & blinds', [
        'The <b>D</b> button marks the dealer and moves one seat clockwise every hand.',
        'Before the cards are dealt, the two players left of the dealer post forced bets: the <b>small blind (SB)</b> and the <b>big blind (BB)</b>. Heads-up (2 players) the dealer posts the small blind.',
        'The dealer gives one card at a time, clockwise, starting with the player on their left, until everyone has 2 cards.',
      ]],
      ['🃏 How a hand goes', [
        '<b>Pre-flop</b> - everyone has 2 cards; first betting round (starts left of the big blind).',
        '<b>Flop</b> - 3 shared cards are placed on the table; betting round.',
        '<b>Turn</b> - the 4th shared card; betting round.',
        '<b>River</b> - the 5th and final shared card; last betting round.',
        '<b>Showdown</b> - the players still in reveal their cards and the best hand wins the pot.',
        'If everyone else folds, the last player left wins the pot right away without showing.',
      ]],
      ['💬 Your actions', [
        '<b>Fold</b> - give up your cards and this hand.',
        '<b>Check</b> - pass without betting (only when nobody has bet in this round).',
        '<b>Call</b> - put in the same amount as the current bet.',
        '<b>Bet</b> - put chips in when nobody has bet yet in this round.',
        '<b>Raise</b> - increase the current bet (at least by the size of the last raise).',
        '<b>All-in</b> - put in all your chips. If others bet more than you have, extra <b>side pots</b> are made that you cannot win.',
        '<b>Turn timer</b> - the small white circle next to the player whose turn it is empties as their time runs out. When it is empty the player automatically <b>checks</b> if possible, otherwise <b>folds</b>.',
      ]],
      ['🏆 Hand rankings (best → worst)', 'RANKINGS'],
      ['⚖️ Who wins', [
        'A higher-ranked hand always wins (e.g. a Flush beats a Straight).',
        'Same rank: the cards that make the hand decide (a pair of Kings beats a pair of Queens), then the remaining cards - the <b>kickers</b>.',
        'Exactly the same 5-card hand: the pot is <b>split</b>. Suits never break ties.',
      ]],
      ['💡 Tips for this table', [
        'Your best hand is shown under the table and <b>highlighted</b> in the ranking list (bottom-right). Gold cards make the hand, blue cards are kickers.',
        'The action log (bottom-left) shows every move - press <b>Expand</b> to see them all.',
        'At the showdown a window compares every hand and explains why the winner won.',
      ]],
    ],
  },
  vi: {
    btn: 'Cách chơi', title: "Cách chơi Texas Hold'em", ok: 'Đã hiểu!',
    sections: [
      ['🎯 Mục tiêu', [
        'Thắng chip của người chơi khác. Ai hết chip thì chỉ được xem - <b>người cuối cùng còn chip sẽ thắng</b> cả trận.',
        'Mỗi người nhận <b>2 lá bài riêng</b> (bài tẩy). Tối đa <b>5 lá bài chung</b> được đặt giữa bàn. Bài của bạn là <b>5 lá mạnh nhất</b> ghép từ 2 lá bài tẩy + 5 lá bài chung.',
      ]],
      ['🔘 Người chia bài & tiền mù', [
        'Nút <b>D</b> đánh dấu người chia bài (Dealer) và chuyển sang ghế bên trái sau mỗi ván.',
        'Trước khi chia bài, hai người bên trái người chia bài phải đặt cược bắt buộc: <b>mù nhỏ (SB)</b> và <b>mù lớn (BB)</b>. Khi chỉ còn 2 người, người chia bài đặt mù nhỏ.',
        'Người chia bài phát từng lá một, theo chiều kim đồng hồ, bắt đầu từ người bên trái, cho đến khi mỗi người có 2 lá.',
      ]],
      ['🃏 Diễn biến một ván', [
        '<b>Pre-flop</b> - mỗi người có 2 lá; vòng cược đầu tiên (bắt đầu từ người bên trái mù lớn).',
        '<b>Flop</b> - 3 lá bài chung được lật ra; vòng cược.',
        '<b>Turn</b> - lá bài chung thứ 4; vòng cược.',
        '<b>River</b> - lá bài chung thứ 5, lá cuối cùng; vòng cược cuối.',
        '<b>Lật bài (Showdown)</b> - những người còn lại ngửa bài, bài mạnh nhất thắng pot.',
        'Nếu tất cả người khác bỏ bài, người còn lại thắng pot ngay mà không cần lật bài.',
      ]],
      ['💬 Các hành động', [
        '<b>Bỏ bài</b> (Fold) - bỏ bài và thôi chơi ván này.',
        '<b>Xem bài</b> (Check) - không cược thêm (chỉ khi chưa ai cược trong vòng này).',
        '<b>Theo</b> (Call) - cược bằng mức cược hiện tại.',
        '<b>Cược</b> (Bet) - đặt chip khi chưa ai cược trong vòng này.',
        '<b>Tố</b> (Raise) - nâng mức cược (ít nhất bằng mức tố trước đó).',
        '<b>Tất tay</b> (All-in) - đặt toàn bộ chip. Nếu người khác cược nhiều hơn số chip của bạn, phần dư tạo thành <b>pot phụ</b> mà bạn không thể thắng.',
        '<b>Đồng hồ lượt</b> - vòng tròn trắng nhỏ bên cạnh người đang đến lượt sẽ vơi dần khi hết thời gian. Khi vòng tròn hết, người chơi tự động <b>xem bài</b> nếu được, nếu không thì <b>bỏ bài</b>.',
      ]],
      ['🏆 Thứ hạng bài (mạnh → yếu)', 'RANKINGS'],
      ['⚖️ Ai thắng?', [
        'Bộ bài hạng cao hơn luôn thắng (VD: Thùng thắng Sảnh).',
        'Cùng hạng: so các lá tạo nên bộ bài (đôi Già thắng đôi Đầm), sau đó so các lá còn lại - <b>kicker</b>.',
        '5 lá giống hệt nhau: <b>chia đều pot</b>. Chất bài không dùng để phân thắng thua.',
      ]],
      ['💡 Mẹo khi chơi', [
        'Bài mạnh nhất của bạn hiện ở dưới bàn và được <b>tô sáng</b> trong bảng thứ hạng (góc dưới bên phải). Lá viền vàng tạo nên bộ bài, lá viền xanh là kicker.',
        'Nhật ký (góc dưới bên trái) ghi lại mọi nước đi - bấm <b>Mở rộng</b> để xem tất cả.',
        'Khi lật bài, một bảng sẽ so sánh tất cả các tay bài và giải thích vì sao người thắng thắng.',
      ]],
    ],
  },
  zh: {
    btn: '玩法说明', title: '德州扑克玩法', ok: '明白了！',
    sections: [
      ['🎯 目标', [
        '从其他玩家手中赢取筹码。筹码输光的玩家只能观战 - <b>最后一个还有筹码的玩家赢得</b>整场比赛。',
        '每名玩家拿到 <b>2 张自己的牌</b>（底牌）。牌桌中间最多会放 <b>5 张公共牌</b>。你的牌型是用 2 张底牌 + 5 张公共牌组成的<b>最大的 5 张牌</b>。',
      ]],
      ['🔘 庄家与盲注', [
        '<b>D</b> 按钮标记庄家，每手牌后按顺时针方向移动一个座位。',
        '发牌前，庄家左边的两名玩家必须下强制注：<b>小盲注（SB）</b>和<b>大盲注（BB）</b>。只剩 2 名玩家时，由庄家下小盲注。',
        '荷官从庄家左边的玩家开始，按顺时针方向一次发一张，直到每人都有 2 张牌。',
      ]],
      ['🃏 一手牌的流程', [
        '<b>翻牌前</b> - 每人 2 张牌；第一轮下注（从大盲注左边的玩家开始）。',
        '<b>翻牌</b> - 桌上翻开 3 张公共牌；一轮下注。',
        '<b>转牌</b> - 第 4 张公共牌；一轮下注。',
        '<b>河牌</b> - 第 5 张，也是最后一张公共牌；最后一轮下注。',
        '<b>摊牌</b> - 还在牌局中的玩家亮牌，牌型最大的赢得底池。',
        '如果其他人都弃牌，最后剩下的玩家无需亮牌，直接赢得底池。',
      ]],
      ['💬 你的操作', [
        '<b>弃牌</b> - 放弃手牌，退出这一手。',
        '<b>过牌</b> - 不下注，直接让给下一位（只有本轮还没人下注时才可以）。',
        '<b>跟注</b> - 投入与当前下注相同的筹码。',
        '<b>下注</b> - 本轮还没人下注时投入筹码。',
        '<b>加注</b> - 提高当前下注（至少要加上一次加注的幅度）。',
        '<b>全下</b> - 投入你所有的筹码。如果别人下注超过你的筹码，多出的部分会形成你无法赢取的<b>边池</b>。',
        '<b>回合计时</b> - 当前行动玩家旁边的小白圈会随着时间流逝而减少。白圈用完时，能过牌就自动<b>过牌</b>，否则自动<b>弃牌</b>。',
      ]],
      ['🏆 牌型大小（大 → 小）', 'RANKINGS'],
      ['⚖️ 谁赢？', [
        '牌型大的总是赢（例如同花大于顺子）。',
        '牌型相同：先比组成牌型的牌（一对 K 大于一对 Q），再比剩下的牌 - 也就是<b>踢脚</b>。',
        '5 张牌完全相同：<b>平分底池</b>。花色不分大小。',
      ]],
      ['💡 本牌桌小提示', [
        '你的最佳牌型显示在牌桌下方，并在牌型列表（右下角）中<b>高亮</b>。金色边框的牌组成牌型，蓝色边框的牌是踢脚。',
        '行动记录（左下角）记录每一步操作 - 点击<b>展开</b>查看全部。',
        '摊牌时会弹出窗口比较每一手牌，并解释赢家为什么获胜。',
      ]],
    ],
  },
};

// Card value names, used to describe hands ("Pair of Kings" / "Đôi Già")
const CARD_WORDS = {
  en: { 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten',
        11: 'Jack', 12: 'Queen', 13: 'King', 14: 'Ace' },
  vi: { 2: 'Hai', 3: 'Ba', 4: 'Bốn', 5: 'Năm', 6: 'Sáu', 7: 'Bảy', 8: 'Tám', 9: 'Chín', 10: 'Mười',
        11: 'Bồi', 12: 'Đầm', 13: 'Già', 14: 'Át' },
  zh: { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10',
        11: 'J', 12: 'Q', 13: 'K', 14: 'A' },
};
const CARD_SHORT = (v) => (v <= 10 ? String(v) : 'JQKA'[v - 11]);

let LANG = (() => {
  try { return localStorage.getItem('poker_lang') || 'en'; } catch (e) { return 'en'; }
})();
if (!I18N[LANG]) LANG = 'en';

function setLang(lang) {
  if (!I18N[lang]) return;
  LANG = lang;
  try { localStorage.setItem('poker_lang', lang); } catch (e) { /* ignore */ }
  document.documentElement.lang = lang;
}

/** Translate `key`, filling {placeholders} from `args`. Falls back to English, then the key. */
function t(key, args) {
  if (key.startsWith('howto.') && typeof HOWTO[LANG][key.slice(6)] === 'string') return HOWTO[LANG][key.slice(6)];
  let s = I18N[LANG][key];
  if (s == null) s = I18N.en[key];
  if (s == null) return key;
  if (args) s = s.replace(/\{(\w+)\}/g, (m, k) => (args[k] != null ? args[k] : m));
  return s;
}

/** Fill every element marked with data-i18n / data-i18n-ph / data-i18n-title. */
function applyStaticI18n(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); });
  document.documentElement.style.setProperty('--you-label', JSON.stringify(t('ranks.you')));
}

// ------------------------------------------------------------------ poker wording
const _fmtNum = (n) => Number(n || 0).toLocaleString('en-US');
const _suit = { s: '♠', h: '♥', d: '♦', c: '♣' };
const cardText = (c) => (c[0] === 'T' ? '10' : c[0]) + _suit[c[1]];

function cardWord(v) { return CARD_WORDS[LANG][v] || CARD_WORDS.en[v]; }
function cardPlural(v) {
  if (LANG !== 'en') return cardWord(v);
  const w = CARD_WORDS.en[v];
  return w === 'Six' ? 'Sixes' : w + 's';
}

/** Describe a hand ({key, tb, kick} or a full best-hand object) in the current language. */
function describeHand(h) {
  if (!h) return '';
  const tb = h.tb || (h.strength && h.strength[1]) || [];
  const kick = h.kick || [];
  const hi = tb[0], two = tb[1];
  const vi = LANG === 'vi';
  if (LANG === 'zh') return describeHandZh(h.key, hi, two, kick);
  let s;
  switch (h.key) {
    case 'royal_flush': s = t('hand.royal_flush'); break;
    case 'straight_flush': s = vi ? `Thùng phá sảnh, lá cao nhất ${cardWord(hi)}` : `Straight Flush, ${cardWord(hi)}-high`; break;
    case 'four_kind': s = vi ? `Tứ quý ${cardWord(hi)}` : `Four ${cardPlural(hi)}`; break;
    case 'full_house': s = vi ? `Cù lũ: ba lá ${cardWord(hi)}, đôi ${cardWord(two)}` : `Full House, ${cardPlural(hi)} full of ${cardPlural(two)}`; break;
    case 'flush': s = vi ? `Thùng, lá cao nhất ${cardWord(hi)}` : `Flush, ${cardWord(hi)}-high`; break;
    case 'straight': s = vi ? `Sảnh, lá cao nhất ${cardWord(hi)}` : `Straight, ${cardWord(hi)}-high`; break;
    case 'three_kind': s = vi ? `Sám cô ${cardWord(hi)}` : `Three ${cardPlural(hi)}`; break;
    case 'two_pair': s = vi ? `Thú: đôi ${cardWord(hi)} và đôi ${cardWord(two)}` : `Two Pair, ${cardPlural(hi)} and ${cardPlural(two)}`; break;
    case 'pair': s = vi ? `Đôi ${cardWord(hi)}` : `Pair of ${cardPlural(hi)}`; break;
    default: s = vi ? `Mậu thầu, lá cao nhất ${cardWord(hi)}` : `High Card, ${cardWord(hi)}`;
  }
  if (kick.length) s += ` (kicker ${kick.map(CARD_SHORT).join(', ')})`;
  return s;
}

function describeHandZh(key, hi, two, kick) {
  const w = cardWord;
  let s;
  switch (key) {
    case 'royal_flush': s = t('hand.royal_flush'); break;
    case 'straight_flush': s = `同花顺，${w(hi)} 高`; break;
    case 'four_kind': s = `四条${w(hi)}`; break;
    case 'full_house': s = `葫芦：三条${w(hi)}带一对${w(two)}`; break;
    case 'flush': s = `同花，${w(hi)} 高`; break;
    case 'straight': s = `顺子，${w(hi)} 高`; break;
    case 'three_kind': s = `三条${w(hi)}`; break;
    case 'two_pair': s = `两对：一对${w(hi)}和一对${w(two)}`; break;
    case 'pair': s = `一对${w(hi)}`; break;
    default: s = `高牌 ${w(hi)}`;
  }
  if (kick.length) s += `（踢脚 ${kick.map(CARD_SHORT).join(', ')}）`;
  return s;
}

const rankName = (key) => t('hand.' + key);
const potName = (i, lower) => (i === 0 ? t(lower ? 'pot.main_l' : 'pot.main') : t(lower ? 'pot.side_l' : 'pot.side', { n: i }));
const stageName = (s) => t('stage.' + s);

/** A seat's last action ({k, n}) as a short label. */
function actionLabel(a) {
  if (!a) return '';
  return t('act.' + a.k, { n: _fmtNum(a.n) });
}

/** Why a pot was won (structured `why` from the server). */
function explainWhy(w) {
  if (!w) return '';
  let s;
  switch (w.type) {
    case 'fold': return t('why.fold');
    case 'only': return t('why.only', { name: w.name });
    case 'split': return t('why.split', { rank: rankName(w.rank) });
    case 'beats': s = t('why.beats', { win: rankName(w.win), lose: rankName(w.lose) }); break;
    case 'kicker': s = t('why.kicker', { rank: rankName(w.rank), label: t('label.' + w.label), a: CARD_SHORT(w.a), b: CARD_SHORT(w.b) }); break;
    default: s = t('why.identical');
  }
  const who = w.winner || t('why.split_prefix');
  return `${who}: ${s}${w.winner && w.loser ? ` (${w.loser})` : ''}`;
}

/** One action-log entry ({k, a, msg}) in the current language. */
function logText(e) {
  if (!e.k || I18N.en['log.' + e.k] == null && e.k !== 'win_pot') return e.msg || '';
  const a = Object.assign({}, e.a || {});
  const allin = a.allin ? t('log.allin_suffix') : '';
  for (const k of ['amount', 'by', 'to', 'chips', 'sb', 'bb']) if (a[k] != null) a[k] = _fmtNum(a[k]);
  if (Array.isArray(a.cards)) a.cards = a.cards.map(cardText).join(' ');
  if (a.hand) a.hand = describeHand(a.hand);
  if (a.stage) a.stage = stageName(a.stage);
  if (a.level) a.level = t('bot.' + a.level);
  if (a.action) {
    // why the automatic move: nothing to call -> check; facing a bet -> fold (can't check)
    a.why = a.to_call == null ? '' : a.action === 'check' ? t('log.why_check') : t('log.why_fold', { amount: _fmtNum(a.to_call) });
    a.action = t('log.auto_' + a.action);
  }
  let key = 'log.' + e.k;
  if (e.k === 'win_pot') {
    const names = a.names || [];
    if (names.length > 1) key = 'log.win_pot_split';
    a.names = names.join(t('and'));
    a.pot = potName(a.pot || 0, true);
  }
  a.allin = allin;
  return t(key, a);
}

/** Translate an API error ({message, code, args}). */
function errText(e) {
  if (e && e.code && (I18N[LANG]['err.' + e.code] || I18N.en['err.' + e.code])) {
    const args = Object.assign({}, e.args || {});
    if (args.amount != null) args.amount = _fmtNum(args.amount);
    return t('err.' + e.code, args);
  }
  return (e && e.message) || String(e);
}

// ------------------------------------------------------------------ flags (inline SVG)
const FLAGS = {
  en: '<svg viewBox="0 0 38 20" aria-hidden="true"><rect width="38" height="20" fill="#fff"/>' +
      [0, 2, 4, 6, 8, 10, 12].map((i) => `<rect y="${(i * 20) / 13}" width="38" height="${20 / 13}" fill="#b22234"/>`).join('') +
      '<rect width="15.2" height="10.77" fill="#3c3b6e"/>' +
      [[2, 2], [5, 2], [8, 2], [11, 2], [3.5, 4.2], [6.5, 4.2], [9.5, 4.2], [2, 6.4], [5, 6.4], [8, 6.4], [11, 6.4], [3.5, 8.6], [6.5, 8.6], [9.5, 8.6]]
        .map(([x, y]) => `<circle cx="${x + 0.6}" cy="${y}" r="0.55" fill="#fff"/>`).join('') + '</svg>',
  vi: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#da251d"/>' +
      '<polygon fill="#ffff00" points="15,4 16.18,7.64 20,7.64 16.91,9.88 18.09,13.52 15,11.27 11.91,13.52 13.09,9.88 10,7.64 13.82,7.64"/></svg>',
  // China: one large and four small yellow stars on red
  zh: (() => {
    const star = (cx, cy, r, rot) => '<polygon fill="#ffde00" points="' + Array.from({ length: 10 }, (_, i) => {
      const a = rot + (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? r * 0.382 : r;
      return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`;
    }).join(' ') + '"/>';
    return '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#de2910"/>' +
      star(5, 5, 3, 0) + star(10, 2, 1, 0.4) + star(12, 4, 1, 0.9) + star(12, 7, 1, 0) + star(10, 9, 1, 0.4) + '</svg>';
  })(),
};
