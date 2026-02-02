/**
 * Opening lessons — guided step-by-step walkthroughs of popular openings.
 */
const Lessons = (() => {
  const data = [
    {
      name: 'Italian Game',
      description: 'One of the oldest openings, aiming for rapid development and center control.',
      steps: [
        { move: { from: 'e2', to: 'e4' }, explanation: "White opens with 1.e4, claiming the center and freeing the bishop and queen." },
        { move: { from: 'e7', to: 'e5' }, explanation: "Black mirrors with 1...e5, also fighting for the center." },
        { move: { from: 'g1', to: 'f3' }, explanation: "2.Nf3 develops the knight and attacks Black's e5 pawn." },
        { move: { from: 'b8', to: 'c6' }, explanation: "2...Nc6 defends the e5 pawn with a developing move." },
        { move: { from: 'f1', to: 'c4' }, explanation: "3.Bc4 — the Italian Game! The bishop targets the weak f7 square." },
        { move: { from: 'f8', to: 'c5' }, explanation: "3...Bc5 — the Giuoco Piano (Quiet Game). Black develops symmetrically." }
      ]
    },
    {
      name: 'Sicilian Defense',
      description: 'The most popular response to 1.e4 at the top level. Asymmetric and sharp.',
      steps: [
        { move: { from: 'e2', to: 'e4' }, explanation: "White plays 1.e4." },
        { move: { from: 'c7', to: 'c5' }, explanation: "1...c5 — the Sicilian Defense! Black fights for the d4 square without mirroring White." },
        { move: { from: 'g1', to: 'f3' }, explanation: "2.Nf3 develops and prepares d4." },
        { move: { from: 'd7', to: 'd6' }, explanation: "2...d6 supports e5 and prepares to develop pieces." },
        { move: { from: 'd2', to: 'd4' }, explanation: "3.d4 opens the center — the main line of the Open Sicilian." },
        { move: { from: 'c5', to: 'd4' }, explanation: "3...cxd4 captures. Black gets a half-open c-file for counterplay." },
        { move: { from: 'f3', to: 'd4' }, explanation: "4.Nxd4 recaptures. White has a central knight; Black has asymmetric pawn structure." }
      ]
    },
    {
      name: "Queen's Gambit",
      description: "A classical opening where White offers a pawn to gain central control.",
      steps: [
        { move: { from: 'd2', to: 'd4' }, explanation: "1.d4 — White opens with the queen's pawn." },
        { move: { from: 'd7', to: 'd5' }, explanation: "1...d5 mirrors, contesting the center." },
        { move: { from: 'c2', to: 'c4' }, explanation: "2.c4 — the Queen's Gambit! White offers the c-pawn to lure Black's d-pawn away from the center." },
        { move: { from: 'e7', to: 'e6' }, explanation: "2...e6 — the Queen's Gambit Declined. Black solidly defends d5." },
        { move: { from: 'b1', to: 'c3' }, explanation: "3.Nc3 develops and adds pressure to d5." },
        { move: { from: 'g8', to: 'f6' }, explanation: "3...Nf6 develops and also defends d5." }
      ]
    },
    {
      name: 'French Defense',
      description: "A solid defense where Black builds a pawn chain but the light-squared bishop can be tricky to develop.",
      steps: [
        { move: { from: 'e2', to: 'e4' }, explanation: "1.e4." },
        { move: { from: 'e7', to: 'e6' }, explanation: "1...e6 — the French Defense. Black prepares to play d5 next, challenging the center." },
        { move: { from: 'd2', to: 'd4' }, explanation: "2.d4 claims the full center." },
        { move: { from: 'd7', to: 'd5' }, explanation: "2...d5 strikes at White's e4 pawn — the key tension in the French." },
        { move: { from: 'b1', to: 'c3' }, explanation: "3.Nc3 defends e4. This is the Classical French." },
        { move: { from: 'g8', to: 'f6' }, explanation: "3...Nf6 attacks e4 again. Black builds pressure on White's center." }
      ]
    }
  ];

  function getCount() {
    return data.length;
  }

  function get(index) {
    const lesson = data[index];
    return {
      name: lesson.name,
      description: lesson.description,
      steps: lesson.steps.map(s => ({
        move: {
          from: ChessEngine.algebraicToIndex(s.move.from),
          to: ChessEngine.algebraicToIndex(s.move.to)
        },
        explanation: s.explanation
      }))
    };
  }

  return { getCount, get };
})();
