'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy, RotateCcw, ChevronRight, Crown, Skull, Minus,
  Flag, Clock, Zap, Brain, GraduationCap,
} from 'lucide-react';
import {
  GameState, Move, PieceColor, PieceType, Difficulty,
  createInitialState, applyMove, generateLegalMoves, getLegalMovesForPiece,
  getBestMove, moveToAlgebraic, isInCheck, PIECE_UNICODE,
} from './engine';

// =============================================================================
// TYPES
// =============================================================================

type Phase = 'menu' | 'playing' | 'game_over';

interface GameSettings {
  playerColor: PieceColor;
  difficulty: Difficulty;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const COL_LABELS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; description: string; icon: React.ReactNode }> = {
  easy:   { label: 'Easy',   description: 'Casual play, makes occasional mistakes', icon: <GraduationCap size={18} /> },
  medium: { label: 'Medium', description: 'Solid play, thinks a few moves ahead', icon: <Brain size={18} /> },
  hard:   { label: 'Hard',   description: 'Strong play, deep calculation', icon: <Zap size={18} /> },
};

const PIECE_VALUE_ORDER: PieceType[] = ['Q', 'R', 'B', 'N', 'P'];

// =============================================================================
// PROMOTION MODAL
// =============================================================================

function PromotionModal({
  color,
  onSelect,
}: {
  color: PieceColor;
  onSelect: (piece: PieceType) => void;
}) {
  const options: PieceType[] = ['Q', 'R', 'B', 'N'];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-2xl flex items-center justify-center z-30"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-6 shadow-2xl border border-zinc-100 text-center"
      >
        <h3 className="text-sm font-black uppercase tracking-widest text-zinc-400 mb-4">Promote Pawn</h3>
        <div className="flex gap-3">
          {options.map(type => (
            <motion.button
              key={type}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(type)}
              className="w-14 h-14 rounded-xl bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-3xl transition-colors duration-200 border border-zinc-200"
            >
              {PIECE_UNICODE[color][type]}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

// =============================================================================
// CAPTURED PIECES
// =============================================================================

function CapturedPieces({ pieces, color }: { pieces: PieceType[]; color: PieceColor }) {
  if (pieces.length === 0) return null;
  const sorted = [...pieces].sort((a, b) => PIECE_VALUE_ORDER.indexOf(a) - PIECE_VALUE_ORDER.indexOf(b));

  return (
    <div className="flex flex-wrap gap-0.5 min-h-[1.25rem]">
      {sorted.map((type, i) => (
        <span key={i} className="text-sm leading-none opacity-70">{PIECE_UNICODE[color][type]}</span>
      ))}
    </div>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function ChessPage() {
  const [phase, setPhase] = useState<Phase>('menu');
  const [settings, setSettings] = useState<GameSettings>({ playerColor: 'w', difficulty: 'medium' });
  const [gameState, setGameState] = useState<GameState>(createInitialState());
  const [selectedSquare, setSelectedSquare] = useState<[number, number] | null>(null);
  const [legalMoves, setLegalMoves] = useState<Move[]>([]);
  const [isComputerThinking, setIsComputerThinking] = useState(false);
  const [moveList, setMoveList] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ move: Move } | null>(null);
  const moveListRef = useRef<HTMLDivElement>(null);
  const computerRef = useRef(false);

  // Scroll move list
  useEffect(() => {
    if (moveListRef.current) moveListRef.current.scrollTop = moveListRef.current.scrollHeight;
  }, [moveList]);

  const isPlayerTurn = gameState.turn === settings.playerColor;
  const computerColor: PieceColor = settings.playerColor === 'w' ? 'b' : 'w';

  // Board orientation: player's pieces at the bottom
  const flipBoard = settings.playerColor === 'b';

  // Start game
  const startGame = useCallback(() => {
    const initial = createInitialState();
    setGameState(initial);
    setPhase('playing');
    setSelectedSquare(null);
    setLegalMoves([]);
    setMoveList([]);
    setLastMove(null);
    setPendingPromotion(null);
    computerRef.current = false;
  }, []);

  // Make a move
  const makeMove = useCallback((state: GameState, move: Move) => {
    const notation = moveToAlgebraic(state, move);
    const newState = applyMove(state, move);

    setGameState(newState);
    setLastMove(move);
    setSelectedSquare(null);
    setLegalMoves([]);
    setMoveList(prev => [...prev, notation]);

    if (newState.status !== 'playing') {
      setPhase('game_over');
    }
  }, []);

  // Handle square click
  const handleSquareClick = useCallback((row: number, col: number) => {
    if (!isPlayerTurn || isComputerThinking || gameState.status !== 'playing' || pendingPromotion) return;

    const piece = gameState.board[row][col];

    // If a piece is selected, try to move
    if (selectedSquare) {
      const [sr, sc] = selectedSquare;

      // Clicking the same square: deselect
      if (sr === row && sc === col) {
        setSelectedSquare(null);
        setLegalMoves([]);
        return;
      }

      // Try to find a matching legal move
      const matchingMoves = legalMoves.filter(m => m.toRow === row && m.toCol === col);

      if (matchingMoves.length > 0) {
        // Check if promotion (multiple moves for same destination)
        if (matchingMoves.length > 1 && matchingMoves[0].promotion) {
          setPendingPromotion({ move: matchingMoves[0] });
          return;
        }
        makeMove(gameState, matchingMoves[0]);
        return;
      }

      // Click on own piece: select that instead
      if (piece && piece.color === settings.playerColor) {
        const moves = getLegalMovesForPiece(gameState, row, col);
        setSelectedSquare([row, col]);
        setLegalMoves(moves);
        return;
      }

      // Click on empty/opponent square with no valid move: deselect
      setSelectedSquare(null);
      setLegalMoves([]);
      return;
    }

    // No piece selected: select own piece
    if (piece && piece.color === settings.playerColor) {
      const moves = getLegalMovesForPiece(gameState, row, col);
      setSelectedSquare([row, col]);
      setLegalMoves(moves);
    }
  }, [isPlayerTurn, isComputerThinking, gameState, selectedSquare, legalMoves, settings.playerColor, pendingPromotion, makeMove]);

  // Handle promotion selection
  const handlePromotion = useCallback((type: PieceType) => {
    if (!pendingPromotion) return;
    const move = { ...pendingPromotion.move, promotion: type };
    setPendingPromotion(null);
    makeMove(gameState, move);
  }, [pendingPromotion, gameState, makeMove]);

  // Computer move
  const doComputerMove = useCallback((state: GameState) => {
    if (state.status !== 'playing') return;
    computerRef.current = true;
    setIsComputerThinking(true);

    setTimeout(() => {
      const bestMove = getBestMove(state, settings.difficulty);
      if (bestMove) {
        const notation = moveToAlgebraic(state, bestMove);
        const newState = applyMove(state, bestMove);

        setGameState(newState);
        setLastMove(bestMove);
        setMoveList(prev => [...prev, notation]);
        setIsComputerThinking(false);
        computerRef.current = false;

        if (newState.status !== 'playing') {
          setPhase('game_over');
        }
      } else {
        setIsComputerThinking(false);
        computerRef.current = false;
      }
    }, 300 + Math.random() * 500);
  }, [settings.difficulty]);

  // Trigger computer move
  useEffect(() => {
    if (phase !== 'playing' || gameState.status !== 'playing') return;
    if (gameState.turn === computerColor && !computerRef.current) {
      doComputerMove(gameState);
    }
  }, [gameState, phase, computerColor, doComputerMove]);

  // Resign
  const handleResign = useCallback(() => {
    const newState = { ...gameState, status: 'checkmate' as const, winner: computerColor };
    setGameState(newState);
    setPhase('game_over');
  }, [gameState, computerColor]);

  // Check status helpers
  const inCheck = gameState.status === 'playing' && isInCheck(gameState.board, gameState.turn);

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
              <span className="text-4xl">♟</span>
            </div>
            <h1 className="text-4xl font-black tracking-tight text-zinc-900 mb-3">
              Chess
            </h1>
            <p className="text-zinc-500 text-lg">
              Play chess against the computer. Choose your color and difficulty, then try to achieve checkmate.
            </p>
          </div>

          {/* Color selection */}
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-4">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Play As</h2>
            <div className="flex items-center justify-center gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSettings(s => ({ ...s, playerColor: 'w' }))}
                className={`flex-1 max-w-[140px] py-4 rounded-xl font-bold text-sm transition-all duration-200 border-2 ${
                  settings.playerColor === 'w'
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <span className="text-2xl block mb-1">{PIECE_UNICODE.w.K}</span>
                White
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSettings(s => ({ ...s, playerColor: 'b' }))}
                className={`flex-1 max-w-[140px] py-4 rounded-xl font-bold text-sm transition-all duration-200 border-2 ${
                  settings.playerColor === 'b'
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <span className="text-2xl block mb-1">{PIECE_UNICODE.b.K}</span>
                Black
              </motion.button>
            </div>
          </div>

          {/* Difficulty selection */}
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-8">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Difficulty</h2>
            <div className="space-y-2">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => {
                const cfg = DIFFICULTY_CONFIG[d];
                return (
                  <motion.button
                    key={d}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setSettings(s => ({ ...s, difficulty: d }))}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-200 border-2 ${
                      settings.difficulty === d
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      settings.difficulty === d ? 'bg-zinc-700' : 'bg-zinc-200'
                    }`}>
                      {cfg.icon}
                    </div>
                    <div>
                      <div className="font-bold text-sm">{cfg.label}</div>
                      <div className={`text-xs ${settings.difficulty === d ? 'text-zinc-300' : 'text-zinc-400'}`}>
                        {cfg.description}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={startGame}
            className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-4 px-8 rounded-full transition-colors duration-200 text-lg"
          >
            Start Game
          </motion.button>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: GAME OVER
  // =========================================================================

  if (phase === 'game_over') {
    const playerWon = gameState.winner === settings.playerColor;
    const isDraw = gameState.status === 'stalemate' || gameState.status === 'draw';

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
              {isDraw ? (
                <Minus size={40} className="text-zinc-400" />
              ) : playerWon ? (
                <Crown size={40} className="text-amber-400" />
              ) : (
                <Skull size={40} className="text-zinc-400" />
              )}
            </div>
            <h1 className="text-4xl font-black tracking-tight text-zinc-900 mb-3">
              {isDraw
                ? gameState.status === 'stalemate' ? 'Stalemate' : 'Draw'
                : playerWon ? 'Checkmate!' : 'You Lost'}
            </h1>
            <p className="text-zinc-500 text-lg">
              {isDraw
                ? gameState.status === 'stalemate'
                  ? 'The game ended in a stalemate. No legal moves available.'
                  : 'The game ended in a draw.'
                : playerWon
                  ? 'You checkmated the computer. Excellent play!'
                  : 'The computer achieved checkmate. Try again!'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-8">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Game Summary</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-black text-zinc-900">{gameState.fullMoveNumber - 1}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Moves</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black text-zinc-900">{gameState.capturedPieces[computerColor].length}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Pieces Taken</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black text-zinc-900 capitalize">{settings.difficulty}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Difficulty</div>
              </div>
            </div>
            {/* Move history */}
            {moveList.length > 0 && (
              <div className="mt-4 pt-4 border-t border-zinc-100">
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Moves</div>
                <div className="flex flex-wrap gap-x-1 gap-y-0.5 text-xs text-zinc-500 font-medium max-h-24 overflow-y-auto">
                  {Array.from({ length: Math.ceil(moveList.length / 2) }, (_, i) => (
                    <span key={i} className="whitespace-nowrap">
                      <span className="text-zinc-400">{i + 1}.</span>{' '}
                      {moveList[i * 2]}{moveList[i * 2 + 1] ? ` ${moveList[i * 2 + 1]}` : ''}
                      {i < Math.ceil(moveList.length / 2) - 1 ? ' ' : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setPhase('menu')}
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
  // RENDER: PLAYING
  // =========================================================================

  // Build board rendering arrays respecting flip
  const rows = flipBoard ? [0,1,2,3,4,5,6,7] : [0,1,2,3,4,5,6,7];
  const cols = flipBoard ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
  const rowsDisplay = flipBoard ? [0,1,2,3,4,5,6,7] : [0,1,2,3,4,5,6,7];

  const renderRow = (displayIdx: number) => {
    const actualRow = flipBoard ? 7 - displayIdx : displayIdx;
    return actualRow;
  };
  const renderCol = (displayIdx: number) => {
    const actualCol = flipBoard ? 7 - displayIdx : displayIdx;
    return actualCol;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div className="flex items-center gap-3">
          <span className="text-2xl">♟</span>
          <div>
            <h1 className="text-lg font-black tracking-tight text-zinc-900 leading-none">Chess</h1>
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
              vs Computer ({settings.difficulty})
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleResign}
            className="text-xs text-zinc-400 hover:text-red-500 transition-colors duration-200 font-bold flex items-center gap-1"
          >
            <Flag size={12} /> Resign
          </button>
          <span className="text-zinc-200">|</span>
          <button
            onClick={() => setPhase('menu')}
            className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors duration-200 font-medium"
          >
            Quit
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Board container */}
        <div className="flex-shrink-0">
          {/* Opponent info */}
          <div className="flex items-center justify-between mb-2 px-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-600">
                <span className="text-[10px]">🤖</span>
              </div>
              <span className="text-sm font-bold text-zinc-900">Computer</span>
              {gameState.turn === computerColor && gameState.status === 'playing' && (
                <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {isComputerThinking ? 'Thinking...' : 'Turn'}
                </span>
              )}
            </div>
            <CapturedPieces pieces={gameState.capturedPieces[settings.playerColor]} color={settings.playerColor} />
          </div>

          {/* The board */}
          <div className="relative">
            <div className="grid grid-cols-8 border-2 border-zinc-800 rounded-lg overflow-hidden shadow-xl">
              {rowsDisplay.map(di => {
                const actualRow = renderRow(di);
                return cols.map((_, dj) => {
                  const actualCol = renderCol(dj);
                  const piece = gameState.board[actualRow][actualCol];
                  const isLight = (actualRow + actualCol) % 2 === 0;
                  const isSelected = selectedSquare?.[0] === actualRow && selectedSquare?.[1] === actualCol;
                  const isLegalTarget = legalMoves.some(m => m.toRow === actualRow && m.toCol === actualCol);
                  const isLegalCapture = isLegalTarget && piece !== null;
                  const isLastMoveSquare = lastMove && (
                    (lastMove.fromRow === actualRow && lastMove.fromCol === actualCol) ||
                    (lastMove.toRow === actualRow && lastMove.toCol === actualCol)
                  );
                  const isKingInCheck = inCheck && piece?.type === 'K' && piece.color === gameState.turn;

                  // Background color
                  let bg = isLight ? 'bg-amber-50' : 'bg-amber-800/70';
                  if (isSelected) bg = 'bg-emerald-400/60';
                  else if (isLastMoveSquare) bg = isLight ? 'bg-amber-200' : 'bg-amber-700';
                  if (isKingInCheck) bg = 'bg-red-400/60';

                  return (
                    <button
                      key={`${actualRow}-${actualCol}`}
                      onClick={() => handleSquareClick(actualRow, actualCol)}
                      className={`relative aspect-square w-[clamp(2.5rem,10vw,4.5rem)] ${bg} flex items-center justify-center transition-colors duration-100 select-none`}
                    >
                      {/* Coordinate labels */}
                      {dj === 0 && (
                        <span className={`absolute top-0.5 left-0.5 text-[8px] sm:text-[9px] font-bold ${
                          isLight ? 'text-amber-800/40' : 'text-amber-50/40'
                        }`}>
                          {8 - actualRow}
                        </span>
                      )}
                      {di === 7 && (
                        <span className={`absolute bottom-0 right-0.5 text-[8px] sm:text-[9px] font-bold ${
                          isLight ? 'text-amber-800/40' : 'text-amber-50/40'
                        }`}>
                          {COL_LABELS[actualCol]}
                        </span>
                      )}

                      {/* Legal move dot */}
                      {isLegalTarget && !isLegalCapture && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="w-[25%] h-[25%] rounded-full bg-black/20" />
                        </div>
                      )}

                      {/* Legal capture ring */}
                      {isLegalCapture && (
                        <div className="absolute inset-[6%] rounded-full border-[3px] border-black/20 pointer-events-none" />
                      )}

                      {/* Piece */}
                      {piece && (
                        <span
                          className={`text-[clamp(1.5rem,7vw,2.75rem)] leading-none cursor-pointer drop-shadow-sm ${
                            piece.color === 'w' ? 'text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.4)]' : 'text-zinc-900 [text-shadow:0_1px_2px_rgba(0,0,0,0.15)]'
                          }`}
                        >
                          {PIECE_UNICODE[piece.color][piece.type]}
                        </span>
                      )}
                    </button>
                  );
                });
              })}
            </div>

            {/* Thinking overlay */}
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
                    Thinking...
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Promotion modal */}
            <AnimatePresence>
              {pendingPromotion && (
                <PromotionModal color={settings.playerColor} onSelect={handlePromotion} />
              )}
            </AnimatePresence>
          </div>

          {/* Player info */}
          <div className="flex items-center justify-between mt-2 px-1">
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center border-2 transition-colors duration-300 ${
                isPlayerTurn && gameState.status === 'playing' ? 'border-emerald-400' : 'border-zinc-300'
              }`}>
                <span className="text-[10px]">👤</span>
              </div>
              <span className="text-sm font-bold text-zinc-900">You</span>
              {isPlayerTurn && gameState.status === 'playing' && (
                <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Your Turn
                </span>
              )}
              {inCheck && isPlayerTurn && (
                <span className="text-[9px] font-black uppercase tracking-widest text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                  Check!
                </span>
              )}
            </div>
            <CapturedPieces pieces={gameState.capturedPieces[computerColor]} color={computerColor} />
          </div>
        </div>

        {/* Side panel: move list */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-xl border border-zinc-200 p-4 h-full flex flex-col">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Move History</h3>
            <div ref={moveListRef} className="flex-1 min-h-0 max-h-60 lg:max-h-[28rem] overflow-y-auto">
              {moveList.length === 0 ? (
                <p className="text-xs text-zinc-300">No moves yet. {isPlayerTurn ? 'Your turn!' : 'Computer starts...'}</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                      <td className="w-8 pb-1">#</td>
                      <td className="pb-1">White</td>
                      <td className="pb-1">Black</td>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: Math.ceil(moveList.length / 2) }, (_, i) => {
                      const whiteMove = moveList[i * 2];
                      const blackMove = moveList[i * 2 + 1];
                      const isLatestWhite = i * 2 === moveList.length - 1;
                      const isLatestBlack = i * 2 + 1 === moveList.length - 1;
                      return (
                        <tr key={i} className="border-t border-zinc-50">
                          <td className="text-xs text-zinc-300 py-0.5 tabular-nums">{i + 1}.</td>
                          <td className={`py-0.5 font-medium ${isLatestWhite ? 'text-zinc-900 font-bold' : 'text-zinc-600'}`}>
                            {whiteMove}
                          </td>
                          <td className={`py-0.5 font-medium ${isLatestBlack ? 'text-zinc-900 font-bold' : 'text-zinc-600'}`}>
                            {blackMove || ''}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Status indicator */}
            <div className="mt-3 pt-3 border-t border-zinc-100">
              <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
                <div className={`w-2 h-2 rounded-full ${
                  gameState.status !== 'playing'
                    ? 'bg-zinc-300'
                    : isPlayerTurn
                      ? 'bg-emerald-500'
                      : 'bg-amber-500'
                }`} />
                {gameState.status !== 'playing'
                  ? 'Game over'
                  : isPlayerTurn
                    ? 'Your turn — select a piece'
                    : 'Computer is thinking...'}
              </div>
              {inCheck && (
                <div className="mt-1 text-xs text-red-500 font-bold">
                  {isPlayerTurn ? 'You are in check!' : 'Computer is in check!'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
