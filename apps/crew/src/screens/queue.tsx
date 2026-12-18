import {
  Alert,
  Badge,
  Button,
  ChoiceGroup,
  Dialog,
  Empty,
  Loading,
  OrderCard,
  ScreenTitle,
  STATUS_TONES,
} from '@level-eat/design-system';
import {
  CANCEL_REASON_LABELS,
  CANCEL_REASONS,
  nextStatus,
  statusWording,
  type CancelReason,
  type StaffOrder,
} from '@level-eat/shared';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { openOrders, type Confirm } from '../controller.ts';
import { phoneText, placedTime } from '../format.ts';
import { t } from '../strings.ts';
import { Frame } from './frame.tsx';
import { BANNER_ID, connectionKey, ConnectionBanner, type ScreenProps } from './shell.tsx';
import type { Sound } from '../sound.ts';

const NEXT_LABEL = {
  in_progress: 't.btn.start',
  ready: 't.btn.ready',
  picked_up: 't.btn.pickup',
} as const;

export function useSlowLoad(loaded: boolean): boolean {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (loaded) return setSlow(false);
    const timer = setTimeout(() => setSlow(true), 10_000);
    return () => clearTimeout(timer);
  }, [loaded]);
  return slow;
}

export function QueueScreen({ state, controller, sound }: ScreenProps & { sound?: Sound }) {
  const loaded = Boolean(state.sync.store);
  const slow = useSlowLoad(loaded);
  const title = useRef<HTMLHeadingElement>(null);
  const orders = openOrders(state);
  const soundOff = useSyncExternalStore(
    sound?.subscribe ?? (() => () => {}),
    sound?.blocked ?? (() => false),
    () => false,
  );

  // "New order below." while the arrival is off the bottom of the screen.
  const [below, setBelow] = useState(false);
  const arrived = state.arrived;
  useEffect(() => {
    const card = () => document.querySelector(`[data-order="${arrived}"]`);
    const look = () => {
      const top = arrived ? card()?.getBoundingClientRect().top : undefined;
      const off = top !== undefined && top > window.innerHeight;
      setBelow(off);
    };
    look();
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [arrived]);

  const off = Boolean(connectionKey(state)) || state.sync.connection !== 'live';

  return (
    <Frame
      state={state}
      controller={controller}
      banners={
        <>
          {below && (
            <div className="below">
              <Alert
                title={t('t.queue.below')}
                action={
                  <Button
                    onClick={() => {
                      document
                        .querySelector(`[data-order="${arrived}"]`)
                        ?.scrollIntoView({ block: 'center' });
                      controller.seenArrival();
                    }}
                  >
                    {t('t.queue.showNew')}
                  </Button>
                }
              />
            </div>
          )}
          {soundOff && (
            <Alert
              tone="warning"
              title={t('t.queue.sound')}
              action={<Button onClick={sound!.enable}>{t('t.queue.soundButton')}</Button>}
            />
          )}
        </>
      }
    >
      {!loaded ? (
        slow ? (
          <Alert
            tone="danger"
            title={t('t.error.load')}
            action={<Button onClick={controller.resync}>{t('t.act.retry')}</Button>}
          />
        ) : (
          <Loading>{t('t.queue.loading')}</Loading>
        )
      ) : (
        <>
          <ScreenTitle titleRef={title}>{t('t.queue.title', { count: orders.length })}</ScreenTitle>
          {!orders.length && <Empty>{t('t.queue.empty')}</Empty>}
          <div className="queue">
            {orders.map((order) => (
              <div key={order.order_id} data-order={order.order_id} className="queue__cell">
                <Order order={order} state={state} controller={controller} off={off} />
              </div>
            ))}
          </div>
        </>
      )}
      {state.confirm && (
        <ConfirmDialog
          key={`${state.confirm.kind}:${state.confirm.order.order_id}`}
          confirm={state.confirm}
          state={state}
          controller={controller}
          off={off}
          fallback={title}
        />
      )}
    </Frame>
  );
}

function Order({
  order,
  state,
  controller,
  off,
}: ScreenProps & { order: StaffOrder; off: boolean }) {
  const next = nextStatus(order.status) as keyof typeof NEXT_LABEL;
  const saving = Boolean(state.savingOrders[order.order_id]);
  const problem = state.orderProblems[order.order_id];
  const why = off && connectionKey(state) ? BANNER_ID : undefined;
  const phone = order.mobile_number ?? order.mobile_last4 ?? '';
  return (
    <OrderCard
      busy={saving}
      eyebrow={
        <>
          <Badge size="lg" tone={STATUS_TONES[order.status]}>
            {statusWording(order.status)}
          </Badge>
          {order.status === 'received' && (
            <Badge size="lg" tone="gold">
              {t('t.queue.new')}
            </Badge>
          )}
        </>
      }
      title={t('t.queue.card', { number: order.order_number })}
      meta={t('t.queue.placed', { time: placedTime(order.placed_at) })}
      footer={
        <>
          <Button
            variant="primary"
            size="lg"
            block
            busy={saving}
            unavailable={off}
            aria-describedby={why}
            onClick={() =>
              next === 'picked_up'
                ? controller.openConfirm('pickup', order)
                : void controller.changeStatus(order, next)
            }
          >
            {saving ? t('t.saving') : t(NEXT_LABEL[next])}
          </Button>
          <Button
            variant="quiet"
            size="lg"
            aria-label={`${t('t.btn.cancel')} ${order.order_number}`}
            unavailable={off || saving}
            aria-describedby={why}
            onClick={() => controller.openConfirm('cancel', order)}
          >
            {t('t.btn.cancel')}
          </Button>
        </>
      }
    >
      <div>
        <b>{order.first_name}</b>
        <small className="le-num">{phoneText(phone)}</small>
      </div>
      <ul>
        {order.lines.map((line, i) => (
          <li key={i}>
            {line.quantity} x {line.name}
            {line.options.length > 0 && <small>{line.options.map((o) => o.name).join(', ')}</small>}
          </li>
        ))}
      </ul>
      {problem && (
        <Alert
          tone={problem === 'error' ? 'danger' : 'warning'}
          title={t(problem === 'error' ? 't.action.error' : 't.action.unsure')}
        />
      )}
    </OrderCard>
  );
}

function ConfirmDialog({
  confirm,
  state,
  controller,
  off,
  fallback,
}: ScreenProps & {
  confirm: Confirm;
  off: boolean;
  fallback: React.RefObject<HTMLHeadingElement | null>;
}) {
  const [reason, setReason] = useState<CancelReason | null>(null);
  const [missing, setMissing] = useState(false);
  const keep = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const { kind, order, saving, problem } = confirm;
  const cancel = kind === 'cancel';

  function submit() {
    if (!cancel) void controller.changeStatus(order, 'picked_up');
    else if (reason) void controller.changeStatus(order, 'cancelled', reason);
    else {
      setMissing(true);
      first.current?.focus();
    }
  }

  return (
    <Dialog
      title={t(cancel ? 't.cancel.title' : 't.pickup.title', { number: order.order_number })}
      body={t(cancel ? 't.cancel.body' : 't.pickup.body', { name: order.first_name })}
      onDismiss={controller.closeConfirm}
      saving={saving}
      initialFocus={cancel ? first : keep}
      fallbackFocus={fallback}
      buttons={
        <>
          <Button size="lg" buttonRef={keep} unavailable={saving} onClick={controller.closeConfirm}>
            {t(cancel ? 't.cancel.keep' : 't.pickup.keep')}
          </Button>
          <Button
            variant="primary"
            size="lg"
            busy={saving}
            unavailable={off}
            aria-describedby={off && connectionKey(state) ? 'dialog-banner' : undefined}
            onClick={submit}
          >
            {saving ? t('t.saving') : t(cancel ? 't.cancel.confirm' : 't.pickup.confirm')}
          </Button>
        </>
      }
    >
      {cancel && (
        <ChoiceGroup
          legend={t('t.cancel.reason')}
          type="single"
          firstRef={first}
          selected={reason ? [reason] : []}
          error={missing ? t('t.cancel.err') : undefined}
          onChange={(id) => {
            setReason(id as CancelReason);
            setMissing(false);
          }}
          options={CANCEL_REASONS.map((id) => ({
            id,
            label: CANCEL_REASON_LABELS[id],
            disabled: saving,
          }))}
        />
      )}
      <ConnectionBanner state={state} id="dialog-banner" />
      {problem && (
        <Alert
          tone={problem === 'error' ? 'danger' : 'warning'}
          title={t(problem === 'error' ? 't.action.error' : 't.action.unsure')}
        />
      )}
    </Dialog>
  );
}
