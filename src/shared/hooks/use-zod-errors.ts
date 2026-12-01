import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { z } from 'zod';

type Translate = ReturnType<typeof useTranslations<'validation'>>;

export function zodErrorMessage(issue: z.core.$ZodRawIssue, t: Translate): string {
  switch (issue.code) {
    case 'too_small': {
      const min = Number(issue.minimum);
      if (issue.origin === 'string') return min <= 1 ? t('required') : t('tooShort', { min });
      if (issue.origin === 'array' || issue.origin === 'set') return t('tooFew', { min });
      return t('tooSmall', { min });
    }
    case 'too_big': {
      const max = Number(issue.maximum);
      if (issue.origin === 'string') return t('tooLong', { max });
      if (issue.origin === 'array' || issue.origin === 'set') return t('tooMany', { max });
      return t('tooBig', { max });
    }
    case 'invalid_format':
      return issue.format === 'email' ? t('email') : t('invalid');
    case 'invalid_type':
      if (issue.input === undefined || issue.input === null || issue.input === '') return t('required');
      return issue.expected === 'number' ? t('number') : t('invalid');
    default:
      return t('invalid');
  }
}

/**
 * Zod parse options that word every form error in the current language.
 * Use as `zodResolver(Schema, zodErrors)`.
 */
export const useZodErrors = () => {
  const t = useTranslations('validation');
  return useMemo(() => ({ error: (issue: z.core.$ZodRawIssue) => zodErrorMessage(issue, t) }), [t]);
};
