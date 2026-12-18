import {
  Alert,
  Badge,
  Button,
  Empty,
  LinkRow,
  List,
  Loading,
  ScreenTitle,
} from '@level-eat/design-system';
import { formatCents, isItemOrderable, statusWording, WORDING } from '@level-eat/shared';
import { priceCart } from '../menu-data.ts';
import { t } from '../strings.ts';
import { Frame, UnsureAlert, type ScreenProps } from './frame.tsx';

export function MenuScreen({ state, controller }: ScreenProps) {
  const { menu, unavailable } = state;
  const open = (href: string) => controller.navigate(href);
  const priced = menu ? priceCart(menu, unavailable, state.cart) : null;
  const banners = state.orders
    .map((e) => state.seen[e.order_id])
    .filter((o) => o !== undefined && o !== 'gone')
    .sort((a, b) => b.placed_at.localeCompare(a.placed_at));
  const items = menu?.categories.some((c) => c.items.length > 0);
  const retry = <Button onClick={controller.reload}>{t('p.act.retry')}</Button>;

  return (
    <Frame
      state={state}
      banner={Boolean(menu)}
      action={
        priced && state.cart.length > 0 && state.phase !== 'unresolved' ? (
          <Button variant="primary" size="lg" block onClick={() => open('/cart')}>
            {t('p.menu.viewOrder', {
              count: priced.count,
              subtotal: formatCents(priced.subtotal_cents),
            })}
          </Button>
        ) : undefined
      }
    >
      {banners.map((order) => (
        <List key={order.order_id}>
          <LinkRow
            href={`/order/${order.order_id}`}
            onNavigate={open}
            title={t('p.menu.orderBanner', {
              number: order.order_number,
              status: statusWording(order.status),
            })}
          />
        </List>
      ))}
      {state.phase === 'unresolved' && <UnsureAlert controller={controller} />}
      {state.phase === 'placing' && <Alert title={t('p.pay.placing')} />}
      {state.added?.on === '/' && (
        <Alert tone="success" title={t('p.menu.added', { item: state.added.name })} />
      )}
      {!menu && !state.menuFailed && state.online ? (
        <Loading>{t('p.menu.loading')}</Loading>
      ) : (
        <>
          <ScreenTitle>{t('p.menu.title')}</ScreenTitle>
          {!menu && !state.online && (
            <Alert tone="warning" title={t('p.menu.offline')} action={retry} />
          )}
          {!menu && state.online && (
            <Alert tone="danger" title={t('p.menu.error')} action={retry} />
          )}
          {menu && !items && <Empty action={retry}>{t('p.menu.empty')}</Empty>}
          {menu?.categories.map((category) => (
            <section key={category.id} className="category">
              <h2>{category.name}</h2>
              <List>
                {category.items.map((item) => (
                  <LinkRow
                    key={item.id}
                    href={`/item/${item.id}`}
                    onNavigate={open}
                    title={item.name}
                    trailing={
                      <>
                        {!isItemOrderable(item, unavailable) && (
                          <Badge>{WORDING['w.soldout']}</Badge>
                        )}{' '}
                        <span>{formatCents(item.base_price_cents)}</span>
                      </>
                    }
                  />
                ))}
              </List>
            </section>
          ))}
        </>
      )}
    </Frame>
  );
}
