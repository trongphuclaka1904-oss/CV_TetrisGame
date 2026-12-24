export type HandPose = 'ONE' | 'TWO' | 'THREE' | 'OPEN' | 'FIST';

/** Độ cao đầu ngón trỏ, giữa, áp út, út trong khung 32 × 32; `null` là ngón gập. */
const FINGER_TOPS: Record<HandPose, readonly (number | null)[]> = {
  ONE: [4, null, null, null],
  TWO: [4, 3, null, null],
  THREE: [4, 3, 4, null],
  OPEN: [4, 3, 4, 7],
  FIST: [null, null, null, null],
};

interface Props {
  pose: HandPose;
  mirrored?: boolean;
  /** Độ nghiêng của bàn tay; dương là sang phải. */
  tilt?: number;
}

/** Hình bàn tay đơn giản, chỉ để trang trí nên phải đi kèm nhãn chữ. */
export function HandIcon({ pose, mirrored = false, tilt = 0 }: Props) {
  return (
    <svg
      className="hand-icon"
      viewBox="0 0 32 32"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
      style={{ transform: `rotate(${tilt}deg) scaleX(${mirrored ? -1 : 1})` }}
    >
      <rect x="10" y="17" width="16" height="11" rx="4" fill="currentColor" stroke="none" />
      {FINGER_TOPS[pose].map((top, i) => (
        <path key={i} d={`M${12 + i * 4.2} 19V${top ?? 15}`} />
      ))}
      {pose === 'OPEN' && <path d="M12 24 5 17" />}
    </svg>
  );
}
