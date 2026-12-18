import {
  Alert,
  Badge,
  Button,
  Loading,
  ProgressSteps,
  ScreenTitle,
  STATUS_TONES,
} from '@level-eat/design-system';
import { reasonWording, statusWording, type OrderStatus } from '@level-eat/shared';
import { useEffect, useState } from 'react';
import { t } from '../strings.ts';
import { Frame, type ScreenProps } from './frame.tsx';
import { OrderSummary } from './lines.tsx';

const STEPS: OrderStatus[] = ['received', 'in_progress', 'ready', 'picked_up'];
const HEADLINES = {
  received: 'p.order.received',
  in_progress: 'p.order.inProgress',
  ready: 'p.order.ready',
  picked_up: 'p.order.pickedUp',
} as const;

export function OrderScreen({ state, controller, orderId }: ScreenProps & { orderId: string }) {
  const order = state.seen[orderId];
  const kept = state.orders.some((e) => e.order_id === orderId);
  const [late, setLate] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), 10_000);
    return () => clearTimeout(timer);
  }, []);

  const toMenu = () => controller.navigate('/');
  const back = { label: t('p.act.backToMenu'), onClick: toMenu };
  const retry = <Button onClick={controller.reload}>{t('p.act.retry')}</Button>;

  if (order === 'gone' || (!order && !kept)) {
    return (
      <Frame state={state} back={back} banner={false}>
        <Alert
          title={t('p.order.gone')}
          action={<Button onClick={toMenu}>{t('p.act.backToMenu')}</Button>}
        />
      </Frame>
    );
  }
  if (!order) {
    return (
      <Frame state={state} back={back} banner={false}>
        {!state.online ? (
          <Alert tone="warning" title={t('p.order.offline')} action={retry} />
        ) : late ? (
          <Alert tone="danger" title={t('p.order.error')} action={retry} />
        ) : (
          <Loading>{t('p.order.loading')}</Loading>
        )}
      </Frame>
    );
  }

  const cancelled = order.status === 'cancelled';
  const ended = cancelled || order.status === 'picked_up';
  return (
    <Frame
      state={state}
      back={back}
      action={
        ended ? (
          <Button variant="primary" size="lg" block onClick={toMenu}>
            {t('p.act.newOrder')}
          </Button>
        ) : undefined
      }
    >
      <ScreenTitle>
        <span className="number">{t('p.order.title', { number: order.order_number })}</span>
      </ScreenTitle>
      <div>
        <Badge tone={STATUS_TONES[order.status]}>{statusWording(order.status)}</Badge>
      </div>
      {order.status === 'cancelled' ? (
        <Alert
          tone="danger"
          title={t('p.order.cancelled')}
          lines={[
            ...(order.cancel_reason ? [reasonWording(order.cancel_reason)] : []),
            t('p.order.noCharge'),
          ]}
        />
      ) : (
        <>
          {order.status === 'ready' ? (
            <Alert tone="success" titleClassName="rs-alert__title--h3" title={t(HEADLINES.ready)} />
          ) : (
            <p className="lead">{t(HEADLINES[order.status])}</p>
          )}
          <ProgressSteps steps={STEPS.map(statusWording)} current={STEPS.indexOf(order.status)} />
        </>
      )}
      <OrderSummary
        total={order.total_cents}
        lines={order.lines.map((l) => ({
          quantity: l.quantity,
          name: l.name,
          options: l.options.map((o) => o.name),
          cents: l.unit_price_cents * l.quantity,
        }))}
      />
      {!ended && <p className="le-hint">{t('p.order.keep')}</p>}
    </Frame>
  );
}
