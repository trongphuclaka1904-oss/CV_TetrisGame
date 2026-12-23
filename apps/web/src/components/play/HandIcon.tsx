export type HandPose = 'ONE' | 'TWO' | 'THREE' | 'OPEN' | 'FIST' | 'OK';

/** Độ cao đầu ngón trỏ, giữa, áp út, út trong khung 32 × 32; `null` là ngón gập. */
const FINGER_TOPS: Record<HandPose, readonly (number | null)[]> = {
  ONE: [4, null, null, null],
  TWO: [4, 3, null, null],
  THREE: [4, 3, 4, null],
  OPEN: [4, 3, 4, 7],
  FIST: [null, null, null, null],
  OK: [null, 3, 4, 7],
};

/** Hình bàn tay đơn giản, chỉ để trang trí nên phải đi kèm nhãn chữ. */
export function HandIcon({ pose, mirrored = false }: { pose: HandPose; mirrored?: boolean }) {
  return (
    <svg
      className="hand-icon"
      viewBox="0 0 32 32"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
      transform={mirrored ? 'scale(-1 1)' : undefined}
    >
      <rect x="10" y="17" width="16" height="11" rx="4" fill="currentColor" stroke="none" />
      {FINGER_TOPS[pose].map((top, i) => (
        <path key={i} d={`M${12 + i * 4.2} 19V${top ?? 15}`} />
      ))}
      {pose === 'OPEN' && <path d="M12 24 5 17" />}
      {pose === 'OK' && <circle cx="7.5" cy="14.5" r="4" strokeWidth="2.6" />}
    </svg>
  );
}
