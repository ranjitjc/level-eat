import { Input } from '@level-eat/design-system';
import type { Ref } from 'react';
import type { Controller, Field, State } from '../controller.ts';
import { t, type CopyKey } from '../strings.ts';

const SPECS: Record<
  Field,
  {
    label: CopyKey;
    hint?: CopyKey;
    type?: string;
    inputMode?: 'numeric';
    autoComplete: string;
  }
> = {
  first_name: { label: 'p.pay.name', autoComplete: 'given-name' },
  mobile_number: {
    label: 'p.pay.phone',
    hint: 'p.pay.privacy',
    type: 'tel',
    autoComplete: 'tel-national',
  },
  card_number: { label: 'p.pay.card', inputMode: 'numeric', autoComplete: 'cc-number' },
  expiry: { label: 'p.pay.expiry', inputMode: 'numeric', autoComplete: 'cc-exp' },
  security_code: {
    label: 'p.pay.cvc',
    hint: 'p.pay.cvc.hint',
    inputMode: 'numeric',
    autoComplete: 'cc-csc',
  },
};

export function FormField({
  field,
  state,
  controller,
  inputRef,
}: {
  field: Field;
  state: State;
  controller: Controller;
  inputRef?: Ref<HTMLInputElement>;
}) {
  const { label, hint, type, inputMode, autoComplete } = SPECS[field];
  return (
    <Input
      id={field}
      name={field}
      label={t(label)}
      hint={hint ? t(hint) : undefined}
      type={type ?? 'text'}
      inputMode={inputMode}
      autoComplete={autoComplete}
      value={state.form[field]}
      error={state.errors[field]}
      readOnly={state.phase === 'placing'}
      onChange={(e) => controller.edit(field, e.target.value)}
      {...(inputRef ? { inputRef } : {})}
    />
  );
}

/** Focus the first field in error after a failed submit. */
export function focusFirstError(state: State): boolean {
  const first = Object.keys(state.errors)[0];
  if (first) document.getElementById(first)?.focus();
  return Boolean(first);
}
