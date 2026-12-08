/* =====================================================================
   EASTER EGG: DEFY ALL ODDS
   Brainrot mode's switch stays hidden in Settings until it's unlocked here.
   The last "o" of the app name in the header has a faint silver glint:
     click it       it pops off and leaves a quarter
     the quarter    coin flip   (1/3), the quarter becomes a roulette wheel
     the wheel      roulette    (2/3), the wheel becomes a playing card
     the card       blackjack   (3/3), Brainrot mode is unlocked for good
   Rules: src/odds/rules.js.

   What's stored:
     the unlock     a free BRAINROT_GRANT purchase. Purchases are only ever
                    added, also when devices sync, so it can't be lost.
     the run        { wins, hand } on this device (STORAGE_KEYS.odds). It's
                    saved BEFORE an animation plays, so reloading the page
                    can't undo a loss or swap a bad blackjack hand.

   Every render rebuilds the HTML, so animations are given a negative delay
   (see resumeAt) and carry on where they were instead of starting over.
   ===================================================================== */

import { storage, STORAGE_KEYS } from '../core/storage.js';
import { activeMode, activeThemeId, applyTheme, getTheme, setMode, t } from '../core/theme-engine.js';
import * as data from '../data/index.js';
import { GAMES, POCKETS, dealHand, flipCoin, handTotal, hit, pocketColor, spinWheel, stand } from '../odds/rules.js';
import { BRAINROT_GRANT, hasBrainrotUnlock } from '../shop/progress.js';
import { playSound } from '../services/sound.js';
import { playClip } from '../audio/player.js';
import { saveChange } from '../app/saving.js';
import { shake } from '../app/effects.js';
import { actionButton } from '../ui/components.js';

const SLOT_FOCUS_ID = 'oddsSlot';
const POP_MS = 1100;
const FLIP_MS = 1600;
const SPIN_MS = 4200;
const RESULT_MS = 1700; // how long a loss stays up before the game closes

/* The unlock, in ms from its start. The letter falls and lands (fanfare), cracks, and Brainrot mode
   breaks through the whole app twice. Only two flashes, under the accessibility limit of three a second. */
const LAND_MS = 750;
const GLITCHES = [
  { at: 1700, duration: 130 },
  { at: 1950, duration: 650 },
];
const REVEAL_MS = 2750;

// Set from the dev console (demo account): every game is won. For live demos.
let rigged = false;
export const isRigged = () => rigged;
export const setRigged = (isOn) => (rigged = isOn);

const motionReduced = () => document.documentElement.dataset.reduceMotion === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const resumeAt = (startedAt) => `animation-delay:${startedAt - Date.now()}ms`;
const UNLOCK_SOUND = new URL('../odds/unlock.mp3', import.meta.url).href;
const NOICE_SOUND = new URL('../odds/noice.mp3', import.meta.url).href;
const letterUrl = (name) => new URL(`../odds/${name}.webp`, import.meta.url).href;
const currentGame = (app) => GAMES[app.data.oddsWins || 0];

/* ------------------------------ Header ------------------------------ */

const WHEEL_COLORS = { green: 'var(--odds-green)', red: 'var(--odds-red)', black: 'var(--odds-black)' };
const WHEEL_BACKGROUND = `conic-gradient(${Array.from({ length: POCKETS }, (_, pocket) => {
  const edge = (index) => `${((index * 360) / POCKETS).toFixed(3)}deg`;
  return `${WHEEL_COLORS[pocketColor(pocket)]} ${edge(pocket)} ${edge(pocket + 1)}`;
}).join(',')})`;

// Both sides of the quarter, and its edge: thin layers stacked in 3D, copper in the middle like a real one.
const quarterUrl = (side) => new URL(`../odds/quarter-${side}.webp`, import.meta.url).href;
const quarter = (side) => `<img src="${quarterUrl(side)}" alt="" draggable="false">`;
let preloaded = null; // loaded while the letter is still on, so the quarter is there the moment it pops off
const COIN_EDGE = Array.from(
  { length: 9 },
  (_, i) => `<i class="odds-edge${i > 2 && i < 6 ? ' copper' : ''}" style="transform:translateZ(${i - 4}px)"></i>`
).join('');

