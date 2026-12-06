'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button';
import { InterestPicker } from '@/features/auth/components/interest-picker';
import { OrDivider } from '@/features/auth/components/or-divider';
import { PasswordInput } from '@/features/auth/components/password-input';
import { useRegister } from '@/features/auth/hooks/use-register';
import { useAuthStore } from '@/features/auth/hooks/useAuthStore';
import { SignUpSchema, SignUpType } from '@/features/auth/validations/auth.validation';
import { ConsentCheckbox } from '@/features/legal/components/consent-checkbox';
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
import { MIN_AGE } from '@/shared/const/legal.const';
import { useZodErrors } from '@/shared/hooks/use-zod-errors';

const browserTimezone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};

export const SignUpForm = () => {
  const { register } = useRegister();
  const { loading, error } = useAuthStore();
  const t = useTranslations('auth');
  const zodErrors = useZodErrors();

  const form = useForm<SignUpType>({
    resolver: zodResolver(SignUpSchema, zodErrors),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      age: undefined,
      city: '',
      interests: [],
      timezone: 'UTC',
      acceptTerms: undefined,
    },
  });

  const onSubmit = (data: SignUpType) => register({ ...data, timezone: browserTimezone() });

  return (
    <div className="w-full">
      <div className="animate-rise mb-6">
        <h1 className="text-3xl font-extrabold text-foreground">{t('signup.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('signup.subtitle')}
        </p>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="animate-rise animate-rise-1 space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm"
        >
          <GoogleSignInButton />
          <OrDivider />

          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.name')}</FormLabel>
                <FormControl>
                  <Input placeholder={t('placeholders.name')} autoComplete="name" className="h-12 rounded-xl px-4" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
                    placeholder={t('placeholders.newPassword')}
                    autoComplete="new-password"
                    className="h-12 rounded-xl px-4"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-3 gap-3">
            <FormField
              control={form.control}
              name="age"
              render={({ field }) => (
                <FormItem className="col-span-1">
                  <FormLabel>{t('fields.age')}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={MIN_AGE}
                      max={100}
                      placeholder={t('placeholders.age')}
                      className="h-12 rounded-xl px-4"
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      value={Number.isFinite(field.value) ? field.value : ''}
                      onChange={(event) => field.onChange(event.target.valueAsNumber)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>{t('fields.city')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('placeholders.city')} autoComplete="address-level2" className="h-12 rounded-xl px-4" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="interests"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.interests')}</FormLabel>
                <InterestPicker value={field.value} onChange={field.onChange} />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="acceptTerms"
            render={({ field, fieldState }) => (
              <ConsentCheckbox
                id="accept-terms"
                checked={field.value === true}
                onChange={(checked) => field.onChange(checked ? true : undefined)}
                invalid={Boolean(fieldState.error)}
              />
            )}
          />

          {error && <ErrorNote>{error}</ErrorNote>}

          <Button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-full text-base font-semibold shadow-sm active:scale-95"
          >
            {loading ? t('signup.submitting') : t('signup.submit')}
          </Button>
        </form>
      </Form>

      <p className="animate-rise animate-rise-2 mt-6 text-center text-sm text-muted-foreground">
        {t('signup.alreadyMember')}{' '}
        <Link href="/sign-in" className="font-semibold text-primary underline-offset-4 hover:underline">
          {t('signup.signIn')}
        </Link>
      </p>
    </div>
  );
};
