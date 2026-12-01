'use client';
import { signIn } from 'next-auth/react';
import { useState } from 'react';

import { HOME_AFTER_LOGIN } from '@/shared/const/routes.const';

export const useGoogleSignIn = () => {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const signInWithGoogle = async () => {
    setPending(true);
    setFailed(false);
    try {
      await signIn('google', { callbackUrl: HOME_AFTER_LOGIN });
    } catch {
      setFailed(true);
      setPending(false);
    }
  };

  return { signInWithGoogle, pending, failed };
};
