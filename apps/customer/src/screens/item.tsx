import {
  Alert,
  announce,
  Button,
  ChoiceGroup,
  Loading,
  Reason,
  ScreenTitle,
} from '@level-eat/design-system';
import {
  checkSelection,
  chosenOptions,
  emptiedGroups,
  findItem,
  formatCents,
  isUnavailable,
  unitPrice,
  WORDING,
  type MenuItem,
} from '@level-eat/shared';
import { useEffect, useRef, useState } from 'react';
import { lineKey } from '../controller.ts';
import { groupHint, missingText } from '../menu-data.ts';
import { t } from '../strings.ts';
import { Frame, UnsureAlert, type ScreenProps } from './frame.tsx';

export function ItemScreen({
  state,
  controller,
  itemId,
  line,
}: ScreenProps & { itemId: string; line: string | null }) {
  const index = line === null ? null : Number(line);
  const editing = index !== null;
  const back = editing
    ? { label: t('p.act.backToOrder'), onClick: () => controller.navigate('/cart') }
    : { label: t('p.act.backToMenu'), onClick: () => controller.navigate('/') };
  const item = state.menu ? findItem(state.menu, itemId) : undefined;
  // The line being edited is followed by what it is: another tab can change the order.
  const [original] = useState(() => (index === null ? undefined : state.cart[index]));
  const at = original ? state.cart.findIndex((l) => lineKey(l) === lineKey(original)) : -1;
  // An edit of a line that is no longer there goes back to the order.
  const lost = editing && (at < 0 || original?.item_id !== itemId);
  useEffect(() => {
    if (lost) controller.navigate('/cart', true);
  }, [lost, controller]);

  if (!item) {
    return (
      <Frame state={state} back={back} banner={Boolean(state.menu)}>
        {state.menu ? (
          <Alert
            title={t('p.item.gone')}
            action={
              <Button onClick={() => controller.navigate('/')}>{t('p.act.backToMenu')}</Button>
            }
          />
        ) : state.menuFailed || !state.online ? (
          <Alert
            tone={state.online ? 'danger' : 'warning'}
            title={t(state.online ? 'p.menu.error' : 'p.menu.offline')}
            action={<Button onClick={controller.reload}>{t('p.act.retry')}</Button>}
          />
        ) : (
          <Loading>{t('p.menu.loading')}</Loading>
        )}
      </Frame>
    );
  }
  if (lost) return null;
  return (
    <Builder
      state={state}
      controller={controller}
      item={item}
      index={editing ? at : null}
      back={back}
    />
  );
}

