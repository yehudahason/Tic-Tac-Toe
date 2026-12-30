import { afterEach, describe, expect, it, vi } from "vitest";
import type { squaresType } from "../types";
import calculateWinner from "./calculateWinner";
import getGameState from "./getGameState";
import getRandomMove from "./getRandomMove";
import getIntermediateCpuMove from "./getIntermediateCpuMove";
import getAdvancedMove from "./getAdvanceCpuMove";
import isNulled from "./isNulled";

const emptyBoard = (): squaresType => Array(9).fill(null);
const drawBoard: squaresType = ["X", "O", "X", "X", "O", "O", "O", "X", "X"];

const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

afterEach(() => vi.restoreAllMocks());

describe("game rules", () => {
  it.each(winningLines.map((line) => ({ line })))(
    "recognizes both X and O on winning line $line",
    ({ line }) => {
      for (const mark of ["X", "O"] as const) {
        const board = emptyBoard();
        line.forEach((index) => (board[index] = mark));

        expect(calculateWinner(board)).toEqual({ winner: mark, line });
        expect(getGameState(board)).toEqual({ status: "winner", winner: mark, line });
      }
    },
  );

  it("keeps an empty board in progress", () => {
    const board = emptyBoard();
    expect(isNulled(board)).toBe(true);
    expect(calculateWinner(board)).toBeNull();
    expect(getGameState(board)).toEqual({ status: "ongoing", winner: "draw", line: null });
  });

  it("does not mistake two matching marks or mixed marks for a win", () => {
    const board: squaresType = ["X", "X", "O", null, "O", null, null, null, null];
    expect(isNulled(board)).toBe(false);
    expect(calculateWinner(board)).toBeNull();
    expect(getGameState(board).status).toBe("ongoing");
  });

  it("detects a full-board draw", () => {
    expect(calculateWinner(drawBoard)).toBeNull();
    expect(getGameState(drawBoard)).toEqual({ status: "draw", winner: "draw", line: null });
  });

  it("prioritizes a win over a draw on the final square", () => {
    const board: squaresType = ["X", "O", "O", "O", "X", "X", "X", "O", "X"];
    expect(getGameState(board)).toEqual({ status: "winner", winner: "X", line: [0, 4, 8] });
  });
});

describe("easy CPU", () => {
  it("picks only from empty squares, including the first and last choices", () => {
    const board: squaresType = ["X", null, "O", "X", null, "O", null, "X", "O"];
    const random = vi.spyOn(Math, "random");

    random.mockReturnValueOnce(0).mockReturnValueOnce(0.999);
    expect(getRandomMove(board)).toBe(1);
    expect(getRandomMove(board)).toBe(6);
  });

  it("returns the only legal move without overwriting a mark", () => {
    const board = [...drawBoard];
    board[8] = null;
    expect(getRandomMove(board)).toBe(8);
  });

  it("returns null when the board is full", () => {
    expect(getRandomMove(drawBoard)).toBeNull();
  });
});

describe("intermediate CPU", () => {
  it("takes an immediate winning move before blocking the opponent", () => {
    const board: squaresType = ["O", "O", null, "X", "X", null, null, null, null];
    expect(getIntermediateCpuMove(board, "o", "x")).toBe(2);
  });

  it("blocks an opponent's immediate win", () => {
    const board: squaresType = ["X", "X", null, null, "O", null, null, null, null];
    expect(getIntermediateCpuMove(board, "O", "X")).toBe(2);
  });

  it("prefers the center when there is no immediate threat", () => {
    expect(getIntermediateCpuMove(emptyBoard(), "x", "o")).toBe(4);
  });

  it("prefers an available corner when the center is occupied", () => {
    const board = emptyBoard();
    board[4] = "X";
    vi.spyOn(Math, "random").mockReturnValue(0);
    expect(getIntermediateCpuMove(board, "o", "x")).toBe(0);
  });

  it("falls back to an edge when no corners are available", () => {
    const board: squaresType = ["X", "O", "X", null, "X", null, "O", "X", "O"];
    vi.spyOn(Math, "random").mockReturnValue(0.999);
    expect(getIntermediateCpuMove(board, "o", "x")).toBe(5);
  });

  it("returns null for a full board", () => {
    expect(getIntermediateCpuMove(drawBoard, "x", "o")).toBeNull();
  });
});

describe("hard CPU (minimax)", () => {
  it("opens in the center on an empty board", () => {
    expect(getAdvancedMove(emptyBoard(), "x", "o")).toBe(4);
  });

  it("takes an immediate winning move", () => {
    const board: squaresType = ["O", "O", null, "X", "X", null, "X", null, null];
    expect(getAdvancedMove(board, "o", "x")).toBe(2);
  });

  it("blocks an otherwise unavoidable loss", () => {
    const board: squaresType = ["X", "X", null, null, "O", null, null, null, null];
    expect(getAdvancedMove(board, "O", "X")).toBe(2);
  });

  it("returns null for a full board", () => {
    expect(getAdvancedMove(drawBoard, "x", "o")).toBeNull();
  });

  it.each(["X", "O"] as const)(
    "never loses as %s against any possible sequence of human moves",
    (cpu) => {
      const human = cpu === "X" ? "O" : "X";
      let completedGames = 0;

      function explore(board: squaresType, turn: "X" | "O") {
        const state = getGameState(board);
        if (state.status !== "ongoing") {
          expect(state.winner).not.toBe(human);
          completedGames++;
          return;
        }

        const next = turn === "X" ? "O" : "X";
        if (turn === cpu) {
          const move = getAdvancedMove(board, cpu, human);
          expect(move).not.toBeNull();
          expect(board[move!]).toBeNull();
          const copy = [...board];
          copy[move!] = cpu;
          explore(copy, next);
        } else {
          board.forEach((square, index) => {
            if (square === null) {
              const copy = [...board];
              copy[index] = human;
              explore(copy, next);
            }
          });
        }
      }

      explore(emptyBoard(), "X");
      expect(completedGames).toBeGreaterThan(0);
    },
  );
});

it("does not mutate the supplied board while calculating a move", () => {
  const board: squaresType = ["X", null, null, null, "O", null, null, null, "X"];
  const original = [...board];
  getRandomMove(board);
  expect(board).toEqual(original);
  getIntermediateCpuMove(board, "o", "x");
  expect(board).toEqual(original);
  getAdvancedMove(board, "o", "x");
  expect(board).toEqual(original);
});
