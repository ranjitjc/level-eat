/** Page pattern parts: action bar, loading, empty, and the screen title that takes focus. */
import { useEffect, useRef, type MutableRefObject, type ReactNode, type Ref } from 'react';

export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="le-actionbar">
      <div>{children}</div>
    </div>
  );
}

export function Reason({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p className="le-reason" id={id}>
      {children}
    </p>
  );
}

export function Loading({ children }: { children: ReactNode }) {
  return <p className="le-loading">{children}</p>;
}

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="le-empty">
      <p className="le-empty__text">{children}</p>
      {action}
    </div>
  );
}

let firstTitle = true;

/** The screen's h1. It takes focus on a screen change, not on the first load. */
export function ScreenTitle({
  children,
  id,
  titleRef,
  takeFocus = true,
}: {
  children: ReactNode;
  id?: string;
  titleRef?: Ref<HTMLHeadingElement>;
  takeFocus?: boolean;
}) {
  const own = useRef<HTMLHeadingElement | null>(null);
  useEffect(() => {
    if (!firstTitle && takeFocus) own.current?.focus({ preventScroll: true });
    firstTitle = false;
  }, [takeFocus]);
  return (
    <h1
      id={id}
      tabIndex={-1}
      ref={(node) => {
        own.current = node;
        if (typeof titleRef === 'function') titleRef(node);
        else if (titleRef) (titleRef as MutableRefObject<HTMLHeadingElement | null>).current = node;
      }}
    >
      {children}
    </h1>
  );
}
