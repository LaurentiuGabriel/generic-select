// =============================================================================
// CHESS ENGINE — full move generation, validation, and AI
// =============================================================================

export type PieceColor = 'w' | 'b';
export type PieceType = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
export type Piece = { color: PieceColor; type: PieceType };
export type Square = Piece | null;
export type Board = Square[][];

export interface CastlingRights {
  wK: boolean; wQ: boolean;
  bK: boolean; bQ: boolean;
}

export interface Move {
  fromRow: number; fromCol: number;
  toRow: number; toCol: number;
  promotion?: PieceType;
  castle?: 'K' | 'Q';
  enPassant?: boolean;
  captured?: Piece;
}

export interface GameState {
  board: Board;
  turn: PieceColor;
  castling: CastlingRights;
  enPassantTarget: [number, number] | null; // square that can be captured en passant
  halfMoveClock: number;
  fullMoveNumber: number;
  moveHistory: Move[];
  capturedPieces: { w: PieceType[]; b: PieceType[] };
  status: 'playing' | 'checkmate' | 'stalemate' | 'draw';
  winner: PieceColor | null;
}

// =============================================================================
// BOARD SETUP
// =============================================================================

const INITIAL_BOARD: string[][] = [
  ['bR','bN','bB','bQ','bK','bB','bN','bR'],
  ['bP','bP','bP','bP','bP','bP','bP','bP'],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['wP','wP','wP','wP','wP','wP','wP','wP'],
  ['wR','wN','wB','wQ','wK','wB','wN','wR'],
];

function parseSquare(s: string): Square {
  if (!s) return null;
  return { color: s[0] as PieceColor, type: s[1] as PieceType };
}

export function createInitialState(): GameState {
  return {
    board: INITIAL_BOARD.map(row => row.map(parseSquare)),
    turn: 'w',
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    moveHistory: [],
    capturedPieces: { w: [], b: [] },
    status: 'playing',
    winner: null,
  };
}

export function cloneState(s: GameState): GameState {
  return {
    board: s.board.map(row => row.map(sq => sq ? { ...sq } : null)),
    turn: s.turn,
    castling: { ...s.castling },
    enPassantTarget: s.enPassantTarget ? [...s.enPassantTarget] as [number, number] : null,
    halfMoveClock: s.halfMoveClock,
    fullMoveNumber: s.fullMoveNumber,
    moveHistory: [...s.moveHistory],
    capturedPieces: { w: [...s.capturedPieces.w], b: [...s.capturedPieces.b] },
    status: s.status,
    winner: s.winner,
  };
}

// =============================================================================
// HELPERS
// =============================================================================

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function opponent(color: PieceColor): PieceColor {
  return color === 'w' ? 'b' : 'w';
}

/** Find the king's position for a given color */
function findKing(board: Board, color: PieceColor): [number, number] {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (sq && sq.color === color && sq.type === 'K') return [r, c];
    }
  }
  return [-1, -1]; // should never happen
}

/** Check if a specific square is attacked by the opponent */
function isSquareAttacked(board: Board, row: number, col: number, byColor: PieceColor): boolean {
  // Check knight attacks
  const knightMoves = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  for (const [dr, dc] of knightMoves) {
    const r = row + dr, c = col + dc;
    if (inBounds(r, c) && board[r][c]?.color === byColor && board[r][c]?.type === 'N')
      return true;
  }

  // Check pawn attacks
  const pawnDir = byColor === 'w' ? 1 : -1; // white pawns attack upward (lower row)
  for (const dc of [-1, 1]) {
    const r = row + pawnDir, c = col + dc;
    if (inBounds(r, c) && board[r][c]?.color === byColor && board[r][c]?.type === 'P')
      return true;
  }

  // Check king attacks (for adjacency)
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr, c = col + dc;
      if (inBounds(r, c) && board[r][c]?.color === byColor && board[r][c]?.type === 'K')
        return true;
    }
  }

  // Check sliding pieces (rook/queen for straight, bishop/queen for diagonal)
  const straightDirs = [[-1,0],[1,0],[0,-1],[0,1]];
  for (const [dr, dc] of straightDirs) {
    let r = row + dr, c = col + dc;
    while (inBounds(r, c)) {
      const sq = board[r][c];
      if (sq) {
        if (sq.color === byColor && (sq.type === 'R' || sq.type === 'Q')) return true;
        break;
      }
      r += dr; c += dc;
    }
  }

  const diagDirs = [[-1,-1],[-1,1],[1,-1],[1,1]];
  for (const [dr, dc] of diagDirs) {
    let r = row + dr, c = col + dc;
    while (inBounds(r, c)) {
      const sq = board[r][c];
      if (sq) {
        if (sq.color === byColor && (sq.type === 'B' || sq.type === 'Q')) return true;
        break;
      }
      r += dr; c += dc;
    }
  }

  return false;
}

