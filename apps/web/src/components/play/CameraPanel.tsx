import type { ReactNode, RefObject } from 'react';
import type { HandLocks, RotationSlots } from '../../cv/handControls';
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
  locked: boolean;
  children: ReactNode;
}

function HandColumn({ title, detected, locked, children }: ColumnProps) {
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
  hands: HandsView;
  /** Tay đang chờ mở ra để nhận khối mới. */
  locks: HandLocks;
  /** Khối đang rơi; chưa có trận thì dùng khối T làm ví dụ. */
  pieceType: PieceType | null;
  slots: RotationSlots;
}

export function CameraPanel({ videoRef, overlayRef, tracking, hands, locks, pieceType, slots }: Props) {
  return (
    <>
      <CameraView videoRef={videoRef} overlayRef={overlayRef} tracking={tracking} />
      <div className="hand-columns">
        <HandColumn title="Tay trái" detected={hands.leftDetected} locked={locks.left}>
          {LEFT_ROWS.map((row, i) => (
            <li key={row.gesture} className={!locks.left && hands.left === row.gesture ? 'active' : undefined}>
              <HandIcon pose={row.pose} mirrored />
              <span>{row.label}</span>
              <PieceIcon type={pieceType ?? 'T'} rotation={slots[i]!} />
            </li>
          ))}
        </HandColumn>
        <HandColumn title="Tay phải" detected={hands.rightDetected} locked={locks.right}>
          {RIGHT_ROWS.map((row) => (
            <li key={row.gesture} className={!locks.right && hands.right === row.gesture ? 'active' : undefined}>
              <HandIcon pose={row.pose} tilt={row.tilt} />
              <span>{row.label}</span>
            </li>
          ))}
        </HandColumn>
      </div>
      <p className="hand-hint">
        Mỗi khi có khối mới, mở bàn tay rồi mới ra lệnh. Giơ ngón tay trái để đổi mặt đang rơi với mặt trong ô đó; mở
        tay trái để về như ban đầu.
      </p>
    </>
  );
}
