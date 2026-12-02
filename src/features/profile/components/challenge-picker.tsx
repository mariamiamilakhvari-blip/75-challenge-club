'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';

import { useChallengeSuggestions } from '@/features/ai/hooks/use-challenge-suggestions';
import { ChallengeSuggestion } from '@/features/ai/types/suggestion.types';
import { ChallengeCard } from '@/features/profile/components/challenge-card';
import { ChallengeFixNotice } from '@/features/profile/components/challenge-fix-notice';
import { ChallengeSection } from '@/features/profile/components/challenge-section';
import { CustomChallengeInput } from '@/features/profile/components/custom-challenge-input';
import { PublishBar } from '@/features/profile/components/publish-bar';
import { RequiredChallengesSection } from '@/features/profile/components/required-challenges-section';
import { useMyProfile } from '@/features/profile/hooks/use-my-profile';
import { usePublish } from '@/features/profile/hooks/use-publish';
import { useSaveChallenges } from '@/features/profile/hooks/use-save-challenges';
import { UserChallenge } from '@/features/profile/types/profile.types';
import {
  UpdateChallengesSchema,
  UpdateChallengesType,
} from '@/features/profile/validations/profile.validation';
import { ErrorNote } from '@/shared/components/ui/error-note';
import {
  ALL_DAYS,
  CHALLENGES,
  MAX_CHALLENGES,
  PresetChallenge,
} from '@/shared/const/challenge.const';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { useZodErrors } from '@/shared/hooks/use-zod-errors';
import { getPreset, initialDays, isRequired, missingRequired, normalizeDays } from '@/shared/utils/challenge-rules';

const SLUG_MAX_LENGTH = 40;

const OPTIONAL_PRESETS = CHALLENGES.filter((preset) => !isRequired(preset.key));

const customKey = (title: string): string => {
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, SLUG_MAX_LENGTH) || 'challenge';
  const rand = Math.random().toString(36).slice(2, 6).padEnd(4, '0');
  return `custom-${slug}-${rand}`;
};

// Saved challenges in line with the current rules (fixed days), plus any required ones the profile
// is missing (added at the top). Scheduled challenges with an outdated day count are kept as-is so the
// user can fix them. Preset titles are shown by key in the current language, and the server stores
// its own canonical title, so the form only carries the key for them.
const toFormChallenges = (saved: UserChallenge[]): UserChallenge[] => {
  const added = missingRequired(saved.map((challenge) => challenge.key)).flatMap((key) =>
    getPreset(key) ? [{ key, title: key, custom: false, days: initialDays(key) }] : []
  );
  const kept = saved.map((challenge) => ({ ...challenge, days: normalizeDays(challenge.key, challenge.days) ?? [...challenge.days] }));
  return [...added, ...kept];
};

const startingDays = (preset: PresetChallenge, suggestion?: ChallengeSuggestion): number[] => {
  if (preset.kind === 'scheduled' && suggestion && suggestion.days.length === preset.requiredDays) {
    return normalizeDays(preset.key, suggestion.days) ?? initialDays(preset.key);
  }
  return initialDays(preset.key);
};

// why the form cannot be submitted yet, as a message key + values; null when ready
const submitHint = (challenges: UserChallenge[], titleOf: (key: string, fallback: string) => string): { key: string; title?: string } | null => {
  if (missingRequired(challenges.map((challenge) => challenge.key)).length > 0) return { key: 'addRequired' };
  const invalid = challenges.find((challenge) => normalizeDays(challenge.key, challenge.days) === null);
  return invalid ? { key: 'pickDaysFor', title: titleOf(invalid.key, invalid.title) } : null;
};

