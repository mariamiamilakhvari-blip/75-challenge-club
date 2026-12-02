// Chrome / Android install prompt (not in the TypeScript DOM lib yet)
export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

// iOS Safari exposes navigator.standalone when launched from the home screen
export type NavigatorWithStandalone = Navigator & { standalone?: boolean };

// android: native install prompt available · ios: show the "Share → Add to Home Screen" hint
export type InstallPromptMode = 'android' | 'ios';