export function isInCheck(board: Board, color: PieceColor): boolean {
  const [kr, kc] = findKing(board, color);
  return isSquareAttacked(board, kr, kc, opponent(color));
}

// =============================================================================
// MOVE GENERATION
// =============================================================================

/** Generate all pseudo-legal moves for a color (may leave king in check) */
function generatePseudoLegalMoves(state: GameState, color: PieceColor): Move[] {
  const moves: Move[] = [];
  const board = state.board;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== color) continue;

      switch (piece.type) {
        case 'P': {
          const dir = color === 'w' ? -1 : 1;
          const startRow = color === 'w' ? 6 : 1;
          const promoRow = color === 'w' ? 0 : 7;

          // Forward 1
          const fr = r + dir;
          if (inBounds(fr, c) && !board[fr][c]) {
            if (fr === promoRow) {
              for (const promo of ['Q', 'R', 'B', 'N'] as PieceType[]) {
                moves.push({ fromRow: r, fromCol: c, toRow: fr, toCol: c, promotion: promo });
              }
            } else {
              moves.push({ fromRow: r, fromCol: c, toRow: fr, toCol: c });
            }
            // Forward 2 from start
            const fr2 = r + dir * 2;
            if (r === startRow && !board[fr2][c]) {
              moves.push({ fromRow: r, fromCol: c, toRow: fr2, toCol: c });
            }
          }

          // Captures (including en passant)
          for (const dc of [-1, 1]) {
            const tr = r + dir, tc = c + dc;
            if (!inBounds(tr, tc)) continue;

            const target = board[tr][tc];
            if (target && target.color !== color) {
              if (tr === promoRow) {
                for (const promo of ['Q', 'R', 'B', 'N'] as PieceType[]) {
                  moves.push({ fromRow: r, fromCol: c, toRow: tr, toCol: tc, promotion: promo, captured: target });
                }
              } else {
                moves.push({ fromRow: r, fromCol: c, toRow: tr, toCol: tc, captured: target });
              }
            }

            // En passant
            if (state.enPassantTarget && state.enPassantTarget[0] === tr && state.enPassantTarget[1] === tc) {
              const epCaptured = board[r][tc]; // pawn being captured
              moves.push({ fromRow: r, fromCol: c, toRow: tr, toCol: tc, enPassant: true, captured: epCaptured || undefined });
            }
          }
          break;
        }

        case 'N': {
          const knightMoves = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
          for (const [dr, dc] of knightMoves) {
            const tr = r + dr, tc = c + dc;
            if (inBounds(tr, tc) && (!board[tr][tc] || board[tr][tc]!.color !== color)) {
              moves.push({ fromRow: r, fromCol: c, toRow: tr, toCol: tc, captured: board[tr][tc] || undefined });
            }
          }
          break;
        }

        case 'B': {
          const diagDirs = [[-1,-1],[-1,1],[1,-1],[1,1]];
          for (const [dr, dc] of diagDirs) {
            let tr = r + dr, tc = c + dc;
            while (inBounds(tr, tc)) {
              if (board[tr][tc]) {
                if (board[tr][tc]!.color !== color)
                  moves.push({ fromRow: r, fromCol: c, toRow: tr, toCol: tc, captured: board[tr][tc]! });
                break;
              }
              moves.push({ fromRow: r, fromCol: c, toRow: tr, toCol: tc });
              tr += dr; tc += dc;
            }
          }
          break;
        }

        case 'R': {
          const straightDirs = [[-1,0],[1,0],[0,-1],[0,1]];
          for (const [dr, dc] of straightDirs) {
            let tr = r + dr, tc = c + dc;
            while (inBounds(tr, tc)) {
              if (board[tr][tc]) {
                if (board[tr][tc]!.color !== color)
                  moves.push({ fromRow: r, fromCol: c, toRow: tr, toCol: tc, captured: board[tr][tc]! });
                break;
              }
              moves.push({ fromRow: r, fromCol: c, toRow: tr, toCol: tc });
              tr += dr; tc += dc;
            }
          }
          break;
        }

        case 'Q': {
          const allDirs = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
          for (const [dr, dc] of allDirs) {
            let tr = r + dr, tc = c + dc;
            while (inBounds(tr, tc)) {
              if (board[tr][tc]) {
                if (board[tr][tc]!.color !== color)
                  moves.push({ fromRow: r, fromCol: c, toRow: tr, toCol: tc, captured: board[tr][tc]! });
                break;
              }
              moves.push({ fromRow: r, fromCol: c, toRow: tr, toCol: tc });
              tr += dr; tc += dc;
            }
          }
          break;
        }

        case 'K': {
          // Normal king moves
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (dr === 0 && dc === 0) continue;
              const tr = r + dr, tc = c + dc;
              if (inBounds(tr, tc) && (!board[tr][tc] || board[tr][tc]!.color !== color)) {
                moves.push({ fromRow: r, fromCol: c, toRow: tr, toCol: tc, captured: board[tr][tc] || undefined });
              }
            }
          }

          // Castling
          const opp = opponent(color);
          if (color === 'w') {
            // Kingside
            if (state.castling.wK && r === 7 && c === 4 &&
              !board[7][5] && !board[7][6] &&
              board[7][7]?.type === 'R' && board[7][7]?.color === 'w' &&
              !isSquareAttacked(board, 7, 4, opp) &&
              !isSquareAttacked(board, 7, 5, opp) &&
              !isSquareAttacked(board, 7, 6, opp)) {
              moves.push({ fromRow: 7, fromCol: 4, toRow: 7, toCol: 6, castle: 'K' });
            }
            // Queenside
            if (state.castling.wQ && r === 7 && c === 4 &&
              !board[7][3] && !board[7][2] && !board[7][1] &&
              board[7][0]?.type === 'R' && board[7][0]?.color === 'w' &&
              !isSquareAttacked(board, 7, 4, opp) &&
              !isSquareAttacked(board, 7, 3, opp) &&
              !isSquareAttacked(board, 7, 2, opp)) {
              moves.push({ fromRow: 7, fromCol: 4, toRow: 7, toCol: 2, castle: 'Q' });
            }
          } else {
            // Kingside
            if (state.castling.bK && r === 0 && c === 4 &&
              !board[0][5] && !board[0][6] &&
              board[0][7]?.type === 'R' && board[0][7]?.color === 'b' &&
              !isSquareAttacked(board, 0, 4, opp) &&
              !isSquareAttacked(board, 0, 5, opp) &&
              !isSquareAttacked(board, 0, 6, opp)) {
              moves.push({ fromRow: 0, fromCol: 4, toRow: 0, toCol: 6, castle: 'K' });
            }
            // Queenside
            if (state.castling.bQ && r === 0 && c === 4 &&
              !board[0][3] && !board[0][2] && !board[0][1] &&
              board[0][0]?.type === 'R' && board[0][0]?.color === 'b' &&
              !isSquareAttacked(board, 0, 4, opp) &&
              !isSquareAttacked(board, 0, 3, opp) &&
              !isSquareAttacked(board, 0, 2, opp)) {
              moves.push({ fromRow: 0, fromCol: 4, toRow: 0, toCol: 2, castle: 'Q' });
            }
          }
          break;
        }
      }
    }
  }

  return moves;
}

