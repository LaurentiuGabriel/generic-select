// =============================================================================
// CONTRACT BRIDGE ENGINE
// =============================================================================

export type Suit = 'clubs' | 'diamonds' | 'hearts' | 'spades';
export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

export interface Card {
  suit: Suit;
  rank: Rank;
}

// Seats: North-South are partners, East-West are partners
export type Seat = 'north' | 'east' | 'south' | 'west';
export type Partnership = 'NS' | 'EW';

export type BidSuit = Suit | 'notrump';
export type BidAction = { type: 'bid'; level: number; suit: BidSuit }
  | { type: 'pass' }
  | { type: 'double' }
  | { type: 'redouble' };

export interface Contract {
  level: number;        // 1-7
  suit: BidSuit;        // trump suit or notrump
  declarer: Seat;
  doubled: boolean;
  redoubled: boolean;
}

export type GamePhase = 'bidding' | 'playing' | 'finished';

export interface Trick {
  leader: Seat;
  cards: { seat: Seat; card: Card }[];
  winner: Seat | null;
}

export interface BridgeState {
  hands: Record<Seat, Card[]>;
  dealer: Seat;
  phase: GamePhase;
  // Bidding
  bids: { seat: Seat; action: BidAction }[];
  consecutivePasses: number;
  currentBidder: Seat;
  highestBid: { level: number; suit: BidSuit; bidder: Seat } | null;
  doubled: boolean;
  redoubled: boolean;
  // Contract & play
  contract: Contract | null;
  dummy: Seat | null;
  declarer: Seat | null;
  currentPlayer: Seat;
  tricks: Trick[];
  currentTrick: Trick;
  tricksTakenNS: number;
  tricksTakenEW: number;
  // Scoring
  score: { NS: number; EW: number } | null;
  winner: Partnership | null;
}

// =============================================================================
// CONSTANTS
// =============================================================================

export const SUITS: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades'];
export const BID_SUITS: BidSuit[] = ['clubs', 'diamonds', 'hearts', 'spades', 'notrump'];
export const SEATS: Seat[] = ['north', 'east', 'south', 'west'];
export const SEAT_LABELS: Record<Seat, string> = { north: 'North', east: 'East', south: 'South', west: 'West' };

export const SUIT_SYMBOLS: Record<Suit, string> = {
  clubs: '\u2663', diamonds: '\u2666', hearts: '\u2665', spades: '\u2660',
};

export const SUIT_ORDER: Record<BidSuit, number> = {
  clubs: 0, diamonds: 1, hearts: 2, spades: 3, notrump: 4,
};

export const RANK_DISPLAY: Record<Rank, string> = {
  2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9',
  10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A',
};

export const SUIT_COLORS: Record<Suit, string> = {
  clubs: 'text-zinc-900', diamonds: 'text-orange-500', hearts: 'text-red-500', spades: 'text-zinc-900',
};

export const BID_SUIT_DISPLAY: Record<BidSuit, string> = {
  clubs: '\u2663', diamonds: '\u2666', hearts: '\u2665', spades: '\u2660', notrump: 'NT',
};

// =============================================================================
// DECK & DEALING
// =============================================================================

