// `left` là tay đổi mặt khối, `right` là tay di chuyển. Người chơi bật Đổi vai hai tay
// thì hai vai này nằm ở tay còn lại, xem `HandTracker.process`.

/** Tay trái chọn ô một, hai hoặc ba ngón. Bàn tay mở không phải là lệnh. */
export type LeftGesture = 'NONE' | 'ROTATE_1' | 'ROTATE_2' | 'ROTATE_3';

/**
 * Tay phải điều khiển chuyển động của khối đang rơi.
 * STOP là bàn tay mở: dừng lệnh đang có.
 */
export type RightGesture = 'NONE' | 'LEFT' | 'RIGHT' | 'FAST_DROP' | 'STOP';

/**
 * Điểm mốc theo tọa độ chuẩn hóa 0–1 của khung hình đã lật gương:
 * x tăng sang phải, y tăng xuống dưới, z là độ sâu so với cổ tay.
 */
export interface Point3D {
  x: number;
  y: number;
  z: number;
}

/** Kết quả của một bàn tay. Khi không thấy tay: gesture NONE, confidence 0, landmarks rỗng. */
export interface HandState<G> {
  detected: boolean;
  gesture: G;
  confidence: number;
  /** 21 điểm mốc theo thứ tự của MediaPipe. */
  landmarks: Point3D[];
}

export interface HandDetectionSnapshot {
  timestamp: number;
  leftHand: HandState<LeftGesture>;
  rightHand: HandState<RightGesture>;
  fps: number;
  latencyMs: number;
}
