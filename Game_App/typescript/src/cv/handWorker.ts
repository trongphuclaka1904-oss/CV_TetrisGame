import { HandLandmarker, type HandLandmarkerResult } from '@mediapipe/tasks-vision';
import wasmLoaderPath from '@mediapipe/tasks-vision/wasm/vision_wasm_internal.js?url';
import wasmBinaryPath from '@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm?url';

/** Luồng riêng chạy MediaPipe, để việc nhận diện không làm khựng hình của game. */

/** Model đặt sẵn ở Game_App/static/Game_App/models, cạnh thư mục build, để demo không cần mạng. */
const MODEL_PATH = new URL(/* @vite-ignore */ '../models/hand_landmarker.task', import.meta.url).href;

export type WorkerRequest = { threshold: number } | { image: ImageBitmap; timestamp: number };
export type WorkerReply =
  | { type: 'READY' }
  | { type: 'ERROR'; message: string }
  | ({ type: 'HANDS' } & Pick<HandLandmarkerResult, 'landmarks' | 'handedness'>);

const reply = (message: WorkerReply) => self.postMessage(message);
let landmarker: Promise<HandLandmarker> | null = null;

function confidenceOptions(threshold: number) {
  return { minHandDetectionConfidence: threshold, minTrackingConfidence: threshold };
}

async function create(threshold: number): Promise<HandLandmarker> {
  const createWith = (delegate: 'GPU' | 'CPU') =>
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
    return warmUp(await createWith('GPU'));
  } catch {
    return warmUp(await createWith('CPU'));
  }
}

/** Lần nhận diện đầu tiên mất vài giây. Chạy trước một hình trống để lúc báo sẵn sàng là dùng được ngay. */
function warmUp(landmarker: HandLandmarker): HandLandmarker {
  const blank = new OffscreenCanvas(640, 480);
  blank.getContext('2d')!.fillRect(0, 0, blank.width, blank.height);
  landmarker.detectForVideo(blank, 0);
  return landmarker;
}

async function handle(request: WorkerRequest): Promise<void> {
  if ('image' in request) {
    const { landmarks, handedness } = (await landmarker!).detectForVideo(request.image, request.timestamp);
    request.image.close();
    return reply({ type: 'HANDS', landmarks, handedness });
  }
  if (landmarker) return (await landmarker).setOptions(confidenceOptions(request.threshold));
  landmarker = create(request.threshold);
  await landmarker;
  reply({ type: 'READY' });
}

self.onmessage = ({ data }: MessageEvent<WorkerRequest>) => {
  handle(data).catch((error) => reply({ type: 'ERROR', message: String(error) }));
};
