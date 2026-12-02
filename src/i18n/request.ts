import { cookies, headers } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';

import { LOCALE_COOKIE } from '@/shared/const/locale.const';
import { i18n } from '@/shared/lib/i18n';
import { resolveLocale } from '@/shared/utils/locale';

// next-intl request config (no locale in the URL): saved cookie first, otherwise the browser's Accept-Language
export default getRequestConfig(async () => {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const locale = resolveLocale(cookieStore.get(LOCALE_COOKIE)?.value, headerStore.get('accept-language'));
  return { locale, messages: i18n.messages(locale) };
});
