// The Admin Gate as the browser uses it: Firebase Auth loaded on demand, the Nav's check
// deferred until after `load` and idle, and navigation through `location`.
import { createAdminGate } from './gate';

export type { AdminStatus } from './gate';

/** Runs `run` after the window `load` event, once the browser is idle (or after a short timeout). */
export function afterLoadThenIdle(run: () => void): void {
  const idle = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(() => run(), { timeout: 2000 });
    else setTimeout(run, 200);
  };
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}

const gate = createAdminGate({
  loadAuth: () => import('./firebase-auth').then((m) => m.default),
  whenIdle: afterLoadThenIdle,
  navigate: (url) => window.location.assign(url),
});

export const { whenAdmin, requireAdmin, watchAdmin, signIn, signOut } = gate;
