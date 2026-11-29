type BonusTeaserProps = {
  days: number;
};

// Deliberately vague: never names or describes the upcoming bonus.
export const BonusTeaser = ({ days }: BonusTeaserProps) => {
  return (
    <p className="flex items-center gap-2 rounded-2xl border border-dashed px-4 py-3 text-sm text-muted-foreground animate-rise">
      <span aria-hidden>🎁</span>
      Next surprise in <span className="font-mono font-semibold text-foreground">{days}</span> {days === 1 ? 'day' : 'days'}
    </p>
  );
};
