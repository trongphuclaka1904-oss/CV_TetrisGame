import { GESTURE, HAND_TIMING } from '../game/config';
import type { GameEngine } from '../game/engine';
import type { PieceType, RotationIndex } from '../game/types';
import type { HandDetectionSnapshot, LeftGesture } from './types';

const ROTATION_BY_GESTURE: Record<Exclude<LeftGesture, 'NONE'>, RotationIndex> = {
  ROTATE_0: 0,
  ROTATE_1: 1,
  ROTATE_2: 2,
  ROTATE_3: 3,
};

/** Lúc đếm ngược, mất dấu tay ngắn hơn mức này thì không phải đếm lại. */
const COUNTDOWN_GRACE_MS = 300;

/** Tay đang bị khóa thì mọi cử chỉ bị bỏ qua, cho đến khi mở bàn tay đó. */
export interface HandLocks {
  readonly left: boolean;
  readonly right: boolean;
}

/**
 * Chuyển snapshot hai tay thành lệnh cho engine, gồm cooldown và tạm dừng khi mất tay.
 * Mỗi khi có khối mới, cả hai tay bị khóa để cử chỉ của khối trước không áp dụng sang khối này.
 */
export class HandControls {
  private noHandsSince: number | null = null;
  private countdownFrom: number | null = null;
  private bothHandsAt = 0;
  private rotatedAt = -Infinity;
  private lockState: HandLocks = { left: true, right: true };
  private queue: readonly PieceType[] | null = null;

  get locks(): HandLocks {
    return this.lockState;
  }

  /** Trả về số ms còn lại của đếm ngược chơi tiếp, hoặc `null` khi không đếm. */
  update(engine: GameEngine, { timestamp, leftHand, rightHand }: HandDetectionSnapshot): number | null {
    const { status, current, next } = engine.getState();

    if (status === 'PAUSED_HANDS_OUT') {
      this.noHandsSince = null;
      return this.countDown(engine, timestamp, leftHand.detected && rightHand.detected);
    }
    this.countdownFrom = null;
    if (status === 'PAUSED' || status === 'GAME_OVER') {
      this.noHandsSince = null;
      return null;
    }

    if (leftHand.detected || rightHand.detected) {
      this.noHandsSince = null;
    } else {
      this.noHandsSince ??= timestamp;
      if (timestamp - this.noHandsSince >= GESTURE.handsOutMs) {
        engine.pause('PAUSED_HANDS_OUT');
        return null;
      }
    }

    // Hàng chờ chỉ đổi khi có khối mới.
    const isNewPiece = next !== this.queue;
    this.queue = next;
    const left = (isNewPiece || this.lockState.left) && leftHand.gesture !== 'ROTATE_0';
    const right = (isNewPiece || this.lockState.right) && rightHand.gesture !== 'STOP';
    if (left !== this.lockState.left || right !== this.lockState.right) this.lockState = { left, right };

    if (!left && leftHand.gesture !== 'NONE' && timestamp - this.rotatedAt >= GESTURE.rotationCooldownMs) {
      const rotation = ROTATION_BY_GESTURE[leftHand.gesture];
      if (current?.rotation !== rotation && engine.rotateTo(rotation)) this.rotatedAt = timestamp;
    }

    const gesture = right ? 'NONE' : rightHand.gesture;
    engine.setHorizontal(gesture === 'LEFT' || gesture === 'RIGHT' ? gesture : null, HAND_TIMING);
    engine.setFastDrop(gesture === 'FAST_DROP');
    return null;
  }

  private countDown(engine: GameEngine, now: number, bothHands: boolean): number | null {
    if (bothHands) {
      this.bothHandsAt = now;
      this.countdownFrom ??= now;
    } else if (now - this.bothHandsAt > COUNTDOWN_GRACE_MS) {
      this.countdownFrom = null;
    }
    if (this.countdownFrom === null) return null;
    const remaining = GESTURE.resumeCountdownMs - (now - this.countdownFrom);
    if (remaining > 0) return remaining;
    this.countdownFrom = null;
    engine.resume();
    return null;
  }
}
