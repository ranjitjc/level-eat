import type { ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'info' | 'warning' | 'success' | 'danger' | 'gold';

/** The fixed status to tone mapping, the same on both apps (components/badge.md). */
export const STATUS_TONES = {
  received: 'info',
  in_progress: 'warning',
  ready: 'success',
  picked_up: 'neutral',
  cancelled: 'danger',
} as const satisfies Record<string, BadgeTone>;

export function Badge({
  tone = 'neutral',
  size = 'md',
  children,
}: {
  tone?: BadgeTone;
  size?: 'md' | 'lg';
  children: ReactNode;
}) {
  const classes = [
    'rs-badge',
    tone !== 'neutral' && `rs-badge--${tone}`,
    size === 'lg' && 'rs-badge--lg',
  ];
  return <span className={classes.filter(Boolean).join(' ')}>{children}</span>;
}
