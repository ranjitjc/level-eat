import type { ReactNode, Ref } from 'react';
import { Icon } from './icons.tsx';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps {
  tone?: AlertTone;
  /** The copy key's sentence. */
  title?: ReactNode;
  /** Further copy strings, one line each. */
  lines?: ReactNode[];
  /** A secondary Button or link. */
  action?: ReactNode;
  id?: string;
  /** Set for an Alert that receives focus. */
  alertRef?: Ref<HTMLDivElement>;
  titleClassName?: string;
}

export function Alert({
  tone = 'info',
  title,
  lines,
  action,
  id,
  alertRef,
  titleClassName,
}: AlertProps) {
  return (
    <div
      id={id}
      ref={alertRef}
      tabIndex={alertRef ? -1 : undefined}
      className={`rs-alert rs-alert--${tone}`}
      role={tone === 'danger' ? 'alert' : undefined}
    >
      <Icon name={tone} />
      <div className="rs-alert__text">
        {title !== undefined && (
          <p className={['rs-alert__title', titleClassName].filter(Boolean).join(' ')}>{title}</p>
        )}
        {lines?.map((line, i) => (
          <p key={i} className="rs-alert__line">
            {line}
          </p>
        ))}
        {action}
      </div>
    </div>
  );
}
