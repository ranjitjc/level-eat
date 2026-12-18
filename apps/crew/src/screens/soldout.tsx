import {
  ActionRow,
  Alert,
  Badge,
  Button,
  Empty,
  List,
  Loading,
  ScreenTitle,
} from '@level-eat/design-system';
import {
  emptiedGroups,
  isUnavailable,
  WORDING,
  type Menu,
  type TargetType,
} from '@level-eat/shared';
import { t } from '../strings.ts';
import { Frame } from './frame.tsx';
import { useSlowLoad } from './queue.tsx';
import { BANNER_ID, connectionKey, type ScreenProps } from './shell.tsx';

/** Each ingredient once, under the first option group that offers it, with its item count. */
export function ingredientGroups(menu: Menu) {
  const groups = new Map<string, Map<string, { name: string; items: Set<string> }>>();
  const groupOf = new Map<string, string>();
  for (const category of menu.categories) {
    for (const item of category.items) {
      for (const group of item.groups) {
        for (const option of group.options) {
          const under = groupOf.get(option.ingredient_id) ?? group.name;
          groupOf.set(option.ingredient_id, under);
          const rows = groups.get(under) ?? new Map();
          groups.set(under, rows);
          const row = rows.get(option.ingredient_id) ?? { name: option.name, items: new Set() };
          row.items.add(item.id);
          rows.set(option.ingredient_id, row);
        }
      }
    }
  }
  return [...groups].map(([name, rows]) => ({
    name,
    ingredients: [...rows].map(([id, row]) => ({ id, name: row.name, count: row.items.size })),
  }));
}

export function SoldOutScreen({ state, controller }: ScreenProps) {
  const menu = state.sync.catalog?.menu;
  const store = state.sync.store;
  const slow = useSlowLoad(Boolean(menu && store));
  const off = Boolean(connectionKey(state)) || state.sync.connection !== 'live';
  const why = off && connectionKey(state) ? BANNER_ID : undefined;

  function row(type: TargetType, id: string, name: string, meta?: string) {
    const out = isUnavailable(store!.unavailable, type, id);
    const key = `${type}:${id}`;
    const saving = Boolean(state.savingTargets[key]);
    const problem = state.targetProblems[key];
    const action = t(out ? 't.sold.on' : 't.sold.off');
    return (
      <ActionRow
        key={key}
        title={name}
        meta={meta}
        trailing={
          <>
            {out && <Badge size="lg">{WORDING['w.soldout']}</Badge>}
            <Button
              aria-label={saving ? undefined : `${action}: ${name}`}
              busy={saving}
              unavailable={off}
              aria-describedby={why}
              onClick={() => void controller.setAvailable(type, id, out, name)}
            >
              {saving ? t('t.saving') : action}
            </Button>
          </>
        }
      >
        {problem && (
          <Alert
            tone={problem === 'error' ? 'danger' : 'warning'}
            title={t(problem === 'error' ? 't.action.error' : 't.action.unsure')}
          />
        )}
      </ActionRow>
    );
  }

  const empty = menu && !menu.categories.some((c) => c.items.length);
  return (
    <Frame state={state} controller={controller}>
      {!menu || !store ? (
        slow ? (
          <Alert
            tone="danger"
            title={t('t.error.load')}
            action={<Button onClick={controller.resync}>{t('t.act.retry')}</Button>}
          />
        ) : (
          <Loading>{t('t.sold.loading')}</Loading>
        )
      ) : (
        <>
          <ScreenTitle>{t('t.sold.title')}</ScreenTitle>
          {empty ? (
            <Empty action={<Button onClick={controller.resync}>{t('t.act.retry')}</Button>}>
              {t('t.sold.empty')}
            </Empty>
          ) : (
            <>
              <p>
                {store.unavailable.length
                  ? t('t.sold.count', { count: store.unavailable.length })
                  : t('t.sold.none')}
              </p>
              <h2>{t('t.sold.items')}</h2>
              {menu.categories.map((category) => (
                <section key={category.id} className="section">
                  <h3>{category.name}</h3>
                  <List>
                    {category.items.map((item) => {
                      const emptied = isUnavailable(store.unavailable, 'item', item.id)
                        ? undefined
                        : emptiedGroups(item, store.unavailable)[0];
                      return row(
                        'item',
                        item.id,
                        item.name,
                        emptied && t('t.sold.implied', { group: emptied.name.toLowerCase() }),
                      );
                    })}
                  </List>
                </section>
              ))}
              <h2>{t('t.sold.ingredients')}</h2>
              {ingredientGroups(menu).map((group) => (
                <section key={group.name} className="section">
                  <h3>{group.name}</h3>
                  <List>
                    {group.ingredients.map((i) =>
                      row(
                        'ingredient',
                        i.id,
                        i.name,
                        i.count === 1
                          ? t('t.sold.usedIn.one')
                          : t('t.sold.usedIn', { count: i.count }),
                      ),
                    )}
                  </List>
                </section>
              ))}
            </>
          )}
        </>
      )}
    </Frame>
  );
}
