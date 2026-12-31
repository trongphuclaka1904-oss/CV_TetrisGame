import { MEASURE_STEPS, type MeasureStep } from './measure';
import type { HandDetectionSnapshot } from './types';

/** Giữ đúng dáng tay chừng này thì qua bước kế. */
export const HOLD_MS = 800;
/** Nghỉ giữa hai bước, để người chơi kịp thấy là mình đã làm đúng. */
export const PRAISE_MS = 900;
/** Chưa làm được sau chừng này thì hiện thêm lời khuyên. */
const STUCK_MS = 8000;

export interface PracticeProgress {
  stepIndex: number;
  /** Từ 0 đến 1. */
  held: number;
  praising: boolean;
  stuck: boolean;
}

/** Lần lượt luyện từng cử chỉ. `update` trả về `null` khi đã xong tất cả. */
export class PracticeSession {
  private stepIndex = 0;
  private startedAt: number | null = null;
  private holdingSince: number | null = null;
  private passedAt: number | null = null;

  constructor(private readonly steps: readonly MeasureStep[] = MEASURE_STEPS) {}

  update({ timestamp, leftHand, rightHand }: HandDetectionSnapshot): PracticeProgress | null {
    if (this.passedAt !== null && timestamp - this.passedAt >= PRAISE_MS) this.skip();
    const step = this.steps[this.stepIndex];
    if (!step) return null;
    this.startedAt ??= timestamp;

    const { gesture } = step.side === 'left' ? leftHand : rightHand;
    if (gesture !== step.gesture) this.holdingSince = null;
    else this.holdingSince ??= timestamp;
    const held = this.holdingSince === null ? 0 : Math.min(1, (timestamp - this.holdingSince) / HOLD_MS);
    if (held === 1) this.passedAt ??= timestamp;

    const praising = this.passedAt !== null;
    return {
      stepIndex: this.stepIndex,
      held: praising ? 1 : held,
      praising,
      stuck: !praising && timestamp - this.startedAt >= STUCK_MS,
    };
  }

  /** Sang bước kế, dù đã làm được hay chưa. */
  skip(): void {
    this.stepIndex++;
    this.startedAt = null;
    this.holdingSince = null;
    this.passedAt = null;
  }
}
