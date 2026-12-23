import { BOARD } from './config';
import { getPieceCells } from './pieces';
import type { GameState, PieceType } from './types';

/** Bàn game luôn có nền tối ở cả hai giao diện, nên một bảng màu dùng được cho cả hai. */
const COLORS = {
  background: '#252A2E',
  grid: '#3C474C',
  pieces: {
    I: '#5FB8C2',
    O: '#D4A843',
    T: '#A67BC0',
    S: '#74A862',
    Z: '#D9583F',
    J: '#5B8AC0',
    L: '#DE8F4E',
  } satisfies Record<PieceType, string>,
};

/** Khớp số điểm ảnh của canvas với màn hình (HiDPI). Trả về context đã xóa sạch. */
function prepare(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ratio = window.devicePixelRatio || 1;
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(canvas.clientHeight * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, width, height);
  return ctx;
}

function drawBlock(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, type: PieceType) {
  const gap = Math.max(1, Math.round(size * 0.05));
  const inner = size - gap * 2;
  ctx.fillStyle = COLORS.pieces[type];
  ctx.beginPath();
  ctx.roundRect(x + gap, y + gap, inner, inner, size * 0.12);
  ctx.fill();
  ctx.fillStyle = 'rgb(255 255 255 / 0.22)';
  ctx.fillRect(x + gap * 2, y + gap * 2, inner - gap * 2, Math.max(1, Math.round(size * 0.1)));
}

/** Vẽ bàn cờ, gạch đã cố định và khối đang rơi. Không có `state` thì vẽ bàn trống. */
export function renderBoard(canvas: HTMLCanvasElement, state: GameState | null): void {
  const ctx = prepare(canvas);
  // Cạnh ô là số nguyên điểm ảnh để nét không bị nhòe.
  const size = Math.floor(Math.min(canvas.width / BOARD.cols, canvas.height / BOARD.rows));
  const left = Math.floor((canvas.width - size * BOARD.cols) / 2);
  const top = Math.floor((canvas.height - size * BOARD.rows) / 2);

  ctx.fillStyle = COLORS.grid;
  for (let col = 0; col <= BOARD.cols; col++) ctx.fillRect(left + col * size, top, 1, size * BOARD.rows);
  for (let row = 0; row <= BOARD.rows; row++) ctx.fillRect(left, top + row * size, size * BOARD.cols, 1);

  if (!state) return;
  state.board.forEach((cells, row) =>
    cells.forEach((type, col) => {
      if (type) drawBlock(ctx, left + col * size, top + row * size, size, type);
    }),
  );
  const { current } = state;
  if (!current) return;
  for (const cell of getPieceCells(current.type, current.rotation)) {
    const row = current.row + cell.row;
    if (row >= 0) drawBlock(ctx, left + (current.col + cell.col) * size, top + row * size, size, current.type);
  }
}

/** Vẽ các khối tiếp theo thành một cột, khối sắp rơi ở trên cùng. */
export function renderNext(canvas: HTMLCanvasElement, next: readonly PieceType[]): void {
  const ctx = prepare(canvas);
  const slotHeight = canvas.height / Math.max(1, next.length);
  // Mỗi ô chứa được khối I (rộng 4) và chừa lề.
  const size = Math.floor(Math.min(canvas.width / 5, slotHeight / 3));
  next.forEach((type, index) => {
    const cells = getPieceCells(type, 0);
    const rows = cells.map((cell) => cell.row);
    const cols = cells.map((cell) => cell.col);
    const minRow = Math.min(...rows);
    const minCol = Math.min(...cols);
    const width = (Math.max(...cols) - minCol + 1) * size;
    const height = (Math.max(...rows) - minRow + 1) * size;
    const x = Math.round((canvas.width - width) / 2);
    const y = Math.round(slotHeight * index + (slotHeight - height) / 2);
    for (const cell of cells) {
      drawBlock(ctx, x + (cell.col - minCol) * size, y + (cell.row - minRow) * size, size, type);
    }
  });
}
