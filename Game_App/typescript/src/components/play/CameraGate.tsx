import type { HandsView, TrackingState } from '../../hooks/useHandTracking';

export const CAMERA_ERROR_TEXT: Record<Extract<TrackingState, { status: 'ERROR' }>['error'], string> = {
  DENIED: 'Trình duyệt đang chặn camera. Bấm biểu tượng camera hoặc ổ khóa cạnh địa chỉ web để cho phép, rồi thử lại.',
  NOT_FOUND: 'Không tìm thấy camera. Hãy cắm hoặc bật camera rồi thử lại.',
  IN_USE: 'Camera đang được ứng dụng khác dùng. Hãy đóng ứng dụng đó rồi thử lại.',
  UNSUPPORTED: 'Trình duyệt không cho dùng camera ở địa chỉ này. Hãy mở bằng localhost hoặc HTTPS.',
  DISCONNECTED: 'Camera vừa bị ngắt kết nối.',
  MODEL: 'Không khởi động được bộ nhận diện bàn tay.',
  UNKNOWN: 'Không mở được camera.',
};

interface Props {
  tracking: TrackingState;
  hands: HandsView;
  swapHands: boolean;
  /** Nút hiện khi camera đã sẵn sàng: Bắt đầu hoặc Tiếp tục. */
  readyLabel: string;
  onReady: () => void;
  onTurnOn: () => void;
  onRetry: () => void;
  onUseKeyboard: () => void;
}

/** Bước kiểm tra camera, dùng trước trận và khi camera gặp sự cố giữa trận. */
export function CameraGate({
  tracking,
  hands,
  swapHands,
  readyLabel,
  onReady,
  onTurnOn,
  onRetry,
  onUseKeyboard,
}: Props) {
  switch (tracking.status) {
    case 'OFF':
      return (
        <>
          <p>Hình ảnh chỉ được xử lý trên máy bạn, không gửi đi đâu.</p>
          <button type="button" className="primary" onClick={onTurnOn}>
            Bật camera
          </button>
          <button type="button" onClick={onUseKeyboard}>
            Dùng bàn phím
          </button>
        </>
      );
    case 'STARTING':
      return <p role="status">Đang mở camera…</p>;
    case 'ERROR':
      return (
        <>
          <p role="alert">{CAMERA_ERROR_TEXT[tracking.error]}</p>
          <button type="button" className="primary" onClick={onRetry}>
            Thử lại
          </button>
          <button type="button" onClick={onUseKeyboard}>
            Dùng bàn phím
          </button>
        </>
      );
    case 'READY': {
      const { leftDetected, rightDetected } = hands;
      const [left, right] = swapHands ? [rightDetected, leftDetected] : [leftDetected, rightDetected];
      return (
        <>
          <ul className="camera-check" role="status">
            <li>Tay trái: {left ? 'đã thấy' : 'chưa thấy'}</li>
            <li>Tay phải: {right ? 'đã thấy' : 'chưa thấy'}</li>
          </ul>
          <button type="button" className="primary" onClick={onReady}>
            {readyLabel}
          </button>
        </>
      );
    }
  }
}
