import { CONFETTI_COLORS, CONFETTI_PARTICLES, CONFETTI_TICKS } from '@/shared/const/celebration.const';
import { prefersReducedMotion } from '@/shared/utils/celebration';

/**
 * Short brand-colored confetti burst (~1 s). canvas-confetti is loaded on demand,
 * so it stays out of the main bundle. Never runs with prefers-reduced-motion.
 */
class ConfettiLauncher {
  async burst(): Promise<void> {
    if (typeof window === 'undefined' || prefersReducedMotion()) return;
    try {
      const { default: confetti } = await import('canvas-confetti');
      const shared = {
        particleCount: CONFETTI_PARTICLES,
        ticks: CONFETTI_TICKS,
        spread: 70,
        startVelocity: 45,
        colors: CONFETTI_COLORS,
        disableForReducedMotion: true,
      };
      await Promise.all([
        confetti({ ...shared, angle: 60, origin: { x: 0, y: 0.7 } }),
        confetti({ ...shared, angle: 120, origin: { x: 1, y: 0.7 } }),
      ]);
    } catch {
      // decoration only: a failed chunk load must never break the check-in
    }
  }
}

export const confettiLauncher = new ConfettiLauncher();
