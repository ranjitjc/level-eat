import {
  ActionRow,
  Alert,
  announce,
  Button,
  Empty,
  List,
  Loading,
  QuantityStepper,
  Reason,
  ScreenTitle,
  SummaryRow,
} from '@level-eat/design-system';
import { cartLineKey, formatCents, MAX_QUANTITY, MIN_QUANTITY } from '@level-eat/shared';
import { useEffect, useRef } from 'react';
import { priceCart, type PricedLine } from '../menu-data.ts';
import { t } from '../strings.ts';
import { Frame, type ScreenProps } from './frame.tsx';

function flagText({ check, name }: PricedLine): string | undefined {
  if (check.state === 'gone') return t('p.item.gone');
  if (check.state !== 'sold_out') return undefined;
  if (check.sold_out.some((s) => s.target_type === 'item')) {
    return t('p.cart.flag.item', { item: name });
  }
  return t('p.cart.flag.ingredient', { names: check.sold_out.map((s) => s.name).join(', ') });
}

export function CartScreen({ state, controller }: ScreenProps) {
  const back = { label: t('p.act.backToMenu'), onClick: () => controller.navigate('/') };
  const priced = state.menu ? priceCart(state.menu, state.unavailable, state.cart) : null;
  const notice = useRef<HTMLDivElement>(null);
  const flags = priced?.lines.map(flagText).filter(Boolean).join(' ') ?? '';
  useEffect(() => {
    if (flags) announce(flags);
  }, [flags]);

  const gone = priced?.lines.some((l) => l.check.state === 'gone' || l.check.state === 'invalid');
  const invalid = gone || state.cartNotice?.kind === 'invalid';
  useEffect(() => {
    if (state.cartNotice) notice.current?.focus();
  }, [state.cartNotice, state.focusSeq, Boolean(priced)]);

  // Focus never drops to the page after "Remove" (flow/04, P-CART).
  const removed = useRef<number | null>(null);
  const names = useRef<(HTMLSpanElement | null)[]>([]);
  const browse = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const at = removed.current;
    if (at === null) return;
    removed.current = null;
    if (!state.cart.length) browse.current?.focus();
    // The next line is now in its place; at the bottom, the line above.
    else names.current[Math.min(at, state.cart.length - 1)]?.focus();
  }, [state.cart]);

  const placing = state.phase === 'placing';
  const reason = placing ? t('p.pay.placing') : priced?.soldOut ? t('p.cart.blocked') : null;
  const off = placing || !priced || priced.blocked;

  return (
    <Frame
      state={state}
      back={back}
      action={
        state.cart.length ? (
          <>
            {reason && <Reason id="cart-reason">{reason}</Reason>}
            <Button
              variant="primary"
              size="lg"
              block
              unavailable={off}
              aria-describedby={reason ? 'cart-reason' : invalid ? 'cart-invalid' : undefined}
              onClick={() => controller.navigate('/pay')}
            >
              {t('p.cart.pay')}
            </Button>
          </>
        ) : undefined
      }
    >
      <ScreenTitle>{t('p.cart.title')}</ScreenTitle>
      {!state.cart.length ? (
        <Empty
          action={
            <Button buttonRef={browse} onClick={() => controller.navigate('/')}>
              {t('p.act.browse')}
            </Button>
          }
        >
          {t('p.cart.empty')}
        </Empty>
      ) : !priced ? (
        state.menuFailed || !state.online ? (
          <Alert
            tone="danger"
            title={t('p.menu.error')}
            action={<Button onClick={controller.reload}>{t('p.act.retry')}</Button>}
          />
        ) : (
          <Loading>{t('p.cart.loading')}</Loading>
        )
      ) : (
        <>
          {state.cartNotice?.kind === 'rejected' && (
            <Alert
              tone="warning"
              alertRef={notice}
              title={t('p.cart.rejected', { names: state.cartNotice.names.join(', ') })}
            />
          )}
          {invalid && (
            <Alert tone="warning" id="cart-invalid" alertRef={notice} title={t('p.cart.invalid')} />
          )}
          <List>
            {priced.lines.map((priced) => {
              const { line, index, check, name, options } = priced;
              return (
                <ActionRow
                  key={cartLineKey(line)}
                  titleRef={(node) => {
                    names.current[index] = node;
                  }}
                  title={name}
                  meta={options.join(', ') || undefined}
                  flag={flagText(priced)}
                  trailing={
                    check.state === 'gone'
                      ? undefined
                      : formatCents(check.unit_price_cents * line.quantity)
                  }
                >
                  {check.state === 'ok' && !placing && (
                    <QuantityStepper
                      label={`${t('p.cart.qty')}, ${name}`}
                      value={line.quantity}
                      min={MIN_QUANTITY}
                      max={MAX_QUANTITY}
                      lessLabel={t('p.cart.qty.less', { item: name })}
                      moreLabel={t('p.cart.qty.more', { item: name })}
                      limitText={t('p.cart.max')}
                      onChange={(n) => controller.setQuantity(index, n)}
                    />
                  )}
                  {check.state !== 'gone' &&
                    !(
                      check.state === 'sold_out' &&
                      check.sold_out.some((s) => s.target_type === 'item')
                    ) && (
                      <Button
                        variant="quiet"
                        aria-label={`${t('p.cart.change')} ${name}`}
                        unavailable={placing}
                        onClick={() => controller.navigate(`/item/${line.item_id}?line=${index}`)}
                      >
                        {t('p.cart.change')}
                      </Button>
                    )}
                  <Button
                    variant="quiet"
                    aria-label={`${t('p.cart.remove')} ${name}`}
                    unavailable={placing}
                    onClick={() => {
                      removed.current = index;
                      if (!controller.removeLine(index)) removed.current = null;
                    }}
                  >
                    {t('p.cart.remove')}
                  </Button>
                </ActionRow>
              );
            })}
          </List>
          <List>
            <SummaryRow label={t('p.cart.subtotal')} amount={formatCents(priced.subtotal_cents)} />
            <SummaryRow label={t('p.cart.tax')} amount={formatCents(priced.tax_cents)} />
            <SummaryRow total label={t('p.cart.total')} amount={formatCents(priced.total_cents)} />
          </List>
        </>
      )}
    </Frame>
  );
}
