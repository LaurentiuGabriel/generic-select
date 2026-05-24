// =============================================================================
// GO ENGINE — board logic, captures, ko, scoring, and AI
// =============================================================================

export type StoneColor = 'black' | 'white';
export type Cell = StoneColor | null;
export type Board = Cell[][];
export type BoardSize = 9 | 13 | 19;
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GoMove {
  row: number;
  col: number;
  pass: boolean;
  color: StoneColor;
}

export interface GoState {
  board: Board;
  size: BoardSize;
  turn: StoneColor;
  capturedByBlack: number; // white stones captured by black
  capturedByWhite: number; // black stones captured by white
  komi: number; // compensation for white (typically 6.5)
  koPoint: [number, number] | null; // forbidden point due to ko
  moveHistory: GoMove[];
  consecutivePasses: number;
  status: 'playing' | 'scoring' | 'finished';
  territory: { black: number; white: number } | null;
  winner: StoneColor | null;
}

// =============================================================================
// BOARD SETUP
// =============================================================================

export function createBoard(size: BoardSize): Board {
  return Array.from({ length: size }, () => Array(size).fill(null));
}

export function cloneBoard(board: Board): Board {
  return board.map(row => [...row]);
}

export function createInitialState(size: BoardSize): GoState {
  return {
    board: createBoard(size),
    size,
    turn: 'black',
    capturedByBlack: 0,
    capturedByWhite: 0,
    komi: 6.5,
    koPoint: null,
    moveHistory: [],
    consecutivePasses: 0,
    status: 'playing',
    territory: null,
    winner: null,
  };
}

export function cloneState(s: GoState): GoState {
  return {
    ...s,
    board: cloneBoard(s.board),
    moveHistory: [...s.moveHistory],
    koPoint: s.koPoint ? [...s.koPoint] as [number, number] : null,
    territory: s.territory ? { ...s.territory } : null,
  };
}

// =============================================================================
// HELPERS
// =============================================================================

function inBounds(r: number, c: number, size: number): boolean {
  return r >= 0 && r < size && c >= 0 && c < size;
}

function opponent(color: StoneColor): StoneColor {
  return color === 'black' ? 'white' : 'black';
}

const NEIGHBORS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

/** Get the group (connected stones) at a given position */
function getGroup(board: Board, row: number, col: number, size: number): { stones: [number, number][]; liberties: Set<string> } {
  const color = board[row][col];
  if (!color) return { stones: [], liberties: new Set() };

  const stones: [number, number][] = [];
  const liberties = new Set<string>();
  const visited = new Set<string>();
  const queue: [number, number][] = [[row, col]];
  visited.add(`${row},${col}`);

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    stones.push([r, c]);

    for (const [dr, dc] of NEIGHBORS) {
      const nr = r + dr, nc = c + dc;
      const key = `${nr},${nc}`;
      if (!inBounds(nr, nc, size) || visited.has(key)) continue;
      visited.add(key);

      if (board[nr][nc] === null) {
        liberties.add(key);
      } else if (board[nr][nc] === color) {
        queue.push([nr, nc]);
      }
    }
  }

  return { stones, liberties };
}

/** Get the number of liberties for a group at position */
export function getLiberties(board: Board, row: number, col: number, size: number): number {
  return getGroup(board, row, col, size).liberties.size;
}

/** Remove a group from the board, return number of stones removed */
function removeGroup(board: Board, stones: [number, number][]): number {
  for (const [r, c] of stones) {
    board[r][c] = null;
  }
  return stones.length;
}

/** Serialize board for ko detection */
function boardHash(board: Board): string {
  return board.map(row => row.map(c => c === 'black' ? 'B' : c === 'white' ? 'W' : '.').join('')).join('');
}

// =============================================================================
// MOVE LOGIC
// =============================================================================

