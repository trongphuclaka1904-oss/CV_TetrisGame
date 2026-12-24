import { describe, expect, it } from 'vitest';
import { GestureStabilizer, classifyLeft, classifyRight } from '../classifier';
import { assignHands } from '../landmarker';
import { createMockSnapshot } from '../mock';
import type { LeftGesture, Point3D, RightGesture } from '../types';

const LEFT: LeftGesture[] = ['ROTATE_1', 'ROTATE_2', 'ROTATE_3', 'NONE'];
const RIGHT: RightGesture[] = ['LEFT', 'RIGHT', 'FAST_DROP', 'STOP', 'NONE'];
/** Các cử chỉ tay phải không phụ thuộc hướng của bàn tay. */
const RIGHT_ANY_ANGLE: RightGesture[] = ['FAST_DROP', 'STOP', 'NONE'];

const leftPoints = (gesture: LeftGesture) =>
  createMockSnapshot({ left: gesture, right: null }).leftHand.landmarks;
const rightPoints = (gesture: RightGesture) =>
  createMockSnapshot({ left: null, right: gesture }).rightHand.landmarks;

/** Xoay, phóng to và dời bàn tay quanh cổ tay. */
function transform(points: Point3D[], degrees: number, scale: number): Point3D[] {
  const angle = (degrees * Math.PI) / 180;
  const wrist = points[0]!;
  return points.map(({ x, y, z }) => {
    const dx = (x - wrist.x) * scale;
    const dy = (y - wrist.y) * scale;
    return {
      x: 0.4 + dx * Math.cos(angle) - dy * Math.sin(angle),
      y: 0.6 + dx * Math.sin(angle) + dy * Math.cos(angle),
      z,
    };
  });
}

describe('phân loại cử chỉ', () => {
  it.each(LEFT)('tay trái: %s', (gesture) => expect(classifyLeft(leftPoints(gesture))).toBe(gesture));
  it.each(RIGHT)('tay phải: %s', (gesture) => expect(classifyRight(rightPoints(gesture))).toBe(gesture));

  it('tay trái mở không phải là lệnh', () => {
    // Bàn tay mở của tay phải, lật lại thành tay trái.
    const open = rightPoints('STOP').map((point) => ({ ...point, x: 1 - point.x }));
    expect(classifyLeft(open)).toBe('NONE');
  });

  it.each([
    [-35, 0.4],
    [35, 1.8],
  ])('không phụ thuộc góc nghiêng %i° và độ xa gần %f', (degrees, scale) => {
    for (const gesture of LEFT) {
      expect(classifyLeft(transform(leftPoints(gesture), degrees, scale))).toBe(gesture);
    }
    for (const gesture of RIGHT_ANY_ANGLE) {
      expect(classifyRight(transform(rightPoints(gesture), degrees, scale))).toBe(gesture);
    }
  });

  it('bù tỷ lệ khung hình rộng 16:9, kể cả khi tay nằm ngang', () => {
    const aspect = 16 / 9;
    const squash = (points: Point3D[]) =>
      transform(points, 80, 1).map((point) => ({ ...point, x: point.x / aspect }));
    for (const gesture of LEFT) expect(classifyLeft(squash(leftPoints(gesture)), aspect)).toBe(gesture);
    for (const gesture of RIGHT_ANY_ANGLE) expect(classifyRight(squash(rightPoints(gesture)), aspect)).toBe(gesture);
  });
});

