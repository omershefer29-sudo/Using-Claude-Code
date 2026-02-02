/**
 * Tactical puzzles — each has a FEN position, description, solution sequence,
 * and a hint.
 */
const Puzzles = (() => {
  const data = [
    {
      fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
      description: "Scholar's Mate: White can checkmate in one move!",
      solution: [{ from: 'h5', to: 'f7' }],
      hint: 'Look at the f7 square — it is only defended by the king.'
    },
    {
      fen: 'r1b1k2r/ppppqppp/2n2n2/4p1B1/2B1P3/3P1N2/PPP2PPP/RN1QK2R w KQkq - 0 6',
      description: 'Win material with a pin! Find the best move for White.',
      solution: [{ from: 'c4', to: 'b5' }],
      hint: 'The knight on c6 is protecting something important.'
    },
    {
      fen: 'rnbqk2r/ppp2ppp/3b4/3pp3/8/5NP1/PPPPPPBP/RNBQK2R w KQkq - 0 4',
      description: 'White can win a pawn with a discovered attack. Find it!',
      solution: [{ from: 'f3', to: 'e5' }],
      hint: 'Move the knight to attack, and the bishop on g2 will be revealed.'
    },
    {
      fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 w - - 0 1',
      description: 'Back rank tactics! White to move and win.',
      solution: [{ from: 'b1', to: 'b8' }],
      hint: "Black's king has no escape squares on the back rank."
    },
    {
      fen: 'r1bqr1k1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP1QPPP/R1B2RK1 w - - 0 8',
      description: 'Find the best developing move for White.',
      solution: [{ from: 'c1', to: 'g5' }],
      hint: 'Pin the knight on f6 to the queen.'
    },
    {
      fen: 'r2qkbnr/ppp2ppp/2n5/3pp3/4P1b1/3P1N2/PPP2PPP/RNBQKB1R w KQkq - 0 4',
      description: 'White can win a piece. How?',
      solution: [{ from: 'e4', to: 'd5' }],
      hint: 'Advance the e-pawn to attack the knight on c6 after the exchange.'
    },
    {
      fen: '3rk2r/ppp2ppp/8/3qP3/8/2N5/PPP2PPP/R2QK2R w KQk - 0 12',
      description: 'White can fork the king and queen. Find the move!',
      solution: [{ from: 'c3', to: 'd5' }],
      hint: 'The knight can jump to a powerful central square.'
    },
    {
      fen: 'r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',
      description: 'Remove the defender! White can win material.',
      solution: [{ from: 'f3', to: 'd4' }],
      hint: 'Capture the knight that defends e5.'
    },
    {
      fen: '2kr3r/ppp1bppp/2n2n2/3q4/3P4/2NBBN2/PPP2PPP/R2Q1RK1 w - - 0 10',
      description: 'White has a strong central push. Find it!',
      solution: [{ from: 'd4', to: 'd5' }],
      hint: 'Push the d-pawn to attack the knight and gain space.'
    },
    {
      fen: 'r1b1kb1r/ppppqppp/5n2/4p3/2B1n3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5',
      description: 'Win the knight! White to play.',
      solution: [{ from: 'd3', to: 'e4' }],
      hint: 'A simple pawn capture wins a piece.'
    }
  ];

  function getCount() {
    return data.length;
  }

  function get(index) {
    const p = data[index];
    return {
      fen: p.fen,
      description: p.description,
      hint: p.hint,
      solution: p.solution.map(m => ({
        from: ChessEngine.algebraicToIndex(m.from),
        to: ChessEngine.algebraicToIndex(m.to)
      }))
    };
  }

  return { getCount, get };
})();