// Small drawings that take the letter's place.
const SLOT_ART = {
  coin: `<span class="odds-mini odds-mini-coin">${quarter('heads')}</span>`,
  roulette: '<span class="odds-mini odds-mini-wheel"></span>',
  blackjack: '<span class="odds-mini odds-mini-card">A</span>',
};

/** The app name. Until Brainrot mode is unlocked, its last letter is the way into the games. */
export function appTitle(app) {
  const name = t('app.name');
  const isPlain = !app.data || app.loadState !== 'ready' || hasBrainrotUnlock(app.data) || activeMode() !== 'professional' || !name.endsWith('o');
  if (isPlain) return `<span>${name}</span>`;

  const { oddsPoppedAt } = app.ui;
  const game = currentGame(app);
  const isLetter = game === 'coin' && !oddsPoppedAt;
  if (isLetter && !preloaded) {
    preloaded = new Image();
    preloaded.src = quarterUrl('heads');
  }
  const isFlying = oddsPoppedAt && Date.now() - oddsPoppedAt < POP_MS && !motionReduced();
  return `
    <span class="odds-title">
      <span class="sr-only">${name}</span><span aria-hidden="true">${name.slice(0, -1)}</span><button type="button"
        class="odds-slot${isLetter ? ' odds-letter' : ''}" data-action="${isLetter ? 'popLetter' : 'openOdds'}" data-focus-id="${SLOT_FOCUS_ID}"
        aria-label="${t(isLetter ? 'odds.slot.letter' : 'odds.slot.' + game)}">${isLetter ? 'o' : SLOT_ART[game]}</button>
      ${isFlying ? `<span class="odds-flying" style="${resumeAt(oddsPoppedAt)}" aria-hidden="true"><span>o</span></span>` : ''}
    </span>`;
}

/* ------------------------------ Dialog ------------------------------ */

// Three dots and "1/3". Shows what's been won so far.
function progressHtml(wins) {
  const dots = GAMES.map((_, index) => `<i class="${index < wins ? 'on' : ''}"></i>`).join('');
  return `<div class="odds-progress"><span class="odds-dots" aria-hidden="true">${dots}</span><span>${t('ach.odds')} · ${wins}/${GAMES.length}</span></div>`;
}

const callButton = (action, value, isDisabled) =>
  actionButton(action, t('odds.call.' + value), { arg: value, className: `btn odds-call odds-call-${value}`, disabled: isDisabled });

function coinGame(game) {
  const isFlipping = game.phase === 'playing';
  const side = game.outcome || 'heads';
  return `
    <div class="odds-stage">
      <div class="odds-coin ${side}${isFlipping ? ' flipping' : ''}" ${isFlipping ? `style="${resumeAt(game.startedAt)}"` : ''} aria-hidden="true">
        ${COIN_EDGE}<span class="odds-face">${quarter('heads')}</span><span class="odds-face back">${quarter('tails')}</span>
      </div>
    </div>
    <div class="odds-buttons">${['heads', 'tails'].map((side) => callButton('callCoin', side, game.phase !== 'ready')).join('')}</div>`;
}

function rouletteGame(game) {
  const isSpinning = game.phase === 'playing';
  // Turn the wheel so the middle of the winning pocket ends under the marker at the top.
  const angle = game.outcome == null ? 0 : 360 * 6 - ((game.outcome + 0.5) * 360) / POCKETS;
  return `
    <div class="odds-stage">
      <div class="odds-wheel-box" aria-hidden="true">
        <span class="odds-marker"></span>
        <div class="odds-wheel${isSpinning ? ' spinning' : ''}"
          style="background:${WHEEL_BACKGROUND};transform:rotate(${angle.toFixed(3)}deg);${isSpinning ? resumeAt(game.startedAt) : ''}"></div>
      </div>
    </div>
    <div class="odds-buttons">${['red', 'green', 'black'].map((color) => callButton('callColor', color, game.phase !== 'ready')).join('')}</div>`;
}

