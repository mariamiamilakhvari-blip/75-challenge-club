import { getTranslations } from 'next-intl/server';

import type { Metadata } from 'next';

export type MetadataPage =
  | 'home'
  | 'signIn'
  | 'signUp'
  | 'onboarding'
  | 'today'
  | 'team'
  | 'discover'
  | 'profile'
  | 'plans'
  | 'offline'
  | 'invite'
  | 'privacy'
  | 'terms';

/** Title + description for a page in the visitor's language (messages → meta.pages.<page>). */
export async function pageMetadata(page: MetadataPage): Promise<Metadata> {
  const t = await getTranslations(`meta.pages.${page}`);
  const title = t('title');
  const description = t('description');
  return {
    // the home title is complete on its own; other pages get "· 75 Challenge Club" from the layout template
    title: page === 'home' ? { absolute: title } : title,
    description,
    openGraph: { title, description },
  };
}