/** Generate all legal moves (filters pseudo-legal for check) */
export function generateLegalMoves(state: GameState): Move[] {
  const pseudoMoves = generatePseudoLegalMoves(state, state.turn);
  const legal: Move[] = [];

  for (const move of pseudoMoves) {
    const newBoard = applyMoveToBoard(state.board, move);
    if (!isInCheck(newBoard, state.turn)) {
      legal.push(move);
    }
  }

  return legal;
}

/** Get legal moves for a specific piece at (row, col) */
export function getLegalMovesForPiece(state: GameState, row: number, col: number): Move[] {
  return generateLegalMoves(state).filter(m => m.fromRow === row && m.fromCol === col);
}

// =============================================================================
// APPLY MOVE
// =============================================================================

function applyMoveToBoard(board: Board, move: Move): Board {
  const newBoard = board.map(row => row.map(sq => sq ? { ...sq } : null));
  const piece = newBoard[move.fromRow][move.fromCol]!;

  // Move piece
  newBoard[move.toRow][move.toCol] = piece;
  newBoard[move.fromRow][move.fromCol] = null;

  // Promotion
  if (move.promotion) {
    newBoard[move.toRow][move.toCol] = { color: piece.color, type: move.promotion };
  }

  // Castling: move rook
  if (move.castle) {
    if (move.castle === 'K') {
      const rookRow = piece.color === 'w' ? 7 : 0;
      newBoard[rookRow][5] = newBoard[rookRow][7];
      newBoard[rookRow][7] = null;
    } else {
      const rookRow = piece.color === 'w' ? 7 : 0;
      newBoard[rookRow][3] = newBoard[rookRow][0];
      newBoard[rookRow][0] = null;
    }
  }

  // En passant: remove captured pawn
  if (move.enPassant) {
    newBoard[move.fromRow][move.toCol] = null;
  }

  return newBoard;
}

