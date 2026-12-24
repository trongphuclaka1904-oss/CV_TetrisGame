import { GESTURE, HAND_TIMING } from '../game/config';
import type { GameEngine } from '../game/engine';
import type { PieceType, RotationIndex } from '../game/types';
import type { HandDetectionSnapshot, LeftGesture, RightGesture } from './types';

/** Mặt của khối đang nằm ở ô một, hai và ba ngón. */
export type RotationSlots = readonly [RotationIndex, RotationIndex, RotationIndex];

export const DEFAULT_SLOTS: RotationSlots = [1, 2, 3];

const SLOT_BY_GESTURE = { ROTATE_1: 0, ROTATE_2: 1, ROTATE_3: 2 } as const;

/** Lúc đếm ngược, mất dấu tay ngắn hơn mức này thì không phải đếm lại. */
const COUNTDOWN_GRACE_MS = 300;

/**
 * Chuyển snapshot hai tay thành lệnh cho engine, gồm cooldown và tạm dừng khi mất tay.
 * Nắm tay còn giữ từ khối trước không làm khối mới rơi nhanh; mọi cử chỉ khác của tay phải dùng được ngay.
 *
 * Tay trái chọn một ô thì mặt đang rơi và mặt trong ô đó đổi chỗ cho nhau.
 */
export class HandControls {
  private noHandsSince: number | null = null;
  private countdownFrom: number | null = null;
  private bothHandsAt = 0;
  private rotatedAt = -Infinity;
  /** Tay phải đang nắm; nới ra chốc lát do nhiễu vẫn tính là đang nắm. */
  private fistHeld = false;
  private noFistSince: number | null = null;
  private staleFist = false;
  /** Cử chỉ tay phải đang giữ lúc khối mới xuất hiện, và lúc nó bắt đầu có tác dụng. */
  private carried: RightGesture | null = null;
  private carriedUntil = 0;
  private slotState = DEFAULT_SLOTS;
  /** Mặt đang rơi ở lần cập nhật trước. */
  private face: RotationIndex = 0;
  /** Cử chỉ chọn ô gần nhất, và nó còn đang được giữ hay không. */
  private lastPick: LeftGesture = 'NONE';
  private pickHeld = false;
  private noPickSince: number | null = null;
  private queue: readonly PieceType[] | null = null;

  /** Đang bỏ qua cú nắm tay còn giữ từ khối trước. */
  get fistIgnored(): boolean {
    return this.staleFist;
  }

  get slots(): RotationSlots {
    return this.slotState;
  }

  /** Trả về số ms còn lại của đếm ngược chơi tiếp, hoặc `null` khi không đếm. */
  update(engine: GameEngine, { timestamp, leftHand, rightHand }: HandDetectionSnapshot): number | null {
    const { status, next } = engine.getState();

    if (status === 'PAUSED_HANDS_OUT' || status === 'PAUSED' || status === 'GAME_OVER') {
      // Đưa tay trở lại với số ngón cũ sau khi tạm dừng thì không tính là chọn lần nữa.
      this.pickHeld = true;
      this.noPickSince = null;
    }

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
    if (isNewPiece) this.resetSlots(leftHand.gesture);
    this.syncSlots(engine);
    this.rotate(engine, leftHand.gesture, timestamp);

    const gesture = this.rightCommand(rightHand.gesture, isNewPiece, timestamp);
    engine.setHorizontal(gesture === 'LEFT' || gesture === 'RIGHT' ? gesture : null, HAND_TIMING);
    engine.setFastDrop(gesture === 'FAST_DROP');
    return null;
  }

  /** Lệnh của tay phải sau khi bỏ phần còn giữ từ khối trước. */
  private rightCommand(gesture: RightGesture, isNewPiece: boolean, now: number): RightGesture {
    if (gesture === 'FAST_DROP') {
      this.fistHeld = true;
      this.noFistSince = null;
    } else {
      this.noFistSince ??= now;
      if (gesture !== 'NONE' || now - this.noFistSince >= GESTURE.fistReleaseMs) this.fistHeld = false;
    }
    this.staleFist = (isNewPiece || this.staleFist) && this.fistHeld;

    if (isNewPiece) {
      this.carried = gesture;
      this.carriedUntil = now + GESTURE.carriedMoveDelayMs;
    } else if (gesture !== this.carried) {
      this.carried = null;
    }
    const waiting = gesture === this.carried && now < this.carriedUntil;
    return waiting || (gesture === 'FAST_DROP' && this.staleFist) ? 'NONE' : gesture;
  }

  private rotate(engine: GameEngine, gesture: LeftGesture, now: number): void {
    if (gesture === 'NONE') {
      this.noPickSince ??= now;
      if (now - this.noPickSince >= GESTURE.reselectMs) this.pickHeld = false;
      return;
    }
    this.noPickSince = null;
    // Giữ nguyên số ngón thì không đổi tiếp, nếu không khối sẽ lật qua lật lại.
    if (this.pickHeld && gesture === this.lastPick) return;

    const target = this.slotState[SLOT_BY_GESTURE[gesture]];
    if (now - this.rotatedAt < GESTURE.rotationCooldownMs || !engine.rotateTo(target)) return;
    this.rotatedAt = now;
    this.syncSlots(engine);
    this.lastPick = gesture;
    this.pickHeld = true;
  }

  private resetSlots(gesture: LeftGesture): void {
    this.slotState = DEFAULT_SLOTS;
    this.face = 0;
    // Số ngón đang giơ là dành cho khối trước, kể cả khi khối đó bị vướng nên chưa đổi được.
    if (gesture !== 'NONE') {
      this.lastPick = gesture;
      this.pickHeld = true;
    }
  }

  /** Mặt vừa rời ô để rơi xuống thì mặt cũ thế vào ô đó, kể cả khi khối được xoay bằng bàn phím. */
  private syncSlots(engine: GameEngine): void {
    const face = engine.getState().current?.rotation ?? this.face;
    if (face === this.face) return;
    const [one, two, three] = this.slotState;
    const swap = (slot: RotationIndex) => (slot === face ? this.face : slot);
    this.slotState = [swap(one), swap(two), swap(three)];
    this.face = face;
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
