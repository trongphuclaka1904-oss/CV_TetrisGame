import { GESTURE } from '../game/config';
import { GestureStabilizer, classifyLeft, classifyRight } from './classifier';
import type { WorkerReply, WorkerRequest } from './handWorker';
import { assignHands, type DetectedHand, type DetectedHands } from './landmarker';
import type { HandDetectionSnapshot, HandState, LeftGesture, Point3D, RightGesture } from './types';

/** Độ mượt của FPS và độ trễ: càng nhỏ thì số càng ít nhảy. */
const SMOOTHING = 0.1;

interface PendingFrame {
  timestamp: number;
  aspect: number;
  swapHands: boolean;
}

/**
 * Nối các bước: khung hình → điểm mốc → cử chỉ ổn định → snapshot.
 * Tìm điểm mốc là bước nặng nên chạy ở luồng riêng (`handWorker.ts`), nhờ đó game vẫn mượt.
 */
export class HandTracker {
  private readonly left = new GestureStabilizer<LeftGesture>('NONE', GESTURE.stableFrames);
  private readonly right = new GestureStabilizer<RightGesture>(
    'NONE',
    GESTURE.stableFrames,
    GESTURE.releaseFrames,
  );
  /** Khung hình đang chờ kết quả. Trong lúc chờ, khung hình mới được bỏ qua để không bị dồn lại. */
  private pending: PendingFrame | null = null;
  private lastVideoTime = -1;
  private lastTimestamp = 0;
  private fps = 0;
  private latencyMs = 0;

  private constructor(
    private readonly worker: Worker,
    private threshold: number,
    private readonly onSnapshot: (snapshot: HandDetectionSnapshot) => void,
    private readonly onError: (error: unknown) => void,
  ) {
    worker.onerror = (event) => onError(event.message);
    worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
      if (data.type === 'ERROR') onError(data.message);
      if (data.type === 'HANDS') this.receive(assignHands(data));
    };
  }

  /** Tải thư viện và model, nên chỉ gọi khi người chơi bật camera. */
  static create(
    threshold: number,
    onSnapshot: (snapshot: HandDetectionSnapshot) => void,
    onError: (error: unknown) => void,
  ): Promise<HandTracker> {
    const worker = new Worker(new URL('./handWorker.ts', import.meta.url));
    return new Promise((resolve, reject) => {
      const stop = (reason: string) => {
        worker.terminate();
        reject(new Error(reason));
      };
      worker.onerror = (event) => stop(event.message);
      worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
        if (data.type === 'READY') resolve(new HandTracker(worker, threshold, onSnapshot, onError));
        if (data.type === 'ERROR') stop(data.message);
      };
      worker.postMessage({ threshold } satisfies WorkerRequest);
    });
  }

  setThreshold(threshold: number): void {
    if (threshold === this.threshold) return;
    this.threshold = threshold;
    this.worker.postMessage({ threshold } satisfies WorkerRequest);
  }

  /**
   * Gửi khung hình hiện tại đi nhận diện, nếu webcam đã có khung mới và khung trước đã xong.
   * `swapHands`: tay phải đổi mặt khối, tay trái di chuyển.
   */
  process(video: HTMLVideoElement, swapHands = false): void {
    if (this.pending || video.readyState < 2 || video.currentTime === this.lastVideoTime) return;
    this.lastVideoTime = video.currentTime;
    const timestamp = performance.now();
    this.pending = { timestamp, swapHands, aspect: video.videoWidth / video.videoHeight };
    createImageBitmap(video).then(
      (image) => this.worker.postMessage({ image, timestamp } satisfies WorkerRequest, [image]),
      this.onError,
    );
  }

  close(): void {
    this.worker.terminate();
  }

  private receive(seen: DetectedHands): void {
    if (!this.pending) return;
    const { timestamp, aspect, swapHands } = this.pending;
    this.pending = null;
    this.measure(timestamp, performance.now() - timestamp);
    const hands = swapHands ? { left: seen.right, right: seen.left } : seen;
    this.onSnapshot({
      timestamp,
      leftHand: this.toState(hands.left, aspect, classifyLeft, this.left),
      rightHand: this.toState(hands.right, aspect, classifyRight, this.right),
      fps: this.fps,
      latencyMs: this.latencyMs,
    });
  }

  private measure(timestamp: number, latency: number): void {
    if (this.lastTimestamp > 0) {
      const fps = 1000 / (timestamp - this.lastTimestamp);
      this.fps = this.fps ? this.fps + (fps - this.fps) * SMOOTHING : fps;
      this.latencyMs = this.latencyMs ? this.latencyMs + (latency - this.latencyMs) * SMOOTHING : latency;
    }
    this.lastTimestamp = timestamp;
  }

  private toState<G extends LeftGesture | RightGesture>(
    hand: DetectedHand | null,
    aspect: number,
    classify: (points: readonly Point3D[], aspect: number) => G,
    stabilizer: GestureStabilizer<G | 'NONE'>,
  ): HandState<G | 'NONE'> {
    const reliable = hand !== null && hand.confidence >= this.threshold;
    const gesture = stabilizer.update(reliable ? classify(hand.landmarks, aspect) : 'NONE');
    return {
      detected: hand !== null,
      gesture,
      confidence: hand?.confidence ?? 0,
      landmarks: hand?.landmarks ?? [],
    };
  }
}
