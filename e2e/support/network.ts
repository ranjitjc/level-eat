/**
 * Network faults from outside the app, so it needs no test hooks. Chromium's offline mode leaves an
 * open WebSocket running, so the socket is proxied and cut here. Call before the page is loaded or
 * reload afterwards.
 */
import type { Page, WebSocketRoute } from '@playwright/test';

export async function controlLink(page: Page) {
  let cut = false;
  let muted = false;
  const open = new Set<{ app: WebSocketRoute; server: WebSocketRoute }>();

  await page.routeWebSocket(/\/ws(\?.*)?$/, (app) => {
    if (cut) {
      void app.close();
      return;
    }
    const server = app.connectToServer();
    open.add({ app, server });
    app.onMessage((m) => server.send(m));
    server.onMessage((m) => {
      if (!muted) app.send(m);
    });
  });

  const drop = async () => {
    cut = true;
    for (const { app, server } of open) {
      await server.close();
      await app.close();
    }
    open.clear();
  };

  return {
    /** The device reports no network (R-CON-3). */
    async goOffline() {
      await page.context().setOffline(true);
      await drop();
    },
    /** The device has a network but the server can't be reached (R-CON-2). */
    async loseServer() {
      await page.route('**/api/**', (route) => route.abort('connectionrefused'));
      await drop();
    },
    /** Stop delivering server messages while the socket still looks open. */
    mute() {
      muted = true;
    },
    async restore() {
      cut = false;
      muted = false;
      await page.unroute('**/api/**');
      await page.context().setOffline(false);
    },
  };
}
