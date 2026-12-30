import Menu from "../components/Menu";
import Game from "../components/Game";
import Footer from "../components/Footer";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  type gameStateType,
  type playType,
  type squaresType,
  type players,
  type results,
} from "../types";
import EndGameBanner from "../components/EndGameBanner";
import RestartBanner from "../components/RestartBanner";

const Home = () => {
  const [gameState, setGameState] = useState<gameStateType>(() => ({
    status: localStorage.getItem("tic-tac-toe-results") ? "ongoing" : "notStarted",
    winner: "draw",
    line: null,
  }));
  const [play, setPlay] = useState<playType>({
    player: "X",
    against: "CPU",
    difficulty: "MEDIUM",
  });
  const [squares, setSquares] = useState<squaresType>(Array(9).fill(null));
  const [pX, setPX] = useState<players>("YOU");
  const [pO, setPO] = useState<players>("CPU");
  const [results, setResults] = useState<results>(() => {
    const saved = localStorage.getItem("tic-tac-toe-results");
    return saved ? JSON.parse(saved) : { X: 0, O: 0, draw: 0 };
  });
  const [turn, setTurn] = useState<string>("x");
  const [showBanner, setShowBanner] = useState(false);

  const firstCellRef = useRef<HTMLButtonElement>(null);
  const restartRef = useRef<HTMLButtonElement>(null);
  const selectedMarkRef = useRef<HTMLButtonElement>(null);
  const previousStatus = useRef(gameState.status);

  const roundEnded = gameState.status === "winner" || gameState.status === "draw";
  const showResult = roundEnded && showBanner;
  const showRestart = gameState.status === "stopped";
  const modalOpen = showResult || showRestart;

  const resetAll = () => {
    localStorage.removeItem("tic-tac-toe-results");
    setGameState({ status: "notStarted", winner: "draw", line: null });
    setSquares(Array(9).fill(null));
    setResults({ X: 0, O: 0, draw: 0 });
    setTurn("x");
    setPlay({ player: "X", against: "CPU", difficulty: "MEDIUM" });
    setPX("YOU");
    setPO("CPU");
    setShowBanner(false);
  };

  const nextRound = () => {
    setShowBanner(false);
    setSquares(Array(9).fill(null));
    setTurn("x");
    setGameState({ status: "ongoing", winner: "draw", line: null });
  };

  const cancelRestart = () => {
    setGameState({ status: "ongoing", winner: "draw", line: null });
  };

  useEffect(() => {
    if (!roundEnded) return;
    const timer = setTimeout(() => setShowBanner(true), 1200);
    return () => clearTimeout(timer);
  }, [roundEnded]);

  useLayoutEffect(() => {
    document.body.classList.toggle("end", modalOpen);
    return () => document.body.classList.remove("end");
  }, [modalOpen]);

  // The dialog manages its own initial focus. Restore focus after closing it,
  // or after the menu/board has replaced the control that started the action.
  useLayoutEffect(() => {
    const previous = previousStatus.current;
    previousStatus.current = gameState.status;

    if (gameState.status === previous) return;

    if (gameState.status === "notStarted") {
      selectedMarkRef.current?.focus();
    } else if (gameState.status === "ongoing") {
      if (previous === "stopped") {
        restartRef.current?.focus();
      } else {
        firstCellRef.current?.focus();
      }
    }
  }, [gameState.status]);

  return (
    <>
      {gameState.status === "notStarted" ? (
        <Menu
          play={play}
          setPlay={setPlay}
          setGameState={setGameState}
          setPX={setPX}
          setPO={setPO}
          selectedMarkRef={selectedMarkRef}
        />
      ) : (
        <Game
          gameState={gameState}
          setGameState={setGameState}
          squares={squares}
          setSquares={setSquares}
          play={play}
          pX={pX}
          pO={pO}
          results={results}
          setResults={setResults}
          turn={turn}
          setTurn={setTurn}
          firstCellRef={firstCellRef}
          restartRef={restartRef}
          modalOpen={modalOpen}
        />
      )}
      {showResult && (
        <EndGameBanner
          gameState={gameState}
          play={play}
          onNextRound={nextRound}
          resetAll={resetAll}
        />
      )}
      {showRestart && (
        <RestartBanner onCancel={cancelRestart} resetAll={resetAll} />
      )}
      <Footer inert={modalOpen} />
    </>
  );
};

export default Home;