export function applyMove(state: GameState, move: Move): GameState {
  const newBoard = applyMoveToBoard(state.board, move);
  const piece = state.board[move.fromRow][move.fromCol]!;
  const newCastling = { ...state.castling };
  const newCaptured = { w: [...state.capturedPieces.w], b: [...state.capturedPieces.b] };

  // Track captured pieces
  if (move.captured) {
    newCaptured[move.captured.color].push(move.captured.type);
  }

  // Update castling rights
  if (piece.type === 'K') {
    if (piece.color === 'w') { newCastling.wK = false; newCastling.wQ = false; }
    else { newCastling.bK = false; newCastling.bQ = false; }
  }
  if (piece.type === 'R') {
    if (piece.color === 'w' && move.fromRow === 7) {
      if (move.fromCol === 7) newCastling.wK = false;
      if (move.fromCol === 0) newCastling.wQ = false;
    }
    if (piece.color === 'b' && move.fromRow === 0) {
      if (move.fromCol === 7) newCastling.bK = false;
      if (move.fromCol === 0) newCastling.bQ = false;
    }
  }
  // If a rook is captured
  if (move.toRow === 0 && move.toCol === 7) newCastling.bK = false;
  if (move.toRow === 0 && move.toCol === 0) newCastling.bQ = false;
  if (move.toRow === 7 && move.toCol === 7) newCastling.wK = false;
  if (move.toRow === 7 && move.toCol === 0) newCastling.wQ = false;

  // En passant target
  let newEP: [number, number] | null = null;
  if (piece.type === 'P' && Math.abs(move.toRow - move.fromRow) === 2) {
    newEP = [(move.fromRow + move.toRow) / 2, move.fromCol];
  }

  // Half move clock
  const newHalfMove = (piece.type === 'P' || move.captured) ? 0 : state.halfMoveClock + 1;

  const newTurn = opponent(state.turn);
  const newFullMove = state.turn === 'b' ? state.fullMoveNumber + 1 : state.fullMoveNumber;

  const newState: GameState = {
    board: newBoard,
    turn: newTurn,
    castling: newCastling,
    enPassantTarget: newEP,
    halfMoveClock: newHalfMove,
    fullMoveNumber: newFullMove,
    moveHistory: [...state.moveHistory, move],
    capturedPieces: newCaptured,
    status: 'playing',
    winner: null,
  };

  // Check for end conditions
  const legalMoves = generateLegalMoves(newState);
  if (legalMoves.length === 0) {
    if (isInCheck(newBoard, newTurn)) {
      newState.status = 'checkmate';
      newState.winner = state.turn;
    } else {
      newState.status = 'stalemate';
    }
  } else if (newHalfMove >= 100) {
    newState.status = 'draw';
  } else if (isInsufficientMaterial(newBoard)) {
    newState.status = 'draw';
  }

  return newState;
}

function isInsufficientMaterial(board: Board): boolean {
  const pieces: { color: PieceColor; type: PieceType }[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]) pieces.push(board[r][c]!);
    }
  }

  // K vs K
  if (pieces.length === 2) return true;
  // K+B vs K or K+N vs K
  if (pieces.length === 3) {
    const nonKing = pieces.find(p => p.type !== 'K');
    if (nonKing && (nonKing.type === 'B' || nonKing.type === 'N')) return true;
  }
  return false;
}

// =============================================================================
// MOVE NOTATION
// =============================================================================

const COL_NAMES = 'abcdefgh';

