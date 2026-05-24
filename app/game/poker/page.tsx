'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy, RotateCcw, ChevronRight, Coins,
  Minus, X, Crown, Skull, Users,
} from 'lucide-react';

// =============================================================================
// TYPES
// =============================================================================

type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

interface Card {
  suit: Suit;
  rank: Rank;
}

type GamePhase = 'menu' | 'playing' | 'showdown' | 'round_result' | 'game_over';
type BettingRound = 'preflop' | 'flop' | 'turn' | 'river';
type PlayerAction = 'fold' | 'check' | 'call' | 'raise' | 'all_in';

interface Player {
  name: string;
  chips: number;
  hand: Card[];
  currentBet: number;
  folded: boolean;
  isDealer: boolean;
  isAllIn: boolean;
  isHuman: boolean;
  seatIndex: number;
  eliminated: boolean;
}

interface GameState {
  players: Player[];
  communityCards: Card[];
  deck: Card[];
  pot: number;
  bettingRound: BettingRound;
  currentPlayerIndex: number;
  minimumBet: number;
  smallBlind: number;
  bigBlind: number;
  dealerIndex: number;
  roundNumber: number;
  lastAction: string | null;
  handOver: boolean;
  winners: number[]; // indices of winning players
  winnerHandName: string | null;
  showComputerCards: boolean;
  lastRaiseIndex: number; // track who last raised to know when round ends
  actedThisRound: Set<number>; // who has acted this betting round
}

interface HandResult {
  rank: number;
  name: string;
  tiebreakers: number[];
}

interface Stats {
  handsPlayed: number;
  handsWon: number;
  biggestPot: number;
  bestHand: string;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const SUIT_SYMBOLS: Record<Suit, string> = {
  hearts: '\u2665',
  diamonds: '\u2666',
  clubs: '\u2663',
  spades: '\u2660',
};

const SUIT_COLORS: Record<Suit, string> = {
  hearts: 'text-red-500',
  diamonds: 'text-red-500',
  clubs: 'text-zinc-900',
  spades: 'text-zinc-900',
};

const RANK_DISPLAY: Record<Rank, string> = {
  2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9',
  10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A',
};

const STARTING_CHIPS = 1000;
const SMALL_BLIND = 10;
const BIG_BLIND = 20;
const MIN_OPPONENTS = 1;
const MAX_OPPONENTS = 5;

const HAND_NAMES = [
  'High Card', 'Pair', 'Two Pair', 'Three of a Kind', 'Straight',
  'Flush', 'Full House', 'Four of a Kind', 'Straight Flush', 'Royal Flush',
];

const COMPUTER_NAMES = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve'];
const COMPUTER_AVATARS = ['🤖', '🦊', '🐺', '🦉', '🐱'];

// =============================================================================
// DECK & CARD UTILS
// =============================================================================

function createDeck(): Card[] {
  const suits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
  const ranks: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const deck: Card[] = [];
  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({ suit, rank });
    }
  }
  return deck;
}

function shuffleDeck(deck: Card[]): Card[] {
  const d = [...deck];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

function dealCards(deck: Card[], count: number): [Card[], Card[]] {
  return [deck.slice(0, count), deck.slice(count)];
}

// =============================================================================
// HAND EVALUATION
// =============================================================================

function evaluateHand(cards: Card[]): HandResult {
  const combos = getCombinations(cards, 5);
  let best: HandResult = { rank: -1, name: '', tiebreakers: [] };
  for (const combo of combos) {
    const result = evaluate5Cards(combo);
    if (compareHands(result, best) > 0) best = result;
  }
  return best;
}

function getCombinations(arr: Card[], k: number): Card[][] {
  if (k === 0) return [[]];
  if (arr.length === 0) return [];
  const results: Card[][] = [];
  function helper(start: number, current: Card[]) {
    if (current.length === k) { results.push([...current]); return; }
    for (let i = start; i < arr.length; i++) {
      current.push(arr[i]);
      helper(i + 1, current);
      current.pop();
    }
  }
  helper(0, []);
  return results;
}

function evaluate5Cards(cards: Card[]): HandResult {
  const ranks = cards.map(c => c.rank).sort((a, b) => b - a);
  const suits = cards.map(c => c.suit);
  const isFlush = suits.every(s => s === suits[0]);

  let isStraight = false;
  let straightHigh = 0;
  const uniqueRanks = [...new Set(ranks)].sort((a, b) => b - a);

  if (uniqueRanks.length === 5) {
    if (uniqueRanks[0] - uniqueRanks[4] === 4) {
      isStraight = true;
      straightHigh = uniqueRanks[0];
    }
    if (uniqueRanks[0] === 14 && uniqueRanks[1] === 5 && uniqueRanks[2] === 4 && uniqueRanks[3] === 3 && uniqueRanks[4] === 2) {
      isStraight = true;
      straightHigh = 5;
    }
  }

  const rankCounts = new Map<number, number>();
  for (const r of ranks) rankCounts.set(r, (rankCounts.get(r) || 0) + 1);
  const counts = [...rankCounts.entries()].sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return b[0] - a[0];
  });
  const countValues = counts.map(c => c[1]);

  if (isFlush && isStraight && straightHigh === 14)
    return { rank: 9, name: 'Royal Flush', tiebreakers: [14] };
  if (isFlush && isStraight)
    return { rank: 8, name: 'Straight Flush', tiebreakers: [straightHigh] };
  if (countValues[0] === 4)
    return { rank: 7, name: 'Four of a Kind', tiebreakers: [counts[0][0], counts[1][0]] };
  if (countValues[0] === 3 && countValues[1] === 2)
    return { rank: 6, name: 'Full House', tiebreakers: [counts[0][0], counts[1][0]] };
  if (isFlush)
    return { rank: 5, name: 'Flush', tiebreakers: ranks };
  if (isStraight)
    return { rank: 4, name: 'Straight', tiebreakers: [straightHigh] };
  if (countValues[0] === 3)
    return { rank: 3, name: 'Three of a Kind', tiebreakers: [counts[0][0], ...counts.slice(1).map(c => c[0])] };
  if (countValues[0] === 2 && countValues[1] === 2) {
    const pairHighs = [counts[0][0], counts[1][0]].sort((a, b) => b - a);
    return { rank: 2, name: 'Two Pair', tiebreakers: [...pairHighs, counts[2][0]] };
  }
  if (countValues[0] === 2)
    return { rank: 1, name: 'Pair', tiebreakers: [counts[0][0], ...counts.slice(1).map(c => c[0])] };
  return { rank: 0, name: 'High Card', tiebreakers: ranks };
}

function compareHands(a: HandResult, b: HandResult): number {
  if (a.rank !== b.rank) return a.rank - b.rank;
  for (let i = 0; i < Math.min(a.tiebreakers.length, b.tiebreakers.length); i++) {
    if (a.tiebreakers[i] !== b.tiebreakers[i]) return a.tiebreakers[i] - b.tiebreakers[i];
  }
  return 0;
}

