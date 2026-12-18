import { LiveRegion } from '@level-eat/design-system';
import { findItem } from '@level-eat/shared';
import { createPortal } from 'react-dom';
import { useEffect, useSyncExternalStore } from 'react';
import type { Controller, State } from './controller.ts';
import { CartScreen } from './screens/cart.tsx';
import { ItemScreen } from './screens/item.tsx';
import { MenuScreen } from './screens/menu.tsx';
import { OrderScreen } from './screens/order.tsx';
import { PayScreen } from './screens/pay.tsx';
import { UnsureScreen } from './screens/unsure.tsx';
import { t } from './strings.ts';

/** `{screen}` of `p.doc.title` (flow/06, "Page titles"). */
function screenName(state: State, section: string | undefined, id: string | undefined): string {
  if (section === 'item' && id) {
    return (state.menu && findItem(state.menu, id)?.name) || t('p.menu.title');
  }
  if (section === 'cart') return t('p.cart.title');
  if (section === 'pay') return t('p.pay.title');
  if (section === 'unsure') return t('p.unsure.title');
  if (section === 'order' && id) {
    const order = state.seen[id];
    return order && order !== 'gone'
      ? t('p.order.title', { number: order.order_number })
      : t('p.cart.title');
  }
  return t('p.menu.title');
}

export function App({ controller }: { controller: Controller }) {
  const state = useSyncExternalStore(
    controller.subscribe,
    controller.getState,
    controller.getState,
  );
  const url = new URL(state.path, 'http://app');
  const [, section, id] = url.pathname.split('/');
  // Until an attempt ends, the cart and payment lead to the unconfirmed order (R-ATT-2).
  const redirect = state.phase === 'unresolved' && (section === 'cart' || section === 'pay');
  useEffect(() => {
    if (redirect) controller.navigate('/unsure', true);
  }, [redirect, controller]);

  const title = t('p.doc.title', {
    screen: screenName(state, redirect ? 'unsure' : section, id),
  });
  useEffect(() => {
    document.title = title;
  }, [title]);

  const props = { state, controller };
  const screen = redirect ? null : section === 'item' && id ? (
    <ItemScreen key={state.path} {...props} itemId={id} line={url.searchParams.get('line')} />
  ) : section === 'cart' ? (
    <CartScreen {...props} />
  ) : section === 'pay' ? (
    <PayScreen {...props} />
  ) : section === 'unsure' ? (
    <UnsureScreen {...props} />
  ) : section === 'order' && id ? (
    <OrderScreen key={id} {...props} orderId={id} />
  ) : (
    <MenuScreen {...props} />
  );

  return (
    <>
      {screen}
      {/* Outside the app root, and there from the first load. */}
      {typeof document !== 'undefined' && createPortal(<LiveRegion />, document.body)}
    </>
  );
}
