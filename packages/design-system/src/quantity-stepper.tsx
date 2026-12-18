import { Button } from './button.tsx';
import { Icon } from './icons.tsx';

export function QuantityStepper({
  label,
  value,
  min,
  max,
  lessLabel,
  moreLabel,
  limitText,
  onChange,
}: {
  /** Names the group: "Quantity" plus the item. */
  label: string;
  value: number;
  min: number;
  max: number;
  lessLabel: string;
  moreLabel: string;
  limitText: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="le-stepper" role="group" aria-label={label}>
      <Button aria-label={lessLabel} unavailable={value <= min} onClick={() => onChange(value - 1)}>
        <Icon name="minus" />
      </Button>
      <span className="le-stepper__value">{value}</span>
      <Button aria-label={moreLabel} unavailable={value >= max} onClick={() => onChange(value + 1)}>
        <Icon name="plus" />
      </Button>
      {value >= max && <span className="le-hint">{limitText}</span>}
    </div>
  );
}