export const ChallengePicker = () => {
  const router = useRouter();
  const t = useTranslations('picker');
  const text = useChallengeText();
  const zodErrors = useZodErrors();
  const { profile, loading, error: loadError } = useMyProfile();
  const { saveChallenges, saving, error: saveError } = useSaveChallenges();
  const { publish, publishing, error: publishError } = usePublish();
  const { suggestions, error: suggestionsError } = useChallengeSuggestions(true);

  const form = useForm<UpdateChallengesType>({
    resolver: zodResolver(UpdateChallengesSchema, zodErrors),
    defaultValues: { challenges: [] },
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'challenges' });
  const values = useWatch({ control: form.control, name: 'challenges' }) ?? [];

  useEffect(() => {
    if (profile) form.reset({ challenges: toFormChallenges(profile.challenges) });
  }, [profile, form]);

  const suggestionByKey = new Map(
    (suggestionsError ? [] : suggestions)
      .filter((suggestion) => !isRequired(suggestion.key))
      .map((suggestion) => [suggestion.key, suggestion])
  );
  const published = profile?.published ?? false;
  const full = fields.length >= MAX_CHALLENGES;
  const blocker = submitHint(values, text.title);
  const hint = blocker ? t(blocker.key, { title: blocker.title ?? '' }) : null;
  const customFields = fields
    .map((field, index) => ({ field, index }))
    .filter(({ field }) => field.custom);

  const indexOfKey = (key: string) => values.findIndex((challenge) => challenge.key === key);

  const setDays = (index: number, days: number[]) => {
    form.setValue(`challenges.${index}.days`, days, { shouldDirty: true });
  };

  const togglePreset = (preset: PresetChallenge) => {
    if (isRequired(preset.key)) return;
    const index = indexOfKey(preset.key);
    if (index >= 0) {
      remove(index);
      return;
    }
    if (full) return;
    append({
      key: preset.key,
      title: preset.key,
      custom: false,
      days: startingDays(preset, suggestionByKey.get(preset.key)),
    });
  };

  const toggleDay = (index: number, day: number, max?: number) => {
    const days = values[index]?.days ?? [];
    if (days.includes(day)) {
      setDays(index, days.filter((item) => item !== day));
      return;
    }
    if (max !== undefined && days.length >= max) return;
    setDays(index, [...days, day].sort((a, b) => a - b));
  };

  const addCustom = (title: string) => {
    if (full) return;
    append({ key: customKey(title), title: title.trim(), custom: true, days: [...ALL_DAYS] });
  };

  const onSubmit = async (data: UpdateChallengesType) => {
    const saved = await saveChallenges(data);
    if (!saved) return;
    if (saved.published) {
      router.push('/profile');
      return;
    }
    const result = await publish();
    if (result) router.push('/discover');
  };

  if (loading && !profile) {
    return <p className="animate-rise text-sm text-muted-foreground">{t('loading')}</p>;
  }

  const error = loadError ?? saveError ?? publishError;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pb-24">
      {profile?.needsChallengeFix && profile.challenges.length > 0 && <ChallengeFixNotice missing={profile.missingRequired} />}

      <RequiredChallengesSection
        challenges={values}
        onToggleDay={(index, day, max) => toggleDay(index, day, max)}
      />

      <ChallengeSection title={t('optionalTitle')} description={t('optionalDescription')}>
        {OPTIONAL_PRESETS.map((preset) => {
          const index = indexOfKey(preset.key);
          const suggestion = suggestionByKey.get(preset.key);
          return (
            <ChallengeCard
              key={preset.key}
              challengeKey={preset.key}
              title={text.title(preset.key, preset.key)}
              hint={text.hint(preset.key)}
              kind={preset.kind}
              selected={index >= 0}
              days={values[index]?.days ?? []}
              requiredDays={preset.requiredDays}
              suggested={Boolean(suggestion)}
              reason={suggestion?.reason}
              onToggleSelected={() => togglePreset(preset)}
              onToggleDay={(day) => toggleDay(index, day, preset.requiredDays)}
            />
          );
        })}
        {customFields.map(({ field, index }) => (
          <ChallengeCard
            key={field.id}
            challengeKey={field.key}
            title={field.title}
            kind="custom"
            selected
            days={values[index]?.days ?? []}
            onToggleSelected={() => remove(index)}
            onToggleDay={(day) => toggleDay(index, day)}
            onSelectAllDays={() => setDays(index, [...ALL_DAYS])}
          />
        ))}
        <CustomChallengeInput disabled={full} onAdd={addCustom} />
      </ChallengeSection>

      {full && <p className="text-xs text-muted-foreground">{t('maxReached', { max: MAX_CHALLENGES })}</p>}
      {error && <ErrorNote>{error}</ErrorNote>}

      <PublishBar
        count={values.length}
        hint={hint}
        busy={saving || publishing}
        label={published ? t('saveChanges') : t('publish')}
      />
    </form>
  );
};
