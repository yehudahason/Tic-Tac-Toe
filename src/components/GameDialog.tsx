import type { ReactNode } from "react";
import { FocusTrap } from "focus-trap-react";

type GameDialogProps = {
  titleId: string;
  descriptionId?: string;
  initialFocus: string;
  onEscape?: () => void;
  children: ReactNode;
};

export default function GameDialog({
  titleId,
  descriptionId,
  initialFocus,
  onEscape,
  children,
}: GameDialogProps) {
  return (
    <FocusTrap
      focusTrapOptions={{
        initialFocus,
        // Home restores focus after the background is no longer inert.
        returnFocusOnDeactivate: false,
        escapeDeactivates: false,
        delayInitialFocus: false,
      }}
    >
      <section
        className="end-game-banner"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onKeyDown={(event) => {
          if (event.key === "Escape" && onEscape) {
            event.preventDefault();
            onEscape();
          }
        }}
      >
        {children}
      </section>
    </FocusTrap>
  );
}
