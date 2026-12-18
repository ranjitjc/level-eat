import { useEffect, useRef, type KeyboardEvent } from 'react';
import { Button } from './button.tsx';

export const PIN_LENGTH = 4;

/** Digits only, first four, from typing, pasting or autofill. */
export const cleanPin = (value: string): string => value.replace(/\D/g, '').slice(0, PIN_LENGTH);

export function PinPad({
  labelledBy,
  describedBy,
  accountName,
  value,
  onChange,
  onComplete,
  onBack,
  backLabel,
  deleteLabel,
  checking,
  locked,
  focusKey = 0,
}: {
  labelledBy: string;
  describedBy?: string | undefined;
  accountName: string;
  value: string;
  onChange: (value: string) => void;
  onComplete: (pin: string) => void;
  onBack: () => void;
  backLabel: string;
  deleteLabel: string;
  /** Every key off. */
  checking?: boolean;
  /** Every key but Back off. */
  locked?: boolean;
  /** The field takes focus when the pad opens, and again each time this changes. */
  focusKey?: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  const off = checking || locked;
  useEffect(() => input.current?.focus(), [focusKey]);

  function set(next: string) {
    if (off) return;
    const pin = cleanPin(next);
    if (pin === value) return;
    onChange(pin);
    if (pin.length === PIN_LENGTH) onComplete(pin);
  }

  function onKeyDown(event: KeyboardEvent) {
    // The field handles its own typing; this is for hardware keys while a button has focus.
    if (event.target === input.current) return;
    if (/^\d$/.test(event.key)) set(value + event.key);
    else if (event.key === 'Backspace') set(value.slice(0, -1));
  }

  const digit = (d: string) => (
    <Button key={d} unavailable={off} onClick={() => set(value + d)}>
      {d}
    </Button>
  );

  return (
    <div
      className="le-pinpad"
      role="group"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-busy={checking || undefined}
      onKeyDown={onKeyDown}
    >
      <form onSubmit={(e) => e.preventDefault()}>
        <input
          className="le-vh"
          autoComplete="username"
          value={accountName}
          readOnly
          tabIndex={-1}
          aria-hidden="true"
        />
        <div className="le-pinfield">
          <input
            ref={input}
            type="password"
            inputMode="none"
            autoComplete="current-password"
            aria-labelledby={labelledBy}
            readOnly={off}
            value={value}
            onChange={(e) => set(e.target.value)}
          />
          <span className="le-pinfield__dots" aria-hidden="true">
            {Array.from({ length: PIN_LENGTH }, (_, i) => (
              <i key={i} className={i < value.length ? 'on' : undefined} />
            ))}
          </span>
        </div>
      </form>
      <div className="le-pinpad__keys">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(digit)}
        <Button className="le-word" unavailable={checking} onClick={onBack}>
          {backLabel}
        </Button>
        {digit('0')}
        <Button className="le-word" unavailable={off} onClick={() => set(value.slice(0, -1))}>
          {deleteLabel}
        </Button>
      </div>
    </div>
  );
}
