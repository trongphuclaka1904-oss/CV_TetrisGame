import { PIECE_COLORS } from '../../game/renderer';
import { getPieceCells, getPieceSize } from '../../game/pieces';
import type { PieceType, RotationIndex } from '../../game/types';

/** Hình nhỏ của một khối ở một hướng, nằm giữa khung để dễ so sánh các hướng. */
export function PieceIcon({ type, rotation }: { type: PieceType; rotation: RotationIndex }) {
  const size = getPieceSize(type);
  return (
    <svg className="piece-icon" viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      {getPieceCells(type, rotation).map(({ row, col }) => (
        <rect
          key={`${row}-${col}`}
          x={col + 0.05}
          y={row + 0.05}
          width="0.9"
          height="0.9"
          rx="0.12"
          fill={PIECE_COLORS[type]}
        />
      ))}
    </svg>
  );
}
