import GameDialog from "./GameDialog";

export default function RestartBanner({
  onCancel,
  resetAll,
}: {
  onCancel: () => void;
  resetAll: () => void;
}) {
  return (
    <GameDialog
      titleId="restart-title"
      initialFocus="#cancel-restart"
      onEscape={onCancel}
    >
      <p className="restart-msg" id="restart-title">
        RESTART GAME?
      </p>
      <div className="end-btn">
        <button id="cancel-restart" type="button" onClick={onCancel}>NO CANCEL</button>
        <button type="button" onClick={resetAll}>YES RESTART</button>
      </div>
    </GameDialog>
  );
}
