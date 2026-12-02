import { afterEach, describe, expect, it, vi } from 'vitest';

import { STORY_HEIGHT, STORY_WIDTH } from '@/shared/const/celebration.const';
import { storyImage, StoryImageInput } from '@/shared/lib/story-image';

const INPUT: StoryImageInput = {
  icon: 'flame',
  label: 'One week strong',
  dayText: 'Day 7',
  brand: '75 Challenge Club',
  link: 'example.com',
  fontFamily: 'sans-serif',
};

function fakeContext() {
  return {
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    fillText: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    stroke: vi.fn(),
    // 60px per character, so long labels wrap
    measureText: vi.fn((text: string) => ({ width: text.length * 60 })),
  };
}

describe('storyImage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('draws a story-sized PNG with the label, day and link', async () => {
    const ctx = fakeContext();
    const blob = new Blob(['png'], { type: 'image/png' });
    vi.stubGlobal('Path2D', class { constructor(public d: string) {} });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as never);
    const toBlob = vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (this: HTMLCanvasElement, cb) {
      expect([this.width, this.height]).toEqual([STORY_WIDTH, STORY_HEIGHT]);
      cb(blob);
    });

    expect(await storyImage.render(INPUT)).toBe(blob);
    expect(toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/png');
    const texts = ctx.fillText.mock.calls.map((call) => call[0]);
    expect(texts).toEqual(expect.arrayContaining(['One week strong', 'Day 7', 'example.com', '75 Challenge Club']));
    expect(ctx.stroke).toHaveBeenCalledTimes(1);
  });

  it('wraps long labels over several lines', async () => {
    const ctx = fakeContext();
    vi.stubGlobal('Path2D', class { constructor(public d: string) {} });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((cb) => cb(null));

    await storyImage.render({ ...INPUT, icon: 'trophy', label: 'Almost at the finish line now' });
    const texts = ctx.fillText.mock.calls.map((call) => call[0]);
    expect(texts).toEqual(expect.arrayContaining(['Almost at the', 'finish line now']));
    expect(ctx.stroke).toHaveBeenCalledTimes(6);
  });

  it('returns null without a 2D context', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    expect(await storyImage.render(INPUT)).toBeNull();
  });
});
