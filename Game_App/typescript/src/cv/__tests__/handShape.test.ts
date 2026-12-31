import { describe, expect, it } from 'vitest';
import { classifyLeft, classifyRight } from '../classifier';
import { recognizeShape, shapeByRules, shapeProbabilities, type HandShape } from '../handShape';
import type { Point3D } from '../types';
import examples from './handShapeExamples.json';

/** Bàn tay thật do MediaPipe nhận diện trong trình duyệt; `npm test` không cần webcam. */
const hands = examples.map((example) => ({
  ...example,
  truth: example.truth as HandShape,
  points: example.points.map(([x, y]): Point3D => ({ x: x!, y: y!, z: 0 })),
}));

/** Xoay, lật, phóng to và dời bàn tay. */
function transform(points: readonly Point3D[], { angle = 0, mirror = false, scale = 1, dx = 0, dy = 0 }): Point3D[] {
  const rad = (angle * Math.PI) / 180;
  return points.map(({ x, y, z }) => {
    const mx = (mirror ? -x : x) * scale;
    const my = y * scale;
    return { x: mx * Math.cos(rad) - my * Math.sin(rad) + dx, y: mx * Math.sin(rad) + my * Math.cos(rad) + dy, z };
  });
}

describe('nhận dáng tay trên bàn tay thật', () => {
  it('cho cùng kết quả với bản Python dùng để huấn luyện', () => {
    for (const hand of hands) {
      expect(shapeByRules(hand.points)).toBe(hand.rule);
      expect(recognizeShape(hand.points)).toBe(hand.combined);
      const chance = Object.values(shapeProbabilities(hand.points));
      chance.forEach((value, i) => expect(value).toBeCloseTo(hand.probabilities[i]!, 1));
    }
  });

  it('đúng ít nhất 95% và ít ra lệnh nhầm hơn cách chỉ dùng luật', () => {
    const correct = hands.filter((hand) => recognizeShape(hand.points) === hand.truth).length;
    const correctByRules = hands.filter((hand) => shapeByRules(hand.points) === hand.truth).length;
    expect(correct / hands.length).toBeGreaterThanOrEqual(0.95);
    expect(correct).toBeGreaterThanOrEqual(correctByRules);
  });

  it('không phụ thuộc vị trí, cỡ, độ nghiêng và tay trái hay tay phải', () => {
    const changes = [
      { dx: 0.4, dy: -0.3 },
      { scale: 0.08 },
      { mirror: true },
      { angle: 75 },
      { angle: -100, mirror: true, scale: 2 },
    ];
    for (const hand of hands) {
      for (const change of changes) {
        expect(recognizeShape(transform(hand.points, change))).toBe(recognizeShape(hand.points));
      }
    }
  });

  it('khung hình rộng không làm méo bàn tay', () => {
    const aspect = 16 / 9;
    for (const hand of hands) {
      const inFrame = hand.points.map(({ x, y, z }) => ({ x: x / aspect, y, z }));
      expect(recognizeShape(inFrame, aspect)).toBe(recognizeShape(hand.points));
    }
  });
});

describe('đổi dáng tay thật thành lệnh', () => {
  const typical = (shape: HandShape) => hands.find((hand) => hand.truth === shape && hand.combined === shape)!.points;
  /** Xoay cả bàn tay để ngón trỏ chỉ đúng góc cho trước. */
  const pointing = (degrees: number) => {
    const points = typical('ONE');
    const now = (Math.atan2(points[8]!.x - points[5]!.x, points[5]!.y - points[8]!.y) * 180) / Math.PI;
    return transform(points, { angle: degrees - now });
  };

  it('tay trái đếm một, hai, ba ngón', () => {
    expect(classifyLeft(typical('ONE'))).toBe('ROTATE_1');
    expect(classifyLeft(typical('TWO'))).toBe('ROTATE_2');
    expect(classifyLeft(typical('THREE'))).toBe('ROTATE_3');
    for (const shape of ['FIST', 'OPEN', 'OTHER'] as const) expect(classifyLeft(typical(shape))).toBe('NONE');
  });

  it('tay phải nắm để rơi, mở để dừng, chỉ nghiêng để đi ngang', () => {
    expect(classifyRight(typical('FIST'))).toBe('FAST_DROP');
    expect(classifyRight(typical('OPEN'))).toBe('STOP');
    expect(classifyRight(pointing(0))).toBe('NONE');
    for (const angle of [30, 60, 90]) {
      expect(classifyRight(pointing(angle))).toBe('RIGHT');
      expect(classifyRight(pointing(-angle))).toBe('LEFT');
    }
    for (const shape of ['TWO', 'THREE', 'OTHER'] as const) expect(classifyRight(typical(shape))).toBe('NONE');
  });
});
