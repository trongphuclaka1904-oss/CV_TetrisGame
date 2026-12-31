import type { HandSide } from '../../cv/measure';
import type { LeftGesture, RightGesture } from '../../cv/types';
import type { HandPose } from './HandIcon';

export interface GestureRow<G> {
  gesture: G;
  label: string;
  pose: HandPose;
  tilt?: number;
}

/** Thứ tự các hàng khớp với thứ tự ô trong `RotationSlots`. */
export const LEFT_ROWS: readonly GestureRow<LeftGesture>[] = [
  { gesture: 'ROTATE_1', label: 'Một ngón', pose: 'ONE' },
  { gesture: 'ROTATE_2', label: 'Hai ngón', pose: 'TWO' },
  { gesture: 'ROTATE_3', label: 'Ba ngón', pose: 'THREE' },
];

export const RIGHT_ROWS: readonly GestureRow<RightGesture>[] = [
  { gesture: 'LEFT', label: 'Sang trái', pose: 'ONE', tilt: -45 },
  { gesture: 'RIGHT', label: 'Sang phải', pose: 'ONE', tilt: 45 },
  { gesture: 'FAST_DROP', label: 'Rơi nhanh', pose: 'FIST' },
  { gesture: 'STOP', label: 'Dừng lại', pose: 'OPEN' },
];

/** [cách giơ tay, lệnh tương ứng trong game] */
export const GESTURE_TEXT: Record<LeftGesture | RightGesture, readonly [string, string]> = {
  NONE: ['Chưa rõ cử chỉ', 'Không có lệnh'],
  ROTATE_1: ['Một ngón', 'Đổi với ô 1'],
  ROTATE_2: ['Hai ngón', 'Đổi với ô 2'],
  ROTATE_3: ['Ba ngón', 'Đổi với ô 3'],
  LEFT: ['Ngón trỏ nghiêng trái', 'Sang trái'],
  RIGHT: ['Ngón trỏ nghiêng phải', 'Sang phải'],
  FAST_DROP: ['Nắm tay', 'Rơi nhanh'],
  STOP: ['Mở bàn tay', 'Dừng lại'],
};

/** `side` là vai của tay trong code; người đổi vai hai tay thì tên gọi ngược lại. */
export function handName(side: HandSide, swapHands = false): string {
  return (side === 'left') === swapHands ? 'Tay phải' : 'Tay trái';
}
