/* Unit tests: the "Defy all odds" easter egg. The game rules (src/odds/rules.js)
   and the Brainrot mode unlock they lead to. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { POCKETS, dealHand, flipCoin, handTotal, hit, pocketColor, spinWheel, stand } from '../../src/odds/rules.js';
import { BRAINROT_GRANT, calculateProgress, unlockedAchievementIds } from '../../src/shop/progress.js';
import { usedBrainrotBefore } from '../../src/shop/catalog.js';
import { mergeSnapshots, sanitizeSnapshot } from '../../src/sync/merge.js';
import * as data from '../../src/data/index.js';

const cards = (...ranks) => ranks.map((rank) => ({ rank, suit: 'spades' }));
const grant = { itemId: BRAINROT_GRANT, price: 0, purchasedAt: '2026-12-07T15:00:00.000Z' };

test('UT-41 the coin has two even sides and the wheel has 18 red, 18 black and 1 green pocket', () => {
  assert.equal(flipCoin('tails', { random: () => 0.49 }), 'heads');
  assert.equal(flipCoin('heads', { random: () => 0.5 }), 'tails');
  const counts = { red: 0, black: 0, green: 0 };
  for (let i = 0; i < POCKETS; i++) counts[pocketColor(spinWheel('red', { random: () => (i + 0.5) / POCKETS }))]++;
  assert.deepEqual(counts, { red: 18, black: 18, green: 1 });
});

test('UT-42 blackjack totals: aces count 11 or 1', () => {
  assert.equal(handTotal(cards('A', 'K')), 21);
  assert.equal(handTotal(cards('A', 'A', '9')), 21);
  assert.equal(handTotal(cards('A', '9', '5')), 15);
  assert.equal(handTotal(cards('10', 'J', '2')), 22);
});

test('UT-43 blackjack results: bust, dealer bust, higher total, tie, and a two-card 21 wins', () => {
  const hand = (player, dealer, deck = []) => ({ player: cards(...player), dealer: cards(...dealer), deck: cards(...deck), result: null });
  assert.equal(hit(hand(['K', '9'], ['5', '6'], ['5'])).result, 'lose');
  assert.equal(stand(hand(['K', '3'], ['K', '6'], ['9'])).result, 'win');
  assert.equal(stand(hand(['K', '9'], ['K', '8'])).result, 'win');
  assert.equal(stand(hand(['K', '8'], ['K', '8'])).result, 'push');
  assert.equal(stand(hand(['7', '7', '7'], ['A', 'K'])).result, 'lose');
  assert.equal(hit(hand(['5', '5'], ['K', '8'], ['2'])).result, null);
  assert.equal(stand(hand(['K', '9'], ['A', '6'], ['K'])).dealer.length, 2); // the dealer stands on 17
});

test('UT-44 every dealt hand can be played to a result, with no card used twice', () => {
  for (let i = 0; i < 2000; i++) {
    let hand = dealHand();
    while (!hand.result) hand = handTotal(hand.player) < 17 ? hit(hand) : stand(hand);
    assert.ok(['win', 'lose', 'push'].includes(hand.result));
    const all = [...hand.deck, ...hand.player, ...hand.dealer].map((card) => card.rank + card.suit);
    assert.equal(new Set(all).size, 52);
  }
});

test('UT-45 the demo switch wins every game, whichever way it is played', () => {
  assert.equal(flipCoin('tails', { rigged: true }), 'tails');
  for (const color of ['red', 'green', 'black']) assert.equal(pocketColor(spinWheel(color, { rigged: true })), color);
  assert.equal(hit(dealHand({ rigged: true })).result, 'win');
  assert.equal(stand(dealHand({ rigged: true })).result, 'win');
});

test('UT-46 "Defy all odds" completes only with the unlock, and never without it', () => {
  const account = { tasks: [], sessions: [], purchases: [] };
  assert.equal(calculateProgress({ ...account, oddsWins: 2 }).oddsWins, 2);
  assert.equal(unlockedAchievementIds({ ...account, oddsWins: 99 }).has('odds'), false);
  assert.equal(unlockedAchievementIds({ ...account, purchases: [grant], oddsWins: 0 }).has('odds'), true);
});

test('UT-47 device sync never drops the unlock, whichever device is newer', () => {
  const unlocked = sanitizeSnapshot({ purchases: [grant], settingsUpdatedAt: '2026-12-01T00:00:00.000Z' });
  const locked = sanitizeSnapshot({ purchases: [], settingsUpdatedAt: '2026-12-31T00:00:00.000Z' });
  for (const merged of [mergeSnapshots(unlocked, locked), mergeSnapshots(locked, unlocked)]) {
    assert.deepEqual(
      merged.purchases.map((purchase) => purchase.itemId),
      [BRAINROT_GRANT]
    );
  }
});

test('UT-48 accounts that already used brainrot keep it; others start locked', () => {
  assert.equal(usedBrainrotBefore({ mode: 'professional' }, [{ itemId: 'grant:unlimited' }, { itemId: 'theme:nord' }]), false);
  assert.equal(usedBrainrotBefore({ mode: 'professional' }, [{ itemId: 'theme:mlg' }]), true);
  assert.equal(usedBrainrotBefore({ mode: 'brainrot' }, []), true);
});

test('IT-15 the unlock is saved once and survives logging out and back in', async () => {
  await data.signUp('odds@example.com', 'password123', 'Odds');
  await data.unlockBrainrot();
  await data.unlockBrainrot();
  await data.signOut();
  await data.signIn('odds@example.com', 'password123');
  const purchases = await data.getPurchases();
  assert.equal(purchases.filter((purchase) => purchase.itemId === BRAINROT_GRANT).length, 1);
});