const SUIT_PATHS = {
  hearts: 'M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7-10 13Z',
  diamonds: 'M12 2l8 10-8 10-8-10Z',
  spades: 'M12 2c6 5 9 8 9 12a4.5 4.5 0 0 1-8 2.8L15 22H9l2-5.2A4.5 4.5 0 0 1 3 14c0-4 3-7 9-12Z',
  clubs: 'M12 2a4.6 4.6 0 0 1 4 7 4.6 4.6 0 1 1-3 7.5L15 22H9l2-5.5A4.6 4.6 0 1 1 8 9a4.6 4.6 0 0 1 4-7Z',
};

function cardHtml(card) {
  if (!card) return `<span class="odds-card face-down"><span class="sr-only">${t('odds.hidden')}</span></span>`;
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  return `
    <span class="odds-card${isRed ? ' red' : ''}">
      <span aria-hidden="true">${card.rank}</span><span class="sr-only">${t('odds.card', { rank: card.rank, suit: t('odds.suit.' + card.suit) })}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SUIT_PATHS[card.suit]}"/></svg>
    </span>`;
}

function blackjackGame(game) {
  const { player, dealer, result } = game.hand;
  // The dealer's second card stays face down until the hand is over.
  const dealerCards = result ? dealer : [dealer[0], null];
  const row = (labelKey, cards, total) => `
    <div class="odds-hand-label"><span>${t(labelKey)}</span><b>${total}</b></div>
    <div class="odds-hand">${cards.map(cardHtml).join('')}</div>`;
  return `
    <div class="odds-table">
      ${row('odds.dealer', dealerCards, handTotal(dealerCards.filter(Boolean)))}
      ${row('odds.you', player, handTotal(player))}
    </div>
    <div class="odds-buttons">
      ${actionButton('hitCard', t('odds.hit'), { className: 'btn', disabled: game.phase !== 'ready' })}
      ${actionButton('standHand', t('odds.stand'), { className: 'btn', disabled: game.phase !== 'ready' })}
    </div>`;
}

function unlockedScreen(game) {
  // The light sits behind the cracked letter, cut to the letter's shape, so it only shows through the cracks.
  const timing = resumeAt(game.startedAt);
  const isGlitching = game.phase === 'reveal' && game.isGlitching;
  return `
    <div class="odds-won">
      <div class="odds-metal${game.phase === 'reveal' ? ' falling' : ''}" style="${timing}" aria-hidden="true">
        <i class="odds-light" style="--letter:url('${letterUrl('letter-mask')}')"></i>
        <img class="cracked" src="${letterUrl('letter-cracked')}" alt="">
        ${game.phase === 'reveal' ? `<img class="whole" src="${letterUrl('letter')}" alt=""><i class="odds-ring"></i>` : ''}
      </div>
      ${isGlitching ? `<div class="odds-glitch" aria-hidden="true">${'<i></i>'.repeat(7)}</div>` : ''}
      <h2 id="odds-title">${t('odds.won.title')}</h2>
      ${progressHtml(GAMES.length)}
      <p><b>${t('odds.won.body')}</b></p>
      <p class="muted small">${t('odds.won.where')}</p>
      <div class="odds-buttons">
        ${actionButton('closeModal', t('odds.won.later'), { className: 'btn', focusId: 'closeModal:odds' })}
        ${actionButton('openBrainrotSetting', t('odds.won.settings'), { className: 'btn btn-primary' })}
      </div>
    </div>`;
}

const GAME_SCREENS = { coin: coinGame, roulette: rouletteGame, blackjack: blackjackGame };

