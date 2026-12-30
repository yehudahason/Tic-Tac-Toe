# Frontend Mentor - Tic Tac Toe solution

This is a solution to the [Tic Tac Toe game challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/tic-tac-toe-game-Re7ZF_E2v). It is a responsive, accessible Tic Tac Toe game built with React and TypeScript, featuring local multiplayer and three computer difficulty levels.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [Features](#features)
- [Accessibility](#accessibility)
- [My process](#my-process)
- [Getting started](#getting-started)
- [Testing](#testing)
- [Author](#author)

## Overview

### The challenge

Build a Tic Tac Toe game that supports:

- Responsive layouts for different screen sizes.
- Interactive hover and keyboard focus states.
- Single-player games against the computer and local two-player games.
- Winning-line detection, round results, and restart controls.
- Bonus improvements including persistent scores and a strategic computer opponent.

### Screenshot

![Screenshot of the Tic Tac Toe application](./screenshot.png)

### Links

- [Live site](https://yehudahason.github.io/Tic-Tac-Toe/)
- [GitHub repository](https://github.com/yehudahason/Tic-Tac-Toe)
- [Frontend Mentor challenge](https://www.frontendmentor.io/challenges/tic-tac-toe-game-Re7ZF_E2v)

## Features

- Choose X or O before starting a game.
- Play against another person or against the computer.
- Three CPU difficulty levels:
  - **Easy:** randomly selects an available square.
  - **Intermediate:** looks for winning moves, blocks threats, and prioritizes strategic squares.
  - **Hard:** uses the minimax algorithm to choose optimal moves.
- Detect wins and draws and highlight winning squares.
- Track X wins, O wins, and ties.
- Continue playing multiple rounds or quit to the menu.
- Restart with a confirmation dialog or cancel without losing the current round.
- Preserve scores in browser localStorage between visits.

## Accessibility

The game supports keyboard-only play and includes semantic HTML, accessible control names, screen-reader status announcements, visible focus indicators, accessible selection states, modal focus trapping, focus restoration, and forced-colors styling for high-contrast environments.

Screen readers receive information about square positions, selected marks, available moves, player turns, computer moves, scores, and round results.

### Keyboard controls

| Key | Action |
| --- | --- |
| Tab / Shift + Tab | Move between interactive controls |
| Arrow keys | Navigate the game board |
| Enter / Space | Activate the focused control or play a mark |
| Home / End | Move to the first or last square in the current row |
| Ctrl + Home / End | Move to the first or last square on the board |
| Escape | Cancel the restart confirmation |

## My process

### Built with

- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- React Router
- [Focus Trap React](https://github.com/focus-trap/focus-trap-react)
- Semantic HTML, CSS custom properties, Flexbox, and CSS Grid
- localStorage
- [Vitest](https://vitest.dev/) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- GitHub Pages

### What I learned

This project demonstrates how to separate reusable game logic from React components, manage turns and round state consistently, implement different CPU strategies, and make an interactive game playable without a mouse.

The minimax implementation explores possible future moves to choose an optimal outcome. The test suite verifies that the hard CPU cannot lose against any sequence of legal opponent moves.

### Continued development

Possible improvements include alternating the starting mark between rounds and preserving the entire in-progress game across page refreshes. Currently, X starts each round, and only the scores are persisted.

### AI collaboration

ChatGPT assisted with accessibility improvements, keyboard navigation, regression tests, and browser-based gameplay verification.

## Getting started

Use Node.js and npm. The project was tested with Node.js 24.

```bash
git clone https://github.com/yehudahason/Tic-Tac-Toe.git
cd Tic-Tac-Toe
npm ci
npm run dev
```

Open the local URL printed by Vite. The project uses the `/Tic-Tac-Toe/` base path.

### Production and deployment

```bash
npm run build
npm run preview
```

To publish the production build to the configured GitHub Pages branch:

```bash
npm run deploy
```

## Testing

The project includes **47 automated tests** using Vitest, React Testing Library, and user-event.

| Suite | Coverage |
| --- | --- |
| Game logic | Winning lines, draw detection, legal moves, all three CPU strategies, and minimax |
| Game interactions | Multiplayer and CPU gameplay, keyboard controls, scoring, saved scores, restart and quit actions, and modal focus |

Run the tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Check code quality and the production build:

```bash
npm run lint
npm run build
```

Keyboard-only gameplay has also been verified in a live browser. Manual testing with an actual screen reader remains an additional verification step.

## Author

Coded by **Yehuda Hason**.

- GitHub - [@yehudahason](https://github.com/yehudahason)
- Frontend Mentor - [@yehudahason](https://www.frontendmentor.io/profile/yehudahason)
