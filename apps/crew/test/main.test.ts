// @vitest-environment jsdom
/** The return-to-tab wiring in `main.tsx`, on the real page and sync client. */
import { WORDING } from '@level-eat/shared';
import { beforeAll, describe, expect, it, vi } from 'vitest';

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

beforeAll(async () => {
  vi.stubGlobal('WebSocket', FakeSocket);
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {} }));
  Object.defineProperty(document, 'visibilityState', { get: () => visibility });
  // A kept session, so the tablet starts on the queue with no request.
  localStorage.setItem(
    'le.crew.session',
    JSON.stringify({
      staff_token: 'token',
      expires_at: '2999-01-01T00:00:00.000Z',
      display_name: 'Morgan',
      role: 'manager',
    }),
  );
  document.body.innerHTML = '<div id="root"></div>';
  await import('../src/main.tsx');
  await vi.waitFor(() => expect(sockets).toHaveLength(1));
  sockets[0]!.onopen!();
  for (const [stream, state] of [
    ['catalog', { menu: { categories: [] }, unavailable: [] }],
    ['store', { orders: [], unavailable: [] }],
  ] as const) {
    sockets[0]!.onmessage!({
      data: JSON.stringify({ type: 'snapshot', stream, stream_seq: 1, state }),
    });
  }
  await vi.waitFor(() => expect(screen()).toContain('Morgan'));
});

describe('main.tsx', () => {
  it('resyncs on return to the tab, and says so only when it is slow', async () => {
    show('hidden');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(sockets).toHaveLength(1);
    show('visible');
    await vi.waitFor(() => expect(sockets).toHaveLength(2));
    expect(screen()).not.toContain(WORDING['w.con.reconnecting']);
    await vi.waitFor(() => expect(screen()).toContain(WORDING['w.con.reconnecting']), {
      timeout: 2000,
    });
  });
});