export function oddsDialog(app) {
  const game = app.ui.odds;
  const isRevealing = game.phase === 'reveal';
  const isWon = isRevealing || game.phase === 'unlocked';
  const content = isWon
    ? unlockedScreen(game)
    : `
      <div class="odds-head">
        <h2 id="odds-title">${t('odds.title.' + game.name)}</h2>
        ${actionButton('closeModal', '', { className: 'icon-btn', icon: 'x', ariaLabel: t('common.close'), focusId: 'closeModal:odds' })}
      </div>
      ${progressHtml(game.wins)}
      ${GAME_SCREENS[game.name](game)}
      <p class="odds-message ${game.messageKind || ''}">${game.message || t('odds.help.' + game.name)}</p>
      ${game.phase === 'won' ? actionButton('closeModal', t('odds.continue'), { className: 'btn btn-primary btn-block', focusId: 'oddsContinue' }) : ''}
      ${game.phase === 'push' ? actionButton('dealAgain', t('odds.dealAgain'), { className: 'btn btn-primary btn-block' }) : ''}`;
  return `
    <div class="backdrop center${isRevealing ? ' odds-dark' : ''}${isRevealing && game.isGlitching ? ' glitching' : ''}"
      ${isRevealing ? `style="${resumeAt(game.startedAt)}"` : 'data-action="backdropClick" data-arg="modal"'}>
      <div class="dialog dialog-sm trap odds${isWon ? ' odds-unlocked' : ''}${isRevealing ? ' revealing' : ''}" style="${resumeAt(game.openedAt)}" role="dialog" aria-modal="true" aria-labelledby="odds-title">${content}</div>
    </div>`;
}

/* ------------------------------ Playing ------------------------------ */

/** Wins and blackjack hand saved on this device for an account. */
export async function loadOddsRun(userId) {
  return (await storage.get(STORAGE_KEYS.odds(userId))) || { wins: 0, hand: null };
}

const saveRun = (app, wins, hand = null) => storage.set(STORAGE_KEYS.odds(app.user.id), { wins, hand });

// Runs `next` later, unless the user logged out (which replaces app.ui) or another game has started.
function later(app, game, ms, next) {
  const { ui } = app;
  setTimeout(() => {
    if (app.ui === ui && ui.odds === game && app.data) next();
  }, ms);
}

function showMessage(app, game, kind, message) {
  game.messageKind = kind;
  game.message = message;
  app.announce(message);
}

/** Save the outcome first, then play the animation, then show the result. */
async function play(app, game, { outcome, isWin, animationMs, resultText }) {
  Object.assign(game, { phase: 'playing', outcome, startedAt: Date.now() });
  app.ui.focusAfterRender = 'closeModal:odds'; // the call buttons are disabled now
  app.render();
  await saveRun(app, isWin ? game.wins + 1 : 0);
  later(app, game, motionReduced() ? 300 : animationMs, () => (isWin ? winRound(app, game, resultText) : lose(app, game, resultText)));
}

function winRound(app, game, resultText) {
  game.phase = 'won';
  game.wins += 1;
  app.data.oddsWins = game.wins;
  showMessage(app, game, 'good', `${resultText} ${t('odds.roundWon')}`);
  playSound('smallWin');
  app.ui.focusAfterRender = 'oddsContinue';
  app.render();
}

// "Try again", then the game closes by itself. Past the coin flip, everything starts over.
function lose(app, game, resultText) {
  game.phase = 'lost';
  const tryAgain = t(game.wins ? 'odds.tryAgainReset' : 'odds.tryAgain');
  app.data.oddsWins = 0;
  app.ui.oddsPoppedAt = app.ui.oddsPoppedAt || 1; // keep the quarter in the header; the letter is already gone
  showMessage(app, game, 'bad', `${resultText} ${tryAgain}`);
  app.ui.focusAfterRender = 'closeModal:odds';
  app.render();
  later(app, game, RESULT_MS, () => {
    app.ui.odds = null;
    if (app.ui.openModal === 'odds') app.closeModal(true);
    app.toast(tryAgain);
  });
}

