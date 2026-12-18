import { Alert, announce, Button, Reason, ScreenTitle } from '@level-eat/design-system';
import { checkCartLine, chosenOptions, findItem } from '@level-eat/shared';
import { useEffect, type FormEvent } from 'react';
import { t } from '../strings.ts';
import { focusFirstError, FormField } from './card-fields.tsx';
import { BANNER_ID, Frame, type ScreenProps } from './frame.tsx';
import { OrderSummary } from './lines.tsx';

const when = (iso: string): string =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
  }).format(new Date(iso));

export function UnsureScreen({ state, controller }: ScreenProps) {
  const attempt = controller.attempt();
  const checking = state.phase === 'placing';
  const none = !attempt && state.discarded === null;
  useEffect(() => {
    if (none) controller.navigate('/', true);
  }, [none, controller]);
  useEffect(() => {
    focusFirstError(state);
  }, [state.focusSeq]);
  useEffect(() => {
    if (state.stillUnknown) announce(t('p.unsure.still'));
  }, [state.stillUnknown]);

  if (state.discarded !== null) {
    return (
      <Frame state={state} banner={false}>
        <ScreenTitle>{t('p.unsure.title')}</ScreenTitle>
        <Alert
          tone="warning"
          title={t('p.unsure.expired', { 'date and time': when(state.discarded) })}
          action={
            <Button onClick={() => controller.navigate('/', true)}>{t('p.act.newOrder')}</Button>
          }
        />
      </Frame>
    );
  }
  if (!attempt) return null;

  // Lines as the menu prices them now; the total is the one the customer was shown.
  const lines = attempt.cart.map((line) => {
    const item = state.menu && findItem(state.menu, line.item_id);
    const check = state.menu ? checkCartLine(state.menu, state.unavailable, line) : null;
    return {
      quantity: line.quantity,
      name: item ? item.name : '',
      options: item ? chosenOptions(item, line.option_ids).map((o) => o.name) : [],
      cents: check && check.state !== 'gone' ? check.unit_price_cents * line.quantity : null,
    };
  });
  const offline = !state.online;
  const disconnected = offline || state.sync.connection === 'reconnecting' || state.stalled;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void controller.retry();
  };

  return (
    <Frame
      state={state}
      back={{ label: t('p.act.backToMenu'), onClick: () => controller.navigate('/') }}
      action={
        <>
          {offline && <Reason id="retry-reason">{t('p.unsure.offline')}</Reason>}
          <Button
            variant="primary"
            size="lg"
            block
            type="submit"
            form="unsure-form"
            busy={checking}
            unavailable={disconnected}
            aria-describedby={offline ? 'retry-reason' : disconnected ? BANNER_ID : undefined}
          >
            {checking ? t('p.unsure.checking') : t('p.act.retry')}
          </Button>
        </>
      }
    >
      <ScreenTitle>{t('p.unsure.title')}</ScreenTitle>
      <Alert tone="warning" lines={[t('p.unsure.body')]} />
      {state.stillUnknown && <Alert tone="warning" title={t('p.unsure.still')} />}
      {state.menu && <OrderSummary lines={lines} total={attempt.expected_total_cents} />}
      <form id="unsure-form" noValidate onSubmit={submit}>
        {state.restored && (
          <>
            <p>{t('p.unsure.card')}</p>
            <FormField field="card_number" state={state} controller={controller} />
            <FormField field="expiry" state={state} controller={controller} />
            <FormField field="security_code" state={state} controller={controller} />
          </>
        )}
      </form>
    </Frame>
  );
}
