/**
 * App controller — ties together the board UI, puzzles, lessons, and practice modes.
 */
(function () {
  let currentMode = 'puzzles';
  let game = null;

  // Puzzle state
  let puzzleIndex = 0;
  let puzzleSolveStep = 0;

  // Lesson state
  let lessonIndex = 0;
  let lessonStep = 0;
  let lessonGame = null;

  // DOM refs
  const boardEl = document.getElementById('chessboard');
  const moveIndicator = document.getElementById('move-indicator');
  const navBtns = document.querySelectorAll('.nav-btn');
  const panels = document.querySelectorAll('.panel-content');
  const promotionModal = document.getElementById('promotion-modal');
  const promotionChoices = document.getElementById('promotion-choices');

  // Puzzle DOM
  const puzzleDesc = document.getElementById('puzzle-description');
  const puzzleFeedback = document.getElementById('puzzle-feedback');
  const puzzleCounter = document.getElementById('puzzle-counter');
  const hintBtn = document.getElementById('hint-btn');
  const showSolutionBtn = document.getElementById('show-solution-btn');
  const nextPuzzleBtn = document.getElementById('next-puzzle-btn');

  // Lesson DOM
  const lessonSelect = document.getElementById('lesson-select');
  const lessonDesc = document.getElementById('lesson-description');
  const lessonPrevBtn = document.getElementById('lesson-prev-btn');
  const lessonNextBtn = document.getElementById('lesson-next-btn');
  const lessonStepCounter = document.getElementById('lesson-step-counter');

  // Practice DOM
  const resetBtn = document.getElementById('reset-btn');
  const undoBtn = document.getElementById('undo-btn');
  const flipBtn = document.getElementById('flip-btn');
  const moveList = document.getElementById('move-list');

  // Pending promotion
  let pendingPromotion = null;

  // Initialize board UI
  BoardUI.init(boardEl, {
    onMove: handleMove,
    onPromotionNeeded: handlePromotionNeeded
  });

  // Navigation
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      switchMode(mode);
    });
  });

  function switchMode(mode) {
    currentMode = mode;
    navBtns.forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    panels.forEach(p => {
      p.classList.toggle('active',
        p.id === mode + '-panel'
      );
    });

    if (mode === 'puzzles') loadPuzzle();
    else if (mode === 'lessons') loadLesson();
    else if (mode === 'practice') startPractice();
  }

  function updateMoveIndicator() {
    if (!game) return;
    const status = ChessEngine.getGameStatus(game);
    if (status.over) {
      if (status.reason === 'checkmate') {
        moveIndicator.textContent = (status.result === 'white_wins' ? 'White' : 'Black') + ' wins by checkmate!';
      } else {
        moveIndicator.textContent = 'Draw — ' + status.reason;
      }
    } else {
      const turn = game.turn === ChessEngine.COLORS.WHITE ? 'White' : 'Black';
      moveIndicator.textContent = turn + ' to move' + (status.inCheck ? ' (check!)' : '');
    }
  }

  // === PUZZLES ===

  function loadPuzzle() {
    const puzzle = Puzzles.get(puzzleIndex);
    game = ChessEngine.createGame(puzzle.fen);
    puzzleSolveStep = 0;

    BoardUI.setGame(game);
    BoardUI.setInteractive(true);
    BoardUI.setFlipped(game.turn === ChessEngine.COLORS.BLACK);

    puzzleDesc.textContent = puzzle.description;
    puzzleFeedback.textContent = '';
    puzzleFeedback.className = '';
    puzzleCounter.textContent = `Puzzle ${puzzleIndex + 1} / ${Puzzles.getCount()}`;
    updateMoveIndicator();
  }

  hintBtn.addEventListener('click', () => {
    const puzzle = Puzzles.get(puzzleIndex);
    puzzleFeedback.textContent = puzzle.hint;
    puzzleFeedback.className = 'hint';
  });

  showSolutionBtn.addEventListener('click', () => {
    const puzzle = Puzzles.get(puzzleIndex);
    const sol = puzzle.solution[puzzleSolveStep];
    if (sol) {
      const result = ChessEngine.makeMove(game, sol.from, sol.to, 'q');
      if (result && !result.needsPromotion) {
        BoardUI.setLastMove(sol.from, sol.to);
        BoardUI.render();
        puzzleFeedback.textContent = 'Solution: ' + ChessEngine.indexToAlgebraic(sol.from) + ' → ' + ChessEngine.indexToAlgebraic(sol.to);
        puzzleFeedback.className = 'hint';
        BoardUI.setInteractive(false);
        updateMoveIndicator();
      }
    }
  });

  nextPuzzleBtn.addEventListener('click', () => {
    puzzleIndex = (puzzleIndex + 1) % Puzzles.getCount();
    loadPuzzle();
  });

  function handlePuzzleMove(moveRecord) {
    const puzzle = Puzzles.get(puzzleIndex);
    const expected = puzzle.solution[puzzleSolveStep];

    if (expected && moveRecord.from === expected.from && moveRecord.to === expected.to) {
      puzzleSolveStep++;
      if (puzzleSolveStep >= puzzle.solution.length) {
        puzzleFeedback.textContent = 'Correct! Well done!';
        puzzleFeedback.className = 'correct';
        BoardUI.setInteractive(false);
      } else {
        puzzleFeedback.textContent = 'Good! Find the next move...';
        puzzleFeedback.className = 'correct';
      }
    } else {
      puzzleFeedback.textContent = 'Not quite — try again!';
      puzzleFeedback.className = 'wrong';
      ChessEngine.undoMove(game);
      BoardUI.render();
    }
    updateMoveIndicator();
  }

  // === LESSONS ===

  lessonSelect.addEventListener('change', () => {
    lessonIndex = parseInt(lessonSelect.value);
    lessonStep = 0;
    loadLesson();
  });

  lessonPrevBtn.addEventListener('click', () => {
    if (lessonStep > 0) {
      lessonStep--;
      loadLesson();
    }
  });

  lessonNextBtn.addEventListener('click', () => {
    const lesson = Lessons.get(lessonIndex);
    if (lessonStep < lesson.steps.length - 1) {
      lessonStep++;
      loadLesson();
    }
  });

  function loadLesson() {
    const lesson = Lessons.get(lessonIndex);
    // Build position up to current step
    lessonGame = ChessEngine.createGame();

    for (let i = 0; i <= lessonStep; i++) {
      const step = lesson.steps[i];
      ChessEngine.makeMove(lessonGame, step.move.from, step.move.to, 'q');
    }

    game = lessonGame;
    BoardUI.setGame(game);
    BoardUI.setInteractive(false);
    BoardUI.setFlipped(false);

    const step = lesson.steps[lessonStep];
    BoardUI.setLastMove(step.move.from, step.move.to);
    BoardUI.render();

    lessonDesc.textContent = step.explanation;
    lessonStepCounter.textContent = `Step ${lessonStep + 1} / ${lesson.steps.length}`;
    lessonPrevBtn.disabled = lessonStep === 0;
    lessonNextBtn.disabled = lessonStep >= lesson.steps.length - 1;
    updateMoveIndicator();
  }

  // === PRACTICE ===

  function startPractice() {
    game = ChessEngine.createGame();
    BoardUI.setGame(game);
    BoardUI.setInteractive(true);
    BoardUI.setFlipped(false);
    moveList.innerHTML = '';
    updateMoveIndicator();
  }

  resetBtn.addEventListener('click', startPractice);

  undoBtn.addEventListener('click', () => {
    if (currentMode !== 'practice') return;
    ChessEngine.undoMove(game);
    BoardUI.render();
    renderMoveList();
    updateMoveIndicator();
  });

  flipBtn.addEventListener('click', () => {
    BoardUI.setFlipped(!BoardUI.getFlipped());
  });

  function renderMoveList() {
    moveList.innerHTML = '';
    const history = game.history;
    for (let i = 0; i < history.length; i += 2) {
      const moveNum = Math.floor(i / 2) + 1;
      const pair = document.createElement('div');
      pair.className = 'move-pair';

      const numSpan = document.createElement('span');
      numSpan.className = 'move-number';
      numSpan.textContent = moveNum + '.';
      pair.appendChild(numSpan);

      const whiteSpan = document.createElement('span');
      whiteSpan.textContent = history[i].notation || '...';
      pair.appendChild(whiteSpan);

      if (history[i + 1]) {
        const blackSpan = document.createElement('span');
        blackSpan.textContent = history[i + 1].notation || '...';
        pair.appendChild(blackSpan);
      }

      moveList.appendChild(pair);
    }
    moveList.scrollTop = moveList.scrollHeight;
  }

  function handlePracticeMove() {
    renderMoveList();
    updateMoveIndicator();
  }

  // === MOVE DISPATCH ===

  function handleMove(moveRecord) {
    BoardUI.setLastMove(moveRecord.from, moveRecord.to);
    BoardUI.render();

    if (currentMode === 'puzzles') handlePuzzleMove(moveRecord);
    else if (currentMode === 'practice') handlePracticeMove();
  }

  // === PROMOTION ===

  function handlePromotionNeeded(from, to) {
    pendingPromotion = { from, to };
    const color = game.turn;
    promotionChoices.innerHTML = '';

    for (const type of ['q', 'r', 'b', 'n']) {
      const btn = document.createElement('div');
      btn.className = 'promo-piece';
      btn.textContent = ChessEngine.UNICODE_PIECES[color + type];
      btn.addEventListener('click', () => {
        promotionModal.classList.add('hidden');
        BoardUI.completePromotion(pendingPromotion.from, pendingPromotion.to, type);
        pendingPromotion = null;
      });
      promotionChoices.appendChild(btn);
    }

    promotionModal.classList.remove('hidden');
  }

  // Boot
  switchMode('puzzles');
})();