/** Check if placing a stone is legal (not suicide, not ko) */
export function isLegalMove(state: GoState, row: number, col: number): boolean {
  if (!inBounds(row, col, state.size)) return false;
  if (state.board[row][col] !== null) return false;

  // Ko rule
  if (state.koPoint && state.koPoint[0] === row && state.koPoint[1] === col) return false;

  // Place stone temporarily
  const testBoard = cloneBoard(state.board);
  testBoard[row][col] = state.turn;

  // Check for captures first (captures make the move legal even if otherwise suicide)
  const opp = opponent(state.turn);
  let captures = 0;
  for (const [dr, dc] of NEIGHBORS) {
    const nr = row + dr, nc = col + dc;
    if (inBounds(nr, nc, state.size) && testBoard[nr][nc] === opp) {
      const group = getGroup(testBoard, nr, nc, state.size);
      if (group.liberties.size === 0) {
        captures += removeGroup(testBoard, group.stones);
      }
    }
  }

  // If no captures, check if the placed stone has liberties (no suicide)
  if (captures === 0) {
    const ownGroup = getGroup(testBoard, row, col, state.size);
    if (ownGroup.liberties.size === 0) return false;
  }

  return true;
}

/** Apply a move (place stone or pass) */
export function applyMove(state: GoState, row: number, col: number): GoState {
  const newState = cloneState(state);
  const color = newState.turn;
  const opp = opponent(color);

  newState.board[row][col] = color;
  newState.consecutivePasses = 0;
  newState.moveHistory.push({ row, col, pass: false, color });

  // Capture opponent stones with 0 liberties
  let totalCaptured = 0;
  let capturedSingle: [number, number] | null = null;
  for (const [dr, dc] of NEIGHBORS) {
    const nr = row + dr, nc = col + dc;
    if (inBounds(nr, nc, newState.size) && newState.board[nr][nc] === opp) {
      const group = getGroup(newState.board, nr, nc, newState.size);
      if (group.liberties.size === 0) {
        const count = removeGroup(newState.board, group.stones);
        totalCaptured += count;
        if (count === 1) capturedSingle = group.stones[0];
      }
    }
  }

  if (color === 'black') {
    newState.capturedByBlack += totalCaptured;
  } else {
    newState.capturedByWhite += totalCaptured;
  }

  // Ko detection: if exactly 1 stone captured and the placed stone has exactly 1 liberty
  if (totalCaptured === 1 && capturedSingle) {
    const placedGroup = getGroup(newState.board, row, col, newState.size);
    if (placedGroup.stones.length === 1 && placedGroup.liberties.size === 1) {
      newState.koPoint = capturedSingle;
    } else {
      newState.koPoint = null;
    }
  } else {
    newState.koPoint = null;
  }

  newState.turn = opp;
  return newState;
}

/** Pass */
export function applyPass(state: GoState): GoState {
  const newState = cloneState(state);
  newState.moveHistory.push({ row: -1, col: -1, pass: true, color: newState.turn });
  newState.consecutivePasses += 1;
  newState.koPoint = null;
  newState.turn = opponent(newState.turn);

  // Two consecutive passes = game ends, go to scoring
  if (newState.consecutivePasses >= 2) {
    newState.status = 'scoring';
  }

  return newState;
}

// =============================================================================
// SCORING (Chinese rules — area scoring)
// =============================================================================

export interface ScoreResult {
  blackTerritory: number;
  whiteTerritory: number;
  blackStones: number;
  whiteStones: number;
  blackCaptures: number;
  whiteCaptures: number;
  blackTotal: number;
  whiteTotal: number; // includes komi
  winner: StoneColor;
  territoryMap: ('black' | 'white' | 'neutral' | 'black_stone' | 'white_stone')[][];
}

