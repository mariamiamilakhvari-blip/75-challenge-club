'use client';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import { INSTALL_DISMISSED_KEY } from '@/shared/const/pwa.const';
import { BeforeInstallPromptEvent, InstallPromptMode, NavigatorWithStandalone } from '@/shared/types/pwa.types';
import { installDismissed, isIosSafari } from '@/shared/utils/pwa';

function isStandalone(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as NavigatorWithStandalone).standalone === true;
}

function recentlyDismissed(): boolean {
  const raw = window.localStorage.getItem(INSTALL_DISMISSED_KEY);
  return installDismissed(raw === null ? null : Number(raw), Date.now());
}

// nothing to subscribe to: the answer doesn't change while the page is open
const subscribe = () => () => {};
const iosHintSnapshot = () => isIosSafari(navigator.userAgent) && !isStandalone() && !recentlyDismissed();
const serverSnapshot = () => false;

/** Install banner state: Chrome's beforeinstallprompt on Android, a Share-sheet hint on iPhone Safari. */
export const useInstallPrompt = () => {
  const iosHint = useSyncExternalStore(subscribe, iosHintSnapshot, serverSnapshot);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (isStandalone() || recentlyDismissed()) return;
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const dismiss = useCallback(() => {
    window.localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now()));
    setHidden(true);
  }, []);

  const install = useCallback(async () => {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    setDeferred(null);
    if (choice.outcome === 'accepted') setHidden(true);
    else dismiss();
  }, [deferred, dismiss]);

  const mode: InstallPromptMode | null = hidden ? null : deferred ? 'android' : iosHint ? 'ios' : null;
  return { mode, install, dismiss };
};
