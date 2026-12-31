import type { RefObject } from 'react';
import type { RotationSlots } from '../../cv/handControls';
import type { PieceType } from '../../game/types';
import type { HandsView, TrackingState } from '../../hooks/useHandTracking';
import { CameraView } from './CameraView';
import { LEFT_ROWS, RIGHT_ROWS } from './gestures';
import { HandIcon } from './HandIcon';
import { PieceIcon } from './PieceIcon';

interface HeadingProps {
  isLeft: boolean;
  detected: boolean;
  /** Lời nhắc thay cho chữ "Đã thấy". */
  notice?: string | false;
}

function HandHeading({ isLeft, detected, notice }: HeadingProps) {
  return (
    <h3>
      {isLeft ? 'Tay trái' : 'Tay phải'}
      <span className={detected ? 'hand-status on' : 'hand-status'}>
        {!detected ? 'Chưa thấy' : notice || 'Đã thấy'}
      </span>
    </h3>
  );
}

interface Props {
  videoRef: RefObject<HTMLVideoElement>;
  overlayRef: RefObject<HTMLCanvasElement>;
  tracking: TrackingState;
  onToggleCamera: () => void;
  hands: HandsView;
  swapHands: boolean;
  /** Đang bỏ qua cú nắm tay còn giữ từ khối trước. */
  fistIgnored: boolean;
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
  swapHands,
  fistIgnored,
  pieceType,
  slots,
}: Props) {
  // Cột bên trái luôn là tay trái của người chơi, như khi soi gương.
  const columns = [
    <div className="hand-column" key="rotate">
      <HandHeading isLeft={!swapHands} detected={hands.leftDetected} />
      <ul>
        {LEFT_ROWS.map((row, i) => (
          <li key={row.gesture} className={hands.left === row.gesture ? 'active' : undefined}>
            <HandIcon pose={row.pose} mirrored={!swapHands} />
            <span>{row.label}</span>
            <PieceIcon type={pieceType ?? 'T'} rotation={slots[i]!} />
          </li>
        ))}
      </ul>
    </div>,
    <div className="hand-column" key="move">
      <HandHeading isLeft={swapHands} detected={hands.rightDetected} notice={fistIgnored && 'Hãy nới tay'} />
      <ul>
        {RIGHT_ROWS.map((row) => (
          <li key={row.gesture} className={!fistIgnored && hands.right === row.gesture ? 'active' : undefined}>
            <HandIcon pose={row.pose} mirrored={swapHands} tilt={row.tilt} />
            <span>{row.label}</span>
          </li>
        ))}
      </ul>
    </div>,
  ];
  return (
    <>
      <CameraView videoRef={videoRef} overlayRef={overlayRef} tracking={tracking} />
      {/* Lúc camera có lỗi thì bàn game đã có nút Thử lại. */}
      {tracking.status !== 'ERROR' && (
        <button type="button" className="camera-toggle" onClick={onToggleCamera}>
          {tracking.status === 'OFF' ? 'Bật camera' : 'Tắt camera'}
        </button>
      )}
      <div className="hand-columns">{swapHands ? [...columns].reverse() : columns}</div>
      <p className="hand-hint">
        Giơ ngón tay {swapHands ? 'phải' : 'trái'} để đổi mặt đang rơi với mặt trong ô đó.
        <span className="hand-hint-more">
          {' '}
          Muốn khối mới cũng rơi nhanh, nới tay {swapHands ? 'trái' : 'phải'} rồi nắm lại.
        </span>
      </p>
    </>
  );
}
