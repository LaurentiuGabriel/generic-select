'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy, RotateCcw, ChevronRight, Crown, Skull,
} from 'lucide-react';
import {
  BridgeState, Card, Seat, BidAction, BidSuit, Partnership,
  createGame, getValidBids, applyBid, getPlayableCards, playCard,
  getAIBid, getAIPlay, bidToString, contractToString,
  nextSeat, partnerOf, partnershipOf, countHCP,
  SEATS, SEAT_LABELS, SUITS, BID_SUITS, SUIT_SYMBOLS, SUIT_COLORS,
  RANK_DISPLAY, SUIT_ORDER, BID_SUIT_DISPLAY,
} from './engine';

// =============================================================================
// TYPES
// =============================================================================

type Phase = 'menu' | 'playing' | 'finished';

// =============================================================================
// CARD COMPONENT
// =============================================================================

function CardDisplay({
  card,
  faceDown = false,
  playable = false,
  selected = false,
  small = false,
  onClick,
}: {
  card: Card;
  faceDown?: boolean;
  playable?: boolean;
  selected?: boolean;
  small?: boolean;
  onClick?: () => void;
}) {
  const sizeClasses = small
    ? 'w-9 h-13 sm:w-10 sm:h-14 text-[10px] sm:text-xs'
    : 'w-11 h-16 sm:w-14 sm:h-20 text-xs sm:text-sm';

  if (faceDown) {
    return (
      <div className={`${sizeClasses} rounded-md border border-zinc-300 bg-gradient-to-br from-zinc-700 to-zinc-900 shadow flex items-center justify-center flex-shrink-0`}>
        <div className="w-[65%] h-[70%] rounded-sm border border-zinc-500 bg-zinc-800" />
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      disabled={!playable}
      className={`${sizeClasses} rounded-md border-2 bg-white flex flex-col items-center justify-center select-none flex-shrink-0 relative transition-all duration-150 ${
        selected
          ? 'border-emerald-400 shadow-emerald-400/30 shadow-lg -translate-y-2'
          : playable
            ? 'border-zinc-200 hover:border-emerald-300 hover:-translate-y-1 hover:shadow-md cursor-pointer'
            : 'border-zinc-200 opacity-80'
      }`}
    >
      <span className={`font-black leading-none ${SUIT_COLORS[card.suit]}`}>
        {RANK_DISPLAY[card.rank]}
      </span>
      <span className={`${SUIT_COLORS[card.suit]} ${small ? 'text-sm' : 'text-base sm:text-lg'} leading-none`}>
        {SUIT_SYMBOLS[card.suit]}
      </span>
    </button>
  );
}

// =============================================================================
// MINI CARD (for tricks/bid display)
// =============================================================================

function MiniCard({ card }: { card: Card }) {
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-bold ${SUIT_COLORS[card.suit]}`}>
      {RANK_DISPLAY[card.rank]}{SUIT_SYMBOLS[card.suit]}
    </span>
  );
}

// =============================================================================
// OPPONENT HAND (fan of face-down cards)
// =============================================================================

function OpponentHand({ count, seat, isCurrentTurn, isDummy, cards, showCards }: {
  count: number;
  seat: Seat;
  isCurrentTurn: boolean;
  isDummy: boolean;
  cards: Card[];
  showCards: boolean;
}) {
  const isVertical = seat === 'east' || seat === 'west';

  if (showCards && isDummy) {
    // Show dummy's cards face-up grouped by suit
    const bySuit: Record<string, Card[]> = {};
    for (const s of ['spades', 'hearts', 'diamonds', 'clubs'] as const) {
      const sc = cards.filter(c => c.suit === s);
      if (sc.length > 0) bySuit[s] = sc.sort((a, b) => b.rank - a.rank);
    }

    return (
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-1 mb-1">
          <span className="text-xs font-bold text-emerald-100">{SEAT_LABELS[seat]}</span>
          <span className="text-[8px] font-black uppercase tracking-widest text-amber-300 bg-amber-400/20 px-1.5 py-0 rounded-full">Dummy</span>
          {isCurrentTurn && <span className="text-[8px] font-black uppercase tracking-widest text-emerald-300 bg-emerald-400/20 px-1.5 py-0 rounded-full">Turn</span>}
        </div>
        <div className={`flex ${isVertical ? 'flex-col' : 'flex-row'} gap-1`}>
          {Object.entries(bySuit).map(([suit, suitCards]) => (
            <div key={suit} className="flex gap-0.5">
              {suitCards.map((c, i) => (
                <CardDisplay key={`${c.suit}-${c.rank}`} card={c} small />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex items-center gap-1 mb-1">
        <span className="text-xs font-bold text-emerald-100">{SEAT_LABELS[seat]}</span>
        {isDummy && <span className="text-[8px] font-black uppercase tracking-widest text-amber-300 bg-amber-400/20 px-1.5 py-0 rounded-full">Dummy</span>}
        {isCurrentTurn && <span className="text-[8px] font-black uppercase tracking-widest text-emerald-300 bg-emerald-400/20 px-1.5 py-0 rounded-full">Turn</span>}
      </div>
      <div className="flex">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="w-7 sm:w-8 -ml-4 first:ml-0">
            <div className="w-9 h-13 sm:w-10 sm:h-14 rounded-md border border-zinc-400 bg-gradient-to-br from-zinc-600 to-zinc-800 shadow-sm">
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-[55%] h-[60%] rounded-sm border border-zinc-500 bg-zinc-700" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function BridgePage() {
  const [phase, setPhase] = useState<Phase>('menu');
  const [game, setGame] = useState<BridgeState | null>(null);
  const [isComputerThinking, setIsComputerThinking] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [lastTrickResult, setLastTrickResult] = useState<string | null>(null);
  const computerRef = useRef(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [game?.bids, game?.tricks]);

  // Start game
  const startGame = useCallback(() => {
    const g = createGame();
    setGame(g);
    setPhase('playing');
    setSelectedCard(null);
    setLastTrickResult(null);
    computerRef.current = false;
  }, []);

  // Process computer actions (bidding or playing)
  const processComputerAction = useCallback((currentGame: BridgeState) => {
    if (currentGame.phase === 'finished') return;
    const currentSeat = currentGame.phase === 'bidding' ? currentGame.currentBidder : currentGame.currentPlayer;
    if (currentSeat === 'south') return; // south = human

    // Dummy plays are controlled by declarer — if declarer is computer, let AI play for dummy too
    // If declarer is human (south), human controls dummy (partner north)
    if (currentGame.phase === 'playing' && currentGame.dummy === currentSeat && currentGame.declarer === 'south') {
      return; // human controls dummy
    }

    computerRef.current = true;
    setIsComputerThinking(true);

    setTimeout(() => {
      let newGame: BridgeState;

      if (currentGame.phase === 'bidding') {
        const bid = getAIBid(currentGame);
        newGame = applyBid(currentGame, bid);
      } else {
        // AI plays for this seat (or for dummy if AI is declarer)
        let playSeat = currentSeat;
        if (currentGame.dummy === currentSeat && currentGame.declarer !== 'south') {
          playSeat = currentSeat; // AI plays the dummy hand
        }
        const card = getAIPlay(currentGame, playSeat);
        newGame = playCard(currentGame, playSeat, card);

        // Check if a trick was just completed
        if (newGame.tricks.length > currentGame.tricks.length) {
          const lastTrick = newGame.tricks[newGame.tricks.length - 1];
          setLastTrickResult(`${SEAT_LABELS[lastTrick.winner!]} wins the trick`);
          setTimeout(() => setLastTrickResult(null), 1500);
        }
      }

      setGame(newGame);
      setIsComputerThinking(false);
      computerRef.current = false;

      if (newGame.phase === 'finished') {
        setPhase('finished');
      }
    }, 400 + Math.random() * 400);
  }, []);

  // Trigger computer actions
  useEffect(() => {
    if (!game || phase !== 'playing' || computerRef.current) return;

    const currentSeat = game.phase === 'bidding' ? game.currentBidder : game.currentPlayer;

    if (currentSeat !== 'south') {
      // If it's dummy's turn and declarer is south, human plays — don't auto-play
      if (game.phase === 'playing' && game.dummy === currentSeat && game.declarer === 'south') {
        return;
      }
      processComputerAction(game);
    }
  }, [game, phase, processComputerAction]);

  // Handle human bid
  const handleBid = useCallback((action: BidAction) => {
    if (!game || game.phase !== 'bidding' || game.currentBidder !== 'south') return;
    const newGame = applyBid(game, action);
    setGame(newGame);

    if (newGame.phase === 'finished') {
      setPhase('finished');
    }
  }, [game]);

  // Handle human card play
  const handlePlayCard = useCallback((card: Card) => {
    if (!game || game.phase !== 'playing') return;

    const currentSeat = game.currentPlayer;
    const isHumanTurn = currentSeat === 'south' ||
      (game.dummy === currentSeat && game.declarer === 'south');

    if (!isHumanTurn) return;

    const playable = getPlayableCards(game, currentSeat);
    const isPlayable = playable.some(c => c.suit === card.suit && c.rank === card.rank);
    if (!isPlayable) return;

    const newGame = playCard(game, currentSeat, card);
    setSelectedCard(null);

    // Check if trick completed
    if (newGame.tricks.length > game.tricks.length) {
      const lastTrick = newGame.tricks[newGame.tricks.length - 1];
      setLastTrickResult(`${SEAT_LABELS[lastTrick.winner!]} wins the trick`);
      setTimeout(() => setLastTrickResult(null), 1500);
    }

    setGame(newGame);

    if (newGame.phase === 'finished') {
      setPhase('finished');
    }
  }, [game]);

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
              <span className="text-4xl">🂡</span>
            </div>
            <h1 className="text-4xl font-black tracking-tight text-zinc-900 mb-3">Bridge</h1>
            <p className="text-zinc-500 text-lg">
              Play contract bridge with three computer players. You sit South, partnered with North against East-West.
            </p>
          </div>

          {/* Table preview */}
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-6">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">The Table</h2>
            <div className="grid grid-cols-3 gap-2 max-w-[200px] mx-auto">
              <div />
              <div className="text-center py-2 bg-zinc-100 rounded-lg">
                <div className="text-xs font-bold text-zinc-500">North</div>
                <div className="text-[10px] text-emerald-600 font-bold">Partner</div>
              </div>
              <div />
              <div className="text-center py-2 bg-zinc-100 rounded-lg">
                <div className="text-xs font-bold text-zinc-500">West</div>
                <div className="text-[10px] text-red-500 font-bold">Opp</div>
              </div>
              <div />
              <div className="text-center py-2 bg-zinc-100 rounded-lg">
                <div className="text-xs font-bold text-zinc-500">East</div>
                <div className="text-[10px] text-red-500 font-bold">Opp</div>
              </div>
              <div />
              <div className="text-center py-2 bg-zinc-900 text-white rounded-lg">
                <div className="text-xs font-bold">South</div>
                <div className="text-[10px] text-emerald-300 font-bold">You</div>
              </div>
              <div />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-8 text-left">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">How to Play</h2>
            <ul className="space-y-3 text-sm text-zinc-600">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">1</span>
                <span><strong>Bidding:</strong> Players bid for a contract (number of tricks + trump suit). The highest bidder&apos;s partnership must win that many tricks + 6.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">2</span>
                <span><strong>Dummy:</strong> The declarer&apos;s partner lays their hand face-up. If you are declarer, you play both your hand and dummy&apos;s.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">3</span>
                <span><strong>Tricks:</strong> You must follow the led suit if possible. The highest card in the led suit (or highest trump) wins each trick.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">4</span>
                <span><strong>Scoring:</strong> Making your contract earns points. Going down gives points to the opponents.</span>
              </li>
            </ul>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={startGame}
            className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-4 px-8 rounded-full transition-colors duration-200 text-lg"
          >
            Deal the Cards
          </motion.button>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: FINISHED
  // =========================================================================

  if (phase === 'finished' || !game) {
    const contract = game?.contract;
    const nsScore = game?.score?.NS ?? 0;
    const ewScore = game?.score?.EW ?? 0;
    const playerWon = game?.winner === 'NS';
    const declarerPartnership = contract ? partnershipOf(contract.declarer) : null;
    const tricksTaken = declarerPartnership === 'NS' ? (game?.tricksTakenNS ?? 0) : (game?.tricksTakenEW ?? 0);
    const required = contract ? contract.level + 6 : 0;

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
              {playerWon ? <Crown size={40} className="text-amber-400" /> : <Skull size={40} className="text-zinc-400" />}
            </div>
            <h1 className="text-4xl font-black tracking-tight text-zinc-900 mb-3">
              {playerWon ? 'You Win!' : 'Opponents Win'}
            </h1>
            <p className="text-zinc-500 text-lg">
              {contract
                ? tricksTaken >= required
                  ? `Contract ${contractToString(contract)} made with ${tricksTaken - required} overtrick${tricksTaken - required !== 1 ? 's' : ''}.`
                  : `Contract ${contractToString(contract)} went down ${required - tricksTaken}.`
                : 'The hand has been played.'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-8">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Score</h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className={`text-center p-3 rounded-xl ${playerWon ? 'bg-emerald-50 border border-emerald-200' : 'bg-zinc-50'}`}>
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">North-South (You)</div>
                <div className="text-3xl font-black text-zinc-900">{nsScore}</div>
              </div>
              <div className={`text-center p-3 rounded-xl ${!playerWon ? 'bg-red-50 border border-red-200' : 'bg-zinc-50'}`}>
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">East-West</div>
                <div className="text-3xl font-black text-zinc-900">{ewScore}</div>
              </div>
            </div>
            {contract && (
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="text-center">
                  <div className="text-lg font-black text-zinc-900">{contractToString(contract)}</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Contract</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-black text-zinc-900">{SEAT_LABELS[contract.declarer]}</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Declarer</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-black text-zinc-900">{tricksTaken} / {required}</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Tricks</div>
                </div>
              </div>
            )}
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
              Deal Again
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: PLAYING (bidding or card play)
  // =========================================================================

  const isBidding = game.phase === 'bidding';
  const isPlaying = game.phase === 'playing';

  const currentSeat = isBidding ? game.currentBidder : game.currentPlayer;
  const isHumanTurn = currentSeat === 'south' ||
    (isPlaying && game.dummy === currentSeat && game.declarer === 'south');

  const playerHand = game.hands.south;
  const playableCards = isPlaying && isHumanTurn ? getPlayableCards(game, currentSeat) : [];
  const validBids = isBidding && game.currentBidder === 'south' ? getValidBids(game) : [];

  // Dummy hand (visible after bidding)
  const dummySeat = game.dummy;
  const showDummy = isPlaying && dummySeat !== null;

  // Check if south is controlling dummy (north)
  const controllingDummy = isPlaying && game.declarer === 'south' && game.currentPlayer === 'north';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🂡</span>
          <div>
            <h1 className="text-lg font-black tracking-tight text-zinc-900 leading-none">Bridge</h1>
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
              {isBidding ? 'Bidding Phase' : game.contract ? `Contract: ${contractToString(game.contract)} by ${SEAT_LABELS[game.contract.declarer]}` : ''}
            </span>
          </div>
        </div>
        <button
          onClick={() => { setPhase('menu'); setGame(null); }}
          className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors duration-200 font-medium"
        >
          Quit
        </button>
      </div>

      {/* Table area */}
      <div className="bg-gradient-to-b from-emerald-800 to-emerald-900 rounded-2xl border border-emerald-700 shadow-2xl p-3 sm:p-5 mb-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle_at_50%_50%,white_1px,transparent_1px)] bg-[length:20px_20px]" />

        {/* North (partner) */}
        <div className="relative flex justify-center mb-3">
          <OpponentHand
            count={game.hands.north.length}
            seat="north"
            isCurrentTurn={currentSeat === 'north'}
            isDummy={dummySeat === 'north'}
            cards={game.hands.north}
            showCards={showDummy && dummySeat === 'north'}
          />
        </div>

        {/* Middle row: West — Trick Area — East */}
        <div className="flex items-center justify-between gap-2 my-3">
          {/* West */}
          <div className="flex-shrink-0">
            <OpponentHand
              count={game.hands.west.length}
              seat="west"
              isCurrentTurn={currentSeat === 'west'}
              isDummy={dummySeat === 'west'}
              cards={game.hands.west}
              showCards={showDummy && dummySeat === 'west'}
            />
          </div>

          {/* Center: trick or bidding display */}
          <div className="flex-1 flex justify-center items-center min-h-[6rem] sm:min-h-[8rem]">
            {isBidding ? (
              <div className="text-center">
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-2">Bidding</div>
                {game.highestBid ? (
                  <div className="bg-black/20 rounded-xl px-4 py-2 border border-emerald-600/20">
                    <div className="text-lg font-black text-white">
                      {game.highestBid.level}{BID_SUIT_DISPLAY[game.highestBid.suit]}
                    </div>
                    <div className="text-[10px] text-emerald-300 font-bold">
                      by {SEAT_LABELS[game.highestBid.bidder]}
                      {game.doubled && ' (Doubled)'}
                      {game.redoubled && ' (Redoubled)'}
                    </div>
                  </div>
                ) : (
                  <div className="text-emerald-500 text-sm font-medium">No bids yet</div>
                )}
              </div>
            ) : (
              <div className="relative">
                {/* Current trick */}
                <div className="grid grid-cols-3 grid-rows-3 gap-1 w-32 h-32 sm:w-40 sm:h-40">
                  {/* North card - top center */}
                  <div />
                  <div className="flex justify-center items-end">
                    {game.currentTrick.cards.find(c => c.seat === 'north') && (
                      <CardDisplay card={game.currentTrick.cards.find(c => c.seat === 'north')!.card} small />
                    )}
                  </div>
                  <div />
                  {/* West card - middle left */}
                  <div className="flex justify-end items-center">
                    {game.currentTrick.cards.find(c => c.seat === 'west') && (
                      <CardDisplay card={game.currentTrick.cards.find(c => c.seat === 'west')!.card} small />
                    )}
                  </div>
                  {/* Center */}
                  <div className="flex items-center justify-center">
                    {lastTrickResult && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-[9px] font-bold text-emerald-300 text-center whitespace-nowrap"
                      >
                        {lastTrickResult}
                      </motion.div>
                    )}
                  </div>
                  {/* East card - middle right */}
                  <div className="flex justify-start items-center">
                    {game.currentTrick.cards.find(c => c.seat === 'east') && (
                      <CardDisplay card={game.currentTrick.cards.find(c => c.seat === 'east')!.card} small />
                    )}
                  </div>
                  {/* South card - bottom center */}
                  <div />
                  <div className="flex justify-center items-start">
                    {game.currentTrick.cards.find(c => c.seat === 'south') && (
                      <CardDisplay card={game.currentTrick.cards.find(c => c.seat === 'south')!.card} small />
                    )}
                  </div>
                  <div />
                </div>
              </div>
            )}
          </div>

          {/* East */}
          <div className="flex-shrink-0">
            <OpponentHand
              count={game.hands.east.length}
              seat="east"
              isCurrentTurn={currentSeat === 'east'}
              isDummy={dummySeat === 'east'}
              cards={game.hands.east}
              showCards={showDummy && dummySeat === 'east'}
            />
          </div>
        </div>

        {/* South (player) hand */}
        <div className="relative mt-3">
          <div className="flex items-center gap-1 mb-2">
            <div className={`w-6 h-6 rounded-full bg-zinc-100 flex items-center justify-center border-2 transition-colors duration-300 ${
              isHumanTurn ? 'border-emerald-400' : 'border-zinc-300'
            }`}>
              <span className="text-[9px]">👤</span>
            </div>
            <span className="text-xs font-bold text-emerald-100">South (You)</span>
            {isHumanTurn && <span className="text-[8px] font-black uppercase tracking-widest text-emerald-300 bg-emerald-400/20 px-1.5 py-0 rounded-full">Your Turn</span>}
            {controllingDummy && <span className="text-[8px] font-black uppercase tracking-widest text-amber-300 bg-amber-400/20 px-1.5 py-0 rounded-full">Play Dummy</span>}
            <span className="text-[10px] text-emerald-400 ml-auto">{countHCP(playerHand)} HCP</span>
          </div>
          <div className="flex justify-center gap-0.5 sm:gap-1 flex-wrap">
            {playerHand.map((card) => {
              const isPlayable = playableCards.some(c => c.suit === card.suit && c.rank === card.rank);
              return (
                <CardDisplay
                  key={`${card.suit}-${card.rank}`}
                  card={card}
                  playable={isPlaying && isHumanTurn && isPlayable && !controllingDummy}
                  onClick={() => isPlaying && isHumanTurn && !controllingDummy && handlePlayCard(card)}
                />
              );
            })}
          </div>
          {/* If controlling dummy, show dummy's playable cards */}
          {controllingDummy && dummySeat && (
            <div className="mt-3 pt-3 border-t border-emerald-700/30">
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-300 mb-2">Play from Dummy (North):</div>
              <div className="flex justify-center gap-0.5 sm:gap-1 flex-wrap">
                {game.hands[dummySeat].map((card) => {
                  const dummyPlayable = getPlayableCards(game, dummySeat);
                  const isPlayable = dummyPlayable.some(c => c.suit === card.suit && c.rank === card.rank);
                  return (
                    <CardDisplay
                      key={`d-${card.suit}-${card.rank}`}
                      card={card}
                      playable={isPlayable}
                      onClick={() => isPlayable && handlePlayCard(card)}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Computer thinking */}
        <AnimatePresence>
          {isComputerThinking && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute top-2 left-1/2 -translate-x-1/2 z-20"
            >
              <div className="bg-black/70 text-white text-xs font-bold rounded-full px-3 py-1.5 flex items-center gap-2">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                  <RotateCcw size={12} />
                </motion.div>
                {SEAT_LABELS[currentSeat]} is {isBidding ? 'bidding' : 'playing'}...
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bidding controls */}
      {isBidding && game.currentBidder === 'south' && (
        <div className="bg-white rounded-xl border border-zinc-200 p-4 mb-4">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">Your Bid</h3>
          <div className="space-y-2">
            {/* Quick actions */}
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleBid({ type: 'pass' })}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 font-bold text-sm rounded-xl border border-zinc-200 transition-colors duration-200"
              >
                Pass
              </motion.button>
              {validBids.some(b => b.type === 'double') && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleBid({ type: 'double' })}
                  className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-sm rounded-xl border border-red-200 transition-colors duration-200"
                >
                  Double
                </motion.button>
              )}
              {validBids.some(b => b.type === 'redouble') && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleBid({ type: 'redouble' })}
                  className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-sm rounded-xl border border-blue-200 transition-colors duration-200"
                >
                  Redouble
                </motion.button>
              )}
            </div>
            {/* Bid grid */}
            <div className="overflow-x-auto">
              <table className="text-sm">
                <thead>
                  <tr>
                    <td className="text-[10px] font-bold text-zinc-300 pr-2">#</td>
                    {BID_SUITS.map(s => (
                      <td key={s} className="text-center px-1 pb-1">
                        <span className={`text-xs font-bold ${s === 'notrump' ? 'text-zinc-500' : SUIT_COLORS[s as keyof typeof SUIT_COLORS]}`}>
                          {BID_SUIT_DISPLAY[s]}
                        </span>
                      </td>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4, 5, 6, 7].map(level => {
                    const anyValid = BID_SUITS.some(suit =>
                      validBids.some(b => b.type === 'bid' && b.level === level && b.suit === suit)
                    );
                    if (!anyValid) return null;
                    return (
                      <tr key={level}>
                        <td className="text-xs text-zinc-400 font-bold pr-2 tabular-nums">{level}</td>
                        {BID_SUITS.map(suit => {
                          const isValid = validBids.some(b => b.type === 'bid' && b.level === level && b.suit === suit);
                          return (
                            <td key={suit} className="px-0.5 py-0.5">
                              <button
                                disabled={!isValid}
                                onClick={() => handleBid({ type: 'bid', level, suit })}
                                className={`w-9 h-8 rounded-lg text-xs font-bold transition-all duration-150 ${
                                  isValid
                                    ? 'bg-zinc-100 hover:bg-zinc-900 hover:text-white text-zinc-700 border border-zinc-200 cursor-pointer'
                                    : 'bg-zinc-50 text-zinc-200 cursor-not-allowed'
                                }`}
                              >
                                {level}{BID_SUIT_DISPLAY[suit]}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Info panels */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Trick score */}
        {isPlaying && (
          <div className="bg-white rounded-xl border border-zinc-200 p-4 flex-1">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Tricks</h3>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-xl font-black text-zinc-900 tabular-nums">{game.tricksTakenNS}</div>
                <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">N-S</div>
              </div>
              <div className="text-zinc-200 font-bold">vs</div>
              <div className="text-center">
                <div className="text-xl font-black text-zinc-900 tabular-nums">{game.tricksTakenEW}</div>
                <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">E-W</div>
              </div>
              {game.contract && (
                <>
                  <div className="w-px h-8 bg-zinc-200 mx-2" />
                  <div className="text-xs text-zinc-500">
                    <span className="font-bold">Need:</span> {game.contract.level + 6} tricks
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Bid log */}
        <div className="bg-white rounded-xl border border-zinc-200 p-4 flex-1">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Bid History</h3>
          <div ref={logRef} className="max-h-24 overflow-y-auto">
            {game.bids.length === 0 ? (
              <p className="text-xs text-zinc-300">No bids yet</p>
            ) : (
              <div className="flex flex-wrap gap-1">
                {game.bids.map((b, i) => (
                  <span key={i} className="text-xs font-medium text-zinc-600">
                    <span className="text-zinc-400">{SEAT_LABELS[b.seat][0]}:</span>{' '}
                    <span className={`font-bold ${b.action.type === 'pass' ? 'text-zinc-400' : b.action.type === 'double' ? 'text-red-500' : 'text-zinc-900'}`}>
                      {bidToString(b.action)}
                    </span>
                    {i < game.bids.length - 1 && <span className="text-zinc-200 ml-1">|</span>}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
