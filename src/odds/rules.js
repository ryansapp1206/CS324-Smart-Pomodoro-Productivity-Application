/* =====================================================================
   DEFY ALL ODDS: game rules
   The three games behind the loose "o" in the header. Win all three in a
   row to unlock Brainrot mode. Plain functions with no screen code, so
   they can be tested (tests/unit/odds.test.js).

     wins 0  coin flip   a wrong call costs nothing
     wins 1  roulette    a loss goes back to 0
     wins 2  blackjack   a loss goes back to 0, a tie deals again

   `random` is Math.random, or a fixed function in tests.
   `rigged` makes the player win (dev console, for live demos).
   ===================================================================== */

export const GAMES = ['coin', 'roulette', 'blackjack']; // the index is the number of wins so far

const pickIndex = (length, random) => Math.floor(random() * length);

/* ------------------------------ Coin flip ------------------------------ */

export function flipCoin(call, { random = Math.random, rigged = false } = {}) {
  if (rigged) return call;
  return random() < 0.5 ? 'heads' : 'tails';
}

/* ------------------------------ Roulette ------------------------------ */

export const POCKETS = 37; // a single-zero wheel: 1 green, 18 red, 18 black

export function pocketColor(pocket) {
  if (pocket === 0) return 'green';
  return pocket % 2 ? 'red' : 'black';
}

/** The pocket the ball lands in (0 to 36). */
export function spinWheel(call, { random = Math.random, rigged = false } = {}) {
  const pockets = Array.from({ length: POCKETS }, (_, pocket) => pocket).filter((pocket) => !rigged || pocketColor(pocket) === call);
  return pockets[pickIndex(pockets.length, random)];
}

/* ------------------------------ Blackjack ------------------------------
   One deck, hit or stand. The dealer draws to 17 and stands on every 17.
   A card is { rank: 'A' | '2'…'10' | 'J' | 'Q' | 'K', suit }.
   A hand in play is { deck, player, dealer, result }, with result null
   until it's 'win', 'lose' or 'push'. */

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];

function shuffledDeck(random) {
  const deck = SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit })));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = pickIndex(i + 1, random);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** Best total: each ace counts 11 unless that would go over 21. */
export function handTotal(cards) {
  let total = cards.reduce((sum, { rank }) => sum + (rank === 'A' ? 11 : Number(rank) || 10), 0);
  let aces = cards.filter(({ rank }) => rank === 'A').length;
  while (total > 21 && aces--) total -= 10;
  return total;
}

const isBlackjack = (cards) => cards.length === 2 && handTotal(cards) === 21;

/** Deal two cards each. A blackjack on either side ends the hand at once. */
export function dealHand({ random = Math.random, rigged = false } = {}) {
  const deck = shuffledDeck(random);
  if (rigged) {
    // 19 against 18, and the next card is a 2: both Hit and Stand win.
    const card = (rank, suit) => ({ rank, suit });
    return {
      deck: [card('2', 'hearts')],
      player: [card('K', 'spades'), card('9', 'hearts')],
      dealer: [card('10', 'clubs'), card('8', 'diamonds')],
      result: null,
    };
  }
  const hand = { deck, player: [deck.pop(), deck.pop()], dealer: [deck.pop(), deck.pop()], result: null };
  if (isBlackjack(hand.player) || isBlackjack(hand.dealer)) hand.result = compare(hand);
  return hand;
}

export function hit(hand) {
  const deck = [...hand.deck];
  const next = { ...hand, player: [...hand.player, deck.pop()], deck };
  const total = handTotal(next.player);
  if (total > 21) return { ...next, result: 'lose' };
  return total === 21 ? stand(next) : next; // nothing left to gain at 21
}

/** The dealer plays, then the totals are compared. */
export function stand(hand) {
  const deck = [...hand.deck];
  const dealer = [...hand.dealer];
  while (handTotal(dealer) < 17) dealer.push(deck.pop());
  const next = { ...hand, deck, dealer };
  return { ...next, result: compare(next) };
}

function compare({ player, dealer }) {
  // A two-card 21 beats any other 21.
  if (isBlackjack(player) !== isBlackjack(dealer)) return isBlackjack(player) ? 'win' : 'lose';
  const [mine, theirs] = [handTotal(player), handTotal(dealer)];
  if (theirs > 21 || mine > theirs) return 'win';
  return mine === theirs ? 'push' : 'lose';
}