function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (let r = 2; r <= 14; r++) {
      deck.push({ suit, rank: r as Rank });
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

function sortHand(hand: Card[]): Card[] {
  const suitOrder: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
  return [...hand].sort((a, b) => {
    const si = suitOrder.indexOf(a.suit) - suitOrder.indexOf(b.suit);
    if (si !== 0) return si;
    return b.rank - a.rank;
  });
}

function deal(): Record<Seat, Card[]> {
  const deck = shuffleDeck(createDeck());
  return {
    north: sortHand(deck.slice(0, 13)),
    east: sortHand(deck.slice(13, 26)),
    south: sortHand(deck.slice(26, 39)),
    west: sortHand(deck.slice(39, 52)),
  };
}

// =============================================================================
// HELPERS
// =============================================================================

export function nextSeat(seat: Seat): Seat {
  const idx = SEATS.indexOf(seat);
  return SEATS[(idx + 1) % 4];
}

export function partnerOf(seat: Seat): Seat {
  const map: Record<Seat, Seat> = { north: 'south', south: 'north', east: 'west', west: 'east' };
  return map[seat];
}

export function partnershipOf(seat: Seat): Partnership {
  return (seat === 'north' || seat === 'south') ? 'NS' : 'EW';
}

function bidValue(level: number, suit: BidSuit): number {
  return level * 5 + SUIT_ORDER[suit];
}

export function isHigherBid(a: { level: number; suit: BidSuit }, b: { level: number; suit: BidSuit } | null): boolean {
  if (!b) return true;
  return bidValue(a.level, a.suit) > bidValue(b.level, b.suit);
}

// =============================================================================
// GAME CREATION
// =============================================================================

export function createGame(): BridgeState {
  const hands = deal();
  const dealer: Seat = 'south'; // player is always south, south deals first
  return {
    hands,
    dealer,
    phase: 'bidding',
    bids: [],
    consecutivePasses: 0,
    currentBidder: dealer,
    highestBid: null,
    doubled: false,
    redoubled: false,
    contract: null,
    dummy: null,
    declarer: null,
    currentPlayer: dealer,
    tricks: [],
    currentTrick: { leader: dealer, cards: [], winner: null },
    tricksTakenNS: 0,
    tricksTakenEW: 0,
    score: null,
    winner: null,
  };
}

// =============================================================================
// BIDDING
// =============================================================================

export function getValidBids(state: BridgeState): BidAction[] {
  if (state.phase !== 'bidding') return [];
  const actions: BidAction[] = [{ type: 'pass' }];

  // Regular bids higher than current highest
  for (let level = 1; level <= 7; level++) {
    for (const suit of BID_SUITS) {
      if (isHigherBid({ level, suit }, state.highestBid)) {
        actions.push({ type: 'bid', level, suit });
      }
    }
  }

  // Double: only if opponent made the last non-pass bid and not already doubled
  if (state.highestBid && !state.doubled) {
    const lastBidPartnership = partnershipOf(state.highestBid.bidder);
    const currentPartnership = partnershipOf(state.currentBidder);
    if (lastBidPartnership !== currentPartnership) {
      actions.push({ type: 'double' });
    }
  }

  // Redouble: only if opponents doubled our bid
  if (state.highestBid && state.doubled && !state.redoubled) {
    const lastBidPartnership = partnershipOf(state.highestBid.bidder);
    const currentPartnership = partnershipOf(state.currentBidder);
    if (lastBidPartnership === currentPartnership) {
      actions.push({ type: 'redouble' });
    }
  }

  return actions;
}

export function applyBid(state: BridgeState, action: BidAction): BridgeState {
  const newState = { ...state, bids: [...state.bids, { seat: state.currentBidder, action }] };

  if (action.type === 'pass') {
    newState.consecutivePasses = state.consecutivePasses + 1;

    // 4 passes at the start = no bid, redeal
    if (newState.bids.length === 4 && newState.consecutivePasses === 4) {
      return createGame(); // redeal
    }

    // 3 consecutive passes after a bid = bidding is over
    if (newState.consecutivePasses >= 3 && state.highestBid) {
      return finalizeBidding(newState);
    }
  } else {
    newState.consecutivePasses = 0;

    if (action.type === 'bid') {
      newState.highestBid = { level: action.level, suit: action.suit, bidder: state.currentBidder };
      newState.doubled = false;
      newState.redoubled = false;
    } else if (action.type === 'double') {
      newState.doubled = true;
      newState.redoubled = false;
    } else if (action.type === 'redouble') {
      newState.redoubled = true;
    }
  }

  newState.currentBidder = nextSeat(state.currentBidder);
  return newState;
}

function finalizeBidding(state: BridgeState): BridgeState {
  const hb = state.highestBid!;
  const declarerSeat = findDeclarer(state, hb.suit, hb.bidder);
  const dummySeat = partnerOf(declarerSeat);
  const leader = nextSeat(declarerSeat);

  return {
    ...state,
    phase: 'playing',
    contract: {
      level: hb.level,
      suit: hb.suit,
      declarer: declarerSeat,
      doubled: state.doubled,
      redoubled: state.redoubled,
    },
    declarer: declarerSeat,
    dummy: dummySeat,
    currentPlayer: leader,
    currentTrick: { leader, cards: [], winner: null },
  };
}

/** Find the declarer: first player of the declaring partnership to bid the contract strain */
function findDeclarer(state: BridgeState, suit: BidSuit, lastBidder: Seat): Seat {
  const partnership = partnershipOf(lastBidder);
  for (const bid of state.bids) {
    if (bid.action.type === 'bid' && bid.action.suit === suit && partnershipOf(bid.seat) === partnership) {
      return bid.seat;
    }
  }
  return lastBidder;
}

// =============================================================================
// CARD PLAY
// =============================================================================

export function getPlayableCards(state: BridgeState, seat: Seat): Card[] {
  if (state.phase !== 'playing' || state.currentPlayer !== seat) return [];

  const hand = state.hands[seat];
  if (state.currentTrick.cards.length === 0) return hand; // leader can play anything

  const ledSuit = state.currentTrick.cards[0].card.suit;
  const suitCards = hand.filter(c => c.suit === ledSuit);
  return suitCards.length > 0 ? suitCards : hand; // must follow suit if possible
}

export function playCard(state: BridgeState, seat: Seat, card: Card): BridgeState {
  // Remove card from hand
  const newHands: Record<Seat, Card[]> = {
    north: [...state.hands.north],
    east: [...state.hands.east],
    south: [...state.hands.south],
    west: [...state.hands.west],
  };
  newHands[seat] = newHands[seat].filter(c => !(c.suit === card.suit && c.rank === card.rank));

  const newTrickCards = [...state.currentTrick.cards, { seat, card }];
  let newState: BridgeState = {
    ...state,
    hands: newHands,
    currentTrick: { ...state.currentTrick, cards: newTrickCards },
  };

  // If trick is complete (4 cards played)
  if (newTrickCards.length === 4) {
    const winner = determineTrickWinner(newTrickCards, state.contract!.suit);
    const completedTrick: Trick = { leader: state.currentTrick.leader, cards: newTrickCards, winner };

    const newTricksNS = state.tricksTakenNS + (partnershipOf(winner) === 'NS' ? 1 : 0);
    const newTricksEW = state.tricksTakenEW + (partnershipOf(winner) === 'EW' ? 1 : 0);

    newState = {
      ...newState,
      tricks: [...state.tricks, completedTrick],
      currentTrick: { leader: winner, cards: [], winner: null },
      tricksTakenNS: newTricksNS,
      tricksTakenEW: newTricksEW,
      currentPlayer: winner,
    };

    // Check if all 13 tricks played
    if (newState.tricks.length === 13) {
      return finalizePlay(newState);
    }
  } else {
    newState.currentPlayer = nextSeat(seat);
  }

  return newState;
}

function determineTrickWinner(cards: { seat: Seat; card: Card }[], trumpSuit: BidSuit): Seat {
  const ledSuit = cards[0].card.suit;
  let winner = cards[0];

  for (let i = 1; i < cards.length; i++) {
    const candidate = cards[i];
    if (isCardHigher(candidate.card, winner.card, ledSuit, trumpSuit)) {
      winner = candidate;
    }
  }

  return winner.seat;
}

function isCardHigher(candidate: Card, current: Card, ledSuit: Suit, trumpSuit: BidSuit): boolean {
  const isTrumpGame = trumpSuit !== 'notrump';

  // Trump beats non-trump
  if (isTrumpGame) {
    const candIsTrump = candidate.suit === trumpSuit;
    const currIsTrump = current.suit === trumpSuit;
    if (candIsTrump && !currIsTrump) return true;
    if (!candIsTrump && currIsTrump) return false;
    if (candIsTrump && currIsTrump) return candidate.rank > current.rank;
  }

  // Same suit: higher rank wins
  if (candidate.suit === current.suit) return candidate.rank > current.rank;

  // Off-suit that isn't trump loses to led suit
  if (current.suit === ledSuit && candidate.suit !== ledSuit) return false;
  if (candidate.suit === ledSuit && current.suit !== ledSuit) return true;

  return false;
}

// =============================================================================
// SCORING (Rubber bridge simplified)
// =============================================================================

function finalizePlay(state: BridgeState): BridgeState {
  const contract = state.contract!;
  const declarerPartnership = partnershipOf(contract.declarer);
  const tricksTaken = declarerPartnership === 'NS' ? state.tricksTakenNS : state.tricksTakenEW;
  const required = contract.level + 6;
  const over = tricksTaken - required;

  let declarerScore = 0;
  let defenderScore = 0;

  if (over >= 0) {
    // Contract made
    const trickValue = getTrickValue(contract.suit);
    let contractPoints = contract.level * trickValue;
    if (contract.suit === 'notrump') contractPoints = 40 + (contract.level - 1) * 30;

    if (contract.doubled) contractPoints *= 2;
    if (contract.redoubled) contractPoints *= 4;

    declarerScore += contractPoints;

    // Overtricks
    if (over > 0) {
      if (contract.doubled) declarerScore += over * 100;
      else if (contract.redoubled) declarerScore += over * 200;
      else declarerScore += over * trickValue;
    }

    // Slam bonuses
    if (contract.level === 6) declarerScore += 500;  // small slam
    if (contract.level === 7) declarerScore += 1000; // grand slam

    // Insult bonus for making doubled/redoubled
    if (contract.doubled) declarerScore += 50;
    if (contract.redoubled) declarerScore += 100;
  } else {
    // Contract defeated
    const undertricks = Math.abs(over);
    if (contract.redoubled) {
      defenderScore += 200 + (undertricks > 1 ? (undertricks - 1) * 400 : 0);
    } else if (contract.doubled) {
      defenderScore += 100 + (undertricks > 1 ? (undertricks - 1) * 200 : 0);
    } else {
      defenderScore += undertricks * 50;
    }
  }

  const nsScore = declarerPartnership === 'NS' ? declarerScore : defenderScore;
  const ewScore = declarerPartnership === 'EW' ? declarerScore : defenderScore;

  const winner: Partnership = nsScore >= ewScore ? 'NS' : 'EW';

  return {
    ...state,
    phase: 'finished',
    score: { NS: nsScore, EW: ewScore },
    winner: nsScore === ewScore ? (declarerPartnership === 'NS' ? 'NS' : 'EW') : winner,
  };
}

function getTrickValue(suit: BidSuit): number {
  if (suit === 'clubs' || suit === 'diamonds') return 20;
  return 30; // hearts, spades, notrump base
}

// =============================================================================
// AI — Bidding
// =============================================================================

/** Count high card points (HCP) */
export function countHCP(hand: Card[]): number {
  let hcp = 0;
  for (const c of hand) {
    if (c.rank === 14) hcp += 4; // A
    else if (c.rank === 13) hcp += 3; // K
    else if (c.rank === 12) hcp += 2; // Q
    else if (c.rank === 11) hcp += 1; // J
  }
  return hcp;
}

/** Count cards per suit */
function suitDistribution(hand: Card[]): Record<Suit, number> {
  const dist: Record<Suit, number> = { clubs: 0, diamonds: 0, hearts: 0, spades: 0 };
  for (const c of hand) dist[c.suit]++;
  return dist;
}

/** Get longest suit */
function longestSuit(hand: Card[]): { suit: Suit; length: number } {
  const dist = suitDistribution(hand);
  let best: Suit = 'clubs';
  for (const s of SUITS) {
    if (dist[s] > dist[best]) best = s;
  }
  return { suit: best, length: dist[best] };
}

export function getAIBid(state: BridgeState): BidAction {
  const hand = state.hands[state.currentBidder];
  const hcp = countHCP(hand);
  const longest = longestSuit(hand);
  const dist = suitDistribution(hand);
  const validBids = getValidBids(state);

  // Can we make a higher bid?
  const canBid = validBids.some(b => b.type === 'bid');

  // Very weak hand — pass
  if (hcp < 6) return { type: 'pass' };

  // If no one has bid yet
  if (!state.highestBid) {
    // Opening bids
    if (hcp >= 12) {
      // 5+ card major
      if (dist.spades >= 5) return findValidBid(validBids, 1, 'spades') || { type: 'pass' };
      if (dist.hearts >= 5) return findValidBid(validBids, 1, 'hearts') || { type: 'pass' };
      // Balanced 15-17: 1NT
      if (hcp >= 15 && hcp <= 17 && isBalanced(dist)) {
        return findValidBid(validBids, 1, 'notrump') || { type: 'pass' };
      }
      // Minor
      if (dist.diamonds >= dist.clubs) return findValidBid(validBids, 1, 'diamonds') || { type: 'pass' };
      return findValidBid(validBids, 1, 'clubs') || { type: 'pass' };
    }
    // Weak two (6-10 HCP, 6-card suit)
    if (hcp >= 6 && hcp <= 10 && longest.length >= 6 && longest.suit !== 'clubs') {
      return findValidBid(validBids, 2, longest.suit) || { type: 'pass' };
    }
    return { type: 'pass' };
  }

  // Partner has bid — respond
  const partner = partnerOf(state.currentBidder);
  const partnerBid = state.bids.filter(b => b.seat === partner && b.action.type === 'bid').pop();

  if (partnerBid && partnerBid.action.type === 'bid') {
    // Support partner's suit
    if (partnerBid.action.suit !== 'notrump') {
      const supportCount = dist[partnerBid.action.suit as Suit] || 0;
      if (supportCount >= 3 && hcp >= 6) {
        // Raise partner
        const raiseLevel = hcp >= 13 ? partnerBid.action.level + 2 : partnerBid.action.level + 1;
        const capped = Math.min(raiseLevel, 7);
        const bid = findValidBid(validBids, capped, partnerBid.action.suit);
        if (bid) return bid;
      }
    }
    // Bid own suit
    if (hcp >= 10 && longest.length >= 5) {
      for (let lvl = 1; lvl <= 3; lvl++) {
        const bid = findValidBid(validBids, lvl, longest.suit);
        if (bid) return bid;
      }
    }
    // Bid notrump with balanced hand
    if (hcp >= 10 && isBalanced(dist)) {
      for (let lvl = 1; lvl <= 3; lvl++) {
        const bid = findValidBid(validBids, lvl, 'notrump');
        if (bid) return bid;
      }
    }
  }

  // Competitive: opponent bid, we have good hand
  const opponentBid = state.highestBid && partnershipOf(state.highestBid.bidder) !== partnershipOf(state.currentBidder);
  if (opponentBid && hcp >= 12 && canBid) {
    if (longest.length >= 5) {
      for (let lvl = 1; lvl <= 4; lvl++) {
        const bid = findValidBid(validBids, lvl, longest.suit);
        if (bid) return bid;
      }
    }
    // Double with strong hand
    if (hcp >= 14 && validBids.some(b => b.type === 'double')) {
      return { type: 'double' };
    }
  }

  return { type: 'pass' };
}

function findValidBid(validBids: BidAction[], level: number, suit: BidSuit): BidAction | null {
  return validBids.find(b => b.type === 'bid' && b.level === level && b.suit === suit) || null;
}

function isBalanced(dist: Record<Suit, number>): boolean {
  const counts = Object.values(dist).sort((a, b) => a - b);
  return counts[0] >= 2 && counts[3] <= 5;
}

// =============================================================================
// AI — Card play
// =============================================================================

export function getAIPlay(state: BridgeState, seat: Seat): Card {
  const playable = getPlayableCards(state, seat);
  if (playable.length === 1) return playable[0];

  const contract = state.contract!;
  const trump = contract.suit;
  const trick = state.currentTrick;
  const isLeading = trick.cards.length === 0;
  const partner = partnerOf(seat);
  const declarerPartnership = partnershipOf(contract.declarer);
  const isDefending = partnershipOf(seat) !== declarerPartnership;

  if (isLeading) {
    return chooseLeadCard(playable, state, seat, isDefending, trump);
  }

  const ledSuit = trick.cards[0].card.suit;
  const partnerCard = trick.cards.find(c => c.seat === partner);
  const currentWinner = getCurrentTrickWinner(trick.cards, ledSuit, trump);
  const partnerIsWinning = currentWinner?.seat === partner;
  const isLastToPlay = trick.cards.length === 3;

  // Following suit
  const suitCards = playable.filter(c => c.suit === ledSuit);

  if (suitCards.length > 0) {
    if (partnerIsWinning && isLastToPlay) {
      // Partner winning, play low
      return lowestCard(suitCards);
    }
    // Try to win the trick
    const winningCards = suitCards.filter(c => {
      if (!currentWinner) return true;
      return isCardHigher(c, currentWinner.card, ledSuit, trump);
    });
    if (winningCards.length > 0) return lowestCard(winningCards);
    return lowestCard(suitCards); // can't win, play low
  }

  // Can't follow suit
  if (trump !== 'notrump') {
    const trumpCards = playable.filter(c => c.suit === trump);
    if (trumpCards.length > 0) {
      if (partnerIsWinning) {
        // Don't trump partner
        return lowestCard(playable.filter(c => c.suit !== trump).length > 0
          ? playable.filter(c => c.suit !== trump) : playable);
      }
      // Trump in
      return lowestCard(trumpCards);
    }
  }

  // Discard
  return lowestCard(playable);
}

function chooseLeadCard(playable: Card[], state: BridgeState, seat: Seat, isDefending: boolean, trump: BidSuit): Card {
  if (isDefending) {
    // Lead partner's suit if known, otherwise lead longest suit, avoid trumps
    const nonTrump = trump !== 'notrump' ? playable.filter(c => c.suit !== trump) : playable;
    const cards = nonTrump.length > 0 ? nonTrump : playable;

    // Prefer leading from a sequence (K from KQJ, etc.)
    const suits = [...new Set(cards.map(c => c.suit))];
    for (const s of suits) {
      const suitCards = cards.filter(c => c.suit === s).sort((a, b) => b.rank - a.rank);
      if (suitCards.length >= 2 && suitCards[0].rank - suitCards[1].rank === 1) {
        return suitCards[0]; // top of sequence
      }
    }

    // 4th best of longest suit
    const suitCounts = new Map<Suit, Card[]>();
    for (const c of cards) {
      if (!suitCounts.has(c.suit)) suitCounts.set(c.suit, []);
      suitCounts.get(c.suit)!.push(c);
    }
    let longestSuitCards: Card[] = [];
    for (const [, sc] of suitCounts) {
      if (sc.length > longestSuitCards.length) longestSuitCards = sc;
    }
    if (longestSuitCards.length >= 4) {
      longestSuitCards.sort((a, b) => b.rank - a.rank);
      return longestSuitCards[3]; // 4th best
    }

    return lowestCard(cards);
  }

  // Declarer/dummy leading — play from long suits, or draw trumps
  if (trump !== 'notrump') {
    const trumpCards = playable.filter(c => c.suit === trump);
    if (trumpCards.length > 0 && state.tricks.length < 3) {
      return highestCard(trumpCards); // draw trumps early
    }
  }

  // Lead from longest suit
  return highestCard(playable);
}

function getCurrentTrickWinner(cards: { seat: Seat; card: Card }[], ledSuit: Suit, trump: BidSuit): { seat: Seat; card: Card } | null {
  if (cards.length === 0) return null;
  let winner = cards[0];
  for (let i = 1; i < cards.length; i++) {
    if (isCardHigher(cards[i].card, winner.card, ledSuit, trump)) {
      winner = cards[i];
    }
  }
  return winner;
}

function lowestCard(cards: Card[]): Card {
  return cards.reduce((low, c) => c.rank < low.rank ? c : low, cards[0]);
}

function highestCard(cards: Card[]): Card {
  return cards.reduce((hi, c) => c.rank > hi.rank ? c : hi, cards[0]);
}

// =============================================================================
// DISPLAY HELPERS
// =============================================================================

export function bidToString(action: BidAction): string {
  if (action.type === 'pass') return 'Pass';
  if (action.type === 'double') return 'Dbl';
  if (action.type === 'redouble') return 'Rdbl';
  return `${action.level}${BID_SUIT_DISPLAY[action.suit]}`;
}

export function contractToString(contract: Contract): string {
  let s = `${contract.level}${BID_SUIT_DISPLAY[contract.suit]}`;
  if (contract.redoubled) s += ' XX';
  else if (contract.doubled) s += ' X';
  return s;
}
