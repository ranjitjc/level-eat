import {
  Alert,
  announce,
  Button,
  List,
  Loading,
  Reason,
  ScreenTitle,
  SummaryRow,
} from '@level-eat/design-system';
import { formatCents } from '@level-eat/shared';
import { useEffect, useRef, type FormEvent } from 'react';
import { FIELDS } from '../controller.ts';
import { priceCart } from '../menu-data.ts';
import { t } from '../strings.ts';
import { focusFirstError, FormField } from './card-fields.tsx';
import { connectionKey, Frame, type ScreenProps } from './frame.tsx';

export function PayScreen({ state, controller }: ScreenProps) {
  const back = { label: t('p.act.backToOrder'), onClick: () => controller.navigate('/cart') };
  const priced = state.menu ? priceCart(state.menu, state.unavailable, state.cart) : null;
  const notice = useRef<HTMLDivElement>(null);
  const firstTotal = useRef<number | null>(null);
  if (firstTotal.current === null && priced) firstTotal.current = priced.total_cents;

  const empty = !state.cart.length && state.phase === 'idle';
  useEffect(() => {
    if (empty) controller.navigate('/cart', true);
  }, [empty, controller]);

  useEffect(() => {
    if (!focusFirstError(state)) notice.current?.focus();
  }, [state.focusSeq]);

  const placing = state.phase === 'placing';
  const flagged = Boolean(priced?.blocked);
  const disconnected = !state.online || state.sync.connection !== 'live';
  const changed =
    priced && firstTotal.current !== priced.total_cents && state.payNotice?.kind !== 'priceChanged';
  const reason = flagged
    ? t('p.cart.blocked')
    : !placing && disconnected && (connectionKey(state) || !state.online)
      ? t('p.pay.offline')
      : null;
  const total = priced ? formatCents(priced.total_cents) : '';
  useEffect(() => {
    if (changed) announce(t('p.pay.totalChanged', { total }));
  }, [changed, total]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void controller.pay();
  };

  return (
    <Frame
      state={state}
      back={back}
      action={
        priced ? (
          <>
            {reason && <Reason id="pay-reason">{reason}</Reason>}
            {flagged && <Button onClick={back.onClick}>{back.label}</Button>}
            <Button
              variant="primary"
              size="lg"
              block
              type="submit"
              form="pay-form"
              busy={placing}
              unavailable={flagged || disconnected}
              aria-describedby={reason ? 'pay-reason' : undefined}
            >
              {placing ? t('p.pay.placing') : t('p.pay.button', { total })}
            </Button>
          </>
        ) : undefined
      }
    >
      <ScreenTitle>{t('p.pay.title')}</ScreenTitle>
      {!priced ? (
        <Loading>{t('p.cart.loading')}</Loading>
      ) : (
        <form id="pay-form" noValidate onSubmit={submit}>
          <List>
            <SummaryRow total label={t('p.cart.total')} amount={total} />
          </List>
          <p>{t('p.pay.pickup')}</p>
          <FormField field="first_name" state={state} controller={controller} />
          <FormField field="mobile_number" state={state} controller={controller} />
          <Alert title={t('p.pay.test')} />
          {FIELDS.slice(2).map((field) => (
            <FormField key={field} field={field} state={state} controller={controller} />
          ))}
          {changed && <Alert tone="warning" title={t('p.pay.totalChanged', { total })} />}
          {state.payNotice?.kind === 'declined' && (
            <Alert tone="danger" alertRef={notice} title={t('p.pay.declined')} />
          )}
          {state.payNotice?.kind === 'closed' && (
            <Alert
              tone="warning"
              alertRef={notice}
              title={t('p.pay.closed')}
              action={
                <Button onClick={() => controller.navigate('/')}>{t('p.act.backToMenu')}</Button>
              }
            />
          )}
          {state.payNotice?.kind === 'priceChanged' && (
            <Alert
              tone="warning"
              alertRef={notice}
              title={t('p.pay.priceChanged', {
                old: formatCents(state.payNotice.old),
                new: formatCents(state.payNotice.new),
              })}
            />
          )}
        </form>
      )}
    </Frame>
  );
}
