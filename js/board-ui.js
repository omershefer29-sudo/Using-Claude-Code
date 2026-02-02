/**
 * Board UI — renders the chessboard and handles user interaction
 * (click-to-move and drag-and-drop).
 */
const BoardUI = (() => {
  let boardEl = null;
  let game = null;
  let flipped = false;
  let selectedSquare = null;
  let legalTargets = [];
  let onMoveCallback = null;
  let onPromotionNeeded = null;
  let interactive = true;
  let lastMove = null;
  let dragPiece = null;
  let dragFrom = null;

  function init(element, callbacks = {}) {
    boardEl = element;
    onMoveCallback = callbacks.onMove || null;
    onPromotionNeeded = callbacks.onPromotionNeeded || null;
    boardEl.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }

  function setGame(g) {
    game = g;
    selectedSquare = null;
    legalTargets = [];
    lastMove = null;
    render();
  }

  function setInteractive(val) {
    interactive = val;
  }

  function setFlipped(val) {
    flipped = val;
    render();
  }

  function getFlipped() {
    return flipped;
  }

  function setLastMove(from, to) {
    lastMove = { from, to };
  }

  function render() {
    if (!boardEl || !game) return;
    boardEl.innerHTML = '';

    const kingIdx = ChessEngine.findKing(game, game.turn);
    const inCheck = ChessEngine.isInCheck(game, game.turn);

    for (let i = 0; i < 64; i++) {
      const displayIdx = flipped ? 63 - i : i;
      const [r, c] = ChessEngine.rowCol(displayIdx);
      const isLight = (r + c) % 2 === 0;

      const sq = document.createElement('div');
      sq.className = 'square ' + (isLight ? 'light' : 'dark');
      sq.dataset.index = displayIdx;

      if (selectedSquare === displayIdx) sq.classList.add('selected');
      if (legalTargets.includes(displayIdx)) {
        sq.classList.add(game.board[displayIdx] ? 'legal-capture' : 'legal-move');
      }
      if (lastMove && (lastMove.from === displayIdx || lastMove.to === displayIdx)) {
        sq.classList.add('last-move');
      }
      if (inCheck && displayIdx === kingIdx) {
        sq.classList.add('check');
      }

      const piece = game.board[displayIdx];
      if (piece) {
        sq.textContent = ChessEngine.UNICODE_PIECES[piece.color + piece.type];
      }

      boardEl.appendChild(sq);
    }
  }

  function onMouseDown(e) {
    if (!interactive || !game) return;
    const sq = e.target.closest('.square');
    if (!sq) return;

    const index = parseInt(sq.dataset.index);
    const piece = game.board[index];

    // If a square is already selected, try moving
    if (selectedSquare !== null && legalTargets.includes(index)) {
      attemptMove(selectedSquare, index);
      return;
    }

    // Select a new piece
    if (piece && piece.color === game.turn) {
      selectedSquare = index;
      legalTargets = ChessEngine.getLegalMoves(game, index);
      render();

      // Start drag
      dragFrom = index;
      dragPiece = document.createElement('div');
      dragPiece.className = 'piece-dragging';
      dragPiece.textContent = ChessEngine.UNICODE_PIECES[piece.color + piece.type];
      dragPiece.style.left = e.clientX + 'px';
      dragPiece.style.top = e.clientY + 'px';
      document.body.appendChild(dragPiece);

      // Hide piece on original square
      const squares = boardEl.querySelectorAll('.square');
      for (const s of squares) {
        if (parseInt(s.dataset.index) === index) {
          s.classList.add('dragging');
          break;
        }
      }
    } else {
      selectedSquare = null;
      legalTargets = [];
      render();
    }
  }

  function onMouseMove(e) {
    if (dragPiece) {
      dragPiece.style.left = e.clientX + 'px';
      dragPiece.style.top = e.clientY + 'px';
    }
  }

  function onMouseUp(e) {
    if (dragPiece) {
      document.body.removeChild(dragPiece);
      dragPiece = null;

      // Find which square we dropped on
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const sq = el?.closest('.square');
      if (sq && dragFrom !== null) {
        const dropIndex = parseInt(sq.dataset.index);
        if (legalTargets.includes(dropIndex)) {
          attemptMove(dragFrom, dropIndex);
          dragFrom = null;
          return;
        }
      }
      dragFrom = null;
      render();
    }
  }

  function attemptMove(from, to) {
    const result = ChessEngine.makeMove(game, from, to);
    if (!result) {
      selectedSquare = null;
      legalTargets = [];
      render();
      return;
    }

    if (result.needsPromotion) {
      if (onPromotionNeeded) {
        onPromotionNeeded(from, to);
      }
      return;
    }

    selectedSquare = null;
    legalTargets = [];
    lastMove = { from, to };
    render();

    if (onMoveCallback) onMoveCallback(result);
  }

  function completePromotion(from, to, type) {
    const result = ChessEngine.makeMove(game, from, to, type);
    if (result && !result.needsPromotion) {
      selectedSquare = null;
      legalTargets = [];
      lastMove = { from, to };
      render();
      if (onMoveCallback) onMoveCallback(result);
    }
  }

  return {
    init, setGame, render, setInteractive, setFlipped, getFlipped,
    setLastMove, completePromotion
  };
})();
