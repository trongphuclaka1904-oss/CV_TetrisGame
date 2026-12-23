/** Thông số vận hành đã chốt trong README.MD. Chỉnh độ khó và độ nhạy tại đây. */

export const BOARD = {
  cols: 10,
  rows: 20,
} as const;

/** Số khối hiển thị trong hàng chờ. */
export const NEXT_QUEUE_SIZE = 3;

/** Các mức dịch cột được thử lần lượt khi xoay bị vướng. */
export const WALL_KICK_OFFSETS = [0, -1, 1, -2, 2] as const;

export const SPEED = {
  /** Thời gian rơi một ô ở level 1. */
  baseFallMs: 800,
  /** Mỗi level rơi nhanh hơn từng này. */
  fallStepMs: 65,
  minFallMs: 120,
  fastDropMs: 60,
  horizontalRepeatMs: 200,
} as const;

/** Nhịp đi ngang: thời gian chờ trước ô thứ hai, rồi thời gian mỗi ô sau đó. */
export interface HorizontalTiming {
  readonly delayMs: number;
  readonly repeatMs: number;
}

export const KEYBOARD_TIMING: HorizontalTiming = {
  delayMs: SPEED.horizontalRepeatMs,
  repeatMs: SPEED.horizontalRepeatMs,
};

/** Điều khiển bằng tay chậm hơn, để ra dấu nhanh thì khối đi đúng một ô. */
export const HAND_TIMING: HorizontalTiming = { delayMs: 400, repeatMs: 300 };

export const LINES_PER_LEVEL = 10;

export const SCORE = {
  /** Điểm theo số dòng xóa cùng lúc (chỉ số là số dòng), nhân với level. */
  lines: [0, 100, 300, 500, 800],
  fastDropPerCell: 1,
} as const;

export const GESTURE = {
  /** Số frame liên tiếp cần giữ cử chỉ trước khi phát lệnh. */
  stableFrames: 6,
  /** Tay phải thôi cử chỉ đủ số frame này thì dừng lệnh, để khối không trôi thêm ô. */
  releaseFrames: 3,
  rotationCooldownMs: 600,
  /** Tay trái phải hạ ít nhất chừng này thì giơ lại đúng số ngón cũ mới được tính là chọn lần nữa. */
  reselectMs: 400,
  /** Tay phải nới ra ít nhất chừng này (cộng `releaseFrames`, tổng khoảng 0,3 giây) thì nắm lại mới tính là lệnh mới. */
  fistReleaseMs: 200,
  /** Vẫn chỉ sang bên từ khối trước thì khối mới chờ chừng này rồi mới đi ngang. */
  carriedMoveDelayMs: 400,
  /** Thời gian không thấy cả hai tay trước khi tạm dừng. */
  handsOutMs: 800,
  resumeCountdownMs: 2000,
} as const;

/** Thời gian rơi một ô ở chế độ rơi thường của level (bắt đầu từ 1). */
export function fallIntervalMs(level: number): number {
  return Math.max(SPEED.minFallMs, SPEED.baseFallMs - (level - 1) * SPEED.fallStepMs);
}
