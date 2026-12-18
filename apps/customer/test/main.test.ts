// @vitest-environment jsdom
/** The browser events that `main.tsx` wires up, on the real page, storage and sync client. */
import { WORDING, type Menu } from '@level-eat/shared';
import { beforeAll, describe, expect, it, vi } from 'vitest';

const menu: Menu = {
  categories: [
    {
      id: 'c',
      name: 'Build your own',
      items: [{ id: 'item', name: 'Sandwich', base_price_cents: 900, groups: [] }],
    },
  ],
};
const cart = JSON.stringify([{ item_id: 'item', option_ids: [], quantity: 1 }]);

const sockets: FakeSocket[] = [];
class FakeSocket {
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose = null;
  onerror = null;
  constructor() {
    sockets.push(this);
  }
  send() {}
  close() {}
}

let visibility: DocumentVisibilityState = 'visible';
function show(next: DocumentVisibilityState) {
  visibility = next;
  document.dispatchEvent(new Event('visibilitychange'));
}

/** The page without the live region, which is outside the app root. */
const screen = () => document.getElementById('root')!.textContent;
const sees = (text: string) => vi.waitFor(() => expect(screen()).toContain(text));

/** Another tab's write: storage changes, and this tab may or may not get the event. */
function otherTab(value: string | null, tell: boolean) {
  if (value === null) localStorage.removeItem('le.cart');
  else localStorage.setItem('le.cart', value);
  if (tell) window.dispatchEvent(new StorageEvent('storage', { key: 'le.cart' }));
}

beforeAll(async () => {
  vi.stubGlobal('WebSocket', FakeSocket);
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {} }));
  vi.stubGlobal('fetch', async () =>
    Response.json({
      store: { id: 's', name: 'Store', time_zone: 'America/New_York' },
      catalog_seq: 1,
      menu,
      unavailable: [],
      ordering: { accepting: true, next_opens_at: null },
    }),
  );
  Object.defineProperty(document, 'visibilityState', { get: () => visibility });
  localStorage.setItem('le.cart', cart);
  history.replaceState(null, '', '/cart');
  document.body.innerHTML = '<div id="root"></div>';
  await import('../src/main.tsx');
  await sees('Sandwich');
});

describe('main.tsx', () => {
  it('follows another tab on a storage event', async () => {
    otherTab(null, true);
    await sees('Your order is empty.');
    otherTab(cart, true);
    await sees('Sandwich');
  });

  it('resyncs on return to the tab, not on leaving it, and re-reads storage', async () => {
    const before = sockets.length;
    otherTab(null, false);
    show('hidden');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(sockets).toHaveLength(before);
    expect(screen()).toContain('Sandwich');
    show('visible');
    await sees('Your order is empty.');
    await vi.waitFor(() => expect(sockets).toHaveLength(before + 1));
  });

  it('says nothing about a return to a live tab until the resync is slow', async () => {
    const socket = sockets.at(-1)!;
    socket.onopen!();
    socket.onmessage!({
      data: JSON.stringify({
        type: 'snapshot',
        stream: 'catalog',
        stream_seq: 1,
        state: { menu, unavailable: [] },
      }),
    });
    const before = sockets.length;
    show('hidden');
    show('visible');
    await vi.waitFor(() => expect(sockets).toHaveLength(before + 1));
    expect(screen()).not.toContain(WORDING['w.con.reconnecting']);
    await vi.waitFor(() => expect(screen()).toContain(WORDING['w.con.reconnecting']), {
      timeout: 2000,
    });
  });
});
