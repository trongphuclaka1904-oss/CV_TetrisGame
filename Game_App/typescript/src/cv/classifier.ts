import { recognizeShape, type HandShape } from './handShape';
import type { LeftGesture, Point3D, RightGesture } from './types';

const INDEX_MCP = 5;
const INDEX_TIP = 8;
/** Ngón trỏ nghiêng khỏi phương thẳng đứng trong khoảng này (độ) thì tính là chỉ sang bên. */
const MIN_TILT = 20;
const MAX_TILT = 110;

const LEFT_GESTURES: Partial<Record<HandShape, LeftGesture>> = { ONE: 'ROTATE_1', TWO: 'ROTATE_2', THREE: 'ROTATE_3' };

/** Góc nghiêng của ngón trỏ: 0 là thẳng đứng, âm là sang trái, dương là sang phải. */
function indexTilt(points: readonly Point3D[], aspect: number): number {
  const base = points[INDEX_MCP]!;
  const tip = points[INDEX_TIP]!;
  return (Math.atan2((tip.x - base.x) * aspect, base.y - tip.y) * 180) / Math.PI;
}

/** `aspect` là rộng/cao của khung hình. */
export function classifyLeft(points: readonly Point3D[], aspect = 1): LeftGesture {
  return LEFT_GESTURES[recognizeShape(points, aspect)] ?? 'NONE';
}

export function classifyRight(points: readonly Point3D[], aspect = 1): RightGesture {
  const shape = recognizeShape(points, aspect);
  if (shape === 'FIST') return 'FAST_DROP';
  if (shape === 'OPEN') return 'STOP';
  const tilt = indexTilt(points, aspect);
  if (shape !== 'ONE' || Math.abs(tilt) < MIN_TILT || Math.abs(tilt) > MAX_TILT) return 'NONE';
  return tilt < 0 ? 'LEFT' : 'RIGHT';
}

/**
 * Chỉ đổi cử chỉ khi giá trị mới lặp lại đủ số frame liên tiếp.
 * Nếu có `releaseFrames`, cử chỉ cũ bị bỏ sớm hơn: về `initial` ngay khi thôi giữ đủ số frame đó.
 */
export class GestureStabilizer<G extends string> {
  private stable: G;
  private candidate: G;
  private count = 0;
  private awayCount = 0;

  constructor(
    private readonly initial: G,
    private readonly requiredFrames: number,
    private readonly releaseFrames = Infinity,
  ) {
    this.stable = initial;
    this.candidate = initial;
  }

  update(raw: G): G {
    this.count = raw === this.candidate ? this.count + 1 : 1;
    this.candidate = raw;
    this.awayCount = raw === this.stable ? 0 : this.awayCount + 1;
    if (this.count >= this.requiredFrames) {
      this.stable = raw;
      this.awayCount = 0;
    } else if (this.awayCount >= this.releaseFrames) {
      this.stable = this.initial;
    }
    return this.stable;
  }
}