// =============================================================================
// MULTIPLAYER HELPERS
// =============================================================================

/** Get indices of players still active in the hand (not folded, not eliminated) */
function activePlayers(players: Player[]): number[] {
  return players.reduce<number[]>((acc, p, i) => {
    if (!p.folded && !p.eliminated) acc.push(i);
    return acc;
  }, []);
}

/** Get indices of players who can still act (not folded, not eliminated, not all-in) */
function actionablePlayers(players: Player[]): number[] {
  return players.reduce<number[]>((acc, p, i) => {
    if (!p.folded && !p.eliminated && !p.isAllIn) acc.push(i);
    return acc;
  }, []);
}

/** Get next active (non-folded, non-eliminated) player index after given index */
function nextActivePlayer(players: Player[], afterIndex: number): number {
  const n = players.length;
  for (let offset = 1; offset <= n; offset++) {
    const idx = (afterIndex + offset) % n;
    if (!players[idx].folded && !players[idx].eliminated) return idx;
  }
  return afterIndex;
}

/** Get next actionable (can bet) player index after given index */
function nextActionablePlayer(players: Player[], afterIndex: number): number {
  const n = players.length;
  for (let offset = 1; offset <= n; offset++) {
    const idx = (afterIndex + offset) % n;
    if (!players[idx].folded && !players[idx].eliminated && !players[idx].isAllIn) return idx;
  }
  return afterIndex; // everyone is all-in or folded
}

/** Get the highest current bet among all players */
function highestBet(players: Player[]): number {
  return Math.max(...players.map(p => p.currentBet));
}

// =============================================================================
// COMPUTER AI
// =============================================================================

function getComputerAction(
  game: GameState,
  playerIndex: number,
): { action: PlayerAction; raiseAmount?: number } {
  const computer = game.players[playerIndex];
  const hand = computer.hand;
  const community = game.communityCards;
  const allCards = [...hand, ...community];
  const maxBet = highestBet(game.players);
  const toCall = maxBet - computer.currentBet;
  const potOdds = toCall > 0 ? toCall / (game.pot + toCall) : 0;

  // Count active opponents
  const activeCount = activePlayers(game.players).length;

  let handStrength = 0;

  if (community.length === 0) {
    handStrength = evaluatePreflopStrength(hand);
    // Tighten up with more opponents
    handStrength -= (activeCount - 2) * 0.04;
  } else {
    const result = evaluateHand(allCards);
    handStrength = result.rank / 9;
    if (result.rank >= 4) handStrength += 0.15;
    if (result.rank >= 6) handStrength += 0.15;
    // Stronger hands needed with more opponents
    handStrength -= (activeCount - 2) * 0.03;
  }

  // Randomness for unpredictability
  const randomFactor = (Math.random() - 0.5) * 0.2;
  handStrength = Math.max(0, Math.min(1, handStrength + randomFactor));

  if (computer.chips <= 0) return { action: 'check' };

  if (toCall === 0) {
    if (handStrength > 0.7) {
      const raiseAmt = Math.min(
        Math.floor(game.pot * (0.5 + handStrength * 0.5)),
        computer.chips
      );
      if (raiseAmt >= game.bigBlind) return { action: 'raise', raiseAmount: raiseAmt };
    }
    if (handStrength > 0.5 && Math.random() > 0.5) {
      const raiseAmt = Math.min(Math.floor(game.pot * 0.4), computer.chips);
      if (raiseAmt >= game.bigBlind) return { action: 'raise', raiseAmount: raiseAmt };
    }
    return { action: 'check' };
  }

  // There is a bet to call
  if (handStrength < 0.15 && toCall > game.bigBlind * 2) return { action: 'fold' };
  if (handStrength < 0.25 && potOdds > 0.4) return { action: 'fold' };

  if (handStrength > 0.65 && computer.chips > toCall * 2) {
    const raiseAmt = Math.min(
      Math.floor(toCall + game.pot * (0.4 + handStrength * 0.3)),
      computer.chips
    );
    if (raiseAmt > toCall && raiseAmt >= game.bigBlind)
      return { action: 'raise', raiseAmount: raiseAmt };
  }

  if (handStrength > 0.85 && computer.chips > 0) return { action: 'all_in' };
  if (toCall <= computer.chips) return { action: 'call' };
  return { action: 'all_in' };
}

function evaluatePreflopStrength(hand: Card[]): number {
  const [c1, c2] = hand;
  const high = Math.max(c1.rank, c2.rank);
  const low = Math.min(c1.rank, c2.rank);
  const suited = c1.suit === c2.suit;
  const paired = c1.rank === c2.rank;

  if (paired) {
    if (high >= 11) return 0.9;
    if (high >= 8) return 0.7;
    return 0.55;
  }

  let strength = (high + low) / 28;
  if (suited) strength += 0.08;
  if (high === 14) strength += 0.15;
  if (high - low <= 2) strength += 0.05;
  if (high - low === 1) strength += 0.05;

  return Math.min(1, strength);
}

// =============================================================================
// GAME LOGIC
// =============================================================================

function createPlayers(numOpponents: number): Player[] {
  const players: Player[] = [
    {
      name: 'You',
      chips: STARTING_CHIPS,
      hand: [],
      currentBet: 0,
      folded: false,
      isDealer: false,
      isAllIn: false,
      isHuman: true,
      seatIndex: 0,
      eliminated: false,
    },
  ];
  for (let i = 0; i < numOpponents; i++) {
    players.push({
      name: COMPUTER_NAMES[i],
      chips: STARTING_CHIPS,
      hand: [],
      currentBet: 0,
      folded: false,
      isDealer: false,
      isAllIn: false,
      isHuman: false,
      seatIndex: i + 1,
      eliminated: false,
    });
  }
  return players;
}

