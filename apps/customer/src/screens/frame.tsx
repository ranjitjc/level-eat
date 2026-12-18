/** Page order: TopBar, banners, title, content, action bar. */
import { ActionBar, Alert, announce, Button, TopBar, Wordmark } from '@level-eat/design-system';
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
  if (state.sync.connection === 'reconnecting' || state.stalled) {
    return 'w.con.reconnecting' as const;
  }
  return null;
}

export const BANNER_ID = 'connection-banner';

export function Frame({
  state,
  back,
  banner = true,
  action,
  children,
}: {
  state: State;
  /** The back control; the wordmark without it. */
  back?: { label: string; onClick: () => void };
  /** Off where nothing is on screen to be out of date. */
  banner?: boolean;
  action?: ReactNode;
  children: ReactNode;
}) {
  const key = banner ? connectionKey(state) : null;
  useEffect(() => {
    if (key) announce(WORDING[key]);
  }, [key]);
  return (
    <>
      <TopBar>
        {back ? (
          <Button variant="quiet" className="back" onClick={back.onClick}>
            {back.label}
          </Button>
        ) : (
          <Wordmark alt={WORDING['w.brand.alt']} />
        )}
      </TopBar>
      <main>
        {key && (
          <Alert
            id={BANNER_ID}
            tone={key === 'w.con.offline' ? 'warning' : 'info'}
            title={WORDING[key]}
          />
        )}
        {children}
      </main>
      {action && <ActionBar>{action}</ActionBar>}
    </>
  );
}

/** The unresolved-attempt notice, on the menu and the item screen. */
export function UnsureAlert({ controller, id }: { controller: Controller; id?: string }) {
  return (
    <Alert
      tone="warning"
      {...(id ? { id } : {})}
      title={t('p.menu.unsureBanner')}
      action={
        <Button onClick={() => controller.navigate('/unsure')}>{t('p.menu.unsureButton')}</Button>
      }
    />
  );
}
