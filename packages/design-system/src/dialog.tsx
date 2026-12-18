import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import { LiveRegion } from './announcer.tsx';

export interface DialogProps {
  title: string;
  body: ReactNode;
  children?: ReactNode;
  /** Dismiss first, confirm last. */
  buttons: ReactNode;
  onDismiss: () => void;
  /** While true, nothing closes the dialog: not Escape, not Back. */
  saving?: boolean;
  initialFocus?: RefObject<HTMLElement | null>;
  /** Where focus goes if the opener has gone. */
  fallbackFocus?: RefObject<HTMLElement | null>;
}

/** A modal confirm. A tap on the scrim does nothing; Escape dismisses, except while saving. */
export function Dialog({
  title,
  body,
  children,
  buttons,
  onDismiss,
  saving = false,
  initialFocus,
  fallbackFocus,
}: DialogProps) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    dialog.showModal();
    initialFocus?.current?.focus();
    return () => {
      dialog.close();
      // After the commit: the opener may be leaving the page with its order.
      queueMicrotask(() => {
        if (opener?.isConnected && opener !== document.body) opener.focus();
        else fallbackFocus?.current?.focus();
      });
    };
  }, [initialFocus, fallbackFocus]);

  return (
    <dialog
      ref={ref}
      className="le-dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-body`}
      onKeyDown={(e) => {
        if (saving && e.key === 'Escape') e.preventDefault();
      }}
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) onDismiss();
      }}
      // The guarantee: Chromium closes a modal on a second Escape whatever the two above say.
      onClose={() => {
        const dialog = ref.current;
        // Removed by the app, or open again already: not the browser's doing.
        if (!dialog?.isConnected || dialog.open) return;
        if (!saving) return onDismiss();
        dialog.showModal();
        dialog.querySelector<HTMLElement>('.le-dialog__buttons > :last-child')?.focus();
      }}
    >
      <h2 id={`${id}-title`}>{title}</h2>
      <p id={`${id}-body`}>{body}</p>
      {children}
      <div className="le-dialog__buttons">{buttons}</div>
      {/* showModal() makes the app's live region inert, so the dialog has its own. */}
      <LiveRegion inDialog />
    </dialog>
  );
}
