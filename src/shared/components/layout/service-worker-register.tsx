'use client';
import { useEffect } from 'react';

import { SERVICE_WORKER_PATH } from '@/shared/const/pwa.const';

/**
 * Registers the service worker in production. A new deployment installs a new worker, which takes over
 * (skipWaiting + clients.claim); the page then reloads once so nobody keeps running an old version.
 */
export const ServiceWorkerRegister = () => {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const sw = navigator.serviceWorker;
    const hadController = Boolean(sw.controller);
    let reloaded = false;

    const onControllerChange = () => {
      // first install: nothing to refresh
      if (!hadController || reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    sw.addEventListener('controllerchange', onControllerChange);

    let registration: ServiceWorkerRegistration | undefined;
    sw.register(SERVICE_WORKER_PATH, { scope: '/', updateViaCache: 'none' })
      .then((reg) => {
        registration = reg;
      })
      .catch(() => {
        // the app works without it
      });

    // check for a new deployment whenever the app comes back to the foreground
    const onVisible = () => {
      if (document.visibilityState === 'visible') void registration?.update();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      sw.removeEventListener('controllerchange', onControllerChange);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return null;
};
