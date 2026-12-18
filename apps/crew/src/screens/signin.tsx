import { Alert, Button, Input, PinPad, ScreenTitle } from '@level-eat/design-system';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { t } from '../strings.ts';
import { BANNER_ID, Shell, type ScreenProps } from './shell.tsx';

export function SignInScreen({ state, controller }: ScreenProps) {
  const [empty, setEmpty] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!controller.next() && !state.typedName.trim()) {
      setEmpty(true);
      field.current?.focus();
    }
  }

  if (state.signInName !== null) {
    return (
      <Shell state={state} controller={controller}>
        <PinStep state={state} controller={controller} name={state.signInName} />
      </Shell>
    );
  }
  return (
    <Shell state={state} controller={controller}>
      {state.expired && <Alert title={t('t.signin.expired')} />}
      <ScreenTitle>{t('t.signin.title')}</ScreenTitle>
      <form noValidate onSubmit={submit}>
        <Input
          label={t('t.signin.name.label')}
          hint={t('t.signin.name.hint')}
          autoComplete="username"
          autoCapitalize="off"
          spellCheck={false}
          inputRef={field}
          value={state.typedName}
          error={empty ? t('t.signin.name.empty') : undefined}
          onChange={(e) => {
            setEmpty(false);
            controller.typeName(e.target.value);
          }}
        />
        <Button
          variant="primary"
          size="lg"
          block
          type="submit"
          unavailable={!state.online}
          aria-describedby={state.online ? undefined : BANNER_ID}
        >
          {t('t.signin.next')}
        </Button>
      </form>
    </Shell>
  );
}

function PinStep({ state, controller, name }: ScreenProps & { name: string }) {
  const [pin, setPin] = useState('');
  const message = state.pinMessage;
  // Every reply that keeps this step empties the digits.
  useEffect(() => {
    if (message) setPin('');
  }, [message]);

  return (
    <>
      <ScreenTitle id="pin-prompt" takeFocus={false}>
        {t('t.signin.pin', { name })}
      </ScreenTitle>
      {message && <Alert id="pin-message" tone={message.tone} title={message.text} />}
      {state.checking && <p className="lead">{t('t.signin.checking')}</p>}
      <PinPad
        labelledBy="pin-prompt"
        describedBy={!state.online ? BANNER_ID : message?.locks ? 'pin-message' : undefined}
        accountName={name}
        value={pin}
        onChange={setPin}
        onComplete={(value) => void controller.signIn(value)}
        onBack={controller.back}
        backLabel={t('t.signin.back')}
        deleteLabel={t('t.signin.delete')}
        checking={state.checking}
        locked={!state.online || Boolean(message?.locks)}
        focusKey={state.pinFocus}
      />
    </>
  );
}