/** After every blackjack move: keep playing, deal again on a tie, or finish. */
async function updateHand(app, game, hand) {
  game.hand = hand;
  if (hand.result === 'lose') {
    game.phase = 'playing';
    await saveRun(app, 0);
    return lose(app, game, t('odds.lost.blackjack'));
  }
  if (hand.result === 'win') return unlock(app, game);
  game.phase = hand.result === 'push' ? 'push' : 'ready';
  if (hand.result === 'push') {
    showMessage(app, game, '', t('odds.push'));
    app.ui.focusAfterRender = 'dealAgain:';
  }
  app.render();
  await saveRun(app, game.wins, hand.result ? null : hand);
}

function startHand(app, game, savedHand) {
  game.message = game.messageKind = null;
  app.ui.focusAfterRender = 'hitCard:';
  return updateHand(app, game, savedHand || dealHand({ rigged }));
}

/** All three won: save the unlock for good, then celebrate. */
async function unlock(app, game) {
  game.phase = 'saving';
  showMessage(app, game, 'good', t('odds.beatDealer'));
  app.ui.focusAfterRender = 'closeModal:odds';
  const before = app.data.purchases;
  const grant = { itemId: BRAINROT_GRANT, price: 0, purchasedAt: new Date().toISOString() };
  const result = await saveChange(app, {
    apply: () => (app.data.purchases = [...before, grant]),
    revert: () => (app.data.purchases = before),
    remote: async () => {
      app.data.purchases = await data.unlockBrainrot();
      await storage.remove(STORAGE_KEYS.odds(app.user.id));
    },
  });
  if (!result.ok) {
    app.ui.odds = null;
    if (app.ui.openModal === 'odds') app.closeModal(true); // shows the error with Retry
    return;
  }
  // Leave the winning hand up for a moment first.
  later(app, game, RESULT_MS, () => celebrate(app, game));
}

function celebrate(app, game) {
  // Closed the game and opened something else meanwhile: don't cover it.
  if (app.ui.openModal && app.ui.openModal !== 'odds') {
    playClip(UNLOCK_SOUND);
    return showUnlocked(app, game);
  }
  app.ui.openModal = 'odds';
  game.startedAt = Date.now();
  if (motionReduced()) {
    playClip(UNLOCK_SOUND);
    return showUnlocked(app, game);
  }
  game.phase = 'reveal';
  game.look = { mode: activeMode(), theme: activeThemeId() }; // to go back to after each glitch
  app.render();
  later(app, game, LAND_MS, () => {
    playClip(UNLOCK_SOUND);
    shake();
  });
  for (const { at, duration } of GLITCHES) later(app, game, at, () => glitch(app, game, duration));
  later(app, game, REVEAL_MS, () => showUnlocked(app, game));
}

/** Show the real Brainrot theme for a moment. Nothing is saved. */
function glitch(app, game, duration) {
  if (app.ui.openModal !== 'odds') return; // closed early
  const { ui } = app;
  game.isGlitching = true;
  setMode('brainrot');
  applyTheme(); // its default theme
  app.render();
  shake();
  setTimeout(() => {
    game.isGlitching = false;
    if (app.ui !== ui) return; // logged out, which already reset the look
    setMode(game.look.mode);
    applyTheme(game.look.theme);
    app.render();
  }, duration);
}

function showUnlocked(app, game) {
  game.phase = 'unlocked';
  app.announce(`${t('odds.won.title')} ${t('odds.won.body')} ${t('odds.won.where')}`);
  if (app.ui.openModal !== 'odds') return app.toast(`${t('odds.won.body')} ${t('odds.won.where')}`, 'success', 'trophy');
  app.ui.focusAfterRender = 'openBrainrotSetting:';
  app.render();
}

