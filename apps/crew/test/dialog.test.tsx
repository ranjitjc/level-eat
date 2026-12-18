// @vitest-environment jsdom
/**
 * The confirm dialog while saving, and the live region around it (dialog.md). jsdom has no modal
 * and no close watcher, so `showModal` is stood in for, and "the browser closed it" is `close()`,
 * which is what Chromium does on a second Escape or on Back.
 */
import { announce, Dialog, LiveRegion } from '@level-eat/design-system';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

beforeAll(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
});

let root: Root;
const onDismiss = vi.fn();
const show = (saving: boolean, open = true) =>
  act(() =>
    root.render(
      <>
        <div id="app">
          <LiveRegion />
        </div>
        {open && (
          <Dialog
            title="Title"
            body="Body"
            saving={saving}
            onDismiss={onDismiss}
            buttons={
              <>
                <button type="button">Keep</button>
                <button type="button">Confirm</button>
              </>
            }
          />
        )}
      </>,
    ),
  );
const dialog = () => document.querySelector('dialog')!;
const escape = () => {
  const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
  act(() => void dialog().dispatchEvent(event));
  return event.defaultPrevented;
};
const cancel = () => {
  const event = new Event('cancel', { cancelable: true });
  act(() => void dialog().dispatchEvent(event));
  return event.defaultPrevented;
};

beforeEach(() => {
  vi.useFakeTimers();
  onDismiss.mockClear();
  document.body.innerHTML = '<div id="root"></div>';
  root = createRoot(document.getElementById('root')!);
});
afterEach(() => {
  act(() => root.unmount());
  act(() => void vi.runAllTimers());
  vi.useRealTimers();
});

describe('Dialog while saving', () => {
  it('refuses Escape, however often', () => {
    show(true);
    for (let i = 0; i < 3; i++) {
      expect(escape()).toBe(true);
      expect(cancel()).toBe(true);
    }
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('opens again, on the confirm button, each time the browser closes it anyway', () => {
    show(true);
    for (let i = 0; i < 3; i++) {
      act(() => dialog().close());
      expect(dialog().open).toBe(true);
      expect(document.activeElement?.textContent).toBe('Confirm');
    }
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('dismisses as usual once saving has ended', () => {
    show(true);
    show(false);
    expect(escape()).toBe(false);
    cancel();
    expect(onDismiss).toHaveBeenCalledTimes(1);
    act(() => dialog().close());
    expect(onDismiss).toHaveBeenCalledTimes(2);
    expect(dialog().open).toBe(false);
  });

  it('does not call onDismiss when the app removes it', () => {
    show(false);
    show(false, false);
    expect(onDismiss).not.toHaveBeenCalled();
  });
});

describe('live region with a dialog', () => {
  const app = () => document.querySelector('#app [role=status]')!.textContent;
  const inDialog = () => dialog().querySelector('[role=status]')!.textContent;
  const say = (text: string) =>
    act(() => {
      announce(text);
      vi.advanceTimersByTime(50);
    });

  it('writes to the dialog only while it is open, chosen when the text is written', () => {
    show(false, false);
    say('Before.');
    expect(app()).toBe('Before.');
    show(false);
    expect(inDialog()).toBe('');
    expect(dialog().lastElementChild!.getAttribute('role')).toBe('status');
    say('New order 4.');
    expect([app(), inDialog()]).toEqual(['', 'New order 4.']);
    // Announced as the dialog closes: it goes to the app's region.
    act(() => announce('Order 4 picked up.'));
    show(false, false);
    act(() => void vi.advanceTimersByTime(50));
    expect(app()).toBe('Order 4 picked up.');
  });

  it('leaves the next dialog empty', () => {
    show(false);
    say('Saving');
    show(false, false);
    expect(app()).toBe('');
    show(false);
    expect(inDialog()).toBe('');
  });
});
