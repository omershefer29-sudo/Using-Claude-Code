# CLAUDE.md

This file provides guidance for AI assistants (including Claude Code) working in this repository.

## Project Overview

**Chess Learner** is a browser-based chess learning application built with vanilla HTML, CSS, and JavaScript. It features tactical puzzles, guided opening lessons, and a free-practice mode with full chess rule enforcement. No build tools or external dependencies — open `index.html` in a browser to run.

## Repository Structure

```
Using-Claude-Code/
├── CLAUDE.md              # AI assistant guidance (this file)
├── index.html             # Entry point — loads styles and scripts
├── css/
│   └── style.css          # All application styles
└── js/
    ├── chess-engine.js    # Core chess logic: move generation, validation, FEN parsing
    ├── board-ui.js        # Board rendering, click/drag interaction, promotion UI
    ├── puzzles.js         # Tactical puzzle data (FEN positions, solutions, hints)
    ├── lessons.js         # Opening lesson data (step-by-step move sequences)
    └── app.js             # App controller: mode switching, event wiring, state management
```

## Development Setup

No build step required. To run the app:

1. Open `index.html` in any modern browser.

To develop, edit the files directly. Scripts are loaded in dependency order by `index.html`:
`chess-engine.js` → `board-ui.js` → `puzzles.js` → `lessons.js` → `app.js`

## Architecture

- **chess-engine.js** — Self-contained chess engine exposed as `ChessEngine`. Handles board state (FEN), legal move generation, check/checkmate/stalemate detection, castling, en passant, promotion, and undo. No UI concerns.
- **board-ui.js** — Exposed as `BoardUI`. Renders the 8×8 board using Unicode chess pieces, highlights legal moves/last move/check, and handles click-to-move and drag-and-drop. Calls back to the app on moves and promotion.
- **puzzles.js / lessons.js** — Pure data modules (`Puzzles`, `Lessons`) that return puzzle/lesson objects by index. Easy to extend by adding entries to the arrays.
- **app.js** — IIFE that wires everything together. Manages three modes (puzzles, lessons, practice), handles navigation, and delegates move events to the appropriate mode handler.

## Key Conventions

- **No dependencies**: Everything is vanilla JS with no npm, bundlers, or frameworks.
- **Module pattern**: Each JS file uses an IIFE or revealing module pattern, exposing a single global (`ChessEngine`, `BoardUI`, `Puzzles`, `Lessons`).
- **Commit messages**: Use clear, descriptive messages explaining the "why" behind changes.
- **Branch naming**: Feature branches use the `claude/` prefix.
- **File organization**: CSS in `css/`, JavaScript in `js/`, HTML at root.

## Adding Content

- **New puzzles**: Add entries to the `data` array in `js/puzzles.js`. Each puzzle needs: `fen`, `description`, `solution` (array of `{from, to}` in algebraic notation), and `hint`.
- **New lessons**: Add entries to the `data` array in `js/lessons.js`. Each lesson needs: `name`, `description`, and `steps` (array of `{move: {from, to}, explanation}`).

## Guidelines for AI Assistants

- Read existing files before proposing changes.
- Keep changes minimal and focused on what was requested.
- Do not add unnecessary abstractions, comments, or documentation beyond what is needed.
- Maintain the no-dependency, no-build-step approach unless explicitly asked to change it.
- When adding puzzles or lessons, follow the existing data format exactly.
- Update this CLAUDE.md file when significant structural or workflow changes are made.
