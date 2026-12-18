/** Order contents and total as a `summary` List. */
import { List, SummaryRow } from '@level-eat/design-system';
import { formatCents } from '@level-eat/shared';
import { t } from '../strings.ts';

export function OrderSummary({
  lines,
  total,
}: {
  lines: { quantity: number; name: string; options: string[]; cents: number | null }[];
  total: number;
}) {
  return (
    <List>
      {lines.map((line, i) => (
        <SummaryRow
          key={i}
          label={`${line.quantity} x ${line.name}`}
          meta={line.options.join(', ') || undefined}
          amount={line.cents === null ? '' : formatCents(line.cents)}
        />
      ))}
      <SummaryRow total label={t('p.cart.total')} amount={formatCents(total)} />
    </List>
  );
}
