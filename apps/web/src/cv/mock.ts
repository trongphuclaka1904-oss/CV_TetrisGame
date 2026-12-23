import type { HandDetectionSnapshot, HandState, LeftGesture, Point3D, RightGesture } from './types';

/** Các ngón đang duỗi, theo thứ tự cái, trỏ, giữa, áp út, út. */
type FingerPose = readonly [boolean, boolean, boolean, boolean, boolean];

const OPEN_HAND: FingerPose = [true, true, true, true, true];
const FIST: FingerPose = [false, false, false, false, false];
/** Bốn ngón, không ứng với lệnh nào. */
const UNKNOWN: FingerPose = [false, true, true, true, true];

const LEFT_POSES: Record<LeftGesture, FingerPose> = {
  NONE: UNKNOWN,
  ROTATE_0: OPEN_HAND,
  ROTATE_1: [false, true, false, false, false],
  ROTATE_2: [false, true, true, false, false],
  ROTATE_3: [false, true, true, true, false],
};

const RIGHT_POSES: Record<RightGesture, FingerPose> = {
  NONE: UNKNOWN,
  LEFT: OPEN_HAND,
  RIGHT: FIST,
  // Ngón cái và ngón trỏ được chụm lại riêng bên dưới.
  FAST_DROP: [false, false, true, true, true],
};

/** Khoảng cách từ cổ tay đến 4 điểm của một ngón (gốc ngón → đầu ngón). */
const EXTENDED = [0.5, 0.7, 0.85, 1];
const FOLDED = [0.5, 0.62, 0.5, 0.38];
const THUMB_EXTENDED = [0.2, 0.38, 0.55, 0.7];
const THUMB_FOLDED = [0.2, 0.35, 0.42, 0.38];

/** Góc của trỏ, giữa, áp út, út so với phương thẳng đứng; dương là về phía ngón cái. */
const FINGER_ANGLES = [14, 2, -10, -22];
const HAND_SCALE = 0.32;

/** Tạo 21 điểm mốc giả, lòng bàn tay hướng về camera. */
function buildLandmarks(side: 'left' | 'right', pose: FingerPose, pinch: boolean): Point3D[] {
  // Trong khung hình lật gương, ngón cái của mỗi tay hướng vào giữa.
  const thumbSide = side === 'left' ? 1 : -1;
  const wrist = { x: side === 'left' ? 0.27 : 0.73, y: 0.8 };
  const at = (distance: number, angleDeg: number): Point3D => {
    const angle = (angleDeg * Math.PI) / 180;
    return {
      x: wrist.x + thumbSide * Math.sin(angle) * distance * HAND_SCALE,
      y: wrist.y - Math.cos(angle) * distance * HAND_SCALE,
      z: 0,
    };
  };

  const [thumb, ...fingers] = pose;
  const thumbAngle = thumb ? 50 : 25;
  const points = [
    at(0, 0),
    ...(thumb ? THUMB_EXTENDED : THUMB_FOLDED).map((distance) => at(distance, thumbAngle)),
    ...fingers.flatMap((extended, i) =>
      (extended ? EXTENDED : FOLDED).map((distance) => at(distance, FINGER_ANGLES[i]!)),
    ),
  ];
  if (pinch) {
    points[3] = at(0.52, 34);
    points[4] = at(0.62, 28);
    points[6] = at(0.7, 18);
    points[7] = at(0.7, 24);
    points[8] = at(0.64, 27);
  }
  return points;
}

function buildHand<G extends LeftGesture | RightGesture>(
  side: 'left' | 'right',
  gesture: G | null,
  poses: Record<G, FingerPose>,
  none: G,
  confidence: number,
): HandState<G> {
  if (gesture === null) return { detected: false, gesture: none, confidence: 0, landmarks: [] };
  return {
    detected: true,
    gesture,
    confidence,
    landmarks: buildLandmarks(side, poses[gesture], gesture === 'FAST_DROP'),
  };
}

export interface MockHands {
  /** `null` là không thấy tay; `'NONE'` là thấy tay nhưng không rõ cử chỉ. */
  left: LeftGesture | null;
  right: RightGesture | null;
}

export function createMockSnapshot(
  { left, right }: MockHands,
  { timestamp = 0, confidence = 0.94 } = {},
): HandDetectionSnapshot {
  return {
    timestamp,
    leftHand: buildHand('left', left, LEFT_POSES, 'NONE', confidence),
    rightHand: buildHand('right', right, RIGHT_POSES, 'NONE', confidence),
    fps: 30,
    latencyMs: 20,
  };
}

/** Kịch bản mẫu đi qua mọi cử chỉ và các trường hợp mất tay. */
export const MOCK_SCENARIO: readonly (MockHands & { durationMs: number })[] = [
  { left: 'NONE', right: 'NONE', durationMs: 1000 },
  { left: 'ROTATE_1', right: 'NONE', durationMs: 1200 },
  { left: 'ROTATE_2', right: 'LEFT', durationMs: 1200 },
  { left: 'ROTATE_3', right: 'RIGHT', durationMs: 1200 },
  { left: 'ROTATE_0', right: 'FAST_DROP', durationMs: 1200 },
  { left: null, right: 'LEFT', durationMs: 1200 },
  { left: 'ROTATE_1', right: null, durationMs: 1200 },
  { left: null, right: null, durationMs: 2000 },
];

/** Snapshot của kịch bản tại một thời điểm; hết kịch bản thì lặp lại từ đầu. */
export function mockSnapshotAt(elapsedMs: number, scenario = MOCK_SCENARIO): HandDetectionSnapshot {
  const total = scenario.reduce((sum, step) => sum + step.durationMs, 0);
  let offset = elapsedMs % total;
  for (const step of scenario) {
    if (offset < step.durationMs) return createMockSnapshot(step, { timestamp: elapsedMs });
    offset -= step.durationMs;
  }
  throw new Error('Kịch bản mock phải có ít nhất một bước với durationMs > 0');
}

/** Phát kịch bản ở khoảng 30 FPS thay cho webcam. Trả về hàm để dừng. */
export function startMockTracking(onSnapshot: (snapshot: HandDetectionSnapshot) => void): () => void {
  const startedAt = performance.now();
  const timer = setInterval(() => onSnapshot(mockSnapshotAt(performance.now() - startedAt)), 1000 / 30);
  return () => clearInterval(timer);
}
