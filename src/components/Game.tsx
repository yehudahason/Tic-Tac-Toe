import { useCallback, useEffect, useState, type KeyboardEvent, type RefObject } from "react";
import {
  type gameStateType,
  type squaresType,
  type playType,
  type players,
  type results,
} from "../types";
import getGameState from "../utils/getGameState";
import interCpuMove from "../utils/getIntermediateCpuMove";
import getAdvanceMove from "../utils/getAdvanceCpuMove";
import getRandomMove from "../utils/getRandomMove";

const playerNames: Record<players, string> = {
  YOU: "You",
  CPU: "Computer",
  P1: "Player 1",
  P2: "Player 2",
};

function position(index: number) {
  return `row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}`;
}

function handleBoardKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
  if (event.altKey || event.metaKey || event.shiftKey) return;
  const column = index % 3;
  let next = index;

  switch (event.key) {
    case "ArrowLeft":
      if (column > 0) next--;
      break;
    case "ArrowRight":
      if (column < 2) next++;
      break;
    case "ArrowUp":
      if (index >= 3) next -= 3;
      break;
    case "ArrowDown":
      if (index < 6) next += 3;
      break;
    case "Home":
      next = event.ctrlKey ? 0 : index - column;
      break;
    case "End":
      next = event.ctrlKey ? 8 : index + 2 - column;
      break;
    default:
      return;
  }

  event.preventDefault();
  event.currentTarget.parentElement
    ?.querySelectorAll<HTMLButtonElement>(".cell")[next]?.focus();
}

