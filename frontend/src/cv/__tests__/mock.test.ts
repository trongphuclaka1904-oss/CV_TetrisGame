import { afterEach, expect, it, vi } from 'vitest';
import { MOCK_SCENARIO, createMockSnapshot, mockSnapshotAt, startMockTracking } from '../mock';
import type { HandDetectionSnapshot, Point3D } from '../types';

afterEach(() => vi.useRealTimers());

const distance = (a: Point3D, b: Point3D) => Math.hypot(a.x - b.x, a.y - b.y);

/** Các ngón trỏ → út đang duỗi: đầu ngón xa cổ tay hơn khớp giữa. */
function extendedFingers(points: Point3D[]): boolean[] {
  return [8, 12, 16, 20].map(
    (tip) => distance(points[tip]!, points[0]!) > distance(points[tip - 2]!, points[0]!),
  );
}

it('kịch bản có đủ mọi cử chỉ và các trường hợp mất tay', () => {
  expect(new Set(MOCK_SCENARIO.map((step) => step.left))).toEqual(
    new Set([null, 'NONE', 'ROTATE_0', 'ROTATE_1', 'ROTATE_2', 'ROTATE_3']),
  );
  expect(new Set(MOCK_SCENARIO.map((step) => step.right))).toEqual(
    new Set([null, 'NONE', 'LEFT', 'RIGHT', 'FAST_DROP', 'STOP']),
  );
  expect(MOCK_SCENARIO.some((step) => step.left === null && step.right === null)).toBe(true);
});

it('mỗi tay có 21 điểm trong khung hình và nằm đúng nửa của mình', () => {
  for (const step of MOCK_SCENARIO) {
    const { leftHand, rightHand } = createMockSnapshot(step);
    for (const [hand, min, max] of [[leftHand, 0, 0.5], [rightHand, 0.5, 1]] as const) {
      expect(hand.landmarks).toHaveLength(hand.detected ? 21 : 0);
      expect(hand.landmarks.every((p) => p.x > min && p.x < max && p.y > 0 && p.y < 1)).toBe(true);
    }
  }
});

it('hình dạng tay khớp với cử chỉ', () => {
  const left = (gesture: 'ROTATE_0' | 'ROTATE_1' | 'ROTATE_2' | 'ROTATE_3') =>
    extendedFingers(createMockSnapshot({ left: gesture, right: null }).leftHand.landmarks);
  expect(left('ROTATE_1')).toEqual([true, false, false, false]);
  expect(left('ROTATE_2')).toEqual([true, true, false, false]);
  expect(left('ROTATE_3')).toEqual([true, true, true, false]);
  expect(left('ROTATE_0')).toEqual([true, true, true, true]);

  const right = (gesture: 'LEFT' | 'RIGHT' | 'FAST_DROP' | 'STOP') =>
    createMockSnapshot({ left: null, right: gesture }).rightHand.landmarks;
  expect(extendedFingers(right('STOP'))).toEqual([true, true, true, true]);
  expect(extendedFingers(right('FAST_DROP'))).toEqual([false, false, false, false]);
  for (const [gesture, sign] of [['LEFT', -1], ['RIGHT', 1]] as const) {
    const points = right(gesture);
    expect(extendedFingers(points)).toEqual([true, false, false, false]);
    expect(Math.sign(points[8]!.x - points[5]!.x)).toBe(sign);
  }
});

it('mất tay thì snapshot rỗng', () => {
  const { leftHand } = createMockSnapshot({ left: null, right: 'LEFT' });
  expect(leftHand).toEqual({ detected: false, gesture: 'NONE', confidence: 0, landmarks: [] });
});

it('chuyển bước đúng thời điểm và lặp lại', () => {
  const total = MOCK_SCENARIO.reduce((sum, step) => sum + step.durationMs, 0);
  expect(mockSnapshotAt(999).leftHand.gesture).toBe('NONE');
  expect(mockSnapshotAt(1000).leftHand.gesture).toBe('ROTATE_0');
  expect(mockSnapshotAt(total + 1000).leftHand.gesture).toBe('ROTATE_0');
});

it('phát liên tục cho đến khi dừng', () => {
  vi.useFakeTimers();
  const received: HandDetectionSnapshot[] = [];
  const stop = startMockTracking((snapshot) => received.push(snapshot));
  vi.advanceTimersByTime(1000);
  expect(received.length).toBeGreaterThanOrEqual(29);
  stop();
  const count = received.length;
  vi.advanceTimersByTime(1000);
  expect(received).toHaveLength(count);
});
