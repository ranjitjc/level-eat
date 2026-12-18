/** The signed-in header, banners and notices. */
import { Alert, announce, Button, TopBar, Wordmark } from '@level-eat/design-system';
import { WORDING } from '@level-eat/shared';
import { useEffect, type ReactNode } from 'react';
import { openOrders } from '../controller.ts';
import { t } from '../strings.ts';
import { ConnectionBanner, connectionKey, type ScreenProps } from './shell.tsx';

export function Frame({
  state,
  controller,
  banners,
  children,
}: ScreenProps & { banners?: ReactNode; children: ReactNode }) {
  const key = connectionKey(state);
  useEffect(() => {
    if (key) announce(WORDING[key]);
  }, [key]);
  const store = state.sync.store;
  return (
    <>
      <TopBar
        onNavigate={controller.navigate}
        {...(store
          ? {
              tabs: [
                {
                  href: '/',
                  label: t('t.nav.orders', { count: openOrders(state).length }),
                  current: state.path === '/',
                },
                {
                  href: '/soldout',
                  label: t('t.nav.soldout', { count: store.unavailable.length }),
                  current: state.path === '/soldout',
                },
              ],
            }
          : {})}
        end={
          <>
            <span className="staff">{state.session?.display_name}</span>
            <Button variant="quiet" onClick={() => void controller.signOut()}>
              {t('t.nav.signout')}
            </Button>
          </>
        }
      >
        <Wordmark alt={WORDING['w.brand.alt']} />
      </TopBar>
      <main>
        <ConnectionBanner state={state} />
        {banners}
        {state.notices.map((notice) => (
          <Alert
            key={notice.id}
            tone={notice.tone}
            title={notice.title}
            {...(notice.lines ? { lines: notice.lines } : {})}
          />
        ))}
        {children}
      </main>
    </>
  );
}
