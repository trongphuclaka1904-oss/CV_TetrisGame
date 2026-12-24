import type { RefObject } from 'react';
import type { TrackingState } from '../../hooks/useHandTracking';

const STATUS_TEXT: Record<TrackingState['status'], string> = {
  OFF: 'Chưa bật',
  STARTING: 'Đang mở',
  READY: 'Sẵn sàng',
  ERROR: 'Có lỗi',
};

interface Props {
  videoRef: RefObject<HTMLVideoElement>;
  overlayRef: RefObject<HTMLCanvasElement>;
  tracking: TrackingState;
}

/** Khung hình webcam lật gương, có lớp vẽ điểm mốc ở trên. */
export function CameraView({ videoRef, overlayRef, tracking }: Props) {
  return (
    <div className="camera-view">
      <video ref={videoRef} muted playsInline aria-label="Hình từ camera" />
      <canvas ref={overlayRef} width={640} height={480} aria-hidden="true" />
      <span className="camera-status">Camera: {STATUS_TEXT[tracking.status]}</span>
    </div>
  );
}
