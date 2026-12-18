import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';

export interface DialogProps {
  title: string;
  body: ReactNode;
  children?: ReactNode;
  /** Dismiss first, confirm last. */
  buttons: ReactNode;
  onDismiss: () => void;
  initialFocus?: RefObject<HTMLElement | null>;
  /** Where focus goes if the opener has gone. */
  fallbackFocus?: RefObject<HTMLElement | null>;
}

/** A modal confirm. A tap on the scrim does nothing; Escape dismisses. */
export function Dialog({
  title,
  body,
  children,
  buttons,
  onDismiss,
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
      onCancel={(e) => {
        e.preventDefault();
        onDismiss();
      }}
    >
      <h2 id={`${id}-title`}>{title}</h2>
      <p id={`${id}-body`}>{body}</p>
      {children}
      <div className="le-dialog__buttons">{buttons}</div>
    </dialog>
  );
}
