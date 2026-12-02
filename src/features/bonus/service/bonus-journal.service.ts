import { BonusCompletionUpdate } from '@/features/bonus/repository/bonus.repository';
import { loadOwnBonus, respond } from '@/features/bonus/service/bonus.service';
import { UnlockedBonus } from '@/features/bonus/types/bonus.types';
import { BonusJournalType } from '@/features/bonus/validations/bonus.validation';
import { Locale } from '@/shared/const/locale.const';
import { ServiceResult } from '@/shared/types/common';

/** Private reflection answer (plus the letter / goal where the bonus asks for one). Only after completion. */
export async function saveBonusJournalService(
  userId: string,
  key: string,
  input: BonusJournalType,
  locale: Locale,
  now: Date = new Date()
): Promise<ServiceResult<UnlockedBonus>> {
  const loaded = await loadOwnBonus(userId, key, now, false);
  if (!loaded.ok) return loaded.error;
  const { bonus, doc } = loaded.value;
  if (!doc?.completedAt) return { data: { error: 'NOT_COMPLETED' }, status: 409 };

  const update: BonusCompletionUpdate = {
    ...(input.reflection !== undefined ? { reflection: input.reflection.trim() } : {}),
    ...(input.letter !== undefined && bonus.journalFields.includes('letter') ? { letter: input.letter.trim() } : {}),
    ...(input.goal !== undefined && bonus.journalFields.includes('goal') ? { goal: input.goal.trim() } : {}),
  };
  return respond(userId, loaded.value, update, locale);
}

