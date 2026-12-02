'use client';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useTranslations } from 'next-intl';

import { useAuthStore } from '@/features/auth/hooks/useAuthStore';
import { SignUpType } from '@/features/auth/validations/auth.validation';
import { ONBOARDING_ROUTE } from '@/shared/const/routes.const';
import { http } from '@/shared/lib/http';

// API error code → message key (auth.signup.*)
const ERROR_KEYS: Record<string, string> = {
  EMAIL_TAKEN: 'emailTaken',
  VALIDATION_ERROR: 'checkFields',
};

export const useRegister = () => {
  const { setLoading, setError } = useAuthStore();
  const router = useRouter();
  const t = useTranslations('auth.signup');

  const register = async (data: SignUpType) => {
    setLoading(true);
    setError(null);
    try {
      await http.post('/auth/register', data);
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });
      if (result?.error) {
        router.push('/sign-in');
        return;
      }
      router.push(ONBOARDING_ROUTE);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(t(ERROR_KEYS[code] ?? 'failed'));
    } finally {
      setLoading(false);
    }
  };

  return { register };
};
