import type { LeftGesture, Point3D, RightGesture } from './types';

/** Chỉ số các điểm mốc của MediaPipe dùng để phân loại. */
const WRIST = 0;
const THUMB_IP = 3;
const THUMB_TIP = 4;
const INDEX_MCP = 5;
const INDEX_TIP = 8;
const PINKY_MCP = 17;
/** Cặp [khớp giữa, đầu ngón] của trỏ, giữa, áp út, út. */
const FINGERS = [
  [6, 8],
  [10, 12],
  [14, 16],
  [18, 20],
] as const;

/** Đầu ngón phải xa cổ tay hơn khớp giữa ít nhất 10% mới tính là duỗi. */
const EXTENDED_RATIO = 1.1;
/** Ngón trỏ nghiêng khỏi phương thẳng đứng trong khoảng này (độ) thì tính là chỉ sang bên. */
const MIN_TILT = 20;
const MAX_TILT = 110;

interface HandShape {
  thumb: boolean;
  /** Các ngón trỏ, giữa, áp út, út đang duỗi, dạng `1100`. */
  fingers: string;
  /** Góc nghiêng của ngón trỏ: 0 là thẳng đứng, âm là sang trái, dương là sang phải. */
  indexTilt: number;
}

/** `aspect` là rộng/cao của khung hình, vì x và y được chuẩn hóa theo hai cạnh khác nhau. */
function describe(points: readonly Point3D[], aspect: number): HandShape {
  const distance = (a: number, b: number) =>
    Math.hypot((points[a]!.x - points[b]!.x) * aspect, points[a]!.y - points[b]!.y);
  return {
    // Ngón cái mở khi đầu ngón ở xa gốc ngón út hơn khớp của nó.
    thumb: distance(THUMB_TIP, PINKY_MCP) > distance(THUMB_IP, PINKY_MCP),
    fingers: FINGERS.map(([pip, tip]) =>
      distance(tip, WRIST) > distance(pip, WRIST) * EXTENDED_RATIO ? '1' : '0',
    ).join(''),
    indexTilt:
      (Math.atan2(
        (points[INDEX_TIP]!.x - points[INDEX_MCP]!.x) * aspect,
        points[INDEX_MCP]!.y - points[INDEX_TIP]!.y,
      ) *
        180) /
      Math.PI,
  };
}

/** Với 1, 2, 3 ngón thì bỏ qua ngón cái, vì nhiều người không gập hẳn ngón này. */
export function classifyLeft(points: readonly Point3D[], aspect = 1): LeftGesture {
  const { thumb, fingers } = describe(points, aspect);
  if (fingers === '1000') return 'ROTATE_1';
  if (fingers === '1100') return 'ROTATE_2';
  if (fingers === '1110') return 'ROTATE_3';
  return fingers === '1111' && thumb ? 'ROTATE_0' : 'NONE';
}

export function classifyRight(points: readonly Point3D[], aspect = 1): RightGesture {
  const { thumb, fingers, indexTilt } = describe(points, aspect);
  if (fingers === '0000') return 'FAST_DROP';
  if (fingers === '1111' && thumb) return 'STOP';
  const tilt = Math.abs(indexTilt);
  if (fingers !== '1000' || tilt < MIN_TILT || tilt > MAX_TILT) return 'NONE';
  return indexTilt < 0 ? 'LEFT' : 'RIGHT';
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
