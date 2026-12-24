import type { Cell, PieceType, RotationIndex } from './types';

export const PIECE_TYPES: readonly PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

/** Hướng mặc định của từng khối trong khung vuông của nó. `#` là ô có gạch. */
const DEFAULT_SHAPES: Record<PieceType, readonly string[]> = {
  I: ['....', '####', '....', '....'],
  O: ['##', '##'],
  T: ['.#.', '###', '...'],
  S: ['.##', '##.', '...'],
  Z: ['##.', '.##', '...'],
  J: ['#..', '###', '...'],
  L: ['..#', '###', '...'],
};

type Orientations = Readonly<Record<RotationIndex, readonly Cell[]>>;

function parseShape(shape: readonly string[]): Cell[] {
  return shape.flatMap((line, row) =>
    [...line].flatMap((char, col) => (char === '#' ? [{ row, col }] : [])),
  );
}

/** Xoay 90° theo chiều kim đồng hồ trong khung `size` × `size`. */
function rotateClockwise(cells: readonly Cell[], size: number): Cell[] {
  return cells
    .map(({ row, col }) => ({ row: col, col: size - 1 - row }))
    .sort((a, b) => a.row - b.row || a.col - b.col);
}

function buildOrientations(type: PieceType): Orientations {
  const size = DEFAULT_SHAPES[type].length;
  const r0 = parseShape(DEFAULT_SHAPES[type]);
  const r1 = rotateClockwise(r0, size);
  const r2 = rotateClockwise(r1, size);
  const r3 = rotateClockwise(r2, size);
  return { 0: r0, 1: r1, 2: r2, 3: r3 };
}

const ORIENTATIONS: Record<PieceType, Orientations> = {
  I: buildOrientations('I'),
  O: buildOrientations('O'),
  T: buildOrientations('T'),
  S: buildOrientations('S'),
  Z: buildOrientations('Z'),
  J: buildOrientations('J'),
  L: buildOrientations('L'),
};

/** Cạnh của khung vuông chứa khối: I là 4, O là 2, còn lại là 3. */
export function getPieceSize(type: PieceType): number {
  return DEFAULT_SHAPES[type].length;
}

/** 4 ô của khối ở một hướng, tính từ góc trên bên trái của khung chứa. */
export function getPieceCells(type: PieceType, rotation: RotationIndex): readonly Cell[] {
  return ORIENTATIONS[type][rotation];
}
