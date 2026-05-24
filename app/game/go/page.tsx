'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy, RotateCcw, ChevronRight, Crown, Skull, Minus,
  Flag, Zap, Brain, GraduationCap, Circle, Hand,
} from 'lucide-react';
import {
  GoState, GoMove, StoneColor, BoardSize, Difficulty, ScoreResult,
  createInitialState, applyMove, applyPass, isLegalMove,
  getBestMove, moveToNotation, calculateScore, finalizeGame,
  getStarPoints,
} from './engine';

// =============================================================================
// TYPES
// =============================================================================

type Phase = 'menu' | 'playing' | 'scoring' | 'finished';

interface GameSettings {
  playerColor: StoneColor;
  boardSize: BoardSize;
  difficulty: Difficulty;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; description: string; icon: React.ReactNode }> = {
  easy:   { label: 'Easy',   description: 'Relaxed play, good for learning', icon: <GraduationCap size={18} /> },
  medium: { label: 'Medium', description: 'Balanced play, considers territory', icon: <Brain size={18} /> },
  hard:   { label: 'Hard',   description: 'Aggressive play, fights for every point', icon: <Zap size={18} /> },
};

const BOARD_SIZE_CONFIG: Record<BoardSize, { label: string; description: string }> = {
  9:  { label: '9 x 9',   description: 'Quick game, great for beginners' },
  13: { label: '13 x 13', description: 'Medium game, balanced experience' },
  19: { label: '19 x 19', description: 'Full game, the traditional board' },
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function GoPage() {
  const [phase, setPhase] = useState<Phase>('menu');
  const [settings, setSettings] = useState<GameSettings>({
    playerColor: 'black',
    boardSize: 9,
    difficulty: 'medium',
  });
  const [gameState, setGameState] = useState<GoState | null>(null);
  const [isComputerThinking, setIsComputerThinking] = useState(false);
  const [moveList, setMoveList] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<GoMove | null>(null);
  const [hoverPos, setHoverPos] = useState<[number, number] | null>(null);
  const [scoreResult, setScoreResult] = useState<ScoreResult | null>(null);
  const moveListRef = useRef<HTMLDivElement>(null);
  const computerRef = useRef(false);

  const computerColor: StoneColor = settings.playerColor === 'black' ? 'white' : 'black';

  // Scroll move list
  useEffect(() => {
    if (moveListRef.current) moveListRef.current.scrollTop = moveListRef.current.scrollHeight;
  }, [moveList]);

  // Start game
  const startGame = useCallback(() => {
    const initial = createInitialState(settings.boardSize);
    setGameState(initial);
    setPhase('playing');
    setMoveList([]);
    setLastMove(null);
    setScoreResult(null);
    computerRef.current = false;
  }, [settings.boardSize]);

  const isPlayerTurn = gameState ? gameState.turn === settings.playerColor : false;

  // Place stone
  const handlePlaceStone = useCallback((row: number, col: number) => {
    if (!gameState || !isPlayerTurn || isComputerThinking || gameState.status !== 'playing') return;
    if (!isLegalMove(gameState, row, col)) return;

    const notation = moveToNotation({ row, col, pass: false, color: gameState.turn }, gameState.size);
    const newState = applyMove(gameState, row, col);

    setGameState(newState);
    setLastMove({ row, col, pass: false, color: gameState.turn });
    setMoveList(prev => [...prev, notation]);

    if (newState.status === 'scoring') {
      const score = calculateScore(newState);
      setScoreResult(score);
      const finalized = finalizeGame(newState);
      setGameState(finalized);
      setPhase('finished');
    }
  }, [gameState, isPlayerTurn, isComputerThinking]);

  // Pass
  const handlePass = useCallback(() => {
    if (!gameState || !isPlayerTurn || isComputerThinking || gameState.status !== 'playing') return;

    const newState = applyPass(gameState);
    setMoveList(prev => [...prev, 'Pass']);
    setLastMove({ row: -1, col: -1, pass: true, color: gameState.turn });
    setGameState(newState);

    if (newState.status === 'scoring') {
      const score = calculateScore(newState);
      setScoreResult(score);
      const finalized = finalizeGame(newState);
      setGameState(finalized);
      setPhase('finished');
    }
  }, [gameState, isPlayerTurn, isComputerThinking]);

  // Resign
  const handleResign = useCallback(() => {
    if (!gameState) return;
    const newState = { ...gameState, status: 'finished' as const, winner: computerColor };
    setGameState(newState);
    setPhase('finished');
  }, [gameState, computerColor]);

  // Computer move
  const doComputerMove = useCallback((state: GoState) => {
    if (state.status !== 'playing') return;
    computerRef.current = true;
    setIsComputerThinking(true);

    setTimeout(() => {
      const move = getBestMove(state, settings.difficulty);

      if (move.pass) {
        const newState = applyPass(state);
        setMoveList(prev => [...prev, 'Pass']);
        setLastMove(move);
        setGameState(newState);
        setIsComputerThinking(false);
        computerRef.current = false;

        if (newState.status === 'scoring') {
          const score = calculateScore(newState);
          setScoreResult(score);
          const finalized = finalizeGame(newState);
          setGameState(finalized);
          setPhase('finished');
        }
      } else {
        const notation = moveToNotation(move, state.size);
        const newState = applyMove(state, move.row, move.col);

        setMoveList(prev => [...prev, notation]);
        setLastMove(move);
        setGameState(newState);
        setIsComputerThinking(false);
        computerRef.current = false;

        if (newState.status === 'scoring') {
          const score = calculateScore(newState);
          setScoreResult(score);
          const finalized = finalizeGame(newState);
          setGameState(finalized);
          setPhase('finished');
        }
      }
    }, 400 + Math.random() * 400);
  }, [settings.difficulty]);

  // Trigger computer turns
  useEffect(() => {
    if (!gameState || phase !== 'playing' || gameState.status !== 'playing' || computerRef.current) return;
    if (gameState.turn === computerColor) {
      doComputerMove(gameState);
    }
  }, [gameState, phase, computerColor, doComputerMove]);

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
              <span className="text-4xl">⚫</span>
            </div>
            <h1 className="text-4xl font-black tracking-tight text-zinc-900 mb-3">Go</h1>
            <p className="text-zinc-500 text-lg">
              Play the ancient strategy game of Go against the computer. Surround territory, capture stones, and control the board.
            </p>
          </div>

          {/* Color selection */}
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-4">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Play As</h2>
            <div className="flex items-center justify-center gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSettings(s => ({ ...s, playerColor: 'black' }))}
                className={`flex-1 max-w-[140px] py-4 rounded-xl font-bold text-sm transition-all duration-200 border-2 ${
                  settings.playerColor === 'black'
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <span className="text-2xl block mb-1">⚫</span>
                Black (first)
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSettings(s => ({ ...s, playerColor: 'white' }))}
                className={`flex-1 max-w-[140px] py-4 rounded-xl font-bold text-sm transition-all duration-200 border-2 ${
                  settings.playerColor === 'white'
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <span className="text-2xl block mb-1">⚪</span>
                White (+6.5 komi)
              </motion.button>
            </div>
          </div>

          {/* Board size */}
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-4">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Board Size</h2>
            <div className="flex items-center justify-center gap-2">
              {([9, 13, 19] as BoardSize[]).map(size => {
                const cfg = BOARD_SIZE_CONFIG[size];
                return (
                  <motion.button
                    key={size}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSettings(s => ({ ...s, boardSize: size }))}
                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all duration-200 border-2 ${
                      settings.boardSize === size
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    <div className="font-black text-base">{cfg.label}</div>
                    <div className={`text-[10px] mt-0.5 ${settings.boardSize === size ? 'text-zinc-300' : 'text-zinc-400'}`}>{cfg.description}</div>
                  </motion.button>
                );
              })}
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

          {/* How to play */}
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-8 text-left">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">How to Play</h2>
            <ul className="space-y-3 text-sm text-zinc-600">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">1</span>
                <span>Players alternate placing stones on the intersections of the grid. Black plays first.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">2</span>
                <span>Surround your opponent&apos;s stones to capture them. A stone with no liberties (adjacent empty points) is captured.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">3</span>
                <span>Control territory by surrounding empty areas with your stones. Both players pass when no useful moves remain.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-500">4</span>
                <span>Score = territory + stones on board. White receives 6.5 komi (compensation for going second). Highest score wins.</span>
              </li>
            </ul>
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
  // RENDER: FINISHED
  // =========================================================================

  if (phase === 'finished' || !gameState) {
    const playerWon = gameState?.winner === settings.playerColor;
    const isDraw = false; // Go rarely draws due to komi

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
              {playerWon ? 'You Win!' : 'You Lost'}
            </h1>
            <p className="text-zinc-500 text-lg">
              {playerWon
                ? 'You outmaneuvered the computer. Excellent play!'
                : gameState?.territory
                  ? 'The computer controlled more territory. Try again!'
                  : 'The computer won by resignation.'}
            </p>
          </div>

          {/* Score breakdown */}
          {scoreResult && (
            <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-6">
              <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Final Score</h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className={`text-center p-3 rounded-xl ${scoreResult.winner === 'black' ? 'bg-zinc-900 text-white' : 'bg-zinc-50'}`}>
                  <div className="text-2xl mb-1">⚫</div>
                  <div className="text-2xl font-black">{scoreResult.blackTotal}</div>
                  <div className={`text-[10px] font-bold uppercase tracking-widest ${scoreResult.winner === 'black' ? 'text-zinc-400' : 'text-zinc-400'}`}>Black</div>
                  <div className={`text-xs mt-1 ${scoreResult.winner === 'black' ? 'text-zinc-300' : 'text-zinc-400'}`}>
                    {scoreResult.blackTerritory} territory + {scoreResult.blackStones} stones
                  </div>
                </div>
                <div className={`text-center p-3 rounded-xl ${scoreResult.winner === 'white' ? 'bg-zinc-900 text-white' : 'bg-zinc-50'}`}>
                  <div className="text-2xl mb-1">⚪</div>
                  <div className="text-2xl font-black">{scoreResult.whiteTotal}</div>
                  <div className={`text-[10px] font-bold uppercase tracking-widest ${scoreResult.winner === 'white' ? 'text-zinc-400' : 'text-zinc-400'}`}>White</div>
                  <div className={`text-xs mt-1 ${scoreResult.winner === 'white' ? 'text-zinc-300' : 'text-zinc-400'}`}>
                    {scoreResult.whiteTerritory} territory + {scoreResult.whiteStones} stones + {gameState?.komi} komi
                  </div>
                </div>
              </div>
              <div className="text-sm text-zinc-500">
                {scoreResult.winner === 'black' ? 'Black' : 'White'} wins by{' '}
                <span className="font-bold text-zinc-900">
                  {Math.abs(scoreResult.blackTotal - scoreResult.whiteTotal).toFixed(1)}
                </span>{' '}
                points
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-8">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Game Summary</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-black text-zinc-900">{gameState ? Math.ceil(gameState.moveHistory.length / 2) : 0}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Moves</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black text-zinc-900">{gameState?.capturedByBlack ?? 0} / {gameState?.capturedByWhite ?? 0}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Captures (B/W)</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black text-zinc-900 capitalize">{settings.difficulty}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Difficulty</div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setPhase('menu'); setGameState(null); setScoreResult(null); }}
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

  const board = gameState.board;
  const size = gameState.size;
  const starPoints = getStarPoints(size);

  // Compute cell size based on board size
  const cellSizeClass = size === 19
    ? 'w-[clamp(1.1rem,3.8vw,1.6rem)] h-[clamp(1.1rem,3.8vw,1.6rem)]'
    : size === 13
      ? 'w-[clamp(1.4rem,4.5vw,2.1rem)] h-[clamp(1.4rem,4.5vw,2.1rem)]'
      : 'w-[clamp(1.8rem,5.5vw,2.8rem)] h-[clamp(1.8rem,5.5vw,2.8rem)]';

  const stoneSizeClass = size === 19
    ? 'w-[85%] h-[85%]'
    : size === 13
      ? 'w-[88%] h-[88%]'
      : 'w-[90%] h-[90%]';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div className="flex items-center gap-3">
          <span className="text-2xl">⚫</span>
          <div>
            <h1 className="text-lg font-black tracking-tight text-zinc-900 leading-none">Go</h1>
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
              {size}x{size} vs Computer ({settings.difficulty})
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
            onClick={() => { setPhase('menu'); setGameState(null); }}
            className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors duration-200 font-medium"
          >
            Quit
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Board */}
        <div className="flex-shrink-0">
          {/* Opponent info */}
          <div className="flex items-center justify-between mb-2 px-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-600">
                <span className="text-[10px]">🤖</span>
              </div>
              <span className="text-sm font-bold text-zinc-900">Computer ({computerColor})</span>
              {gameState.turn === computerColor && gameState.status === 'playing' && (
                <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {isComputerThinking ? 'Thinking...' : 'Turn'}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-zinc-500">
              <span>Captures:</span>
              <span className="text-zinc-900 tabular-nums">{computerColor === 'black' ? gameState.capturedByBlack : gameState.capturedByWhite}</span>
            </div>
          </div>

          {/* Go board */}
          <div className="relative bg-amber-200 border-2 border-amber-900/30 rounded-lg shadow-xl p-2 sm:p-3">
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

            <div className="inline-grid" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
              {Array.from({ length: size }, (_, row) =>
                Array.from({ length: size }, (_, col) => {
                  const stone = board[row][col];
                  const isStarPoint = starPoints.some(([sr, sc]) => sr === row && sc === col);
                  const isLastMove = lastMove && !lastMove.pass && lastMove.row === row && lastMove.col === col;
                  const isHovered = hoverPos && hoverPos[0] === row && hoverPos[1] === col;
                  const canPlace = isPlayerTurn && !isComputerThinking && gameState.status === 'playing' && isLegalMove(gameState, row, col);

                  // Board line drawing classes
                  const isTop = row === 0;
                  const isBottom = row === size - 1;
                  const isLeft = col === 0;
                  const isRight = col === size - 1;

                  return (
                    <button
                      key={`${row}-${col}`}
                      className={`${cellSizeClass} relative flex items-center justify-center ${
                        canPlace && !stone ? 'cursor-pointer' : stone ? 'cursor-default' : 'cursor-default'
                      }`}
                      onClick={() => handlePlaceStone(row, col)}
                      onMouseEnter={() => canPlace && setHoverPos([row, col])}
                      onMouseLeave={() => setHoverPos(null)}
                    >
                      {/* Grid lines */}
                      <div className="absolute inset-0 pointer-events-none">
                        {/* Horizontal line */}
                        <div
                          className="absolute top-1/2 h-px bg-amber-900/40"
                          style={{
                            left: isLeft ? '50%' : 0,
                            right: isRight ? '50%' : 0,
                          }}
                        />
                        {/* Vertical line */}
                        <div
                          className="absolute left-1/2 w-px bg-amber-900/40"
                          style={{
                            top: isTop ? '50%' : 0,
                            bottom: isBottom ? '50%' : 0,
                          }}
                        />
                      </div>

                      {/* Star point */}
                      {isStarPoint && !stone && (
                        <div className="absolute w-[18%] h-[18%] rounded-full bg-amber-900/50 z-[1]" />
                      )}

                      {/* Stone */}
                      {stone && (
                        <div className={`${stoneSizeClass} rounded-full z-[2] relative ${
                          stone === 'black'
                            ? 'bg-gradient-to-br from-zinc-600 to-zinc-950 shadow-md'
                            : 'bg-gradient-to-br from-white to-zinc-200 shadow-md border border-zinc-300/50'
                        }`}>
                          {/* Last move marker */}
                          {isLastMove && (
                            <div className={`absolute inset-0 flex items-center justify-center`}>
                              <div className={`w-[30%] h-[30%] rounded-full ${
                                stone === 'black' ? 'bg-white/70' : 'bg-zinc-900/50'
                              }`} />
                            </div>
                          )}
                        </div>
                      )}

                      {/* Hover preview */}
                      {!stone && isHovered && canPlace && (
                        <div className={`${stoneSizeClass} rounded-full z-[2] ${
                          settings.playerColor === 'black'
                            ? 'bg-zinc-900/30'
                            : 'bg-white/50 border border-zinc-300/30'
                        }`} />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Player info */}
          <div className="flex items-center justify-between mt-2 px-1">
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center border-2 transition-colors duration-300 ${
                isPlayerTurn && gameState.status === 'playing' ? 'border-emerald-400' : 'border-zinc-300'
              }`}>
                <span className="text-[10px]">👤</span>
              </div>
              <span className="text-sm font-bold text-zinc-900">You ({settings.playerColor})</span>
              {isPlayerTurn && gameState.status === 'playing' && (
                <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Your Turn
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-zinc-500">
              <span>Captures:</span>
              <span className="text-zinc-900 tabular-nums">{settings.playerColor === 'black' ? gameState.capturedByBlack : gameState.capturedByWhite}</span>
            </div>
          </div>
        </div>

        {/* Side panel */}
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          {/* Actions */}
          <div className="bg-white rounded-xl border border-zinc-200 p-4">
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handlePass}
                disabled={!isPlayerTurn || isComputerThinking || gameState.status !== 'playing'}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-colors duration-200 flex items-center justify-center gap-2 ${
                  isPlayerTurn && !isComputerThinking && gameState.status === 'playing'
                    ? 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-200'
                    : 'bg-zinc-50 text-zinc-300 cursor-not-allowed border border-zinc-100'
                }`}
              >
                <Hand size={16} /> Pass
              </motion.button>
            </div>
            {!isPlayerTurn && gameState.status === 'playing' && (
              <p className="text-xs text-zinc-400 font-medium text-center mt-2">
                {isComputerThinking ? 'Computer is thinking...' : 'Waiting for computer...'}
              </p>
            )}
          </div>

          {/* Game info */}
          <div className="bg-white rounded-xl border border-zinc-200 p-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">Game Info</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="text-center p-2 bg-zinc-50 rounded-lg">
                <div className="text-lg font-black text-zinc-900 tabular-nums">⚫ {gameState.capturedByBlack}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Black captures</div>
              </div>
              <div className="text-center p-2 bg-zinc-50 rounded-lg">
                <div className="text-lg font-black text-zinc-900 tabular-nums">⚪ {gameState.capturedByWhite}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">White captures</div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
              <span>Move {gameState.moveHistory.length}</span>
              <span>Komi: {gameState.komi}</span>
            </div>
          </div>

          {/* Move history */}
          <div className="bg-white rounded-xl border border-zinc-200 p-4 flex-1 flex flex-col">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Move History</h3>
            <div ref={moveListRef} className="flex-1 min-h-0 max-h-40 lg:max-h-64 overflow-y-auto">
              {moveList.length === 0 ? (
                <p className="text-xs text-zinc-300">No moves yet. {isPlayerTurn ? 'Your turn!' : 'Computer starts...'}</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                      <td className="w-8 pb-1">#</td>
                      <td className="pb-1">Black</td>
                      <td className="pb-1">White</td>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: Math.ceil(moveList.length / 2) }, (_, i) => {
                      const blackMove = moveList[i * 2];
                      const whiteMove = moveList[i * 2 + 1];
                      const isLatestBlack = i * 2 === moveList.length - 1;
                      const isLatestWhite = i * 2 + 1 === moveList.length - 1;
                      return (
                        <tr key={i} className="border-t border-zinc-50">
                          <td className="text-xs text-zinc-300 py-0.5 tabular-nums">{i + 1}.</td>
                          <td className={`py-0.5 font-medium ${isLatestBlack ? 'text-zinc-900 font-bold' : 'text-zinc-600'}`}>
                            {blackMove}
                          </td>
                          <td className={`py-0.5 font-medium ${isLatestWhite ? 'text-zinc-900 font-bold' : 'text-zinc-600'}`}>
                            {whiteMove || ''}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="bg-white rounded-xl border border-zinc-200 p-3">
            <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
              <div className={`w-2 h-2 rounded-full ${
                isPlayerTurn ? 'bg-emerald-500' : 'bg-amber-500'
              }`} />
              {isPlayerTurn
                ? 'Your turn — click an intersection to place a stone, or pass'
                : 'Computer is thinking...'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
