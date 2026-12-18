import type { MouseEvent, ReactNode, Ref } from 'react';

export function List({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ul className="rs-list" aria-label={label}>
      {children}
    </ul>
  );
}

interface RowProps {
  title: ReactNode;
  meta?: ReactNode;
  /** A line naming a problem (flagged or gone). */
  flag?: ReactNode;
  trailing?: ReactNode;
  /** Lets a script focus the title, for example after the row above is removed. */
  titleRef?: Ref<HTMLSpanElement> | undefined;
}

function RowContent({ title, meta, flag, trailing, titleRef }: RowProps) {
  return (
    <>
      <span className="rs-list__text">
        <span className="rs-list__title" ref={titleRef} tabIndex={titleRef ? -1 : undefined}>
          {title}
        </span>
        {meta && <span className="rs-list__meta">{meta}</span>}
        {flag && <span className="rs-list__meta rs-list__meta--flag">{flag}</span>}
      </span>
      {trailing !== undefined && <span className="rs-list__trailing">{trailing}</span>}
    </>
  );
}

/** A `link` row: the whole row is one link. A plain click is handled by `onNavigate`. */
export function LinkRow({
  href,
  onNavigate,
  ...row
}: RowProps & { href: string; onNavigate: (href: string) => void }) {
  return (
    <li>
      <a
        className="rs-list__row"
        href={href}
        onClick={(event: MouseEvent) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
          event.preventDefault();
          onNavigate(href);
        }}
      >
        <RowContent {...row} />
      </a>
    </li>
  );
}

/** An `actions` row: static text with controls under or beside it. */
export function ActionRow({ children, ...row }: RowProps & { children?: ReactNode }) {
  return (
    <li className="rs-list__row">
      <RowContent {...row} />
      {children && <div className="rs-list__actions">{children}</div>}
    </li>
  );
}

export function SummaryRow({
  label,
  meta,
  amount,
  total,
}: {
  label: ReactNode;
  meta?: ReactNode;
  amount: ReactNode;
  total?: boolean;
}) {
  return (
    <li className={total ? 'rs-list__row rs-list__row--total' : 'rs-list__row'}>
      <span className="rs-list__text">
        <span>{label}</span> {meta && <span className="rs-list__meta">{meta}</span>}
      </span>{' '}
      <span className="rs-list__trailing">{amount}</span>
    </li>
  );
}
