import { LiveRegion } from '@level-eat/design-system';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { Controller } from './controller.ts';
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
