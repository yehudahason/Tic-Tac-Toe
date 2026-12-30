import type { gameStateType, playType } from "../types";
import GameDialog from "./GameDialog";

export default function EndGameBanner({
  gameState,
  play,
  onNextRound,
  resetAll,
}: {
  gameState: gameStateType;
  play: playType;
  onNextRound: () => void;
  resetAll: () => void;
}) {
  const baseUrl = import.meta.env.BASE_URL;
  const isPlayer1Winner = gameState.winner === play.player;
  const winner = gameState.winner === "draw"
    ? "ROUND TIED"
    : play.against === "CPU"
      ? (isPlayer1Winner ? "YOU WON!" : "OH NO, YOU LOST...")
      : (isPlayer1Winner ? "PLAYER 1 WINS!" : "PLAYER 2 WINS!");

  return (
    <GameDialog
      titleId="game-result-title"
      descriptionId={gameState.winner === "draw" ? undefined : "game-result-description"}
      initialFocus="#next-round"
    >
      <p className="winner" id="game-result-title">{winner}</p>
      <div className={`takes ${gameState.winner}`}>
        {gameState.winner !== "draw" && (
          <>
            <img
              src={`${baseUrl}/assets/icon-${gameState.winner?.toLowerCase()}.svg`}
              alt=""
            />
            <span className="forced-color-mark" aria-hidden="true">{gameState.winner}</span>
            <span id="game-result-description">
              <span className="sr-only">{gameState.winner} </span>
              TAKES THE ROUND
            </span>
          </>
        )}
      </div>
      <div className="end-btn">
        <button type="button" onClick={resetAll}>QUIT</button>
        <button id="next-round" type="button" onClick={onNextRound}>NEXT ROUND</button>
      </div>
    </GameDialog>
  );
}
