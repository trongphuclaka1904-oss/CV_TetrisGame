import type { ReactNode, RefObject } from 'react';
import type { LeftGesture, RightGesture } from '../../cv/types';
import type { PieceType, RotationIndex } from '../../game/types';
import type { HandsView, TrackingState } from '../../hooks/useHandTracking';
import { HandIcon, type HandPose } from './HandIcon';
import { PieceIcon } from './PieceIcon';

const LEFT_ROWS: readonly { gesture: LeftGesture; rotation: RotationIndex; pose: HandPose }[] = [
  { gesture: 'ROTATE_1', rotation: 1, pose: 'ONE' },
  { gesture: 'ROTATE_2', rotation: 2, pose: 'TWO' },
  { gesture: 'ROTATE_3', rotation: 3, pose: 'THREE' },
];

const RIGHT_ROWS: readonly { gesture: RightGesture; label: string; pose: HandPose }[] = [
  { gesture: 'LEFT', label: 'Sang trái', pose: 'OPEN' },
  { gesture: 'RIGHT', label: 'Sang phải', pose: 'FIST' },
  { gesture: 'FAST_DROP', label: 'Rơi nhanh', pose: 'OK' },
];

const STATUS_TEXT: Record<TrackingState['status'], string> = {
  OFF: 'Chưa bật',
  STARTING: 'Đang mở',
  READY: 'Sẵn sàng',
  ERROR: 'Có lỗi',
};

function HandColumn({ title, detected, children }: { title: string; detected: boolean; children: ReactNode }) {
  return (
    <div className="hand-column">
      <h3>
        {title}
        <span className={detected ? 'hand-status on' : 'hand-status'}>
          {detected ? 'Đã thấy' : 'Chưa thấy'}
        </span>
      </h3>
      <ul>{children}</ul>
    </div>
  );
}

interface Props {
  videoRef: RefObject<HTMLVideoElement>;
  overlayRef: RefObject<HTMLCanvasElement>;
  tracking: TrackingState;
  hands: HandsView;
  /** Khối đang rơi; chưa có trận thì dùng khối T làm ví dụ. */
  pieceType: PieceType | null;
  rotation: RotationIndex;
}

export function CameraPanel({ videoRef, overlayRef, tracking, hands, pieceType, rotation }: Props) {
  return (
    <>
      <div className="camera-view">
        <video ref={videoRef} muted playsInline aria-label="Hình từ camera" />
        <canvas ref={overlayRef} width={640} height={480} aria-hidden="true" />
        <span className="camera-status">Camera: {STATUS_TEXT[tracking.status]}</span>
      </div>
      <div className="hand-columns">
        <HandColumn title="Tay trái" detected={hands.leftDetected}>
          {LEFT_ROWS.map((row) => (
            <li key={row.gesture} className={pieceType && rotation === row.rotation ? 'active' : undefined}>
              <HandIcon pose={row.pose} mirrored />
              <span>Hướng {row.rotation}</span>
              <PieceIcon type={pieceType ?? 'T'} rotation={row.rotation} />
            </li>
          ))}
        </HandColumn>
        <HandColumn title="Tay phải" detected={hands.rightDetected}>
          {RIGHT_ROWS.map((row) => (
            <li key={row.gesture} className={hands.right === row.gesture ? 'active' : undefined}>
              <HandIcon pose={row.pose} />
              <span>{row.label}</span>
            </li>
          ))}
        </HandColumn>
      </div>
      <p className="hand-hint">Mở bàn tay trái để đưa khối về hướng mặc định.</p>
    </>
  );
}
