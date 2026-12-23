/** 7 khối Tetromino chuẩn. */
export type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

/** Hướng của khối: 0 là mặc định, 1/2/3 là ba hướng chọn bằng tay trái. */
export type RotationIndex = 0 | 1 | 2 | 3;

/** Tọa độ một ô. `row` tăng dần từ trên xuống, `col` tăng dần từ trái sang. */
export interface Cell {
  readonly row: number;
  readonly col: number;
}

/** Khối đang rơi. `row`/`col` là góc trên bên trái của khung chứa khối. */
export interface Piece {
  readonly type: PieceType;
  readonly rotation: RotationIndex;
  readonly row: number;
  readonly col: number;
}

/** Bàn cờ dạng `board[row][col]`: `null` là ô trống, ngược lại là loại khối đã cố định. */
export type Board = readonly (readonly (PieceType | null)[])[];

export type GameStatus =
  | 'FALLING_NORMAL'
  | 'MOVING_LEFT'
  | 'MOVING_RIGHT'
  | 'FAST_DROP'
  /** Người chơi chủ động tạm dừng bằng nút hoặc phím P. */
  | 'PAUSED'
  /** Tự tạm dừng vì camera không thấy cả hai tay. */
  | 'PAUSED_HANDS_OUT'
  | 'GAME_OVER';

export type ControlMode = 'camera' | 'keyboard';

export interface GameState {
  readonly status: GameStatus;
  readonly board: Board;
  /** `null` khi không có khối nào đang rơi, ví dụ sau GAME_OVER. */
  readonly current: Piece | null;
  /** Các khối tiếp theo, chỉ để xem trước. Phần tử đầu sẽ rơi trước. */
  readonly next: readonly PieceType[];
  readonly score: number;
  readonly level: number;
  readonly linesCleared: number;
}
