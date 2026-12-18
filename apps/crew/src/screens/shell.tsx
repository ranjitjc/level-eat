/** Page order: TopBar, banners, content. */
import { Alert, announce, Button, Loading, TopBar, Wordmark } from '@level-eat/design-system';
import { WORDING } from '@level-eat/shared';
import { useEffect, type ReactNode } from 'react';
import type { Controller, State } from '../controller.ts';
import { t } from '../strings.ts';

export interface ScreenProps {
  state: State;
  controller: Controller;
}

export function connectionKey(state: State) {
  if (!state.online) return 'w.con.offline' as const;
  if (state.view !== 'app') return null;
  if (state.sync.connection === 'reconnecting' || state.stalled) {
    return 'w.con.reconnecting' as const;
  }
  return null;
}

export const BANNER_ID = 'connection-banner';

export function ConnectionBanner({ state, id = BANNER_ID }: { state: State; id?: string }) {
  const key = connectionKey(state);
  if (!key) return null;
  return <Alert id={id} tone={key === 'w.con.offline' ? 'warning' : 'info'} title={WORDING[key]} />;
}

/** The signed-out header and, without children, the loading and load-error states. */
export function Shell({
  state,
  controller,
  loadError,
  center = true,
  children,
}: ScreenProps & { loadError?: boolean; center?: boolean; children?: ReactNode }) {
  const key = connectionKey(state);
  useEffect(() => {
    if (key) announce(WORDING[key]);
  }, [key]);
  return (
    <>
      <TopBar>
        <Wordmark alt={WORDING['w.brand.alt']} />
      </TopBar>
      <main className={center ? 'column' : undefined}>
        <ConnectionBanner state={state} />
        {children ??
          (loadError ? (
            <Alert
              tone="danger"
              title={t('t.error.load')}
              action={
                <Button onClick={() => void controller.checkStore()}>{t('t.act.retry')}</Button>
              }
            />
          ) : (
            <Loading>{t('t.loading')}</Loading>
          ))}
      </main>
    </>
  );
}
