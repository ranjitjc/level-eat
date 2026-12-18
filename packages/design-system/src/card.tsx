import { useId, type ReactNode } from 'react';

/** The `order` Card: an article named by its title. */
export function OrderCard({
  eyebrow,
  title,
  meta,
  children,
  footer,
  busy,
}: {
  eyebrow: ReactNode;
  title: string;
  meta: string;
  children: ReactNode;
  footer: ReactNode;
  busy?: boolean;
}) {
  const id = useId();
  return (
    <article className="rs-card" aria-labelledby={id} aria-busy={busy || undefined}>
      <div className="rs-card__eyebrow">{eyebrow}</div>
      <h2 id={id}>{title}</h2>
      <p className="rs-card__meta">{meta}</p>
      <div className="rs-card__body">{children}</div>
      <div className="rs-card__footer">{footer}</div>
    </article>
  );
}
