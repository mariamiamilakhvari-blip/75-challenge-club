import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { confetti } = vi.hoisted(() => ({ confetti: vi.fn().mockResolvedValue(undefined) }));
vi.mock('canvas-confetti', () => ({ default: confetti }));

import { CONFETTI_COLORS } from '@/shared/const/celebration.const';
import { confettiLauncher } from '@/shared/lib/confetti';

function reducedMotion(matches: boolean) {
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches }));
}

describe('confettiLauncher', () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.unstubAllGlobals());

  it('fires two brand-colored bursts', async () => {
    reducedMotion(false);
    await confettiLauncher.burst();
    expect(confetti).toHaveBeenCalledTimes(2);
    expect(confetti.mock.calls[0][0]).toMatchObject({ colors: CONFETTI_COLORS, disableForReducedMotion: true });
  });

  it('does nothing with prefers-reduced-motion', async () => {
    reducedMotion(true);
    await confettiLauncher.burst();
    expect(confetti).not.toHaveBeenCalled();
  });

  it('swallows errors from the library', async () => {
    reducedMotion(false);
    confetti.mockRejectedValueOnce(new Error('no canvas'));
    await expect(confettiLauncher.burst()).resolves.toBeUndefined();
  });
});
