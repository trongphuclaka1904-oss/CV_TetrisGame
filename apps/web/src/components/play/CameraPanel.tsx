import type { ReactNode, RefObject } from 'react';
import type { RotationSlots } from '../../cv/handControls';
import type { LeftGesture, RightGesture } from '../../cv/types';
import type { PieceType } from '../../game/types';
import type { HandsView, TrackingState } from '../../hooks/useHandTracking';
import { CameraView } from './CameraView';
import { HandIcon, type HandPose } from './HandIcon';
import { PieceIcon } from './PieceIcon';

/** Thứ tự các hàng khớp với thứ tự ô trong `RotationSlots`. */
const LEFT_ROWS: readonly { gesture: LeftGesture; label: string; pose: HandPose }[] = [
  { gesture: 'ROTATE_1', label: 'Một ngón', pose: 'ONE' },
  { gesture: 'ROTATE_2', label: 'Hai ngón', pose: 'TWO' },
  { gesture: 'ROTATE_3', label: 'Ba ngón', pose: 'THREE' },
];

const RIGHT_ROWS: readonly { gesture: RightGesture; label: string; pose: HandPose; tilt?: number }[] = [
  { gesture: 'LEFT', label: 'Sang trái', pose: 'ONE', tilt: -45 },
  { gesture: 'RIGHT', label: 'Sang phải', pose: 'ONE', tilt: 45 },
  { gesture: 'FAST_DROP', label: 'Rơi nhanh', pose: 'FIST' },
  { gesture: 'STOP', label: 'Dừng, nhận khối mới', pose: 'OPEN' },
];

interface ColumnProps {
  title: string;
  detected: boolean;
  /** Tay đang chờ mở ra để nhận khối mới. */
  locked?: boolean;
  children: ReactNode;
}

function HandColumn({ title, detected, locked = false, children }: ColumnProps) {
  return (
    <div className="hand-column">
      <h3>
        {title}
        <span className={detected ? 'hand-status on' : 'hand-status'}>
          {!detected ? 'Chưa thấy' : locked ? 'Hãy mở tay' : 'Đã thấy'}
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
  onToggleCamera: () => void;
  hands: HandsView;
  rightLocked: boolean;
  /** Khối đang rơi; chưa có trận thì dùng khối T làm ví dụ. */
  pieceType: PieceType | null;
  slots: RotationSlots;
}

export function CameraPanel({
  videoRef,
  overlayRef,
  tracking,
  onToggleCamera,
  hands,
  rightLocked,
  pieceType,
  slots,
}: Props) {
  return (
    <>
      <CameraView videoRef={videoRef} overlayRef={overlayRef} tracking={tracking} />
      {/* Lúc camera có lỗi thì bàn game đã có nút Thử lại. */}
      {tracking.status !== 'ERROR' && (
        <button type="button" className="camera-toggle" onClick={onToggleCamera}>
          {tracking.status === 'OFF' ? 'Bật camera' : 'Tắt camera'}
        </button>
      )}
      <div className="hand-columns">
        <HandColumn title="Tay trái" detected={hands.leftDetected}>
          {LEFT_ROWS.map((row, i) => (
            <li key={row.gesture} className={hands.left === row.gesture ? 'active' : undefined}>
              <HandIcon pose={row.pose} mirrored />
              <span>{row.label}</span>
              <PieceIcon type={pieceType ?? 'T'} rotation={slots[i]!} />
            </li>
          ))}
        </HandColumn>
        <HandColumn title="Tay phải" detected={hands.rightDetected} locked={rightLocked}>
          {RIGHT_ROWS.map((row) => (
            <li key={row.gesture} className={!rightLocked && hands.right === row.gesture ? 'active' : undefined}>
              <HandIcon pose={row.pose} tilt={row.tilt} />
              <span>{row.label}</span>
            </li>
          ))}
        </HandColumn>
      </div>
      <p className="hand-hint">
        Mỗi khi có khối mới, mở tay phải rồi mới ra lệnh. Giơ ngón tay trái để đổi mặt đang rơi với mặt trong ô đó.
      </p>
    </>
  );
}