function startNewHand(prevPlayers: Player[], prevDealerIndex: number, roundNumber: number): GameState {
  const deck = shuffleDeck(createDeck());
  const playerCount = prevPlayers.length;

  // Find next non-eliminated dealer
  let newDealerIndex = prevDealerIndex;
  for (let offset = 1; offset <= playerCount; offset++) {
    const idx = (prevDealerIndex + offset) % playerCount;
    if (!prevPlayers[idx].eliminated) { newDealerIndex = idx; break; }
  }

  // Non-eliminated players list (indices)
  const nonEliminated = prevPlayers.reduce<number[]>((acc, p, i) => {
    if (!p.eliminated) acc.push(i);
    return acc;
  }, []);

  // Determine small blind and big blind positions
  let sbIndex: number;
  let bbIndex: number;

  if (nonEliminated.length === 2) {
    // Heads-up: dealer is SB
    sbIndex = newDealerIndex;
    bbIndex = nextActivePlayer(
      prevPlayers.map((p, i) => ({ ...p, folded: p.eliminated })) as Player[],
      newDealerIndex
    );
    // Fix: use non-eliminated logic
    for (let offset = 1; offset <= playerCount; offset++) {
      const idx = (newDealerIndex + offset) % playerCount;
      if (!prevPlayers[idx].eliminated) { bbIndex = idx; break; }
    }
  } else {
    // Normal: SB is left of dealer, BB is left of SB
    sbIndex = newDealerIndex;
    for (let offset = 1; offset <= playerCount; offset++) {
      const idx = (newDealerIndex + offset) % playerCount;
      if (!prevPlayers[idx].eliminated) { sbIndex = idx; break; }
    }
    bbIndex = sbIndex;
    for (let offset = 1; offset <= playerCount; offset++) {
      const idx = (sbIndex + offset) % playerCount;
      if (!prevPlayers[idx].eliminated) { bbIndex = idx; break; }
    }
  }

  // Deal hands
  let remaining = deck;
  const hands: Card[][] = [];
  for (let i = 0; i < playerCount; i++) {
    if (prevPlayers[i].eliminated) {
      hands.push([]);
    } else {
      const [hand, rest] = dealCards(remaining, 2);
      hands.push(hand);
      remaining = rest;
    }
  }

  // Build player states
  const players: Player[] = prevPlayers.map((prev, i) => {
    const isSB = i === sbIndex;
    const isBB = i === bbIndex;
    const blindAmount = isSB
      ? Math.min(SMALL_BLIND, prev.chips)
      : isBB
        ? Math.min(BIG_BLIND, prev.chips)
        : 0;

    return {
      name: prev.name,
      chips: prev.eliminated ? 0 : prev.chips - blindAmount,
      hand: hands[i],
      currentBet: blindAmount,
      folded: prev.eliminated,
      isDealer: i === newDealerIndex,
      isAllIn: !prev.eliminated && prev.chips - blindAmount === 0 && blindAmount > 0,
      isHuman: prev.isHuman,
      seatIndex: prev.seatIndex,
      eliminated: prev.eliminated,
    };
  });

  const totalBlinds = players.reduce((sum, p) => sum + p.currentBet, 0);

  // First to act preflop: left of BB (or dealer in heads-up)
  let firstToAct: number;
  if (nonEliminated.length === 2) {
    firstToAct = newDealerIndex; // dealer = SB in heads-up
  } else {
    firstToAct = bbIndex;
    for (let offset = 1; offset <= playerCount; offset++) {
      const idx = (bbIndex + offset) % playerCount;
      if (!players[idx].folded && !players[idx].eliminated && !players[idx].isAllIn) {
        firstToAct = idx;
        break;
      }
    }
  }

  return {
    players,
    communityCards: [],
    deck: remaining,
    pot: totalBlinds,
    bettingRound: 'preflop',
    currentPlayerIndex: firstToAct,
    minimumBet: BIG_BLIND,
    smallBlind: SMALL_BLIND,
    bigBlind: BIG_BLIND,
    dealerIndex: newDealerIndex,
    roundNumber,
    lastAction: null,
    handOver: false,
    winners: [],
    winnerHandName: null,
    showComputerCards: false,
    lastRaiseIndex: bbIndex, // BB counts as a "raise" preflop
    actedThisRound: new Set<number>(),
  };
}

function advanceBettingRound(game: GameState): GameState {
  const nextRound: Record<BettingRound, BettingRound | 'showdown'> = {
    preflop: 'flop',
    flop: 'turn',
    turn: 'river',
    river: 'showdown',
  };

  const next = nextRound[game.bettingRound];

  if (next === 'showdown') return resolveShowdown(game);

  let newCommunity = [...game.communityCards];
  let newDeck = [...game.deck];

  if (next === 'flop') {
    const [flop, remaining] = dealCards(newDeck, 3);
    newCommunity = flop;
    newDeck = remaining;
  } else {
    const [cards, remaining] = dealCards(newDeck, 1);
    newCommunity = [...newCommunity, ...cards];
    newDeck = remaining;
  }

  const newPlayers = game.players.map(p => ({ ...p, currentBet: 0 }));

  // Post-flop: first non-folded non-eliminated non-allIn player left of dealer
  const dealerIdx = game.dealerIndex;
  let firstToAct = dealerIdx;
  const n = game.players.length;
  for (let offset = 1; offset <= n; offset++) {
    const idx = (dealerIdx + offset) % n;
    if (!newPlayers[idx].folded && !newPlayers[idx].eliminated && !newPlayers[idx].isAllIn) {
      firstToAct = idx;
      break;
    }
  }

  return {
    ...game,
    communityCards: newCommunity,
    deck: newDeck,
    bettingRound: next as BettingRound,
    currentPlayerIndex: firstToAct,
    players: newPlayers,
    minimumBet: BIG_BLIND,
    lastAction: null,
    lastRaiseIndex: -1,
    actedThisRound: new Set<number>(),
  };
}

function resolveShowdown(game: GameState): GameState {
  const active = activePlayers(game.players);
  const handResults: { index: number; result: HandResult }[] = [];

  for (const idx of active) {
    const allCards = [...game.players[idx].hand, ...game.communityCards];
    const result = evaluateHand(allCards);
    handResults.push({ index: idx, result });
  }

  // Find the best hand
  handResults.sort((a, b) => compareHands(b.result, a.result));
  const bestResult = handResults[0].result;

  // Find all winners (ties)
  const winners = handResults
    .filter(hr => compareHands(hr.result, bestResult) === 0)
    .map(hr => hr.index);

  const winnerHandName = bestResult.name;

  // Distribute pot
  const newPlayers = game.players.map(p => ({ ...p }));
  const share = Math.floor(game.pot / winners.length);
  const remainder = game.pot - share * winners.length;
  winners.forEach((wi, i) => {
    newPlayers[wi].chips += share + (i === 0 ? remainder : 0);
  });

  return {
    ...game,
    players: newPlayers,
    pot: 0,
    handOver: true,
    winners,
    winnerHandName,
    showComputerCards: true,
  };
}