/** Calculate territory using area scoring (Chinese rules) */
export function calculateScore(state: GoState): ScoreResult {
  const { board, size, komi, capturedByBlack, capturedByWhite } = state;

  const territoryMap: ScoreResult['territoryMap'] = board.map(row =>
    row.map(cell => {
      if (cell === 'black') return 'black_stone';
      if (cell === 'white') return 'white_stone';
      return 'neutral';
    })
  );

  // Flood-fill to find territory regions
  const visited = Array.from({ length: size }, () => Array(size).fill(false));
  let blackTerritory = 0;
  let whiteTerritory = 0;
  let blackStones = 0;
  let whiteStones = 0;

  // Count stones
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === 'black') blackStones++;
      if (board[r][c] === 'white') whiteStones++;
    }
  }

  // Find empty regions and determine ownership
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (visited[r][c] || board[r][c] !== null) continue;

      // BFS to find empty region
      const region: [number, number][] = [];
      const borders = new Set<StoneColor>();
      const queue: [number, number][] = [[r, c]];
      visited[r][c] = true;

      while (queue.length > 0) {
        const [cr, cc] = queue.shift()!;
        region.push([cr, cc]);

        for (const [dr, dc] of NEIGHBORS) {
          const nr = cr + dr, nc = cc + dc;
          if (!inBounds(nr, nc, size)) continue;
          if (visited[nr][nc]) continue;

          if (board[nr][nc] === null) {
            visited[nr][nc] = true;
            queue.push([nr, nc]);
          } else {
            borders.add(board[nr][nc]);
          }
        }
      }

      // If region borders only one color, it's that color's territory
      if (borders.size === 1) {
        const owner = [...borders][0];
        for (const [er, ec] of region) {
          territoryMap[er][ec] = owner;
        }
        if (owner === 'black') blackTerritory += region.length;
        else whiteTerritory += region.length;
      }
    }
  }

  // Chinese scoring: territory + stones on board
  const blackTotal = blackTerritory + blackStones;
  const whiteTotal = whiteTerritory + whiteStones + komi;

  return {
    blackTerritory,
    whiteTerritory,
    blackStones,
    whiteStones,
    blackCaptures: capturedByBlack,
    whiteCaptures: capturedByWhite,
    blackTotal,
    whiteTotal,
    winner: blackTotal > whiteTotal ? 'black' : 'white',
    territoryMap,
  };
}

/** Finalize the game with scoring */
export function finalizeGame(state: GoState): GoState {
  const score = calculateScore(state);
  return {
    ...state,
    status: 'finished',
    territory: { black: score.blackTotal, white: score.whiteTotal },
    winner: score.winner,
  };
}

// =============================================================================
// AI
// =============================================================================

/** Get all legal moves for the current player */
export function getAllLegalMoves(state: GoState): [number, number][] {
  const moves: [number, number][] = [];
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      if (isLegalMove(state, r, c)) moves.push([r, c]);
    }
  }
  return moves;
}

/** Evaluate a move's quality for the AI */
function evaluateMove(state: GoState, row: number, col: number): number {
  const size = state.size;
  const color = state.turn;
  const opp = opponent(color);
  let score = 0;

  // Apply the move temporarily
  const afterMove = applyMove(state, row, col);

  // 1. Captures are very valuable
  const capturesBefore = color === 'black' ? state.capturedByBlack : state.capturedByWhite;
  const capturesAfter = color === 'black' ? afterMove.capturedByBlack : afterMove.capturedByWhite;
  const capturedThisMove = capturesAfter - capturesBefore;
  score += capturedThisMove * 15;

  // 2. Positional value — prefer moves away from edges but not too central on large boards
  const center = (size - 1) / 2;
  const distFromCenter = Math.abs(row - center) + Math.abs(col - center);
  const distFromEdge = Math.min(row, col, size - 1 - row, size - 1 - col);

  // Avoid first and second line unless capturing
  if (distFromEdge === 0) score -= 8;
  else if (distFromEdge === 1) score -= 3;
  // 3rd and 4th line are great
  else if (distFromEdge === 2) score += 4;
  else if (distFromEdge === 3) score += 5;

  // Don't go too central in opening
  if (state.moveHistory.length < size) {
    if (distFromCenter < 2) score -= 2;
  }

  // 3. Star points / hoshi preference for opening
  const starPoints = getStarPoints(size);
  if (starPoints.some(([sr, sc]) => sr === row && sc === col) && state.moveHistory.length < size * 2) {
    score += 6;
  }

  // 4. Liberties of own group after move — more liberties = safer
  const ownGroup = getGroupOnBoard(afterMove.board, row, col, size);
  score += Math.min(ownGroup.liberties.size, 6) * 1.5;

  // 5. Threatens opponent groups (reduces their liberties)
  for (const [dr, dc] of NEIGHBORS) {
    const nr = row + dr, nc = col + dc;
    if (inBounds(nr, nc, size) && afterMove.board[nr][nc] === opp) {
      const oppGroup = getGroupOnBoard(afterMove.board, nr, nc, size);
      if (oppGroup.liberties.size === 1) score += 12; // atari!
      else if (oppGroup.liberties.size === 2) score += 5;
    }
  }

  // 6. Saving own groups in atari
  for (const [dr, dc] of NEIGHBORS) {
    const nr = row + dr, nc = col + dc;
    if (inBounds(nr, nc, size) && state.board[nr][nc] === color) {
      const ownBefore = getGroup(state.board, nr, nc, size);
      if (ownBefore.liberties.size === 1) {
        const ownAfter = getGroupOnBoard(afterMove.board, nr, nc, size);
        if (ownAfter.liberties.size > 1) score += 10; // escaped atari
      }
    }
  }

  // 7. Nearby friendly stones — prefer connected or loosely connected play
  let friendlyNeighbors = 0;
  let emptyNeighbors = 0;
  for (const [dr, dc] of NEIGHBORS) {
    const nr = row + dr, nc = col + dc;
    if (inBounds(nr, nc, size)) {
      if (state.board[nr][nc] === color) friendlyNeighbors++;
      if (state.board[nr][nc] === null) emptyNeighbors++;
    }
  }
  // Don't be too clustered but also not too isolated
  if (friendlyNeighbors === 1) score += 2;
  if (friendlyNeighbors >= 3) score -= 2; // too dense

  // 8. Influence / proximity bonus — play near existing stones (diagonal too)
  const extendedNeighbors = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1],
    [-2,0],[2,0],[0,-2],[0,2]];
  for (const [dr, dc] of extendedNeighbors) {
    const nr = row + dr, nc = col + dc;
    if (inBounds(nr, nc, size) && state.board[nr][nc] === color) {
      score += 1;
    }
  }

  return score;
}

