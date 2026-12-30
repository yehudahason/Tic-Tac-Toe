// @vitest-environment jsdom
import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "./Home";

const storageKey = "tic-tac-toe-results";

function renderHome() {
  render(<StrictMode><Home /></StrictMode>);
}

function setup() {
  const user = userEvent.setup();
  renderHome();
  return user;
}

type User = ReturnType<typeof setup>;

const cells = () => within(screen.getByRole("group", { name: "Game board" })).getAllByRole("button");
const status = () => screen.getByRole("status").textContent;
const score = () => JSON.parse(localStorage.getItem(storageKey) ?? "null");

function scoresOnScreen() {
  const scoreboard = screen.getByRole("group", { name: "Scoreboard" });
  return [...scoreboard.querySelectorAll(".total")].map((element) => Number(element.textContent));
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

async function startMultiplayer(user: User) {
  await user.click(screen.getByRole("button", { name: "NEW GAME (VS PLAYER)" }));
}

async function playMoves(user: User, indices: number[]) {
  for (const index of indices) {
    await user.click(cells()[index]);
  }
}

beforeEach(() => {
  localStorage.clear();
  // JSDOM has no layout; provide a visible rectangle so the real focus-trap
  // library can identify tab stops. Browser geometry is not being tested here.
  vi.spyOn(HTMLElement.prototype, "getClientRects").mockImplementation(function (this: HTMLElement) {
    const rects = this.closest("[hidden]") ? [] : [new DOMRect(0, 0, 100, 40)];
    return Object.assign(rects, { item: (index: number) => rects[index] ?? null }) as DOMRectList;
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("game setup and keyboard controls", () => {
  it("starts multiplayer entirely by keyboard with the selected mark", async () => {
    const user = setup();
    const chooseX = screen.getByRole("button", { name: "Choose X" });
    const chooseO = screen.getByRole("button", { name: "Choose O" });

    expect(chooseX.getAttribute("aria-pressed")).toBe("true");
    expect(chooseO.getAttribute("aria-pressed")).toBe("false");

    await user.tab();
    expect(document.activeElement).toBe(chooseX);
    await user.tab();
    await user.keyboard(" ");
    expect(chooseO.getAttribute("aria-pressed")).toBe("true");
    expect(chooseX.getAttribute("aria-pressed")).toBe("false");

    await user.tab();
    await user.tab();
    await user.keyboard("{Enter}");

    expect(cells()).toHaveLength(9);
    expect(document.activeElement).toBe(cells()[0]);
    expect(status()).toBe("Player 2's turn, X.");
    expect(screen.getByRole("group", { name: "Scoreboard" }).textContent).toContain("X, Player 2, wins:");
  });

  it("exposes exactly one selected CPU difficulty", async () => {
    const user = setup();
    const difficulty = within(screen.getByRole("group", { name: "DIFFICULTY" }));
    expect(difficulty.getByRole("button", { pressed: true }).textContent?.trim()).toBe("INTERMEDIATE");

    for (const name of ["EASY", "HARD", "INTERMEDIATE"]) {
      await user.click(difficulty.getByRole("button", { name }));
      expect(difficulty.getAllByRole("button", { pressed: true })).toHaveLength(1);
      expect(difficulty.getByRole("button", { pressed: true }).textContent?.trim()).toBe(name);
    }
  });

  it("navigates the board with arrows, Home, End, and Tab", async () => {
    const user = setup();
    await startMultiplayer(user);

    await user.keyboard("{ArrowLeft}{ArrowUp}");
    expect(document.activeElement).toBe(cells()[0]);
    await user.keyboard("{ArrowRight}{ArrowDown}");
    expect(document.activeElement).toBe(cells()[4]);
    await user.keyboard("{End}{ArrowRight}");
    expect(document.activeElement).toBe(cells()[5]);
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(cells()[3]);
    await user.keyboard("{Control>}{End}{/Control}{ArrowDown}");
    expect(document.activeElement).toBe(cells()[8]);
    await user.keyboard("{Control>}{Home}{/Control}");
    expect(document.activeElement).toBe(cells()[0]);
    await user.tab();
    expect(document.activeElement).toBe(cells()[1]);
  });

  it("places marks with Enter and Space, and cannot overwrite an occupied cell", async () => {
    const user = setup();
    await startMultiplayer(user);

    await user.keyboard("{Enter}");
    expect(cells()[0].getAttribute("aria-label")).toBe("row 1, column 1, X");
    expect(cells()[0].getAttribute("aria-disabled")).toBe("true");
    expect(status()).toBe("Player 1 played X, row 1, column 1. Player 2's turn, O.");

    await user.keyboard("{Enter}");
    await user.click(cells()[0]);
    expect(cells()[0].getAttribute("aria-label")).toBe("row 1, column 1, X");
    expect(status()).toContain("Player 2's turn, O.");

    await user.keyboard("{ArrowRight} ");
    expect(cells()[1].getAttribute("aria-label")).toBe("row 1, column 2, O");
    expect(status()).toContain("Player 1's turn, X.");
  });
});

describe("multiplayer outcomes and scores", () => {
  it("counts an X win once, locks the board, and retains scores in the next round", async () => {
    const user = setup();
    await startMultiplayer(user);
    await playMoves(user, [0, 3, 1, 4, 2]);

    expect(status()).toContain("X wins the round.");
    expect(status()).toContain("Score: X, 1 wins; O, 0 wins; 0 ties.");
    expect(cells().filter((cell) => cell.getAttribute("aria-label")?.includes("winning square"))).toHaveLength(3);
    expect(cells().every((cell) => cell.getAttribute("aria-disabled") === "true")).toBe(true);
    expect(scoresOnScreen()).toEqual([1, 0, 0]);
    expect(score()).toEqual({ X: 1, O: 0, draw: 0 });
    await user.click(cells()[8]);
    expect(cells()[8].getAttribute("aria-label")).toContain("empty");

    const dialog = await screen.findByRole("dialog", { name: "PLAYER 1 WINS!" }, { timeout: 2500 });
    expect(dialog.textContent).toContain("X TAKES THE ROUND");
    const nextRound = within(dialog).getByRole("button", { name: "NEXT ROUND" });
    expect(document.activeElement).toBe(nextRound);

    await user.tab();
    expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "QUIT" }));
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(nextRound);

    await user.click(nextRound);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(cells().every((cell) => cell.getAttribute("aria-label")?.endsWith("empty"))).toBe(true);
    expect(scoresOnScreen()).toEqual([1, 0, 0]);
    expect(document.activeElement).toBe(cells()[0]);
  });

  it("counts an O win and quitting resets the scores and returns to the menu", async () => {
    const user = setup();
    await startMultiplayer(user);
    await playMoves(user, [0, 3, 1, 4, 8, 5]);

    expect(status()).toContain("O wins the round.");
    expect(score()).toEqual({ X: 0, O: 1, draw: 0 });
    const dialog = await screen.findByRole("dialog", { name: "PLAYER 2 WINS!" }, { timeout: 2500 });
    expect(dialog.textContent).toContain("O TAKES THE ROUND");
    await user.click(within(dialog).getByRole("button", { name: "QUIT" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Choose X" }));
    expect(localStorage.getItem(storageKey)).toBeNull();
  });

  it("counts a tie without increasing either player's wins", async () => {
    const user = setup();
    await startMultiplayer(user);
    await playMoves(user, [0, 1, 2, 4, 3, 5, 7, 6, 8]);
    expect(status()).toContain("Round tied.");
    expect(scoresOnScreen()).toEqual([0, 1, 0]);
    expect(score()).toEqual({ X: 0, O: 0, draw: 1 });

    expect(await screen.findByRole("dialog", { name: "ROUND TIED" }, { timeout: 2500 })).toBeTruthy();
  });

  it("restores saved scores from localStorage when mounting the app", () => {
    localStorage.setItem(storageKey, JSON.stringify({ X: 3, O: 2, draw: 1 }));
    setup();
    expect(scoresOnScreen()).toEqual([3, 1, 2]);
  });
});

describe("restart confirmation and focus management", () => {
  it("traps focus, cancels with Escape, and resumes the same board and turn", async () => {
    const user = setup();
    await startMultiplayer(user);
    await playMoves(user, [0, 4]);
    const restart = screen.getByRole("button", { name: "Restart game" });
    await user.click(restart);

    const dialog = screen.getByRole("dialog", { name: "RESTART GAME?" });
    const cancel = within(dialog).getByRole("button", { name: "NO CANCEL" });
    const confirm = within(dialog).getByRole("button", { name: "YES RESTART" });
    expect(document.activeElement).toBe(cancel);
    expect(document.querySelector("main")?.hasAttribute("inert")).toBe(true);
    expect(document.querySelector("footer")?.hasAttribute("inert")).toBe(true);

    await user.tab({ shift: true });
    expect(document.activeElement).toBe(confirm);
    await user.tab();
    expect(document.activeElement).toBe(cancel);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(restart);
    expect(document.querySelector("main")?.hasAttribute("inert")).toBe(false);
    expect(cells()[0].getAttribute("aria-label")).toBe("row 1, column 1, X");
    expect(cells()[4].getAttribute("aria-label")).toBe("row 2, column 2, O");
    expect(status()).toContain("Player 1's turn, X.");
  });

  it("preserves the board when clicking No Cancel", async () => {
    const user = setup();
    await startMultiplayer(user);
    await playMoves(user, [0]);
    await user.click(screen.getByRole("button", { name: "Restart game" }));
    await user.click(screen.getByRole("button", { name: "NO CANCEL" }));
    expect(cells()[0].getAttribute("aria-label")).toBe("row 1, column 1, X");
    expect(status()).toContain("Player 2's turn, O.");
  });

  it("clears the saved game on Yes Restart and restores menu focus", async () => {
    const user = setup();
    await startMultiplayer(user);
    await playMoves(user, [0, 4]);
    await user.click(screen.getByRole("button", { name: "Restart game" }));
    await user.click(screen.getByRole("button", { name: "YES RESTART" }));

    expect(localStorage.getItem(storageKey)).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Choose X" }));
    expect(screen.queryByRole("group", { name: "Game board" })).toBeNull();
    await startMultiplayer(user);
    expect(scoresOnScreen()).toEqual([0, 0, 0]);
    expect(cells().every((cell) => cell.getAttribute("aria-label")?.endsWith("empty"))).toBe(true);
  });
});

describe("CPU gameplay", () => {
  beforeEach(() => vi.useFakeTimers());

  it.each(["EASY", "INTERMEDIATE", "HARD"])(
    "plays one legal response in %s mode and ignores input during the CPU turn",
    async (difficulty) => {
      renderHome();
      fireEvent.click(screen.getByRole("button", { name: difficulty }));
      fireEvent.click(screen.getByRole("button", { name: "NEW GAME (VS CPU)" }));
      fireEvent.click(cells()[0]);

      expect(status()).toContain("Computer's turn, O.");
      expect(cells().every((cell) => cell.getAttribute("aria-disabled") === "true")).toBe(true);
      fireEvent.keyDown(cells()[0], { key: "ArrowRight" });
      fireEvent.click(cells()[1]);
      expect(cells()[1].getAttribute("aria-label")).toBe("row 1, column 2, empty");

      await advance(599);
      expect(status()).toContain("Computer's turn, O.");
      await advance(1);
      expect(status()).toMatch(/Computer played O, row [123], column [123]\. Your turn, X\./);
      expect(cells().filter((cell) => cell.getAttribute("aria-label")?.endsWith(", O"))).toHaveLength(1);
      expect(cells()[0].getAttribute("aria-label")).toBe("row 1, column 1, X");
      expect(document.activeElement).toBe(cells()[1]);
    },
  );

  it("lets the CPU open as X when the human selects O", async () => {
    renderHome();
    fireEvent.click(screen.getByRole("button", { name: "Choose O" }));
    fireEvent.click(screen.getByRole("button", { name: "HARD" }));
    fireEvent.click(screen.getByRole("button", { name: "NEW GAME (VS CPU)" }));
    expect(status()).toBe("Computer's turn, X.");

    await advance(600);
    expect(cells()[4].getAttribute("aria-label")).toBe("row 2, column 2, X");
    expect(status()).toBe("Computer played X, row 2, column 2. Your turn, O.");
  });

  it("announces a human win and updates the correct CPU-mode score", async () => {
    renderHome();
    fireEvent.click(screen.getByRole("button", { name: "EASY" }));
    fireEvent.click(screen.getByRole("button", { name: "NEW GAME (VS CPU)" }));
    vi.spyOn(Math, "random").mockReturnValue(0.999);

    fireEvent.click(cells()[0]);
    await advance(600);
    fireEvent.click(cells()[1]);
    await advance(600);
    fireEvent.click(cells()[2]);

    expect(status()).toContain("X wins the round.");
    expect(score()).toEqual({ X: 1, O: 0, draw: 0 });
    await advance(1200);
    expect(screen.getByRole("dialog", { name: "YOU WON!" })).toBeTruthy();
  });

  it("announces a CPU win and updates the correct CPU-mode score", async () => {
    renderHome();
    fireEvent.click(screen.getByRole("button", { name: "EASY" }));
    fireEvent.click(screen.getByRole("button", { name: "NEW GAME (VS CPU)" }));
    const random = vi.spyOn(Math, "random");

    fireEvent.click(cells()[0]);
    random.mockReturnValue(0.26);
    await advance(600);
    fireEvent.click(cells()[1]);
    random.mockReturnValue(0.2);
    await advance(600);
    fireEvent.click(cells()[8]);
    random.mockReturnValue(0.3);
    await advance(600);

    expect(status()).toContain("O wins the round.");
    expect(score()).toEqual({ X: 0, O: 1, draw: 0 });
    await advance(1200);
    expect(screen.getByRole("dialog", { name: "OH NO, YOU LOST..." })).toBeTruthy();
  });

  it("pauses a pending CPU move while the restart dialog is open and resumes once", async () => {
    renderHome();
    fireEvent.click(screen.getByRole("button", { name: "NEW GAME (VS CPU)" }));
    fireEvent.click(cells()[0]);
    await advance(300);
    fireEvent.click(screen.getByRole("button", { name: "Restart game" }));
    await advance(1000);
    expect(document.querySelectorAll('.cell[aria-label$=", O"]')).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: "NO CANCEL" }));
    await advance(600);
    expect(cells().filter((cell) => cell.getAttribute("aria-label")?.endsWith(", O"))).toHaveLength(1);
    expect(status()).toContain("Your turn, X.");
  });

  it("cancels a pending CPU timer when the game is restarted", async () => {
    renderHome();
    fireEvent.click(screen.getByRole("button", { name: "NEW GAME (VS CPU)" }));
    fireEvent.click(cells()[0]);
    fireEvent.click(screen.getByRole("button", { name: "Restart game" }));
    fireEvent.click(screen.getByRole("button", { name: "YES RESTART" }));
    await advance(1000);
    expect(screen.queryByRole("group", { name: "Game board" })).toBeNull();
    expect(localStorage.getItem(storageKey)).toBeNull();
  });
});