export function moveToAlgebraic(state: GameState, move: Move): string {
  const piece = state.board[move.fromRow][move.fromCol];
  if (!piece) return '';

  // Castling
  if (move.castle === 'K') return 'O-O';
  if (move.castle === 'Q') return 'O-O-O';

  let notation = '';

  if (piece.type !== 'P') {
    notation += piece.type;

    // Disambiguation
    const allMoves = generateLegalMoves(state);
    const ambiguous = allMoves.filter(m =>
      m.toRow === move.toRow && m.toCol === move.toCol &&
      state.board[m.fromRow][m.fromCol]?.type === piece.type &&
      (m.fromRow !== move.fromRow || m.fromCol !== move.fromCol)
    );
    if (ambiguous.length > 0) {
      const sameCol = ambiguous.some(m => m.fromCol === move.fromCol);
      const sameRow = ambiguous.some(m => m.fromRow === move.fromRow);
      if (!sameCol) notation += COL_NAMES[move.fromCol];
      else if (!sameRow) notation += (8 - move.fromRow);
      else notation += COL_NAMES[move.fromCol] + (8 - move.fromRow);
    }
  }

  if (move.captured || move.enPassant) {
    if (piece.type === 'P') notation += COL_NAMES[move.fromCol];
    notation += 'x';
  }

  notation += COL_NAMES[move.toCol] + (8 - move.toRow);

  if (move.promotion) notation += '=' + move.promotion;

  // Check / checkmate
  const newState = applyMove(state, move);
  if (newState.status === 'checkmate') notation += '#';
  else if (isInCheck(newState.board, newState.turn)) notation += '+';

  return notation;
}

// =============================================================================
// AI — MINIMAX + ALPHA-BETA
// =============================================================================

// Piece values for evaluation
const PIECE_VALUES: Record<PieceType, number> = {
  P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000,
};

// Piece-square tables (from white's perspective; flip for black)
const PST_PAWN = [
  [ 0,  0,  0,  0,  0,  0,  0,  0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [ 5,  5, 10, 25, 25, 10,  5,  5],
  [ 0,  0,  0, 20, 20,  0,  0,  0],
  [ 5, -5,-10,  0,  0,-10, -5,  5],
  [ 5, 10, 10,-20,-20, 10, 10,  5],
  [ 0,  0,  0,  0,  0,  0,  0,  0],
];

const PST_KNIGHT = [
  [-50,-40,-30,-30,-30,-30,-40,-50],
  [-40,-20,  0,  0,  0,  0,-20,-40],
  [-30,  0, 10, 15, 15, 10,  0,-30],
  [-30,  5, 15, 20, 20, 15,  5,-30],
  [-30,  0, 15, 20, 20, 15,  0,-30],
  [-30,  5, 10, 15, 15, 10,  5,-30],
  [-40,-20,  0,  5,  5,  0,-20,-40],
  [-50,-40,-30,-30,-30,-30,-40,-50],
];

const PST_BISHOP = [
  [-20,-10,-10,-10,-10,-10,-10,-20],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-10,  0, 10, 10, 10, 10,  0,-10],
  [-10,  5,  5, 10, 10,  5,  5,-10],
  [-10,  0, 10, 10, 10, 10,  0,-10],
  [-10, 10, 10, 10, 10, 10, 10,-10],
  [-10,  5,  0,  0,  0,  0,  5,-10],
  [-20,-10,-10,-10,-10,-10,-10,-20],
];

const PST_ROOK = [
  [ 0,  0,  0,  0,  0,  0,  0,  0],
  [ 5, 10, 10, 10, 10, 10, 10,  5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [ 0,  0,  0,  5,  5,  0,  0,  0],
];

const PST_QUEEN = [
  [-20,-10,-10, -5, -5,-10,-10,-20],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-10,  0,  5,  5,  5,  5,  0,-10],
  [ -5,  0,  5,  5,  5,  5,  0, -5],
  [  0,  0,  5,  5,  5,  5,  0, -5],
  [-10,  5,  5,  5,  5,  5,  0,-10],
  [-10,  0,  5,  0,  0,  0,  0,-10],
  [-20,-10,-10, -5, -5,-10,-10,-20],
];

const PST_KING_MID = [
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-20,-30,-30,-40,-40,-30,-30,-20],
  [-10,-20,-20,-20,-20,-20,-20,-10],
  [ 20, 20,  0,  0,  0,  0, 20, 20],
  [ 20, 30, 10,  0,  0, 10, 30, 20],
];