function getGroupOnBoard(board: Board, row: number, col: number, size: number) {
  return getGroup(board, row, col, size);
}

function getStarPoints(size: BoardSize): [number, number][] {
  if (size === 9) {
    return [[2,2],[2,6],[4,4],[6,2],[6,6]];
  }
  if (size === 13) {
    return [[3,3],[3,9],[6,6],[9,3],[9,9],[3,6],[6,3],[6,9],[9,6]];
  }
  // 19x19
  return [
    [3,3],[3,9],[3,15],
    [9,3],[9,9],[9,15],
    [15,3],[15,9],[15,15],
  ];
}

/** AI: choose the best move */
export function getBestMove(state: GoState, difficulty: Difficulty): GoMove {
  const legalMoves = getAllLegalMoves(state);

  // If no legal moves or very late game, pass
  if (legalMoves.length === 0) {
    return { row: -1, col: -1, pass: true, color: state.turn };
  }

  // Late game heuristic: pass if few good moves left
  const filledRatio = state.moveHistory.filter(m => !m.pass).length / (state.size * state.size);
  if (filledRatio > 0.6 && legalMoves.length < state.size) {
    // Evaluate if any move is actually beneficial
    const bestScore = Math.max(...legalMoves.map(([r, c]) => evaluateMove(state, r, c)));
    if (bestScore < 3) {
      return { row: -1, col: -1, pass: true, color: state.turn };
    }
  }

  // Score all moves
  const scored = legalMoves.map(([r, c]) => ({
    row: r,
    col: c,
    score: evaluateMove(state, r, c) + (Math.random() * getRandomFactor(difficulty)),
  }));

  scored.sort((a, b) => b.score - a.score);

  // Difficulty controls randomness
  if (difficulty === 'easy') {
    // Pick randomly from top 40% of moves
    const pool = Math.max(3, Math.floor(scored.length * 0.4));
    const pick = scored[Math.floor(Math.random() * Math.min(pool, scored.length))];
    return { row: pick.row, col: pick.col, pass: false, color: state.turn };
  }

  if (difficulty === 'medium') {
    // Pick from top 20%
    const pool = Math.max(2, Math.floor(scored.length * 0.2));
    const pick = scored[Math.floor(Math.random() * Math.min(pool, scored.length))];
    return { row: pick.row, col: pick.col, pass: false, color: state.turn };
  }

  // Hard: pick the best move (with tiny randomness already in score)
  const best = scored[0];
  return { row: best.row, col: best.col, pass: false, color: state.turn };
}

function getRandomFactor(difficulty: Difficulty): number {
  switch (difficulty) {
    case 'easy': return 10;
    case 'medium': return 4;
    case 'hard': return 1.5;
  }
}

// =============================================================================
// NOTATION
// =============================================================================

const COL_LETTERS = 'ABCDEFGHJKLMNOPQRST'; // 'I' is skipped in Go

export function moveToNotation(move: GoMove, size: BoardSize): string {
  if (move.pass) return 'Pass';
  const col = COL_LETTERS[move.col];
  const row = size - move.row;
  return `${col}${row}`;
}

export { getStarPoints };
