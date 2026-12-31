import {
  BOARD,
  KEYBOARD_TIMING,
  LINES_PER_LEVEL,
  NEXT_QUEUE_SIZE,
  SCORE,
  SPEED,
  WALL_KICK_OFFSETS,
  fallIntervalMs,
  type HorizontalTiming,
} from './config';
import { PIECE_TYPES, getPieceCells, getPieceSize } from './pieces';
import type { Board, GameState, GameStatus, Piece, PieceType, RotationIndex } from './types';

export type HorizontalDirection = 'LEFT' | 'RIGHT';
export type PauseReason = 'PAUSED' | 'PAUSED_HANDS_OUT';

export interface GameEngineOptions {
  /** Nguồn sinh khối. Mặc định là 7-bag; test truyền thứ tự cố định vào đây. */
  nextPiece?: () => PieceType;
  /** Bàn cờ ban đầu. Mặc định là bàn trống. */
  board?: Board;
}

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD.rows }, () => Array<PieceType | null>(BOARD.cols).fill(null));
}

/** Bộ sinh 7-bag: xáo đủ 7 khối, lấy hết rồi mới xáo túi mới. */
export function createSevenBag(random: () => number = Math.random): () => PieceType {
  let bag: PieceType[] = [];
  return () => {
    if (bag.length === 0) {
      bag = [...PIECE_TYPES];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [bag[i], bag[j]] = [bag[j]!, bag[i]!];
      }
    }
    return bag.pop()!;
  };
}

/** Khối có vướng tường, đáy hoặc gạch đã cố định không. Phần nhô lên trên bàn được phép. */
export function collides(board: Board, piece: Piece): boolean {
  return getPieceCells(piece.type, piece.rotation).some((cell) => {
    const row = piece.row + cell.row;
    const col = piece.col + cell.col;
    if (col < 0 || col >= BOARD.cols || row >= BOARD.rows) return true;
    return row >= 0 && board[row]![col] !== null;
  });
}

/** Hàng mà khối sẽ nằm lại nếu rơi thẳng xuống từ vị trí hiện tại. */
export function landingRow(board: Board, piece: Piece): number {
  let row = piece.row;
  while (!collides(board, { ...piece, row: row + 1 })) row++;
  return row;
}

function spawnPiece(type: PieceType): Piece {
  const topRow = Math.min(...getPieceCells(type, 0).map((cell) => cell.row));
  return {
    type,
    rotation: 0,
    row: 0 - topRow,
    col: Math.floor((BOARD.cols - getPieceSize(type)) / 2),
  };
}

function isPlaying(status: GameStatus): boolean {
  return status !== 'PAUSED' && status !== 'PAUSED_HANDS_OUT' && status !== 'GAME_OVER';
}

/**
 * Lõi Tetris thuần logic. Nơi gọi truyền thời gian trôi qua vào `tick`,
 * nên cùng thứ tự khối và cùng thao tác luôn cho cùng kết quả.
 */
export class GameEngine {
  private readonly nextPiece: () => PieceType;
  private state: GameState;
  private horizontal: HorizontalDirection | null = null;
  private fastDrop = false;
  private fallTimer = 0;
  /** Thời gian còn lại đến bước ngang kế tiếp. */
  private untilMove = 0;
  private timing = KEYBOARD_TIMING;

  constructor(options: GameEngineOptions = {}) {
    this.nextPiece = options.nextPiece ?? createSevenBag();
    this.state = {
      status: 'FALLING_NORMAL',
      board: options.board ?? createEmptyBoard(),
      current: null,
      next: Array.from({ length: NEXT_QUEUE_SIZE }, () => this.nextPiece()),
      score: 0,
      level: 1,
      linesCleared: 0,
    };
    this.spawnNext();
  }

  /** Trạng thái hiện tại. Mỗi thay đổi tạo object mới, không sửa object cũ. */
  getState(): GameState {
    return this.state;
  }

  /** Bắt đầu đi ngang (bước đầu ngay lập tức) hoặc dừng lại khi truyền `null`. */
  setHorizontal(direction: HorizontalDirection | null, timing: HorizontalTiming = KEYBOARD_TIMING): void {
    if (!isPlaying(this.state.status) || direction === this.horizontal) return;
    this.horizontal = direction;
    this.timing = timing;
    this.untilMove = timing.delayMs;
    if (direction) this.moveOnce(direction);
    this.refreshStatus();
  }

  setFastDrop(active: boolean): void {
    if (!isPlaying(this.state.status) || active === this.fastDrop) return;
    this.fastDrop = active;
    // Tính lại từ đầu để khối không rơi giật ngay khi đổi tốc độ.
    this.fallTimer = 0;
    this.refreshStatus();
  }

