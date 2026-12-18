import { createSyncClient, type SocketLike } from '@level-eat/shared';
import { announce, followDeviceTheme } from '@level-eat/design-system';
import '@level-eat/design-system/styles.css';
import { createRoot } from 'react-dom/client';
import { App } from './app.tsx';
import './app.css';
import { createController } from './controller.ts';
import { createStorage } from './storage.ts';

followDeviceTheme();

function browserStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const controller = createController({
  storage: createStorage(browserStorage()),
  fetch: (input, init) => fetch(input, init),
  sync: (onChange) =>
    createSyncClient({
      // The browser's WebSocket has wider event types than the helper's SocketLike asks for.
      createSocket: () =>
        new WebSocket(
          `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`,
        ) as unknown as SocketLike,
      onChange,
    }),
  announce,
  navigate(path, replace) {
    if (replace || path === location.pathname + location.search) {
      history.replaceState(null, '', path);
    } else history.pushState(null, '', path);
    controller.setPath(path);
    window.scrollTo(0, 0);
  },
});

const here = () => location.pathname + location.search;
window.addEventListener('storage', () => controller.storageChanged());
window.addEventListener('popstate', () => controller.setPath(here()));
window.addEventListener('online', () => controller.setOnline(true));
window.addEventListener('offline', () => controller.setOnline(false));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') controller.resync();
});

controller.start(here(), navigator.onLine);
createRoot(document.getElementById('root')!).render(<App controller={controller} />);
