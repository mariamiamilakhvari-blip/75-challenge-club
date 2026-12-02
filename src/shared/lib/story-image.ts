import {
  MILESTONE_ICON_PATHS,
  MilestoneIcon,
  STORY_COLORS,
  STORY_HEIGHT,
  STORY_WIDTH,
} from '@/shared/const/celebration.const';

export type StoryImageInput = {
  icon: MilestoneIcon;
  // already translated texts
  label: string;
  dayText: string;
  brand: string;
  link: string;
  // CSS font-family of the page, so Georgian glyphs render too
  fontFamily: string;
};

const CENTER_X = STORY_WIDTH / 2;
const BADGE_Y = 820;
const BADGE_RADIUS = 260;
const ICON_SCALE = 13;
const LABEL_MAX_WIDTH = 920;
const LABEL_LINE_HEIGHT = 124;

/** Draws the milestone badge as a 1080×1920 PNG (Instagram story) in brand colors. */
class StoryImageRenderer {
  async render(input: StoryImageInput): Promise<Blob | null> {
    const canvas = document.createElement('canvas');
    canvas.width = STORY_WIDTH;
    canvas.height = STORY_HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    this.draw(ctx, input);
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  }

  private draw(ctx: CanvasRenderingContext2D, input: StoryImageInput): void {
    const font = (weight: number, size: number) => `${weight} ${size}px ${input.fontFamily}`;
    const accent = input.icon === 'trophy' ? STORY_COLORS.success : STORY_COLORS.accent;

    ctx.fillStyle = STORY_COLORS.background;
    ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);
    this.circle(ctx, STORY_WIDTH - 60, 160, 360, STORY_COLORS.accentSoft);
    this.circle(ctx, 40, STORY_HEIGHT - 120, 260, STORY_COLORS.accentSoft);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = STORY_COLORS.accent;
    ctx.font = font(800, 48);
    ctx.fillText(input.brand, CENTER_X, 240);

    this.circle(ctx, CENTER_X, BADGE_Y, BADGE_RADIUS + 40, STORY_COLORS.accentSoft);
    this.circle(ctx, CENTER_X, BADGE_Y, BADGE_RADIUS, accent);
    this.icon(ctx, input.icon);

    ctx.fillStyle = accent;
    ctx.font = font(800, 64);
    ctx.fillText(input.dayText, CENTER_X, 1240);

    ctx.fillStyle = STORY_COLORS.foreground;
    ctx.font = font(800, 104);
    this.wrap(ctx, input.label).forEach((line, index) => ctx.fillText(line, CENTER_X, 1390 + index * LABEL_LINE_HEIGHT));

    ctx.fillStyle = STORY_COLORS.muted;
    ctx.font = font(600, 44);
    ctx.fillText(input.link, CENTER_X, STORY_HEIGHT - 160);
  }

  private circle(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string): void {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  private icon(ctx: CanvasRenderingContext2D, icon: MilestoneIcon): void {
    ctx.save();
    ctx.translate(CENTER_X - 12 * ICON_SCALE, BADGE_Y - 12 * ICON_SCALE);
    ctx.scale(ICON_SCALE, ICON_SCALE);
    ctx.strokeStyle = STORY_COLORS.onAccent;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    MILESTONE_ICON_PATHS[icon].forEach((d) => ctx.stroke(new Path2D(d)));
    ctx.restore();
  }

  private wrap(ctx: CanvasRenderingContext2D, text: string): string[] {
    const lines: string[] = [];
    let line = '';
    text.split(/\s+/).filter(Boolean).forEach((word) => {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > LABEL_MAX_WIDTH) {
        lines.push(line);
        line = word;
        return;
      }
      line = next;
    });
    if (line) lines.push(line);
    return lines;
  }
}

export const storyImage = new StoryImageRenderer();