/** Download what the unlock needs while blackjack is being played, so it plays without gaps. */
function preloadUnlock() {
  for (const url of [UNLOCK_SOUND, letterUrl('letter'), letterUrl('letter-cracked'), letterUrl('letter-mask'), getTheme('brainrot').stylesheet])
    fetch(url).catch(() => {});
}

/** "Noice", only the first time this account switches Brainrot mode on (called from the Settings switch). */
export async function playFirstBrainrotSound(app) {
  const key = STORAGE_KEYS.noicePlayed(app.user.id);
  if (await storage.get(key)) return;
  await storage.set(key, true);
  playClip(NOICE_SOUND);
}

/* ------------------------------ Actions ------------------------------ */

const FIRST_BUTTON = { coin: 'callCoin:heads', roulette: 'callColor:red', blackjack: 'hitCard:' };

// Ignores clicks that arrive when it isn't the player's turn.
const isTurn = (app, name) => app.ui.odds?.name === name && app.ui.odds.phase === 'ready';

export const actions = {
  popLetter(app) {
    app.ui.oddsPoppedAt = Date.now();
    app.ui.focusAfterRender = SLOT_FOCUS_ID;
    app.announce(t('odds.popped'));
    app.render();
    setTimeout(() => app.render(), POP_MS + 50); // remove the flying letter
  },

  async openOdds(app) {
    // The second click of a double click on the letter shouldn't open the quarter too.
    if (Date.now() - (app.ui.oddsPoppedAt || 0) < 400) return;
    app.ui.returnFocusId = SLOT_FOCUS_ID;
    // Closed in the middle of a flip or a spin: go back to it.
    if (app.ui.odds && ['playing', 'lost', 'saving'].includes(app.ui.odds.phase)) {
      app.ui.openModal = 'odds';
      return app.render();
    }
    const { ui } = app;
    const run = await loadOddsRun(app.user.id);
    if (app.ui !== ui || ui.openModal) return;
    app.data.oddsWins = run.wins; // another tab may have played
    const game = { name: GAMES[run.wins], wins: run.wins, phase: 'ready', outcome: null, openedAt: Date.now() };
    ui.odds = game;
    ui.openModal = 'odds';
    ui.focusAfterRender = FIRST_BUTTON[game.name];
    if (game.name === 'blackjack') preloadUnlock();
    if (game.name === 'blackjack') return startHand(app, game, run.hand);
    app.render();
  },

  callCoin(app, call) {
    if (!isTurn(app, 'coin')) return;
    const outcome = flipCoin(call, { rigged });
    const resultText = t('odds.landed', { result: t('odds.call.' + outcome) });
    play(app, app.ui.odds, { outcome, isWin: outcome === call, animationMs: FLIP_MS, resultText });
  },

  callColor(app, call) {
    if (!isTurn(app, 'roulette')) return;
    const outcome = spinWheel(call, { rigged });
    const color = pocketColor(outcome);
    const resultText = t('odds.landed', { result: t('odds.call.' + color) });
    play(app, app.ui.odds, { outcome, isWin: color === call, animationMs: SPIN_MS, resultText });
  },

  hitCard(app) {
    if (isTurn(app, 'blackjack')) updateHand(app, app.ui.odds, hit(app.ui.odds.hand));
  },
  standHand(app) {
    if (isTurn(app, 'blackjack')) updateHand(app, app.ui.odds, stand(app.ui.odds.hand));
  },
  dealAgain(app) {
    if (app.ui.odds?.phase === 'push') startHand(app, app.ui.odds);
  },

  /** Go to the new switch in Settings. Already there: keep any unsaved edits. */
  openBrainrotSetting(app) {
    app.ui.openModal = null;
    if (app.ui.tab !== 'settings' || app.ui.screen !== 'main') app.navigate('settings');
    app.ui.focusAfterRender = 'settingsDraft.mode';
    app.render();
  },
};