  /** Đổi khối đang rơi sang đúng hướng được chọn. Trả về false nếu bị vướng. */
  rotateTo(rotation: RotationIndex): boolean {
    const { board, current, status } = this.state;
    if (!current || !isPlaying(status)) return false;
    if (current.rotation === rotation) return true;
    for (const offset of WALL_KICK_OFFSETS) {
      const candidate = { ...current, rotation, col: current.col + offset };
      if (!collides(board, candidate)) {
        this.update({ current: candidate });
        return true;
      }
    }
    return false;
  }

  /** Xoay theo vòng 0 → 1 → 2 → 3 → 0, dùng cho bàn phím. */
  rotateNext(): boolean {
    const { current } = this.state;
    return current !== null && this.rotateTo(((current.rotation + 1) % 4) as RotationIndex);
  }

  /** Thả khối thẳng xuống đáy và cố định ngay. */
  hardDrop(): void {
    if (!isPlaying(this.state.status)) return;
    while (this.shift(1, 0));
    this.lockCurrent();
  }

  /** Tạm dừng và bỏ mọi lệnh đang giữ, để khi chơi tiếp không bị kẹt phím. */
  pause(reason: PauseReason = 'PAUSED'): void {
    if (!isPlaying(this.state.status)) return;
    this.horizontal = null;
    this.fastDrop = false;
    this.update({ status: reason });
  }

  resume(): void {
    const { status } = this.state;
    if (status === 'PAUSED' || status === 'PAUSED_HANDS_OUT') {
      this.update({ status: 'FALLING_NORMAL' });
    }
  }

  /** Cho game chạy thêm `deltaMs` mili giây. */
  tick(deltaMs: number): void {
    let remaining = deltaMs;
    while (remaining > 0 && isPlaying(this.state.status)) {
      const fallInterval = this.fastDrop ? SPEED.fastDropMs : fallIntervalMs(this.state.level);
      const untilFall = Math.max(0, fallInterval - this.fallTimer);
      const untilMove = this.horizontal ? this.untilMove : Infinity;
      const step = Math.min(remaining, untilFall, untilMove);

      remaining -= step;
      this.fallTimer += step;
      if (this.horizontal) {
        this.untilMove -= step;
        if (step === untilMove) {
          this.untilMove = this.timing.repeatMs;
          this.moveOnce(this.horizontal);
        }
      }
      if (step === untilFall) {
        this.fallTimer = 0;
        this.fallOnce();
      }
    }
  }

  private update(patch: Partial<GameState>): void {
    this.state = { ...this.state, ...patch };
  }

  private refreshStatus(): void {
    let status: GameStatus = 'FALLING_NORMAL';
    if (this.fastDrop) status = 'FAST_DROP';
    else if (this.horizontal === 'LEFT') status = 'MOVING_LEFT';
    else if (this.horizontal === 'RIGHT') status = 'MOVING_RIGHT';
    this.update({ status });
  }

  private shift(rows: number, cols: number): boolean {
    const { board, current } = this.state;
    if (!current) return false;
    const moved = { ...current, row: current.row + rows, col: current.col + cols };
    if (collides(board, moved)) return false;
    this.update({ current: moved });
    return true;
  }

  private moveOnce(direction: HorizontalDirection): void {
    this.shift(0, direction === 'LEFT' ? -1 : 1);
  }

  private fallOnce(): void {
    if (!this.shift(1, 0)) {
      this.lockCurrent();
    } else if (this.fastDrop) {
      this.update({ score: this.state.score + SCORE.fastDropPerCell });
    }
  }

  private lockCurrent(): void {
    const { current, level } = this.state;
    if (!current) return;
    const board = this.state.board.map((row) => [...row]);
    for (const cell of getPieceCells(current.type, current.rotation)) {
      const row = board[current.row + cell.row];
      if (!row) {
        // Khối bị kẹt khi còn nhô lên trên bàn cờ.
        this.update({ status: 'GAME_OVER', current: null });
        return;
      }
      row[current.col + cell.col] = current.type;
    }

    const kept = board.filter((row) => row.some((value) => value === null));
    const cleared = BOARD.rows - kept.length;
    const linesCleared = this.state.linesCleared + cleared;
    this.update({
      board: [...createEmptyBoard().slice(0, cleared), ...kept],
      score: this.state.score + (SCORE.lines[cleared] ?? 0) * level,
      linesCleared,
      level: 1 + Math.floor(linesCleared / LINES_PER_LEVEL),
    });
    this.spawnNext();
  }

  /** Lấy khối đầu hàng chờ thả xuống và thêm một khối mới vào cuối. */
  private spawnNext(): void {
    this.fallTimer = 0;
    const [type, ...rest] = this.state.next;
    const piece = spawnPiece(type!);
    if (collides(this.state.board, piece)) {
      this.update({ status: 'GAME_OVER', current: null });
      return;
    }
    this.update({ current: piece, next: [...rest, this.nextPiece()] });
  }
}