describe('hướng ngón trỏ tay phải', () => {
  // Mock RIGHT đã nghiêng: xoay thêm để ngón trỏ nằm đúng góc cần thử.
  const base = rightPoints('RIGHT');
  const baseTilt = (Math.atan2(base[8]!.x - base[5]!.x, base[5]!.y - base[8]!.y) * 180) / Math.PI;
  const pointing = (degrees: number, aspect = 1) =>
    transform(base, degrees - baseTilt, 1).map((point) => ({ ...point, x: point.x / aspect }));

  it.each([
    [-90, 'LEFT'],
    [-25, 'LEFT'],
    [-15, 'NONE'],
    [0, 'NONE'],
    [15, 'NONE'],
    [25, 'RIGHT'],
    [90, 'RIGHT'],
    [170, 'NONE'],
  ] as const)('nghiêng %i° là %s', (degrees, gesture) => {
    expect(classifyRight(pointing(degrees))).toBe(gesture);
    expect(classifyRight(pointing(degrees, 16 / 9), 16 / 9)).toBe(gesture);
  });

  it('nghiêng tay không ảnh hưởng tay trái giơ một ngón', () => {
    for (const degrees of [-60, 0, 60]) expect(classifyLeft(pointing(degrees))).toBe('ROTATE_1');
  });
});

describe('ổn định cử chỉ', () => {
  it('chỉ phát sau đủ 6 frame liên tiếp', () => {
    const stabilizer = new GestureStabilizer<LeftGesture>('NONE', 6);
    const output = Array.from({ length: 6 }, () => stabilizer.update('ROTATE_1'));
    expect(output).toEqual(['NONE', 'NONE', 'NONE', 'NONE', 'NONE', 'ROTATE_1']);
  });

  it('bỏ qua nhiễu ngắn hơn 6 frame, nhận khi nhiễu kéo dài', () => {
    const stabilizer = new GestureStabilizer<RightGesture>('NONE', 6);
    for (let i = 0; i < 6; i++) stabilizer.update('LEFT');
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < 5; i++) expect(stabilizer.update('NONE')).toBe('LEFT');
      expect(stabilizer.update('LEFT')).toBe('LEFT');
    }
    for (let i = 0; i < 6; i++) stabilizer.update('NONE');
    expect(stabilizer.update('NONE')).toBe('NONE');
  });
});

it('bỏ cử chỉ sớm sau 3 frame nhưng vẫn cần 6 frame để nhận cử chỉ mới', () => {
  const stabilizer = new GestureStabilizer<RightGesture>('NONE', 6, 3);
  for (let i = 0; i < 6; i++) stabilizer.update('LEFT');
  expect([stabilizer.update('RIGHT'), stabilizer.update('RIGHT'), stabilizer.update('LEFT')]).toEqual([
    'LEFT',
    'LEFT',
    'LEFT',
  ]);
  const output = Array.from({ length: 6 }, () => stabilizer.update('RIGHT'));
  expect(output).toEqual(['LEFT', 'LEFT', 'NONE', 'NONE', 'NONE', 'RIGHT']);
});

describe('chia tay trái, tay phải', () => {
  const hand = (x: number) => Array.from({ length: 21 }, () => ({ x, y: 0.5, z: 0, visibility: 1 }));
  const label = (categoryName: string, score = 0.9) => [{ categoryName, score, index: 0, displayName: '' }];

  it('giữ nhãn của model và lật tọa độ như soi gương', () => {
    const { left, right } = assignHands({
      landmarks: [hand(0.25), hand(0.75)],
      handedness: [label('Right', 0.8), label('Left')],
    });
    expect(right).toMatchObject({ confidence: 0.8 });
    expect(right!.landmarks[0]!.x).toBe(0.75);
    expect(left!.landmarks[0]!.x).toBe(0.25);
  });

  it.each(['Left', 'Right'])('hai tay cùng nhãn %s thì chia theo vị trí trong gương', (name) => {
    const { left, right } = assignHands({
      landmarks: [hand(0.25), hand(0.75)],
      handedness: [label(name), label(name)],
    });
    expect(left!.landmarks[0]!.x).toBe(0.25);
    expect(right!.landmarks[0]!.x).toBe(0.75);
  });

  it('một tay hoặc không có tay', () => {
    expect(assignHands({ landmarks: [hand(0.5)], handedness: [label('Left')] }).right).toBeNull();
    expect(assignHands({ landmarks: [], handedness: [] })).toEqual({ left: null, right: null });
  });
});
