import type { HandLandmarker, HandLandmarkerResult } from '@mediapipe/tasks-vision';
import wasmLoaderPath from '@mediapipe/tasks-vision/wasm/vision_wasm_internal.js?url';
import wasmBinaryPath from '@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm?url';
import type { Point3D } from './types';

/** Model đặt sẵn ở Game_App/static/Game_App/models, cạnh thư mục build, để demo không cần mạng. */
const MODEL_PATH = new URL(/* @vite-ignore */ '../models/hand_landmarker.task', import.meta.url).href;

export interface DetectedHand {
  confidence: number;
  landmarks: Point3D[];
}

export interface DetectedHands {
  left: DetectedHand | null;
  right: DetectedHand | null;
}

export function confidenceOptions(threshold: number) {
  return { minHandDetectionConfidence: threshold, minTrackingConfidence: threshold };
}

export async function createHandLandmarker(threshold: number): Promise<HandLandmarker> {
  // Chỉ tải thư viện khi người chơi bật camera.
  const { HandLandmarker } = await import('@mediapipe/tasks-vision');
  const create = (delegate: 'GPU' | 'CPU') =>
    HandLandmarker.createFromOptions(
      { wasmLoaderPath, wasmBinaryPath },
      {
        baseOptions: { modelAssetPath: MODEL_PATH, delegate },
        runningMode: 'VIDEO',
        numHands: 2,
        ...confidenceOptions(threshold),
      },
    );
  try {
    return await create('GPU');
  } catch {
    return create('CPU');
  }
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
