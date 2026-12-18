import { Alert, Button, Input, ScreenTitle } from '@level-eat/design-system';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { t } from '../strings.ts';
import { BANNER_ID, Shell, type ScreenProps } from './shell.tsx';

export function SetupScreen({ state, controller }: ScreenProps) {
  const [code, setCode] = useState('');
  const [pin, setPin] = useState('');
  const [again, setAgain] = useState('');
  const codeRef = useRef<HTMLInputElement>(null);
  const pinRef = useRef<HTMLInputElement>(null);
  const againRef = useRef<HTMLInputElement>(null);
  const error = state.setupError;
  const save = useRef<HTMLButtonElement>(null);
  const goAfterDone = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (error?.at === 'code') codeRef.current?.focus();
    else if (error?.at === 'pin') pinRef.current?.focus();
    else if (error?.at === 'pin2') pinRef.current?.focus();
    else if (error?.at === 'form') save.current?.focus();
  }, [error]);
  // The form has gone, so focus goes to the way on.
  useEffect(() => {
    if (state.setupDone) goAfterDone.current?.focus();
  }, [state.setupDone]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (await controller.savePin(code, pin, again)) {
      setPin('');
      setAgain('');
    }
  }

  const goSignIn = (
    <Button size="lg" block unavailable={state.saving} onClick={controller.goToSignIn}>
      {t('t.act.goSignin')}
    </Button>
  );

  return (
    <Shell state={state} controller={controller}>
      <ScreenTitle>{t('t.setup.title')}</ScreenTitle>
      {state.setupDone ? (
        <Alert
          title={t('t.setup.done')}
          action={
            <Button buttonRef={goAfterDone} onClick={controller.goToSignIn}>
              {t('t.act.goSignin')}
            </Button>
          }
        />
      ) : (
        <form noValidate onSubmit={(e) => void submit(e)}>
          <Input
            label={t('t.setup.code')}
            hint={t('t.setup.code.hint')}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            inputRef={codeRef}
            value={code}
            readOnly={state.saving}
            error={error?.at === 'code' ? error.text : undefined}
            onChange={(e) => setCode(e.target.value)}
          />
          <Input
            label={t('t.setup.pin')}
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoComplete="new-password"
            inputRef={pinRef}
            value={pin}
            readOnly={state.saving}
            error={error?.at === 'pin' ? error.text : undefined}
            onChange={(e) => setPin(e.target.value)}
          />
          <Input
            label={t('t.setup.pin2')}
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoComplete="new-password"
            inputRef={againRef}
            value={again}
            readOnly={state.saving}
            error={error?.at === 'pin2' ? error.text : undefined}
            onChange={(e) => setAgain(e.target.value)}
          />
          {error?.at === 'form' && <Alert tone={error.tone} title={error.text} />}
          <Button
            variant="primary"
            size="lg"
            block
            type="submit"
            buttonRef={save}
            busy={state.saving}
            unavailable={!state.online}
            aria-describedby={state.online ? undefined : BANNER_ID}
          >
            {state.saving ? t('t.setup.saving') : t('t.setup.button')}
          </Button>
          {goSignIn}
        </form>
      )}
    </Shell>
  );
}
