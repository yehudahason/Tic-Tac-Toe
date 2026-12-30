import type { RefObject } from "react";
import type { gameStateType, playType, players } from "../types";

export default function Menu({
  play,
  setPlay,
  setGameState,
  setPX,
  setPO,
  selectedMarkRef,
}: {
  play: playType;
  setPlay: React.Dispatch<React.SetStateAction<playType>>;
  setGameState: React.Dispatch<React.SetStateAction<gameStateType>>;
  setPX: React.Dispatch<React.SetStateAction<players>>;
  setPO: React.Dispatch<React.SetStateAction<players>>;
  selectedMarkRef: RefObject<HTMLButtonElement | null>;
}) {
  const baseUrl = import.meta.env.BASE_URL;

  const handleStartGame = (against: "CPU" | "P2") => {
    // 1. Calculate labels based on current mark selection
    if (against === "CPU") {
      setPX(play.player === "X" ? "YOU" : "CPU");
      setPO(play.player === "O" ? "YOU" : "CPU");
    } else {
      setPX(play.player === "X" ? "P1" : "P2");
      setPO(play.player === "O" ? "P1" : "P2");
    }

    // 2. Set the play mode and start the game
    setPlay({ ...play, against });
    setGameState({ status: "ongoing", winner: "draw", line: null });
  };

  return (
    <main className="menu">
      <img src={`${baseUrl}/assets/logo.svg`} alt="Tic Tac Toe" />
      <div className="mark">
        <h1 id="mark-heading">PICK PLAYER 1'S MARK</h1>
        <div className="mark-icons" role="group" aria-labelledby="mark-heading">
          <button
            type="button"
            aria-label="Choose X"
            aria-pressed={play.player === "X"}
            ref={play.player === "X" ? selectedMarkRef : undefined}
            className={`x bg ${play.player === "X" && "active"} `}
            onClick={() => setPlay({ ...play, player: "X" })}
          >
            <img src={`${baseUrl}/assets/icon-x.svg`} alt="" />
            <span className="forced-color-mark" aria-hidden="true">X</span>
          </button>
          <button
            type="button"
            aria-label="Choose O"
            aria-pressed={play.player === "O"}
            ref={play.player === "O" ? selectedMarkRef : undefined}
            className={`o bg ${play.player === "O" && "active"}`}
            onClick={() => setPlay({ ...play, player: "O" })}
          >
            <img src={`${baseUrl}/assets/icon-o.svg`} alt="" />
            <span className="forced-color-mark" aria-hidden="true">O</span>
          </button>
        </div>
        <p className="mark-reminder">REMEMBER: X GOES FIRST</p>
      </div>

      <button
        type="button"
        className="menu-btn cpu"
        onClick={() => {
          handleStartGame("CPU");
        }}
      >
        NEW GAME (VS CPU)
      </button>
      <button
        type="button"
        className="menu-btn player"
        onClick={() => {
          handleStartGame("P2");
        }}
      >
        NEW GAME (VS PLAYER)
      </button>
      <div className="difficulty-select">
        <h2 id="difficulty-heading">DIFFICULTY</h2>
        <div className="diff-options" role="group" aria-labelledby="difficulty-heading">
          <button
            type="button"
            aria-pressed={play.difficulty === "EASY"}
            className={`diff-btn ${play.difficulty === "EASY" ? "active" : ""}`}
            onClick={() => setPlay({ ...play, difficulty: "EASY" })}
          >
            EASY
          </button>
          <button
            type="button"
            aria-pressed={play.difficulty === "MEDIUM"}
            className={`diff-btn ${play.difficulty === "MEDIUM" ? "active" : ""}`}
            onClick={() => setPlay({ ...play, difficulty: "MEDIUM" })}
          >
            INTERMEDIATE
          </button>
          <button
            type="button"
            aria-pressed={play.difficulty === "HARD"}
            className={`diff-btn ${play.difficulty === "HARD" ? "active" : ""}`}
            onClick={() => setPlay({ ...play, difficulty: "HARD" })}
          >
            HARD
          </button>
        </div>
      </div>
    </main>
  );
}
