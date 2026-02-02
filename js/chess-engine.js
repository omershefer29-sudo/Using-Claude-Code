/**
 * Chess engine with full legal move generation and validation.
 * Handles all standard rules: castling, en passant, promotion, check/checkmate/stalemate.
 */
const ChessEngine = (() => {
  const PIECE_TYPES = { KING: 'k', QUEEN: 'q', ROOK: 'r', BISHOP: 'b', KNIGHT: 'n', PAWN: 'p' };
  const COLORS = { WHITE: 'w', BLACK: 'b' };

  const UNICODE_PIECES = {
    wk: '♔', wq: '♕', wr: '♖', wb: '♗', wn: '♘', wp: '♙',
    bk: '♚', bq: '♛', br: '♜', bb: '♝', bn: '♞', bp: '♟'
  };

  const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  function createGame(fen) {
    return parseFEN(fen || INITIAL_FEN);
  }

  function parseFEN(fen) {
    const parts = fen.split(' ');
    const board = Array(64).fill(null);
    const rows = parts[0].split('/');

    for (let r = 0; r < 8; r++) {
      let col = 0;
      for (const ch of rows[r]) {
        if (ch >= '1' && ch <= '8') {
          col += parseInt(ch);
        } else {
          const color = ch === ch.toUpperCase() ? COLORS.WHITE : COLORS.BLACK;
          const type = ch.toLowerCase();
          board[r * 8 + col] = { color, type };
          col++;
        }
      }
    }

    return {
      board,
      turn: parts[1] === 'w' ? COLORS.WHITE : COLORS.BLACK,
      castling: parts[2] || '-',
      enPassant: parts[3] === '-' ? null : algebraicToIndex(parts[3]),
      halfMoves: parseInt(parts[4]) || 0,
      fullMoves: parseInt(parts[5]) || 1,
      history: []
    };
  }

  function toFEN(game) {
    let fen = '';
    for (let r = 0; r < 8; r++) {
      let empty = 0;
      for (let c = 0; c < 8; c++) {
        const piece = game.board[r * 8 + c];
        if (!piece) {
          empty++;
        } else {
          if (empty > 0) { fen += empty; empty = 0; }
          const ch = piece.color === COLORS.WHITE ? piece.type.toUpperCase() : piece.type;
          fen += ch;
        }
      }
      if (empty > 0) fen += empty;
      if (r < 7) fen += '/';
    }
    fen += ' ' + (game.turn === COLORS.WHITE ? 'w' : 'b');
    fen += ' ' + (game.castling || '-');
    fen += ' ' + (game.enPassant !== null ? indexToAlgebraic(game.enPassant) : '-');
    fen += ' ' + game.halfMoves;
    fen += ' ' + game.fullMoves;
    return fen;
  }

  function algebraicToIndex(sq) {
    const col = sq.charCodeAt(0) - 97;
    const row = 8 - parseInt(sq[1]);
    return row * 8 + col;
  }

  function indexToAlgebraic(i) {
    const col = i % 8;
    const row = Math.floor(i / 8);
    return String.fromCharCode(97 + col) + (8 - row);
  }

  function rowCol(i) {
    return [Math.floor(i / 8), i % 8];
  }

  function idx(r, c) {
    return r * 8 + c;
  }

  function inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function cloneGame(game) {
    return {
      board: game.board.map(p => p ? { ...p } : null),
      turn: game.turn,
      castling: game.castling,
      enPassant: game.enPassant,
      halfMoves: game.halfMoves,
      fullMoves: game.fullMoves,
      history: [...game.history]
    };
  }

  function getPseudoMoves(game, from) {
    const piece = game.board[from];
    if (!piece) return [];
    const [r, c] = rowCol(from);
    const moves = [];
    const color = piece.color;
    const enemy = color === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE;

    function addMove(toR, toC) {
      if (inBounds(toR, toC)) {
        const target = game.board[idx(toR, toC)];
        if (!target || target.color === enemy) {
          moves.push(idx(toR, toC));
        }
      }
    }

    function addSliding(dirs) {
      for (const [dr, dc] of dirs) {
        let nr = r + dr, nc = c + dc;
        while (inBounds(nr, nc)) {
          const target = game.board[idx(nr, nc)];
          if (target) {
            if (target.color === enemy) moves.push(idx(nr, nc));
            break;
          }
          moves.push(idx(nr, nc));
          nr += dr;
          nc += dc;
        }
      }
    }

    switch (piece.type) {
      case PIECE_TYPES.KNIGHT:
        for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
          addMove(r + dr, c + dc);
        }
        break;

      case PIECE_TYPES.BISHOP:
        addSliding([[-1,-1],[-1,1],[1,-1],[1,1]]);
        break;

      case PIECE_TYPES.ROOK:
        addSliding([[-1,0],[1,0],[0,-1],[0,1]]);
        break;

      case PIECE_TYPES.QUEEN:
        addSliding([[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]);
        break;

      case PIECE_TYPES.KING:
        for (const [dr, dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]) {
          addMove(r + dr, c + dc);
        }
        // Castling
        if (color === COLORS.WHITE && r === 7 && c === 4) {
          if (game.castling.includes('K') && !game.board[idx(7,5)] && !game.board[idx(7,6)] && game.board[idx(7,7)]?.type === 'r') {
            if (!isSquareAttacked(game, idx(7,4), enemy) && !isSquareAttacked(game, idx(7,5), enemy)) {
              moves.push(idx(7, 6));
            }
          }
          if (game.castling.includes('Q') && !game.board[idx(7,3)] && !game.board[idx(7,2)] && !game.board[idx(7,1)] && game.board[idx(7,0)]?.type === 'r') {
            if (!isSquareAttacked(game, idx(7,4), enemy) && !isSquareAttacked(game, idx(7,3), enemy)) {
              moves.push(idx(7, 2));
            }
          }
        }
        if (color === COLORS.BLACK && r === 0 && c === 4) {
          if (game.castling.includes('k') && !game.board[idx(0,5)] && !game.board[idx(0,6)] && game.board[idx(0,7)]?.type === 'r') {
            if (!isSquareAttacked(game, idx(0,4), enemy) && !isSquareAttacked(game, idx(0,5), enemy)) {
              moves.push(idx(0, 6));
            }
          }
          if (game.castling.includes('q') && !game.board[idx(0,3)] && !game.board[idx(0,2)] && !game.board[idx(0,1)] && game.board[idx(0,0)]?.type === 'r') {
            if (!isSquareAttacked(game, idx(0,4), enemy) && !isSquareAttacked(game, idx(0,3), enemy)) {
              moves.push(idx(0, 2));
            }
          }
        }
        break;

      case PIECE_TYPES.PAWN: {
        const dir = color === COLORS.WHITE ? -1 : 1;
        const startRow = color === COLORS.WHITE ? 6 : 1;
        // Forward one
        if (inBounds(r + dir, c) && !game.board[idx(r + dir, c)]) {
          moves.push(idx(r + dir, c));
          // Forward two from start
          if (r === startRow && !game.board[idx(r + 2 * dir, c)]) {
            moves.push(idx(r + 2 * dir, c));
          }
        }
        // Captures
        for (const dc of [-1, 1]) {
          if (inBounds(r + dir, c + dc)) {
            const target = game.board[idx(r + dir, c + dc)];
            if (target && target.color === enemy) {
              moves.push(idx(r + dir, c + dc));
            }
            // En passant
            if (game.enPassant === idx(r + dir, c + dc)) {
              moves.push(idx(r + dir, c + dc));
            }
          }
        }
        break;
      }
    }

    return moves;
  }

  function isSquareAttacked(game, square, byColor) {
    for (let i = 0; i < 64; i++) {
      const piece = game.board[i];
      if (piece && piece.color === byColor) {
        const [r, c] = rowCol(i);
        const [tr, tc] = rowCol(square);

        switch (piece.type) {
          case PIECE_TYPES.PAWN: {
            const dir = byColor === COLORS.WHITE ? -1 : 1;
            if (tr === r + dir && Math.abs(tc - c) === 1) return true;
            break;
          }
          case PIECE_TYPES.KNIGHT: {
            const dr = Math.abs(tr - r), dc = Math.abs(tc - c);
            if ((dr === 2 && dc === 1) || (dr === 1 && dc === 2)) return true;
            break;
          }
          case PIECE_TYPES.KING: {
            if (Math.abs(tr - r) <= 1 && Math.abs(tc - c) <= 1) return true;
            break;
          }
          case PIECE_TYPES.BISHOP:
          case PIECE_TYPES.ROOK:
          case PIECE_TYPES.QUEEN: {
            const dr = tr - r, dc = tc - c;
            const isDiag = Math.abs(dr) === Math.abs(dc) && dr !== 0;
            const isStraight = (dr === 0 || dc === 0) && (dr !== 0 || dc !== 0);
            if (piece.type === PIECE_TYPES.BISHOP && !isDiag) break;
            if (piece.type === PIECE_TYPES.ROOK && !isStraight) break;
            if (!isDiag && !isStraight) break;
            const stepR = dr === 0 ? 0 : dr / Math.abs(dr);
            const stepC = dc === 0 ? 0 : dc / Math.abs(dc);
            let cr = r + stepR, cc = c + stepC;
            let blocked = false;
            while (cr !== tr || cc !== tc) {
              if (game.board[idx(cr, cc)]) { blocked = true; break; }
              cr += stepR;
              cc += stepC;
            }
            if (!blocked) return true;
            break;
          }
        }
      }
    }
    return false;
  }

  function findKing(game, color) {
    for (let i = 0; i < 64; i++) {
      const p = game.board[i];
      if (p && p.type === PIECE_TYPES.KING && p.color === color) return i;
    }
    return -1;
  }

  function isInCheck(game, color) {
    const king = findKing(game, color);
    if (king === -1) return false;
    const enemy = color === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE;
    return isSquareAttacked(game, king, enemy);
  }

  function getLegalMoves(game, from) {
    const piece = game.board[from];
    if (!piece || piece.color !== game.turn) return [];

    const pseudoMoves = getPseudoMoves(game, from);
    const legal = [];

    for (const to of pseudoMoves) {
      const testGame = cloneGame(game);
      applyMoveRaw(testGame, from, to);
      if (!isInCheck(testGame, piece.color)) {
        legal.push(to);
      }
    }

    return legal;
  }

  function getAllLegalMoves(game) {
    const moves = [];
    for (let i = 0; i < 64; i++) {
      const piece = game.board[i];
      if (piece && piece.color === game.turn) {
        const targets = getLegalMoves(game, i);
        for (const to of targets) {
          moves.push({ from: i, to });
        }
      }
    }
    return moves;
  }

  function applyMoveRaw(game, from, to) {
    const piece = game.board[from];
    const captured = game.board[to];
    const [fromR, fromC] = rowCol(from);
    const [toR, toC] = rowCol(to);

    // En passant capture
    if (piece.type === PIECE_TYPES.PAWN && to === game.enPassant) {
      const epCaptureRow = piece.color === COLORS.WHITE ? toR + 1 : toR - 1;
      game.board[idx(epCaptureRow, toC)] = null;
    }

    // Castling rook movement
    if (piece.type === PIECE_TYPES.KING && Math.abs(toC - fromC) === 2) {
      if (toC === 6) { // Kingside
        game.board[idx(fromR, 5)] = game.board[idx(fromR, 7)];
        game.board[idx(fromR, 7)] = null;
      } else if (toC === 2) { // Queenside
        game.board[idx(fromR, 3)] = game.board[idx(fromR, 0)];
        game.board[idx(fromR, 0)] = null;
      }
    }

    game.board[to] = piece;
    game.board[from] = null;

    // En passant target
    if (piece.type === PIECE_TYPES.PAWN && Math.abs(toR - fromR) === 2) {
      game.enPassant = idx((fromR + toR) / 2, fromC);
    } else {
      game.enPassant = null;
    }

    // Update castling rights
    if (piece.type === PIECE_TYPES.KING) {
      if (piece.color === COLORS.WHITE) {
        game.castling = game.castling.replace('K', '').replace('Q', '');
      } else {
        game.castling = game.castling.replace('k', '').replace('q', '');
      }
    }
    if (piece.type === PIECE_TYPES.ROOK) {
      if (from === idx(7, 7)) game.castling = game.castling.replace('K', '');
      if (from === idx(7, 0)) game.castling = game.castling.replace('Q', '');
      if (from === idx(0, 7)) game.castling = game.castling.replace('k', '');
      if (from === idx(0, 0)) game.castling = game.castling.replace('q', '');
    }
    if (captured?.type === PIECE_TYPES.ROOK) {
      if (to === idx(7, 7)) game.castling = game.castling.replace('K', '');
      if (to === idx(7, 0)) game.castling = game.castling.replace('Q', '');
      if (to === idx(0, 7)) game.castling = game.castling.replace('k', '');
      if (to === idx(0, 0)) game.castling = game.castling.replace('q', '');
    }
    if (!game.castling) game.castling = '-';
  }

  function makeMove(game, from, to, promotionType) {
    const piece = game.board[from];
    if (!piece) return null;

    const legal = getLegalMoves(game, from);
    if (!legal.includes(to)) return null;

    const [toR] = rowCol(to);
    const isPromotion = piece.type === PIECE_TYPES.PAWN && (toR === 0 || toR === 7);

    if (isPromotion && !promotionType) {
      return { needsPromotion: true, from, to };
    }

    const moveRecord = {
      from,
      to,
      piece: { ...piece },
      captured: game.board[to] ? { ...game.board[to] } : null,
      castling: game.castling,
      enPassant: game.enPassant,
      halfMoves: game.halfMoves,
      isEnPassant: piece.type === PIECE_TYPES.PAWN && to === game.enPassant,
      isCastle: piece.type === PIECE_TYPES.KING && Math.abs((to % 8) - (from % 8)) === 2,
      promotion: isPromotion ? promotionType : null
    };

    // Update half-move clock
    if (piece.type === PIECE_TYPES.PAWN || game.board[to]) {
      game.halfMoves = 0;
    } else {
      game.halfMoves++;
    }

    applyMoveRaw(game, from, to);

    // Promotion
    if (isPromotion) {
      game.board[to] = { color: piece.color, type: promotionType };
    }

    // Switch turn
    if (game.turn === COLORS.BLACK) game.fullMoves++;
    game.turn = game.turn === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE;

    game.history.push(moveRecord);

    // Notation
    moveRecord.notation = getMoveNotation(game, moveRecord);

    return moveRecord;
  }

  function undoMove(game) {
    if (game.history.length === 0) return false;
    const move = game.history.pop();

    // Restore turn
    game.turn = move.piece.color;
    if (move.piece.color === COLORS.BLACK) game.fullMoves--;
    game.castling = move.castling;
    game.enPassant = move.enPassant;
    game.halfMoves = move.halfMoves;

    // Move piece back
    game.board[move.from] = move.piece;
    game.board[move.to] = move.captured;

    // Undo en passant capture
    if (move.isEnPassant) {
      const dir = move.piece.color === COLORS.WHITE ? 1 : -1;
      const [toR, toC] = rowCol(move.to);
      const enemy = move.piece.color === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE;
      game.board[idx(toR + dir, toC)] = { color: enemy, type: PIECE_TYPES.PAWN };
      game.board[move.to] = null;
    }

    // Undo castling
    if (move.isCastle) {
      const [r] = rowCol(move.from);
      const toC = move.to % 8;
      if (toC === 6) {
        game.board[idx(r, 7)] = game.board[idx(r, 5)];
        game.board[idx(r, 5)] = null;
      } else if (toC === 2) {
        game.board[idx(r, 0)] = game.board[idx(r, 3)];
        game.board[idx(r, 3)] = null;
      }
    }

    return true;
  }

  function getMoveNotation(gameAfterMove, moveRecord) {
    const { from, to, piece, captured, isCastle, promotion, isEnPassant } = moveRecord;
    if (isCastle) {
      return (to % 8) === 6 ? 'O-O' : 'O-O-O';
    }

    let notation = '';
    const fromAlg = indexToAlgebraic(from);
    const toAlg = indexToAlgebraic(to);

    if (piece.type === PIECE_TYPES.PAWN) {
      if (captured || isEnPassant) {
        notation = fromAlg[0] + 'x' + toAlg;
      } else {
        notation = toAlg;
      }
      if (promotion) {
        notation += '=' + promotion.toUpperCase();
      }
    } else {
      notation = piece.type.toUpperCase() + (captured ? 'x' : '') + toAlg;
    }

    if (isInCheck(gameAfterMove, gameAfterMove.turn)) {
      const moves = getAllLegalMoves(gameAfterMove);
      notation += moves.length === 0 ? '#' : '+';
    }

    return notation;
  }

  function getGameStatus(game) {
    const moves = getAllLegalMoves(game);
    const inCheck = isInCheck(game, game.turn);

    if (moves.length === 0) {
      if (inCheck) return { over: true, result: game.turn === COLORS.WHITE ? 'black_wins' : 'white_wins', reason: 'checkmate' };
      return { over: true, result: 'draw', reason: 'stalemate' };
    }

    if (game.halfMoves >= 100) {
      return { over: true, result: 'draw', reason: '50-move rule' };
    }

    // Insufficient material
    const pieces = game.board.filter(Boolean);
    if (pieces.length === 2) return { over: true, result: 'draw', reason: 'insufficient material' };
    if (pieces.length === 3) {
      const nonKing = pieces.find(p => p.type !== PIECE_TYPES.KING);
      if (nonKing && (nonKing.type === PIECE_TYPES.BISHOP || nonKing.type === PIECE_TYPES.KNIGHT)) {
        return { over: true, result: 'draw', reason: 'insufficient material' };
      }
    }

    return { over: false, inCheck };
  }

  return {
    PIECE_TYPES, COLORS, UNICODE_PIECES, INITIAL_FEN,
    createGame, parseFEN, toFEN,
    algebraicToIndex, indexToAlgebraic, rowCol, idx,
    getLegalMoves, getAllLegalMoves, makeMove, undoMove,
    isInCheck, getGameStatus, cloneGame, findKing
  };
})();