export default function Game({
  gameState,
  setGameState,
  squares,
  setSquares,
  pX,
  pO,
  results,
  setResults,
  play,
  turn,
  setTurn,
  firstCellRef,
  restartRef,
  modalOpen,
}: {
  gameState: gameStateType;
  setGameState: React.Dispatch<React.SetStateAction<gameStateType>>;
  squares: squaresType;
  setSquares: React.Dispatch<React.SetStateAction<squaresType>>;
  play: playType;
  pX: players;
  pO: players;
  results: results;
  setResults: React.Dispatch<React.SetStateAction<results>>;
  turn: string;
  setTurn: React.Dispatch<React.SetStateAction<string>>;
  firstCellRef: RefObject<HTMLButtonElement | null>;
  restartRef: RefObject<HTMLButtonElement | null>;
  modalOpen: boolean;
}) {
  const baseUrl = import.meta.env.BASE_URL;
  const currentMark = turn.toUpperCase() as "X" | "O";
  const isCpuTurn = play.against === "CPU" && currentMark !== play.player;
  const canMove = gameState.status === "ongoing" && !isCpuTurn;
  const [lastMove, setLastMove] = useState<{ index: number; mark: "X" | "O" } | null>(null);

  // Commit the board, next turn and result together so announcements never
  // describe an intermediate board with the previous player's turn.
  const applyMove = useCallback((index: number) => {
    if (gameState.status !== "ongoing" || squares[index] !== null) return;

    const newSquares = [...squares];
    newSquares[index] = currentMark;
    const state = getGameState(newSquares);

    setSquares(newSquares);
    setLastMove({ index, mark: currentMark });
    setGameState(state);

    if (state.status === "ongoing") {
      setTurn(currentMark === "X" ? "o" : "x");
    } else if (state.status === "winner" && state.winner !== null && state.winner !== "draw") {
      const winner = state.winner;
      setResults((prev) => ({ ...prev, [winner]: prev[winner] + 1 }));
    } else if (state.status === "draw") {
      setResults((prev) => ({ ...prev, draw: prev.draw + 1 }));
    }
  }, [currentMark, gameState.status, squares, setSquares, setGameState, setTurn, setResults]);

  useEffect(() => {
    if (!isCpuTurn || gameState.status !== "ongoing") return;

    const timer = setTimeout(() => {
      const humanPiece = turn === "x" ? "o" : "x";
      let move: number | null = null;

      switch (play.difficulty) {
        case "EASY":
          move = getRandomMove([...squares]);
          break;
        case "MEDIUM":
          move = interCpuMove([...squares], turn, humanPiece);
          break;
        case "HARD":
          move = getAdvanceMove([...squares], turn, humanPiece);
          break;
      }

      if (move !== null) applyMove(move);
    }, 600);

    return () => clearTimeout(timer);
  }, [isCpuTurn, gameState.status, play.difficulty, squares, turn, applyMove]);

  useEffect(() => {
    localStorage.setItem("tic-tac-toe-results", JSON.stringify(results));
  }, [results]);

  const owner = (mark: "X" | "O") => playerNames[mark === "X" ? pX : pO];
  const moveMessage = lastMove && squares[lastMove.index] === lastMove.mark
    ? `${owner(lastMove.mark)} played ${lastMove.mark}, ${position(lastMove.index)}. `
    : "";
  const turnMessage = owner(currentMark) === "You"
    ? `Your turn, ${currentMark}.`
    : `${owner(currentMark)}'s turn, ${currentMark}.`;
  const scoreMessage = `Score: X, ${results.X} wins; O, ${results.O} wins; ${results.draw} ties.`;
  const statusMessage = gameState.status === "winner"
    ? `${gameState.winner} wins the round. ${scoreMessage}`
    : gameState.status === "draw"
      ? `Round tied. ${scoreMessage}`
      : gameState.status === "stopped"
        ? "Game paused."
        : turnMessage;

  return (
    <main className="game" inert={modalOpen}>
      <h1 className="sr-only">Tic Tac Toe game</h1>
      <div className="head">
        <img src={`${baseUrl}/assets/logo.svg`} alt="" />
        <div className="turn" aria-hidden="true">
          <img src={`${baseUrl}/assets/icon-${turn}.svg`} alt="" />
          <span className="forced-color-mark">{currentMark}</span>
          <span className="turn-label">TURN</span>
        </div>
        <button
          ref={restartRef}
          aria-label="Restart game"
          aria-haspopup="dialog"
          aria-disabled={gameState.status !== "ongoing"}
          type="button"
          className="restart"
          onClick={() => {
            if (gameState.status === "ongoing") {
              setGameState({ status: "stopped", winner: "draw", line: null });
            }
          }}
        >
          <img src={`${baseUrl}/assets/icon-restart.svg`} alt="" />
          <span className="forced-color-mark" aria-hidden="true">↻</span>
        </button>
      </div>
      <p className="sr-only" id="game-status" role="status" aria-atomic="true">
        {moveMessage}{statusMessage}
      </p>
      <p className="sr-only" id="board-instructions">
        Use Tab or the arrow keys to navigate the squares. Press Enter or Space to place your mark on an available square.
        Occupied squares can still be inspected. Home and End move to the start and end of a row.
      </p>
      <div className="board" role="group" aria-label="Game board" aria-describedby="board-instructions game-status">
        {squares.map((square, index) => {
          const highlighted = gameState.line?.includes(index);
          const available = !square && canMove;

          return (
            <button
              ref={index === 0 ? firstCellRef : undefined}
              type="button"
              className={`cell c-${index + 1} ${highlighted ? "highlight" : ""}`}
              key={index}
              onClick={() => {
                if (available) applyMove(index);
              }}
              onKeyDown={(event) => handleBoardKeys(event, index)}
              aria-disabled={!available}
              aria-label={`${position(index)}, ${square ?? "empty"}${highlighted ? ", winning square" : ""}`}
            >
              {square && (
                <>
                  <img src={`${baseUrl}/assets/icon-${square.toLowerCase()}.svg`} alt="" />
                  <span className="forced-color-mark" aria-hidden="true">{square}</span>
                </>
              )}
              {!square && (
                <img
                  className="icon-hover"
                  src={`${baseUrl}/assets/icon-${turn}-outline.svg`}
                  alt=""
                />
              )}
            </button>
          );
        })}
      </div>
      <div className="results" role="group" aria-label="Scoreboard">
        <div className="player">
          <span aria-hidden="true">{`X(${pX})`}</span>
          <span className="sr-only">X, {owner("X")}, wins:</span>
          <span className="total">{results.X}</span>
        </div>
        <div className="player">
          <span>TIES</span>
          <span className="total">{results.draw}</span>
        </div>
        <div className="player">
          <span aria-hidden="true">{`O(${pO})`}</span>
          <span className="sr-only">O, {owner("O")}, wins:</span>
          <span className="total">{results.O}</span>
        </div>
      </div>

      <div className="foot"></div>
    </main>
  );
}
