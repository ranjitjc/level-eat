/**
 * The visually hidden live region (patterns/states-and-messages.md). Each app has one, and an open
 * modal dialog has its own, because the app's is inert then. Only one of them ever holds text.
 */
import { useEffect, useSyncExternalStore } from 'react';

let message = '';
/** Open dialogs, and whether the current message was written to a dialog's region. */
let dialogs = 0;
let inDialogRegion = false;
let queue: string[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function set(next: string) {
  message = next;
  // Chosen when the message is written, not when it was announced.
  inDialogRegion = dialogs > 0;
  for (const listener of listeners) listener();
}

function flush() {
  set(queue.join(' '));
  queue = [];
  // Emptied afterwards, so old text is not left to be read again, and a repeat is a change.
  timer = setTimeout(() => set(''), 5000);
}

/** Writes to the live region. Strings announced in the same moment are read together. */
export function announce(text: string): void {
  if (!queue.includes(text)) queue.push(text);
  clearTimeout(timer);
  set('');
  timer = setTimeout(flush, 50);
}

export const announced = (): string => message;

export function LiveRegion({ inDialog = false }: { inDialog?: boolean }) {
  useEffect(() => {
    if (!inDialog) return;
    dialogs += 1;
    return () => {
      dialogs -= 1;
      // Gone with its region, so the next dialog starts empty.
      if (inDialogRegion) set('');
    };
  }, [inDialog]);
  const here = () => (inDialogRegion === inDialog ? message : '');
  const text = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    here,
    here,
  );
  return (
    <div className="le-vh" role="status" aria-live="polite">
      {text}
    </div>
  );
}