function applyPlayerAction(
  game: GameState,
  playerIndex: number,
  action: PlayerAction,
  raiseAmount?: number,
): GameState {
  const newPlayers = game.players.map(p => ({ ...p }));
  const player = newPlayers[playerIndex];
  const maxBet = highestBet(newPlayers);
  let newPot = game.pot;
  let actionText = '';
  const newActed = new Set(game.actedThisRound);
  let newLastRaiseIndex = game.lastRaiseIndex;

  switch (action) {
    case 'fold': {
      player.folded = true;
      actionText = `${player.name} folds`;
      newActed.add(playerIndex);

      // Check if only one player left
      const remaining = activePlayers(newPlayers);
      if (remaining.length === 1) {
        const winnerIdx = remaining[0];
        newPlayers[winnerIdx].chips += newPot;
        return {
          ...game,
          players: newPlayers,
          pot: 0,
          handOver: true,
          winners: [winnerIdx],
          winnerHandName: 'Fold',
          lastAction: actionText,
          showComputerCards: false,
          actedThisRound: newActed,
        };
      }
      break;
    }
    case 'check': {
      actionText = `${player.name} checks`;
      newActed.add(playerIndex);
      break;
    }
    case 'call': {
      const toCall = Math.min(maxBet - player.currentBet, player.chips);
      player.chips -= toCall;
      player.currentBet += toCall;
      newPot += toCall;
      if (player.chips === 0) player.isAllIn = true;
      actionText = `${player.name} calls ${toCall}`;
      newActed.add(playerIndex);
      break;
    }
    case 'raise': {
      const amount = raiseAmount || game.bigBlind;
      const totalBet = maxBet + amount;
      const toAdd = Math.min(totalBet - player.currentBet, player.chips);
      player.chips -= toAdd;
      player.currentBet += toAdd;
      newPot += toAdd;
      if (player.chips === 0) player.isAllIn = true;
      actionText = `${player.name} raises to ${player.currentBet}`;
      // Reset acted set: everyone needs to act again after a raise
      newActed.clear();
      newActed.add(playerIndex);
      newLastRaiseIndex = playerIndex;
      break;
    }
    case 'all_in': {
      const allInAmount = player.chips;
      player.currentBet += allInAmount;
      newPot += allInAmount;
      player.chips = 0;
      player.isAllIn = true;
      actionText = `${player.name} goes all-in!`;
      // If the all-in is a raise (exceeds current max bet), reset acted
      if (player.currentBet > maxBet) {
        newActed.clear();
        newActed.add(playerIndex);
        newLastRaiseIndex = playerIndex;
      } else {
        newActed.add(playerIndex);
      }
      break;
    }
  }

  const newGame: GameState = {
    ...game,
    players: newPlayers,
    pot: newPot,
    lastAction: actionText,
    lastRaiseIndex: newLastRaiseIndex,
    actedThisRound: newActed,
  };

  return resolveAfterAction(newGame, playerIndex);
}

function resolveAfterAction(game: GameState, actorIndex: number): GameState {
  // Check if only one active player remains
  const active = activePlayers(game.players);
  if (active.length === 1) {
    // Should have been handled in fold, but just in case
    const winnerIdx = active[0];
    const newPlayers = game.players.map(p => ({ ...p }));
    newPlayers[winnerIdx].chips += game.pot;
    return {
      ...game,
      players: newPlayers,
      pot: 0,
      handOver: true,
      winners: [winnerIdx],
      winnerHandName: 'Fold',
      showComputerCards: false,
    };
  }

  // Check if all active players are all-in (or all but one)
  const canAct = actionablePlayers(game.players);
  if (canAct.length <= 1) {
    // Everyone else is all-in or folded; check if bets are settled
    const activeBets = active.map(i => game.players[i].currentBet);
    const allSettled = canAct.length === 0 || activeBets.every(b => b === activeBets[0]) ||
      canAct.every(i => game.actedThisRound.has(i));

    if (allSettled || canAct.length === 0) {
      return runOutBoard(game);
    }
  }

  // Check if betting round is complete: all actionable players have acted and bets are equal
  const maxBet = highestBet(game.players);
  const allActed = canAct.every(i => game.actedThisRound.has(i));
  const betsEqual = canAct.every(i => game.players[i].currentBet === maxBet);

  if (allActed && betsEqual) {
    return advanceBettingRound(game);
  }

  // Find next player to act
  const nextIdx = nextActionablePlayer(game.players, actorIndex);

  // Safety: if next is same as actor, round should be over
  if (nextIdx === actorIndex && allActed) {
    return advanceBettingRound(game);
  }

  return {
    ...game,
    currentPlayerIndex: nextIdx,
  };
}

function runOutBoard(game: GameState): GameState {
  let deck = [...game.deck];
  let community = [...game.communityCards];

  while (community.length < 5) {
    const needed = community.length === 0 ? 3 : 1;
    const [cards, remaining] = dealCards(deck, needed);
    community = [...community, ...cards];
    deck = remaining;
  }

  return resolveShowdown({ ...game, communityCards: community, deck });
}

// =============================================================================
// CARD COMPONENT
// =============================================================================

function CardDisplay({
  card,
  faceDown = false,
  small = false,
  highlighted = false,
  delay = 0,
}: {
  card: Card | null;
  faceDown?: boolean;
  small?: boolean;
  highlighted?: boolean;
  delay?: number;
}) {
  if (!card) return null;

  const sizeClasses = small
    ? 'w-10 h-14 sm:w-14 sm:h-20 text-xs sm:text-sm'
    : 'w-14 h-20 sm:w-16 sm:h-[5.5rem] text-sm sm:text-base';

  if (faceDown) {
    return (
      <motion.div
        initial={{ opacity: 0, rotateY: 180, scale: 0.8 }}
        animate={{ opacity: 1, rotateY: 0, scale: 1 }}
        transition={{ duration: 0.4, delay }}
        className={`${sizeClasses} rounded-lg border-2 border-zinc-300 bg-gradient-to-br from-zinc-700 to-zinc-900 shadow-lg flex items-center justify-center flex-shrink-0`}
      >
        <div className="w-[70%] h-[75%] rounded border border-zinc-500 bg-zinc-800 flex items-center justify-center">
          <span className="text-zinc-400 text-[8px] sm:text-xs font-bold">S.</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, rotateY: 180, scale: 0.8 }}
      animate={{ opacity: 1, rotateY: 0, scale: 1 }}
      transition={{ duration: 0.4, delay }}
      className={`${sizeClasses} rounded-lg border-2 ${
        highlighted ? 'border-amber-400 shadow-amber-400/30 shadow-lg' : 'border-zinc-200 shadow-md'
      } bg-white flex flex-col items-center justify-center select-none relative overflow-hidden flex-shrink-0`}
    >
      <span className={`font-black ${SUIT_COLORS[card.suit]} leading-none`}>
        {RANK_DISPLAY[card.rank]}
      </span>
      <span className={`${SUIT_COLORS[card.suit]} ${small ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'} leading-none mt-0.5`}>
        {SUIT_SYMBOLS[card.suit]}
      </span>
      <span className={`absolute top-0.5 left-1 text-[6px] sm:text-[8px] font-bold ${SUIT_COLORS[card.suit]}`}>
        {RANK_DISPLAY[card.rank]}{SUIT_SYMBOLS[card.suit]}
      </span>
    </motion.div>
  );
}

// =============================================================================
// OPPONENT SEAT COMPONENT
// =============================================================================

