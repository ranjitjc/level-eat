import { LiveRegion } from '@level-eat/design-system';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { openOrders, type Controller, type State } from './controller.ts';
import type { Sound } from './sound.ts';
import { QueueScreen } from './screens/queue.tsx';
import { Shell } from './screens/shell.tsx';
import { SetupScreen } from './screens/setup.tsx';
import { SignInScreen } from './screens/signin.tsx';
import { SoldOutScreen } from './screens/soldout.tsx';
import { t } from './strings.ts';

function usePortrait(): boolean {
  const [query] = useState(() => window.matchMedia('(orientation: portrait)'));
  const [portrait, setPortrait] = useState(query.matches);
  useEffect(() => {
    const change = () => setPortrait(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, [query]);
  return portrait;
}

/** `document.title` (flow/07, "Page titles"). */
function pageTitle(state: State): string {
  let screen: string;
  if (state.view === 'setup') screen = t('t.setup.title');
  else if (state.view === 'signin') {
    screen =
      state.signInName === null
        ? t('t.signin.title')
        : t('t.signin.pin', { name: state.signInName });
  } else if (state.view !== 'app') return 'LEVEL eat';
  else if (state.path === '/soldout') screen = t('t.sold.title');
  else {
    screen = state.sync.store
      ? t('t.queue.title', { count: openOrders(state).length })
      : t('t.nav.orders').replace(' ({count})', '');
  }
  return t('t.doc.title', { screen });
}

export function App({ controller, sound }: { controller: Controller; sound?: Sound }) {
  const state = useSyncExternalStore(
    controller.subscribe,
    controller.getState,
    controller.getState,
  );
  const portrait = usePortrait();
  const under = useRef<HTMLDivElement>(null);
  useEffect(() => {
    under.current?.toggleAttribute('inert', portrait);
  }, [portrait]);
  const title = pageTitle(state);
  useEffect(() => {
    document.title = title;
  }, [title]);
  const props = { state, controller };

  return (
    <>
      <div ref={under} className="screen">
        {state.view === 'app' ? (
          state.path === '/soldout' ? (
            <SoldOutScreen {...props} />
          ) : (
            <QueueScreen {...props} {...(sound ? { sound } : {})} />
          )
        ) : state.view === 'setup' ? (
          <SetupScreen {...props} />
        ) : state.view === 'signin' ? (
          <SignInScreen {...props} />
        ) : (
          <Shell {...props} loadError={state.view === 'loadError'} />
        )}
      </div>
      {portrait && (
        <div className="rotate">
          <h2>{t('t.rotate')}</h2>
        </div>
      )}
      {/* Outside the app root, and there from the first load. */}
      {typeof document !== 'undefined' && createPortal(<LiveRegion />, document.body)}
    </>
  );
}
