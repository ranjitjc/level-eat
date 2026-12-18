import { useId, type Ref } from 'react';
import { Badge } from './badge.tsx';
import { FieldError } from './input.tsx';

export interface Choice {
  id: string;
  label: string;
  /** Already formatted, for example "+$0.50". */
  price?: string | undefined;
  /** Shows this text in a Badge instead of the price, and switches the option off. */
  soldOut?: string | undefined;
  disabled?: boolean;
}

export interface ChoiceGroupProps {
  legend: string;
  type: 'single' | 'multiple';
  options: Choice[];
  selected: readonly string[];
  onChange: (id: string, checked: boolean) => void;
  hint?: string | undefined;
  /** A second hint line, for example why the group is full. */
  note?: string | undefined;
  error?: string | undefined;
  /** Put on the first option that can take focus. */
  firstRef?: Ref<HTMLInputElement>;
}

export function ChoiceGroup({
  legend,
  type,
  options,
  selected,
  onChange,
  hint,
  note,
  error,
  firstRef,
}: ChoiceGroupProps) {
  const id = useId();
  const describedBy =
    [hint && `${id}-hint`, note && `${id}-note`, error && `${id}-error`]
      .filter(Boolean)
      .join(' ') || undefined;
  const firstEnabled = options.find((o) => !o.disabled && !o.soldOut)?.id;
  return (
    <fieldset className="le-choice" aria-describedby={describedBy}>
      <legend>{legend}</legend>
      {hint && (
        <p className="le-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {note && (
        <p className="le-hint" id={`${id}-note`}>
          {note}
        </p>
      )}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
      {options.map((option) => (
        <label key={option.id}>
          <input
            type={type === 'single' ? 'radio' : 'checkbox'}
            name={id}
            ref={option.id === firstEnabled ? firstRef : undefined}
            checked={selected.includes(option.id)}
            disabled={option.disabled || Boolean(option.soldOut)}
            onChange={(e) => onChange(option.id, e.target.checked)}
          />
          <span className="le-choice__name">{option.label}</span>{' '}
          {option.soldOut ? (
            <Badge>{option.soldOut}</Badge>
          ) : (
            option.price && <span className="le-num">{option.price}</span>
          )}
        </label>
      ))}
    </fieldset>
  );
}
