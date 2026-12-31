import type { HandLandmarkerResult } from '@mediapipe/tasks-vision';
import type { Point3D } from './types';

export interface DetectedHand {
  confidence: number;
  landmarks: Point3D[];
}

export interface DetectedHands {
  left: DetectedHand | null;
  right: DetectedHand | null;
}

/**
 * Chia kết quả thành tay trái và tay phải của người chơi, tọa độ theo hình đã lật gương.
 * Hình đưa vào model là hình gốc chưa lật, nên nhãn của MediaPipe đã đúng tay người chơi.
 */
export function assignHands(
  result: Pick<HandLandmarkerResult, 'landmarks' | 'handedness'>,
): DetectedHands {
  const hands = result.landmarks.map((points, index) => {
    const category = result.handedness[index]?.[0];
    return {
      isLeft: category?.categoryName === 'Left',
      confidence: category?.score ?? 0,
      landmarks: points.map(({ x, y, z }) => ({ x: 1 - x, y, z })),
    };
  });
  const [first, second] = hands;
  if (first && second && first.isLeft === second.isLeft) {
    // Model gán hai tay cùng một nhãn: tay nằm bên trái trong gương là tay trái.
    const firstIsLeft = first.landmarks[0]!.x <= second.landmarks[0]!.x;
    first.isLeft = firstIsLeft;
    second.isLeft = !firstIsLeft;
  }
  const pick = (isLeft: boolean): DetectedHand | null => {
    const hand = hands.find((candidate) => candidate.isLeft === isLeft);
    return hand ? { confidence: hand.confidence, landmarks: hand.landmarks } : null;
  };
  return { left: pick(true), right: pick(false) };
}