function Builder({
  state,
  controller,
  item,
  index,
  back,
}: ScreenProps & {
  item: MenuItem;
  index: number | null;
  back: { label: string; onClick: () => void };
}) {
  const [selected, setSelected] = useState<string[]>(() =>
    index === null ? [] : (state.cart[index]?.option_ids ?? []),
  );
  const [removed, setRemoved] = useState<string[]>([]);
  const [failing, setFailing] = useState<string[]>([]);
  const [focusSeq, setFocusSeq] = useState(0);
  const firsts = useRef(new Map<string, HTMLInputElement>());
  const { unavailable } = state;

  // A chosen ingredient that sells out is taken off, and said (R-AVAIL-4).
  useEffect(() => {
    const gone = chosenOptions(item, selected).filter((o) =>
      isUnavailable(unavailable, 'ingredient', o.ingredient_id),
    );
    if (!gone.length) return;
    setSelected(selected.filter((id) => !gone.some((o) => o.id === id)));
    setRemoved(gone.map((o) => o.name));
    for (const o of gone) announce(t('p.item.removed', { ingredient: o.name }));
  }, [item, selected, unavailable]);

  useEffect(() => {
    if (focusSeq) firsts.current.get(failing[0] ?? '')?.focus();
  }, [focusSeq]);

  const emptied = emptiedGroups(item, unavailable);
  const notice = isUnavailable(unavailable, 'item', item.id)
    ? t('p.item.soldout', { item: item.name })
    : emptied.some((g) => g.name.toLowerCase() === 'bread')
      ? t('p.item.noBread')
      : emptied.length
        ? t('p.item.soldout', { item: item.name })
        : null;
  useEffect(() => {
    if (notice) announce(notice);
  }, [notice]);

  const unresolved = state.phase === 'unresolved';
  const placing = state.phase === 'placing';
  const off = Boolean(notice) || unresolved || placing;
  const price = formatCents(unitPrice(item, selected));

  function choose(groupId: string, optionId: string, checked: boolean) {
    const group = item.groups.find((g) => g.id === groupId)!;
    const others =
      group.max === 1 && group.min === 1
        ? selected.filter((id) => !group.options.some((o) => o.id === id))
        : selected.filter((id) => id !== optionId);
    setSelected(checked ? [...others, optionId] : others);
    setFailing((f) => f.filter((id) => id !== groupId));
  }

  function save() {
    const { errors } = checkSelection(item, selected);
    if (errors.length) {
      setFailing(errors.map((e) => e.group_id));
      setFocusSeq((n) => n + 1);
      return;
    }
    const option_ids = chosenOptions(item, selected).map((o) => o.id);
    if (index === null) {
      if (controller.addLine({ item_id: item.id, option_ids, quantity: 1 }, item.name)) {
        controller.navigate('/');
      }
    } else {
      const quantity = state.cart[index]?.quantity ?? 1;
      controller.replaceLine(index, { item_id: item.id, option_ids, quantity }, item.name);
      controller.navigate('/cart');
    }
  }

  const reasonId = 'add-reason';
  return (
    <Frame
      state={state}
      back={back}
      action={
        <>
          {(notice || placing) && !unresolved && (
            <Reason id={reasonId}>{notice ?? t('p.pay.placing')}</Reason>
          )}
          <Button
            variant="primary"
            size="lg"
            block
            unavailable={off}
            aria-describedby={off ? (unresolved ? 'unsure-notice' : reasonId) : undefined}
            onClick={save}
          >
            {t(index === null ? 'p.item.add' : 'p.item.save', { price })}
          </Button>
        </>
      }
    >
      <ScreenTitle>{item.name}</ScreenTitle>
      {unresolved && <UnsureAlert controller={controller} id="unsure-notice" />}
      {notice && (
        <Alert
          tone="warning"
          title={notice}
          action={<Button onClick={() => controller.navigate('/')}>{t('p.act.backToMenu')}</Button>}
        />
      )}
      {removed.map((ingredient) => (
        <Alert key={ingredient} tone="warning" title={t('p.item.removed', { ingredient })} />
      ))}
      {state.limitHit && <Alert tone="warning" title={t('p.cart.max')} />}
      {item.groups.map((group) => {
        const count = group.options.filter((o) => selected.includes(o.id)).length;
        const single = group.max === 1 && group.min === 1;
        const full = !single && count >= group.max;
        return (
          <ChoiceGroup
            key={group.id}
            legend={group.name}
            type={single ? 'single' : 'multiple'}
            hint={groupHint(group)}
            note={full ? t('p.item.full', { max: group.max }) : undefined}
            error={failing.includes(group.id) ? missingText(group) : undefined}
            selected={selected}
            onChange={(id, checked) => choose(group.id, id, checked)}
            firstRef={(node) => {
              if (node) firsts.current.set(group.id, node);
            }}
            options={group.options.map((option) => ({
              id: option.id,
              label: option.name,
              price: option.price_cents ? `+${formatCents(option.price_cents)}` : undefined,
              soldOut: isUnavailable(unavailable, 'ingredient', option.ingredient_id)
                ? WORDING['w.soldout']
                : undefined,
              disabled: full && !selected.includes(option.id),
            }))}
          />
        );
      })}
    </Frame>
  );
}
