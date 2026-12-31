import type { HandLandmarker } from '@mediapipe/tasks-vision';
import { GESTURE } from '../game/config';
import { GestureStabilizer, classifyLeft, classifyRight } from './classifier';
import { assignHands, confidenceOptions, createHandLandmarker, type DetectedHand } from './landmarker';
import type { HandDetectionSnapshot, HandState, LeftGesture, Point3D, RightGesture } from './types';

/** Độ mượt của FPS và độ trễ: càng nhỏ thì số càng ít nhảy. */
const SMOOTHING = 0.1;

/** Nối các bước: khung hình → điểm mốc → cử chỉ ổn định → snapshot. */
export class HandTracker {
  private readonly left = new GestureStabilizer<LeftGesture>('NONE', GESTURE.stableFrames);
  private readonly right = new GestureStabilizer<RightGesture>(
    'NONE',
    GESTURE.stableFrames,
    GESTURE.releaseFrames,
  );
  private lastVideoTime = -1;
  private lastTimestamp = 0;
  private fps = 0;
  private latencyMs = 0;

  private constructor(
    private readonly landmarker: HandLandmarker,
    private threshold: number,
  ) {}

  static async create(threshold: number): Promise<HandTracker> {
    return new HandTracker(await createHandLandmarker(threshold), threshold);
  }

  async setThreshold(threshold: number): Promise<void> {
    if (threshold === this.threshold) return;
    this.threshold = threshold;
    await this.landmarker.setOptions(confidenceOptions(threshold));
  }

  /**
   * Xử lý khung hình hiện tại. Trả về `null` nếu webcam chưa có khung mới.
   * `swapHands`: tay phải đổi mặt khối, tay trái di chuyển.
   */
  process(video: HTMLVideoElement, swapHands = false): HandDetectionSnapshot | null {
    if (video.readyState < 2 || video.currentTime === this.lastVideoTime) return null;
    this.lastVideoTime = video.currentTime;

    const timestamp = performance.now();
    const seen = assignHands(this.landmarker.detectForVideo(video, timestamp));
    const hands = swapHands ? { left: seen.right, right: seen.left } : seen;
    this.measure(timestamp, performance.now() - timestamp);

    const aspect = video.videoWidth / video.videoHeight;
    return {
      timestamp,
      leftHand: this.toState(hands.left, aspect, classifyLeft, this.left),
      rightHand: this.toState(hands.right, aspect, classifyRight, this.right),
      fps: this.fps,
      latencyMs: this.latencyMs,
    };
  }

  close(): void {
    this.landmarker.close();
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
