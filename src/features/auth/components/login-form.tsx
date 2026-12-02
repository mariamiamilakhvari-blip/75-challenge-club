'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button';
import { OrDivider } from '@/features/auth/components/or-divider';
import { PasswordInput } from '@/features/auth/components/password-input';
import { useLogin } from '@/features/auth/hooks/use-login';
import { useAuthStore } from '@/features/auth/hooks/useAuthStore';
import { LoginSchema, LoginType } from '@/features/auth/validations/auth.validation';
import { Button } from '@/shared/components/ui/button';
import { ErrorNote } from '@/shared/components/ui/error-note';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import { useZodErrors } from '@/shared/hooks/use-zod-errors';

export const LoginForm = () => {
  const { login } = useLogin();
  const { loading, error } = useAuthStore();
  const t = useTranslations('auth');
  const zodErrors = useZodErrors();

  const form = useForm<LoginType>({
    resolver: zodResolver(LoginSchema, zodErrors),
    defaultValues: { email: '', password: '' },
  });

  return (
    <div className="w-full pt-6">
      <div className="animate-rise mb-6">
        <h1 className="text-3xl font-extrabold text-foreground">{t('login.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('login.subtitle')}</p>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(login)}
          className="animate-rise animate-rise-1 space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm"
        >
          <GoogleSignInButton />
          <OrDivider />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.email')}</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder={t('placeholders.email')}
                    autoComplete="email"
                    className="h-12 rounded-xl px-4"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.password')}</FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="h-12 rounded-xl px-4"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {error && <ErrorNote>{error}</ErrorNote>}

          <Button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-full text-base font-semibold shadow-sm active:scale-95"
          >
            {loading ? t('login.submitting') : t('login.submit')}
          </Button>
        </form>
      </Form>

      <p className="animate-rise animate-rise-2 mt-6 text-center text-sm text-muted-foreground">
        {t('login.newHere')}{' '}
        <Link href="/sign-up" className="font-semibold text-primary underline-offset-4 hover:underline">
          {t('login.createAccount')}
        </Link>
      </p>
    </div>
  );
};
