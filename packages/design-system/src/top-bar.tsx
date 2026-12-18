import type { MouseEvent, ReactNode } from 'react';
import espresso from '../assets/leveleat-wordmark-espresso.png';
import oat from '../assets/leveleat-wordmark-oat.png';

export interface Tab {
  href: string;
  label: string;
  current: boolean;
}

/** The wordmark; both files are in the page and the theme shows one. */
export function Wordmark({ alt }: { alt: string }) {
  return (
    <span className="le-wordmark">
      <img className="le-wordmark--oat" src={oat} alt={alt} />
      <img className="le-wordmark--espresso" src={espresso} alt={alt} />
    </span>
  );
}

/**
 * `phone` passes the wordmark or a back Button as children; `tablet` adds tabs and, after them,
 * the staff name and Sign out.
 */
export function TopBar({
  children,
  tabs,
  onNavigate,
  end,
}: {
  children: ReactNode;
  tabs?: Tab[];
  onNavigate?: (href: string) => void;
  end?: ReactNode;
}) {
  return (
    <header className="le-topbar">
      {children}
      {tabs && (
        <nav>
          {tabs.map((tab) => (
            <a
              key={tab.href}
              className="le-tab"
              href={tab.href}
              aria-current={tab.current ? 'page' : undefined}
              onClick={(event: MouseEvent) => {
                event.preventDefault();
                onNavigate?.(tab.href);
              }}
            >
              {tab.label}
            </a>
          ))}
        </nav>
      )}
      {end}
    </header>
  );
}
