import { createSyncClient, type SocketLike } from '@level-eat/shared';
import { announce, followDeviceTheme } from '@level-eat/design-system';
import '@level-eat/design-system/styles.css';
import { createRoot } from 'react-dom/client';
import { App } from './app.tsx';
import './app.css';
import { createController } from './controller.ts';
import { createSound } from './sound.ts';

followDeviceTheme();

function browserStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const sound = createSound();
const controller = createController({
  storage: browserStorage(),
  fetch: (input, init) => fetch(input, init),
  sync: (onChange, onUnauthorized) =>
    createSyncClient({
      // The browser's WebSocket has wider event types than the helper's SocketLike asks for.
      createSocket: () =>
        new WebSocket(
          `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`,
        ) as unknown as SocketLike,
      onChange,
      onUnauthorized,
    }),
  announce,
  sound,
});

window.addEventListener('online', () => controller.setOnline(true));
window.addEventListener('offline', () => controller.setOnline(false));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') controller.resync();
});
// Browsers allow sound only after a touch.
window.addEventListener('pointerdown', () => sound.enable());

controller.start(navigator.onLine);
createRoot(document.getElementById('root')!).render(<App controller={controller} sound={sound} />);