function OpponentSeat({
  player,
  playerIndex,
  showCards,
  isCurrentTurn,
  isThinking,
}: {
  player: Player;
  playerIndex: number;
  showCards: boolean;
  isCurrentTurn: boolean;
  isThinking: boolean;
}) {
  if (player.eliminated) {
    return (
      <div className="flex flex-col items-center opacity-30">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-zinc-700 flex items-center justify-center border border-zinc-600">
          <X size={14} className="text-zinc-500" />
        </div>
        <span className="text-[10px] text-zinc-500 mt-1 font-medium">{player.name}</span>
        <span className="text-[9px] text-zinc-600">Out</span>
      </div>
    );
  }

  const avatarIdx = player.seatIndex - 1;
  const avatar = COMPUTER_AVATARS[avatarIdx] || '🤖';

  return (
    <div className={`flex flex-col items-center relative ${player.folded ? 'opacity-40' : ''}`}>
      {/* Thinking indicator */}
      {isThinking && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute -top-5 left-1/2 -translate-x-1/2 z-10"
        >
          <div className="bg-black/60 text-white text-[9px] font-bold rounded-full px-2 py-0.5 flex items-center gap-1 whitespace-nowrap">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
              <RotateCcw size={8} />
            </motion.div>
            Thinking
          </div>
        </motion.div>
      )}

      {/* Avatar */}
      <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-zinc-800 flex items-center justify-center border-2 transition-colors duration-300 ${
        isCurrentTurn ? 'border-amber-400' : 'border-zinc-600'
      }`}>
        <span className="text-xs sm:text-sm">{avatar}</span>
      </div>

      {/* Name & dealer badge */}
      <div className="flex items-center gap-1 mt-1">
        <span className="text-[10px] sm:text-xs text-emerald-100 font-bold">{player.name}</span>
        {player.isDealer && (
          <span className="text-[7px] sm:text-[8px] font-black uppercase tracking-widest bg-amber-400 text-amber-900 px-1 py-0 rounded-full leading-tight">D</span>
        )}
      </div>

      {/* Chips */}
      <div className="flex items-center gap-0.5 bg-black/20 rounded-full px-2 py-0.5 mt-0.5">
        <Coins size={9} className="text-amber-400" />
        <span className="text-[10px] sm:text-xs font-bold text-emerald-100 tabular-nums">{player.chips.toLocaleString()}</span>
      </div>

      {/* Cards */}
      <div className="flex gap-0.5 sm:gap-1 mt-1.5">
        {player.hand.map((card, i) => (
          <CardDisplay
            key={i}
            card={card}
            faceDown={!showCards}
            small
            delay={i * 0.1}
          />
        ))}
      </div>

      {/* Current bet */}
      {player.currentBet > 0 && !player.folded && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-1"
        >
          <div className="flex items-center gap-0.5 bg-amber-400 text-amber-900 rounded-full px-1.5 py-0 text-[10px] font-bold shadow">
            <Coins size={8} />
            {player.currentBet}
          </div>
        </motion.div>
      )}

      {/* Status badges */}
      {player.isAllIn && !player.folded && (
        <span className="text-[8px] font-black uppercase tracking-widest text-amber-300 mt-0.5">All In</span>
      )}
      {player.folded && !player.eliminated && (
        <span className="text-[8px] font-black uppercase tracking-widest text-zinc-400 mt-0.5">Folded</span>
      )}
    </div>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function PokerPage() {
  const [phase, setPhase] = useState<GamePhase>('menu');
  const [numOpponents, setNumOpponents] = useState(1);
  const [game, setGame] = useState<GameState | null>(null);
  const [stats, setStats] = useState<Stats>({
    handsPlayed: 0, handsWon: 0, biggestPot: 0, bestHand: 'None',
  });
  const [raiseSliderValue, setRaiseSliderValue] = useState(BIG_BLIND);
  const [showRaiseControls, setShowRaiseControls] = useState(false);
  const [actionLog, setActionLog] = useState<string[]>([]);
  const [thinkingPlayerIndex, setThinkingPlayerIndex] = useState<number | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const computerTurnRef = useRef(false);

  // Scroll action log
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [actionLog]);

  const addLog = useCallback((msg: string) => {
    setActionLog(prev => [...prev.slice(-80), msg]);
  }, []);

  // Start a new game
  const startGame = useCallback(() => {
    const players = createPlayers(numOpponents);
    const newGame = startNewHand(players, players.length - 1, 1);
    setGame(newGame);
    setPhase('playing');
    setActionLog([]);
    setStats({ handsPlayed: 0, handsWon: 0, biggestPot: 0, bestHand: 'None' });
    addLog(`--- Hand #1 ---`);
    addLog(`Blinds: ${SMALL_BLIND}/${BIG_BLIND} | ${numOpponents + 1} players`);
  }, [addLog, numOpponents]);

  // Deal next hand
  const dealNextHand = useCallback(() => {
    if (!game) return;

    // Mark players with 0 chips as eliminated
    const updatedPlayers = game.players.map(p => ({
      ...p,
      folded: false,
      isAllIn: false,
      currentBet: 0,
      hand: [],
      eliminated: p.eliminated || p.chips <= 0,
    }));

    const nonEliminated = updatedPlayers.filter(p => !p.eliminated);

    // If only human left (or human is eliminated), game over
    if (nonEliminated.length <= 1 || updatedPlayers[0].eliminated) {
      setPhase('game_over');
      return;
    }

    const newGame = startNewHand(updatedPlayers, game.dealerIndex, game.roundNumber + 1);
    setGame(newGame);
    setPhase('playing');
    setShowRaiseControls(false);
    addLog(`--- Hand #${newGame.roundNumber} ---`);
    addLog(`Blinds: ${SMALL_BLIND}/${BIG_BLIND} | ${nonEliminated.length} players`);
  }, [game, addLog]);

  // Process a single computer turn
  const processComputerTurn = useCallback((currentGame: GameState) => {
    const idx = currentGame.currentPlayerIndex;
    if (currentGame.handOver || currentGame.players[idx].isHuman) return;
    if (currentGame.players[idx].folded || currentGame.players[idx].eliminated || currentGame.players[idx].isAllIn) return;

    computerTurnRef.current = true;
    setThinkingPlayerIndex(idx);

    setTimeout(() => {
      const { action, raiseAmount } = getComputerAction(currentGame, idx);
      const newGame = applyPlayerAction(currentGame, idx, action, raiseAmount);

      if (newGame.lastAction) addLog(newGame.lastAction);
      setGame(newGame);
      setThinkingPlayerIndex(null);
      computerTurnRef.current = false;

      if (newGame.handOver) {
        setStats(prev => {
          const newStats = { ...prev, handsPlayed: prev.handsPlayed + 1 };
          newStats.biggestPot = Math.max(prev.biggestPot, currentGame.pot);
          if (newGame.winners.includes(0)) {
            newStats.handsWon = prev.handsWon + 1;
            if (newGame.winnerHandName && newGame.winnerHandName !== 'Fold') {
              const idx2 = HAND_NAMES.indexOf(newGame.winnerHandName);
              const bestIdx = HAND_NAMES.indexOf(prev.bestHand);
              if (idx2 > bestIdx) newStats.bestHand = newGame.winnerHandName;
            }
          }
          return newStats;
        });
        setPhase('round_result');
      }
    }, 500 + Math.random() * 600);
  }, [addLog]);

  // Trigger computer turns
  useEffect(() => {
    if (!game || phase !== 'playing' || game.handOver || computerTurnRef.current) return;
    const currentPlayer = game.players[game.currentPlayerIndex];
    if (!currentPlayer.isHuman && !currentPlayer.folded && !currentPlayer.eliminated && !currentPlayer.isAllIn) {
      processComputerTurn(game);
    }
  }, [game, phase, processComputerTurn]);

  // Player action handler
  const handlePlayerAction = useCallback((action: PlayerAction, raiseAmount?: number) => {
    if (!game || game.currentPlayerIndex !== 0 || game.handOver) return;

    setShowRaiseControls(false);
    const newGame = applyPlayerAction(game, 0, action, raiseAmount);
    if (newGame.lastAction) addLog(newGame.lastAction);
    setGame(newGame);

    if (newGame.handOver) {
      setStats(prev => {
        const newStats = { ...prev, handsPlayed: prev.handsPlayed + 1 };
        newStats.biggestPot = Math.max(prev.biggestPot, game.pot);
        if (newGame.winners.includes(0)) {
          newStats.handsWon = prev.handsWon + 1;
          if (newGame.winnerHandName && newGame.winnerHandName !== 'Fold') {
            const idx = HAND_NAMES.indexOf(newGame.winnerHandName);
            const bestIdx = HAND_NAMES.indexOf(prev.bestHand);
            if (idx > bestIdx) newStats.bestHand = newGame.winnerHandName;
          }
        }
        return newStats;
      });
      setPhase('round_result');
    }
  }, [game, addLog]);

  // Available actions
  const getAvailableActions = useCallback((): PlayerAction[] => {
    if (!game || game.currentPlayerIndex !== 0 || game.handOver) return [];
    const player = game.players[0];
    const maxBet = highestBet(game.players);
    const toCall = maxBet - player.currentBet;
    const actions: PlayerAction[] = [];

    if (toCall === 0) {
      actions.push('check');
    } else {
      actions.push('fold');
      if (player.chips >= toCall) actions.push('call');
    }
    if (player.chips > toCall + game.bigBlind) actions.push('raise');
    if (player.chips > 0) actions.push('all_in');
    return actions;
  }, [game]);

  const callAmount = game ? highestBet(game.players) - game.players[0].currentBet : 0;

  // =========================================================================
  // RENDER: MENU
  // =========================================================================

  if (phase === 'menu') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-lg mx-auto text-center"
        >
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-zinc-900 mb-6">
              <span className="text-4xl">🃏</span>
            </div>
            <h1 className="text-4xl font-black tracking-tight text-zinc-900 mb-3">
              Texas Hold&apos;em
            </h1>
            <p className="text-zinc-500 text-lg">
              Play poker against computer opponents. Start with {STARTING_CHIPS.toLocaleString()} chips and be the last one standing.
            </p>
          </div>

          {/* Opponent selector */}
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-6">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Number of Opponents</h2>
            <div className="flex items-center justify-center gap-2">
              {Array.from({ length: MAX_OPPONENTS - MIN_OPPONENTS + 1 }, (_, i) => i + MIN_OPPONENTS).map(n => (
                <motion.button
                  key={n}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setNumOpponents(n)}
                  className={`w-12 h-12 rounded-xl font-black text-lg transition-all duration-200 border-2 ${
                    numOpponents === n
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  {n}
                </motion.button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-center gap-2 text-sm text-zinc-500">
              <Users size={14} />
              <span>{numOpponents + 1} players at the table</span>
            </div>
            {/* Preview of opponents */}
            <div className="mt-4 flex justify-center gap-3">
              {Array.from({ length: numOpponents }, (_, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-9 h-9 rounded-full bg-zinc-100 flex items-center justify-center border border-zinc-200 text-sm">
                    {COMPUTER_AVATARS[i]}
                  </div>
                  <span className="text-[10px] font-bold text-zinc-400">{COMPUTER_NAMES[i]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-8 text-left">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">How to Play</h2>
            <ul className="space-y-3 text-sm text-zinc-600">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">1</span>
                <span>Each player receives two private cards. Five community cards are dealt face-up.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">2</span>
                <span>Make the best 5-card hand from any combination of your cards and community cards.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">3</span>
                <span>Bet strategically across four rounds: preflop, flop, turn, and river.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">4</span>
                <span>Win by having the best hand at showdown or by making all opponents fold.</span>
              </li>
            </ul>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={startGame}
            className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-4 px-8 rounded-full transition-colors duration-200 text-lg"
          >
            Deal Me In
          </motion.button>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: GAME OVER
  // =========================================================================

  if (phase === 'game_over' || !game) {
    const playerWon = game ? game.players[0].chips > 0 : false;

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-lg mx-auto text-center"
        >
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-zinc-900 mb-6">
              {playerWon ? (
                <Crown size={40} className="text-amber-400" />
              ) : (
                <Skull size={40} className="text-zinc-400" />
              )}
            </div>
            <h1 className="text-4xl font-black tracking-tight text-zinc-900 mb-3">
              {playerWon ? 'You Win!' : 'Busted!'}
            </h1>
            <p className="text-zinc-500 text-lg">
              {playerWon
                ? 'You knocked out all opponents. Well played!'
                : 'You ran out of chips. Better luck next time!'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-8">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Session Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-black text-zinc-900">{stats.handsPlayed}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Hands Played</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black text-zinc-900">{stats.handsWon}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Hands Won</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black text-zinc-900">{stats.biggestPot.toLocaleString()}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Biggest Pot</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black text-zinc-900">{stats.bestHand}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Best Hand</div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setPhase('menu'); setGame(null); }}
              className="flex-1 bg-zinc-200 hover:bg-zinc-300 text-zinc-700 font-bold py-3 px-6 rounded-full transition-colors duration-200"
            >
              Main Menu
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={startGame}
              className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3 px-6 rounded-full transition-colors duration-200"
            >
              Play Again
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: PLAYING / ROUND RESULT
  // =========================================================================

  const availableActions = getAvailableActions();
  const isPlayerTurn = game.currentPlayerIndex === 0 && !game.handOver && !game.players[0].folded && !game.players[0].isAllIn;

  // Separate opponents from human player
  const opponents = game.players.filter(p => !p.isHuman);
  const humanPlayer = game.players[0];

  // Check if the round result should show a game-over transition
  const someoneIsBusted = game.handOver && game.players.some(p => p.chips <= 0 && !p.eliminated);
  const nonEliminatedCount = game.players.filter(p => !p.eliminated && p.chips > 0).length;
  const isLastHand = nonEliminatedCount <= 1 || (humanPlayer.chips <= 0);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🃏</span>
          <div>
            <h1 className="text-lg font-black tracking-tight text-zinc-900 leading-none">Texas Hold&apos;em</h1>
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Hand #{game.roundNumber}</span>
          </div>
        </div>
        <button
          onClick={() => { setPhase('menu'); setGame(null); }}
          className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors duration-200 font-medium"
        >
          Quit
        </button>
      </div>

      {/* Table Area */}
      <div className="bg-gradient-to-b from-emerald-800 to-emerald-900 rounded-2xl border border-emerald-700 shadow-2xl p-4 sm:p-6 mb-4 relative overflow-hidden">
        {/* Subtle felt texture effect */}
        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle_at_50%_50%,white_1px,transparent_1px)] bg-[length:20px_20px]" />

        {/* Opponents area */}
        <div className="relative mb-4">
          <div className={`flex justify-center gap-4 sm:gap-6 ${opponents.length > 3 ? 'gap-2 sm:gap-4' : ''}`}>
            {opponents.map((opp, i) => {
              const realIndex = i + 1; // opponent indices start at 1
              return (
                <OpponentSeat
                  key={opp.name}
                  player={opp}
                  playerIndex={realIndex}
                  showCards={game.showComputerCards && !opp.folded && !opp.eliminated}
                  isCurrentTurn={game.currentPlayerIndex === realIndex && !game.handOver}
                  isThinking={thinkingPlayerIndex === realIndex}
                />
              );
            })}
          </div>
        </div>

        {/* Pot */}
        <div className="flex justify-center my-3">
          <AnimatePresence mode="wait">
            {game.pot > 0 && (
              <motion.div
                key={game.pot}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-2 bg-black/30 rounded-full px-4 py-2 border border-emerald-600/30"
              >
                <Coins size={16} className="text-amber-400" />
                <span className="text-lg font-black text-white tabular-nums">{game.pot.toLocaleString()}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">Pot</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Community cards */}
        <div className="flex justify-center gap-1.5 sm:gap-2 my-4 min-h-20 sm:min-h-[5.5rem] items-center">
          {game.communityCards.length === 0 ? (
            <div className="text-emerald-600 text-sm font-medium">
              {game.bettingRound === 'preflop' ? 'Pre-flop' : ''}
            </div>
          ) : (
            game.communityCards.map((card, i) => (
              <CardDisplay key={`${card.suit}-${card.rank}`} card={card} delay={i * 0.15} />
            ))
          )}
        </div>

        {/* Player (human) area */}
        <div className="relative mt-4">
          {/* Player's current bet */}
          {humanPlayer.currentBet > 0 && !game.handOver && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -top-2 left-1/2 -translate-x-1/2 z-[5]"
            >
              <div className="flex items-center gap-1 bg-amber-400 text-amber-900 rounded-full px-2 py-0.5 text-xs font-bold shadow">
                <Coins size={10} />
                {humanPlayer.currentBet}
              </div>
            </motion.div>
          )}

          <div className="flex justify-center gap-2 mb-3">
            {humanPlayer.hand.map((card, i) => (
              <CardDisplay key={i} card={card} delay={i * 0.1 + 0.2} />
            ))}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-zinc-100 flex items-center justify-center border-2 transition-colors duration-300 ${
                game.currentPlayerIndex === 0 && !game.handOver ? 'border-amber-400' : 'border-zinc-300'
              }`}>
                <span className="text-xs sm:text-sm">👤</span>
              </div>
              <div>
                <span className="text-sm font-bold text-emerald-100">You</span>
                {humanPlayer.isDealer && (
                  <span className="ml-2 text-[8px] sm:text-[9px] font-black uppercase tracking-widest bg-amber-400 text-amber-900 px-1.5 py-0.5 rounded-full">D</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 bg-black/20 rounded-full px-3 py-1">
              <Coins size={12} className="text-amber-400" />
              <span className="text-sm font-bold text-emerald-100 tabular-nums">{humanPlayer.chips.toLocaleString()}</span>
            </div>
          </div>

          {/* All-in / folded badge */}
          {humanPlayer.isAllIn && !humanPlayer.folded && (
            <div className="text-center mt-1">
              <span className="text-[9px] font-black uppercase tracking-widest text-amber-300">All In</span>
            </div>
          )}
        </div>

        {/* Round result overlay */}
        <AnimatePresence>
          {phase === 'round_result' && game.handOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-2xl flex items-center justify-center z-10"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="bg-white rounded-2xl p-5 sm:p-8 shadow-2xl border border-zinc-100 max-w-md w-full mx-4 text-center max-h-[80vh] overflow-y-auto"
              >
                {/* Winner display */}
                {game.winners.length === 0 ? null : game.winners.includes(0) ? (
                  <>
                    <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3">
                      <Trophy size={28} className="text-emerald-600" />
                    </div>
                    <h3 className="text-xl font-black text-zinc-900 mb-1">
                      {game.winners.length > 1 ? 'Split Pot!' : 'You Win!'}
                    </h3>
                  </>
                ) : (
                  <>
                    <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
                      <X size={28} className="text-red-500" />
                    </div>
                    <h3 className="text-xl font-black text-zinc-900 mb-1">
                      {game.winners.length === 1
                        ? `${game.players[game.winners[0]].name} Wins`
                        : 'Split Pot'}
                    </h3>
                  </>
                )}

                <p className="text-sm text-zinc-500 mb-3">
                  {game.winnerHandName === 'Fold'
                    ? game.winners.includes(0)
                      ? 'All opponents folded'
                      : 'You folded'
                    : game.winnerHandName}
                </p>

                {/* Show final hands if showdown */}
                {game.showComputerCards && game.winnerHandName !== 'Fold' && (
                  <div className="mt-2 mb-3">
                    <div className="flex flex-wrap justify-center gap-3">
                      {/* Human hand */}
                      {!humanPlayer.folded && (
                        <div>
                          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">You</div>
                          <div className="flex gap-0.5 justify-center">
                            {humanPlayer.hand.map((card, i) => (
                              <CardDisplay key={i} card={card} small delay={0} />
                            ))}
                          </div>
                        </div>
                      )}
                      {/* Opponent hands */}
                      {opponents.filter(o => !o.folded && !o.eliminated).map(opp => (
                        <div key={opp.name}>
                          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">{opp.name}</div>
                          <div className="flex gap-0.5 justify-center">
                            {opp.hand.map((card, i) => (
                              <CardDisplay key={i} card={card} small delay={0} />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Chip standings */}
                <div className="mt-3 mb-4">
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Chip Standings</div>
                  <div className="flex flex-wrap justify-center gap-3 text-sm text-zinc-600">
                    {game.players.filter(p => !p.eliminated || p.chips > 0).map(p => (
                      <div key={p.name} className="text-center">
                        <div className={`font-bold tabular-nums ${p.chips <= 0 ? 'text-red-400' : ''}`}>
                          {p.chips.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">{p.name}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Eliminated notice */}
                {someoneIsBusted && (
                  <div className="mb-3">
                    {game.players.filter(p => p.chips <= 0 && !p.eliminated).map(p => (
                      <p key={p.name} className="text-xs text-red-400 font-bold">
                        {p.name} has been eliminated!
                      </p>
                    ))}
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={dealNextHand}
                  className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3 px-6 rounded-full transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  {isLastHand ? (
                    <>See Results <ChevronRight size={16} /></>
                  ) : (
                    <>Next Hand <ChevronRight size={16} /></>
                  )}
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Action Buttons */}
      <div className="bg-white rounded-xl border border-zinc-200 p-4 mb-4">
        {/* Betting round indicator */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {(['preflop', 'flop', 'turn', 'river'] as BettingRound[]).map((round, i) => (
              <div key={round} className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                  game.bettingRound === round
                    ? 'bg-emerald-500'
                    : ['preflop', 'flop', 'turn', 'river'].indexOf(game.bettingRound) > i
                      ? 'bg-zinc-400'
                      : 'bg-zinc-200'
                }`} />
                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                  game.bettingRound === round ? 'text-emerald-600' : 'text-zinc-300'
                }`}>
                  {round}
                </span>
                {i < 3 && <span className="text-zinc-200 mx-1">-</span>}
              </div>
            ))}
          </div>
          {game.lastAction && (
            <span className="text-xs text-zinc-400 font-medium truncate ml-2">{game.lastAction}</span>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2">
          {isPlayerTurn ? (
            <>
              {availableActions.includes('fold') && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handlePlayerAction('fold')}
                  className="flex-1 min-w-[80px] bg-zinc-100 hover:bg-red-50 hover:text-red-600 text-zinc-600 font-bold py-3 px-4 rounded-xl transition-colors duration-200 text-sm border border-zinc-200 hover:border-red-200"
                >
                  Fold
                </motion.button>
              )}
              {availableActions.includes('check') && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handlePlayerAction('check')}
                  className="flex-1 min-w-[80px] bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold py-3 px-4 rounded-xl transition-colors duration-200 text-sm border border-zinc-200"
                >
                  Check
                </motion.button>
              )}
              {availableActions.includes('call') && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handlePlayerAction('call')}
                  className="flex-1 min-w-[80px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl transition-colors duration-200 text-sm"
                >
                  Call {callAmount > 0 ? callAmount : ''}
                </motion.button>
              )}
              {availableActions.includes('raise') && !showRaiseControls && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setShowRaiseControls(true);
                    setRaiseSliderValue(game.bigBlind);
                  }}
                  className="flex-1 min-w-[80px] bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3 px-4 rounded-xl transition-colors duration-200 text-sm"
                >
                  Raise
                </motion.button>
              )}
              {availableActions.includes('all_in') && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handlePlayerAction('all_in')}
                  className="flex-1 min-w-[80px] bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 px-4 rounded-xl transition-colors duration-200 text-sm"
                >
                  All In
                </motion.button>
              )}
            </>
          ) : (
            <div className="w-full text-center py-3 text-sm text-zinc-400 font-medium">
              {game.handOver
                ? 'Hand complete'
                : humanPlayer.folded
                  ? 'You folded this hand'
                  : humanPlayer.isAllIn
                    ? 'You are all-in — waiting for others...'
                    : 'Waiting for opponents...'}
            </div>
          )}
        </div>

        {/* Raise controls */}
        <AnimatePresence>
          {showRaiseControls && isPlayerTurn && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 pt-3 border-t border-zinc-100">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-sm font-bold text-zinc-700 tabular-nums w-20">
                    Raise: {raiseSliderValue}
                  </span>
                  <input
                    type="range"
                    min={game.bigBlind}
                    max={Math.max(game.bigBlind, humanPlayer.chips - callAmount)}
                    step={game.bigBlind}
                    value={raiseSliderValue}
                    onChange={(e) => setRaiseSliderValue(Number(e.target.value))}
                    className="flex-1 accent-zinc-900"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setRaiseSliderValue(Math.max(game.bigBlind, Math.floor(game.pot * 0.5)))}
                    className="text-xs bg-zinc-100 hover:bg-zinc-200 text-zinc-600 font-bold px-3 py-1.5 rounded-lg transition-colors duration-200"
                  >
                    1/2 Pot
                  </button>
                  <button
                    onClick={() => setRaiseSliderValue(Math.max(game.bigBlind, game.pot))}
                    className="text-xs bg-zinc-100 hover:bg-zinc-200 text-zinc-600 font-bold px-3 py-1.5 rounded-lg transition-colors duration-200"
                  >
                    Pot
                  </button>
                  <button
                    onClick={() => setRaiseSliderValue(Math.max(game.bigBlind, game.pot * 2))}
                    className="text-xs bg-zinc-100 hover:bg-zinc-200 text-zinc-600 font-bold px-3 py-1.5 rounded-lg transition-colors duration-200"
                  >
                    2x Pot
                  </button>
                  <div className="flex-1" />
                  <button
                    onClick={() => setShowRaiseControls(false)}
                    className="text-xs text-zinc-400 hover:text-zinc-600 font-medium px-3 py-1.5 transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handlePlayerAction('raise', raiseSliderValue)}
                    className="text-xs bg-zinc-900 hover:bg-zinc-800 text-white font-bold px-4 py-1.5 rounded-lg transition-colors duration-200"
                  >
                    Raise {raiseSliderValue}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Action Log */}
      <div className="bg-white rounded-xl border border-zinc-200 p-4">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Action Log</h3>
        <div ref={logRef} className="max-h-28 overflow-y-auto space-y-0.5">
          {actionLog.length === 0 ? (
            <p className="text-xs text-zinc-300">No actions yet</p>
          ) : (
            actionLog.map((msg, i) => (
              <p key={i} className={`text-xs font-medium ${
                msg.startsWith('---') ? 'text-zinc-400 font-bold mt-1' : 'text-zinc-500'
              }`}>
                {msg}
              </p>
            ))
          )}
        </div>
      </div>

      {/* Stats bar */}
      <div className="mt-4 flex items-center justify-center gap-6 text-center">
        <div>
          <div className="text-sm font-bold text-zinc-900 tabular-nums">{stats.handsPlayed}</div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Played</div>
        </div>
        <div className="w-px h-6 bg-zinc-200" />
        <div>
          <div className="text-sm font-bold text-zinc-900 tabular-nums">{stats.handsWon}</div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Won</div>
        </div>
        <div className="w-px h-6 bg-zinc-200" />
        <div>
          <div className="text-sm font-bold text-zinc-900 tabular-nums">{stats.biggestPot > 0 ? stats.biggestPot.toLocaleString() : '-'}</div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Biggest Pot</div>
        </div>
        <div className="w-px h-6 bg-zinc-200" />
        <div>
          <div className="text-sm font-bold text-zinc-900 tabular-nums">{stats.bestHand}</div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Best Hand</div>
        </div>
      </div>
    </div>
  );
}
