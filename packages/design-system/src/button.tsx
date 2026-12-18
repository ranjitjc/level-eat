import type { ButtonHTMLAttributes, MouseEvent, Ref } from 'react';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled'> {
  variant?: 'primary' | 'secondary' | 'quiet';
  size?: 'md' | 'lg';
  block?: boolean;
  /** Off, but still focusable; a reason must be visible (pass aria-describedby). */
  unavailable?: boolean;
  /** Sending: off, and the caller passes the saving text as the label. */
  busy?: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  block,
  unavailable,
  busy,
  buttonRef,
  className,
  onClick,
  type = 'button',
  ...rest
}: ButtonProps) {
  const off = unavailable || busy;
  const classes = [
    'rs-btn',
    variant !== 'secondary' && `rs-btn--${variant}`,
    size === 'lg' && 'rs-btn--lg',
    block && 'rs-btn--block',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <button
      {...rest}
      ref={buttonRef}
      type={type}
      className={classes}
      aria-disabled={off || undefined}
      aria-busy={busy || undefined}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        // preventDefault also stops an unavailable submit button from submitting.
        if (off) event.preventDefault();
        else onClick?.(event);
      }}
    />
  );
}