const PIECE_SQUARE_TABLES: Record<PieceType, number[][]> = {
  P: PST_PAWN, N: PST_KNIGHT, B: PST_BISHOP, R: PST_ROOK, Q: PST_QUEEN, K: PST_KING_MID,
};

function evaluateBoard(state: GameState): number {
  if (state.status === 'checkmate') {
    return state.winner === 'w' ? 100000 : -100000;
  }
  if (state.status === 'stalemate' || state.status === 'draw') return 0;

  let score = 0;
  const board = state.board;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      const pst = PIECE_SQUARE_TABLES[piece.type];
      const pstRow = piece.color === 'w' ? r : 7 - r;
      const value = PIECE_VALUES[piece.type] + pst[pstRow][c];

      score += piece.color === 'w' ? value : -value;
    }
  }

  return score;
}

/** Order moves for better alpha-beta pruning */
function orderMoves(moves: Move[], state: GameState): Move[] {
  return moves.sort((a, b) => {
    let scoreA = 0, scoreB = 0;

    // Captures first (MVV-LVA: Most Valuable Victim - Least Valuable Attacker)
    if (a.captured) scoreA += PIECE_VALUES[a.captured.type] * 10 - PIECE_VALUES[state.board[a.fromRow][a.fromCol]!.type];
    if (b.captured) scoreB += PIECE_VALUES[b.captured.type] * 10 - PIECE_VALUES[state.board[b.fromRow][b.fromCol]!.type];

    // Promotions
    if (a.promotion) scoreA += PIECE_VALUES[a.promotion];
    if (b.promotion) scoreB += PIECE_VALUES[b.promotion];

    return scoreB - scoreA;
  });
}

function minimax(
  state: GameState,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
): number {
  if (depth === 0 || state.status !== 'playing') {
    return evaluateBoard(state);
  }

  let moves = generateLegalMoves(state);
  moves = orderMoves(moves, state);

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      const newState = applyMove(state, move);
      const eval_ = minimax(newState, depth - 1, alpha, beta, false);
      maxEval = Math.max(maxEval, eval_);
      alpha = Math.max(alpha, eval_);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      const newState = applyMove(state, move);
      const eval_ = minimax(newState, depth - 1, alpha, beta, true);
      minEval = Math.min(minEval, eval_);
      beta = Math.min(beta, eval_);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export type Difficulty = 'easy' | 'medium' | 'hard';

const DEPTH_MAP: Record<Difficulty, number> = {
  easy: 1,
  medium: 3,
  hard: 4,
};

export function getBestMove(state: GameState, difficulty: Difficulty): Move | null {
  const moves = generateLegalMoves(state);
  if (moves.length === 0) return null;

  const depth = DEPTH_MAP[difficulty];

  // Easy mode: pick a random move 40% of the time
  if (difficulty === 'easy' && Math.random() < 0.4) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const isMaximizing = state.turn === 'w';
  let bestMove = moves[0];
  let bestEval = isMaximizing ? -Infinity : Infinity;

  const orderedMoves = orderMoves([...moves], state);

  for (const move of orderedMoves) {
    const newState = applyMove(state, move);
    const eval_ = minimax(newState, depth - 1, -Infinity, Infinity, !isMaximizing);

    if (isMaximizing ? eval_ > bestEval : eval_ < bestEval) {
      bestEval = eval_;
      bestMove = move;
    }
  }

  // Add slight randomness on medium to avoid being too predictable
  if (difficulty === 'medium' && Math.random() < 0.15) {
    const goodMoves = orderedMoves.filter(m => {
      const s = applyMove(state, m);
      const e = evaluateBoard(s);
      return Math.abs(e - bestEval) < 50;
    });
    if (goodMoves.length > 1) {
      return goodMoves[Math.floor(Math.random() * goodMoves.length)];
    }
  }

  return bestMove;
}

// =============================================================================
// UNICODE PIECE SYMBOLS
// =============================================================================

export const PIECE_UNICODE: Record<PieceColor, Record<PieceType, string>> = {
  w: { K: '\u2654', Q: '\u2655', R: '\u2656', B: '\u2657', N: '\u2658', P: '\u2659' },
  b: { K: '\u265A', Q: '\u265B', R: '\u265C', B: '\u265D', N: '\u265E', P: '\u265F' },
};
