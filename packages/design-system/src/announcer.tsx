/** The one visually hidden live region each app has (patterns/states-and-messages.md). */
import { useSyncExternalStore } from 'react';

let message = '';
let queue: string[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function set(next: string) {
  message = next;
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

export function LiveRegion() {
  const text = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    announced,
    announced,
  );
  return (
    <div className="le-vh" role="status" aria-live="polite">
      {text}
    </div>
  );
}
