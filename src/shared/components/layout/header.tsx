'use client';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';

import { LanguageSwitcher } from '@/shared/components/layout/language-switcher';
import { ThemeToggle } from '@/shared/components/layout/theme-toggle';
import { Button } from '@/shared/components/ui/button';
import { APP_NAME } from '@/shared/const/app.const';
import { HOME_AFTER_LOGIN } from '@/shared/const/routes.const';
import { cn } from '@/shared/lib/utils';

export const Header = () => {
  const { data: session } = useSession();
  const t = useTranslations('header');
  const signedIn = Boolean(session?.user);

  return (
    <header className="mx-auto flex w-full max-w-md items-center justify-between gap-2 px-4 py-4">
      <Link href="/" className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex size-9 shrink-0 items-center justify-center rounded-xl',
            'bg-primary font-mono text-sm font-bold text-primary-foreground shadow-sm'
          )}
        >
          75
        </span>
        {/* phones: the 75 badge alone (room for the language switcher); the name stays for screen readers */}
        <span className="sr-only truncate text-base font-extrabold tracking-tight text-foreground sm:not-sr-only">{APP_NAME}</span>
      </Link>

      <div className="flex shrink-0 items-center gap-1">
        <LanguageSwitcher />
        <ThemeToggle />
        {signedIn ? (
          <Button size="sm" asChild className="rounded-full px-4 font-semibold">
            <Link href={HOME_AFTER_LOGIN}>{t('openApp')}</Link>
          </Button>
        ) : (
          <Button variant="ghost" size="sm" asChild className="rounded-full font-semibold text-muted-foreground hover:text-foreground">
            <Link href="/sign-in">{t('signIn')}</Link>
          </Button>
        )}
      </div>
    </header>
  );
};
