import { useTranslations } from 'next-intl';

import { ChallengeCard } from '@/features/profile/components/challenge-card';
import { ChallengeSection } from '@/features/profile/components/challenge-section';
import { UserChallenge } from '@/features/profile/types/profile.types';
import { REQUIRED_CHALLENGE_KEYS } from '@/shared/const/challenge.const';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { getPreset } from '@/shared/utils/challenge-rules';

const REQUIRED_PRESETS = REQUIRED_CHALLENGE_KEYS.flatMap((key) => {
  const preset = getPreset(key);
  return preset ? [preset] : [];
});

type RequiredChallengesSectionProps = {
  // current form values; required challenges are always present in them
  challenges: UserChallenge[];
  onToggleDay: (index: number, day: number, max?: number) => void;
};

export const RequiredChallengesSection = ({ challenges, onToggleDay }: RequiredChallengesSectionProps) => {
  const t = useTranslations('picker');
  const text = useChallengeText();

  return (
    <ChallengeSection title={t('requiredTitle')} description={t('requiredDescription')}>
      {REQUIRED_PRESETS.map((preset) => {
        const index = challenges.findIndex((challenge) => challenge.key === preset.key);
        return (
          <ChallengeCard
            key={preset.key}
            challengeKey={preset.key}
            title={text.title(preset.key, preset.key)}
            hint={text.hint(preset.key)}
            kind={preset.kind}
            selected
            required
            days={challenges[index]?.days ?? []}
            requiredDays={preset.requiredDays}
            onToggleSelected={() => undefined}
            onToggleDay={(day) => onToggleDay(index, day, preset.requiredDays)}
          />
        );
      })}
    </ChallengeSection>
  );
};
