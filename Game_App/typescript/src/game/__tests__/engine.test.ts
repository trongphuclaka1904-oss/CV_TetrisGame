import { describe, expect, it } from 'vitest';
import { BOARD, SPEED, fallIntervalMs } from '../config';
import { GameEngine, collides, createEmptyBoard, createSevenBag, landingRow } from '../engine';
import { PIECE_TYPES, getPieceCells, getPieceSize } from '../pieces';
import type { Board, PieceType, RotationIndex } from '../types';

/** Sinh khối theo thứ tự cho trước, hết thì lặp lại. */
function sequence(...types: PieceType[]): () => PieceType {
  let index = 0;
  return () => types[index++ % types.length]!;
}

/** Dựng bàn cờ từ các hàng dưới cùng: `#` là có gạch, `.` là trống. */
function boardFrom(...bottomRows: string[]): Board {
  const filled = bottomRows.map((line) => {
    expect(line).toHaveLength(BOARD.cols);
    return [...line].map((char): PieceType | null => (char === '#' ? 'J' : null));
  });
  return [...createEmptyBoard().slice(filled.length), ...filled];
}

const fullRowsExceptLastCol = (count: number) => Array<string>(count).fill('#########.');

/** Đặt khối I dọc vào cột ngoài cùng bên phải. */
function dropVerticalIAtRightEdge(engine: GameEngine): void {
  engine.rotateTo(1);
  engine.setHorizontal('RIGHT');
  engine.tick(SPEED.horizontalRepeatMs * 3);
  engine.setHorizontal(null);
  engine.hardDrop();
}

function filledCount(board: Board): number {
  return board.flat().filter((value) => value !== null).length;
}

describe('hình dạng khối', () => {
  it.each(PIECE_TYPES)('khối %s có 4 ô nằm trong khung ở mọi hướng', (type) => {
    const size = getPieceSize(type);
    for (const rotation of [0, 1, 2, 3] as RotationIndex[]) {
      const cells = getPieceCells(type, rotation);
      expect(new Set(cells.map((c) => `${c.row},${c.col}`)).size).toBe(4);
      expect(cells.every((c) => c.row >= 0 && c.row < size && c.col >= 0 && c.col < size)).toBe(true);
    }
  });
});

describe('7-bag và hàng chờ', () => {
  it('mỗi túi có đủ 7 khối, mỗi loại một lần', () => {
    const next = createSevenBag();
    for (let bag = 0; bag < 20; bag++) {
      expect(Array.from({ length: 7 }, next).sort()).toEqual([...PIECE_TYPES].sort());
    }
  });

  it('chỉ dịch hàng chờ sau khi khối hiện tại được cố định', () => {
    const engine = new GameEngine({ nextPiece: sequence('T', 'I', 'O', 'S', 'Z') });
    expect(engine.getState().current).toMatchObject({ type: 'T', rotation: 0 });

    engine.rotateTo(2);
    engine.setHorizontal('LEFT');
    engine.setFastDrop(true);
    engine.tick(SPEED.fastDropMs * 5);
    expect(engine.getState().next).toEqual(['I', 'O', 'S']);

    engine.hardDrop();
    expect(engine.getState().current).toMatchObject({ type: 'I', rotation: 0 });
    expect(engine.getState().next).toEqual(['O', 'S', 'Z']);
  });
});

describe('di chuyển và va chạm', () => {
  it.each(PIECE_TYPES)('khối %s xuất hiện ở hàng trên cùng', (type) => {
    const { current } = new GameEngine({ nextPiece: sequence(type) }).getState();
    const rows = getPieceCells(type, 0).map((c) => c.row + current!.row);
    expect(Math.min(...rows)).toBe(0);
  });

  it.each([
    ['LEFT', 0],
    ['RIGHT', BOARD.cols - 2],
  ] as const)('không đi xuyên tường khi giữ %s', (direction, expectedCol) => {
    const engine = new GameEngine({ nextPiece: sequence('O') });
    engine.setHorizontal(direction);
    engine.tick(SPEED.horizontalRepeatMs * 10);
    expect(engine.getState().current!.col).toBe(expectedCol);
  });

  it('bước ngang đầu tiên ngay lập tức, sau đó lặp mỗi 200 ms', () => {
    const engine = new GameEngine({ nextPiece: sequence('O') });
    const start = engine.getState().current!.col;
    engine.setHorizontal('LEFT');
    expect(engine.getState().current!.col).toBe(start - 1);
    expect(engine.getState().status).toBe('MOVING_LEFT');
    engine.tick(199);
    expect(engine.getState().current!.col).toBe(start - 1);
    engine.tick(1);
    expect(engine.getState().current!.col).toBe(start - 2);
    engine.setHorizontal(null);
    engine.tick(400);
    expect(engine.getState().current!.col).toBe(start - 2);
    expect(engine.getState().status).toBe('FALLING_NORMAL');
  });

  it('rơi theo tốc độ của level và cố định khi chạm đáy', () => {
    const engine = new GameEngine({ nextPiece: sequence('O') });
    engine.tick(799);
    expect(engine.getState().current!.row).toBe(0);
    engine.tick(1);
    expect(engine.getState().current!.row).toBe(1);
    engine.tick(800 * 17);
    expect(engine.getState().current!.row).toBe(18);
    expect(filledCount(engine.getState().board)).toBe(0);
    engine.tick(800);
    expect(filledCount(engine.getState().board)).toBe(4);
    expect(engine.getState().current!.row).toBe(0);
  });

  it('dừng trên gạch đã cố định', () => {
    const engine = new GameEngine({ nextPiece: sequence('O') });
    engine.hardDrop();
    engine.hardDrop();
    const { board } = engine.getState();
    expect(board[16]![4]).toBe('O');
    expect(board[15]![4]).toBeNull();
  });
});

describe('bóng của khối', () => {
  it('nằm đúng chỗ khối dừng lại khi thả thẳng, ở mọi hướng', () => {
    for (const type of PIECE_TYPES) {
      for (const rotation of [0, 1, 2, 3] as RotationIndex[]) {
        const engine = new GameEngine({
          nextPiece: sequence(type),
          board: boardFrom('...##.....', '..####...#', '#.####.###'),
        });
        engine.rotateTo(rotation);
        const { board, current } = engine.getState();
        const landed = { ...current!, row: landingRow(board, current!) };
        engine.hardDrop();
        const after = engine.getState().board;
        for (const cell of getPieceCells(type, rotation)) {
          expect(after[landed.row + cell.row]![landed.col + cell.col]).toBe(type);
        }
      }
    }
  });

  it('trùng với khối khi khối đã chạm đáy', () => {
    const engine = new GameEngine({ nextPiece: sequence('O') });
    engine.tick(SPEED.baseFallMs * (BOARD.rows - 2));
    const { board, current } = engine.getState();
    expect(landingRow(board, current!)).toBe(current!.row);
  });
});

describe('đổi hướng', () => {
  it('đặt thẳng sang hướng được chọn và giữ nguyên vị trí', () => {
    const engine = new GameEngine({ nextPiece: sequence('T') });
    engine.tick(800 * 3);
    const before = engine.getState().current!;
    for (const rotation of [2, 1, 3, 0] as RotationIndex[]) {
      expect(engine.rotateTo(rotation)).toBe(true);
      expect(engine.getState().current).toEqual({ ...before, rotation });
    }
  });

  it('chọn lại hướng hiện tại không làm khối thay đổi', () => {
    const engine = new GameEngine({ nextPiece: sequence('T') });
    engine.rotateTo(1);
    const before = engine.getState();
    engine.rotateTo(1);
    expect(engine.getState()).toBe(before);
  });

  it('không làm gián đoạn việc đi ngang và rơi', () => {
    const engine = new GameEngine({ nextPiece: sequence('T') });
    engine.setHorizontal('LEFT');
    engine.tick(150);
    engine.rotateTo(2);
    expect(engine.getState().status).toBe('MOVING_LEFT');
    const col = engine.getState().current!.col;
    engine.tick(50);
    expect(engine.getState().current!.col).toBe(col - 1);
    engine.setHorizontal(null);
    engine.tick(600);
    expect(engine.getState().current!.row).toBe(1);
  });

  it.each([
    ['LEFT', 1, 0],
    ['RIGHT', 3, 6],
  ] as const)('wall kick khối I sát tường %s', (direction, vertical, expectedCol) => {
    const engine = new GameEngine({ nextPiece: sequence('I') });
    engine.rotateTo(vertical);
    engine.setHorizontal(direction);
    engine.tick(SPEED.horizontalRepeatMs * 10);
    expect(engine.rotateTo(0)).toBe(true);
    expect(engine.getState().current).toMatchObject({ rotation: 0, col: expectedCol });
  });

  it('giữ hướng cũ khi mọi vị trí wall kick đều vướng', () => {
    // Giếng rộng một ô ở cột 5, đúng cột của khối I dọc.
    const engine = new GameEngine({
      nextPiece: sequence('I'),
      board: boardFrom(...Array<string>(18).fill('#####.###.')),
    });
    engine.rotateTo(1);
    engine.tick(800 * 8);
    const before = engine.getState().current;
    expect(engine.rotateTo(0)).toBe(false);
    expect(engine.getState().current).toEqual(before);
  });

  it('rotateNext xoay theo vòng', () => {
    const engine = new GameEngine({ nextPiece: sequence('T') });
    const seen = Array.from({ length: 4 }, () => {
      engine.rotateNext();
      return engine.getState().current!.rotation;
    });
    expect(seen).toEqual([1, 2, 3, 0]);
  });
});

describe('xóa dòng, điểm và level', () => {
  it.each([
    [1, 100],
    [2, 300],
    [3, 500],
    [4, 800],
  ])('xóa %i dòng được %i điểm ở level 1', (lines, points) => {
    const engine = new GameEngine({
      nextPiece: sequence('I'),
      board: boardFrom(...fullRowsExceptLastCol(lines)),
    });
    dropVerticalIAtRightEdge(engine);
    const state = engine.getState();
    expect(state).toMatchObject({ score: points, linesCleared: lines, level: 1 });
    expect(state.board).toHaveLength(BOARD.rows);
    expect(filledCount(state.board)).toBe(4 - lines);
  });

  it('gạch phía trên dòng bị xóa dồn xuống', () => {
    const engine = new GameEngine({
      nextPiece: sequence('I'),
      board: boardFrom('#.........', '#########.'),
    });
    dropVerticalIAtRightEdge(engine);
    const { board } = engine.getState();
    expect(board[19]![0]).toBe('J');
    expect(board[19]![9]).toBe('I');
    expect(board[18]![0]).toBeNull();
  });

  it('lên level sau mỗi 10 dòng và nhân điểm theo level trước khi xóa', () => {
    const engine = new GameEngine({
      nextPiece: sequence('I'),
      board: boardFrom(...fullRowsExceptLastCol(16)),
    });
    for (let i = 0; i < 4; i++) dropVerticalIAtRightEdge(engine);
    // 3 lượt đầu ở level 1, lượt thứ tư ở level 2 (đã xóa 12 dòng).
    expect(engine.getState()).toMatchObject({ linesCleared: 16, level: 2, score: 800 * 3 + 1600 });
  });

  it('tốc độ rơi tăng theo level nhưng có giới hạn', () => {
    expect([1, 2, 11, 12, 50].map(fallIntervalMs)).toEqual([800, 735, 150, 120, 120]);
  });

  it('rơi nhanh cộng 1 điểm mỗi ô', () => {
    const engine = new GameEngine({ nextPiece: sequence('O') });
    engine.setFastDrop(true);
    expect(engine.getState().status).toBe('FAST_DROP');
    engine.tick(SPEED.fastDropMs * 5);
    expect(engine.getState()).toMatchObject({ score: 5, current: { row: 5 } });
  });
});

describe('tạm dừng và kết thúc', () => {
  it.each(['PAUSED', 'PAUSED_HANDS_OUT'] as const)('%s dừng khối và chặn mọi lệnh', (reason) => {
    const engine = new GameEngine({ nextPiece: sequence('T') });
    engine.setHorizontal('LEFT');
    engine.setFastDrop(true);
    engine.pause(reason);
    const paused = engine.getState();
    expect(paused.status).toBe(reason);

    engine.tick(5000);
    engine.setHorizontal('RIGHT');
    engine.setFastDrop(true);
    engine.rotateTo(1);
    engine.hardDrop();
    expect(engine.getState()).toBe(paused);

    engine.resume();
    engine.tick(300);
    expect(engine.getState()).toMatchObject({ status: 'FALLING_NORMAL', current: paused.current });
  });

  it('GAME_OVER khi không còn chỗ cho khối mới', () => {
    const engine = new GameEngine({ nextPiece: sequence('O') });
    for (let i = 0; i < 10; i++) engine.hardDrop();
    const over = engine.getState();
    expect(over).toMatchObject({ status: 'GAME_OVER', current: null });

    engine.resume();
    engine.rotateTo(1);
    engine.hardDrop();
    engine.tick(5000);
    expect(engine.getState()).toBe(over);
  });

  it('GAME_OVER khi khối bị kẹt lúc còn nhô lên trên bàn', () => {
    const engine = new GameEngine({
      nextPiece: sequence('I'),
      board: boardFrom(...Array<string>(17).fill('#########.')),
    });
    expect(engine.rotateTo(1)).toBe(true);
    // Tránh sang trái để chỗ xuất hiện của khối sau vẫn trống.
    engine.setHorizontal('LEFT');
    engine.tick(SPEED.horizontalRepeatMs * 3);
    engine.hardDrop();
    expect(engine.getState().status).toBe('GAME_OVER');
  });
});

it('cùng thứ tự khối và thao tác cho cùng kết quả, không phụ thuộc cách chia tick', () => {
  const play = (chunkMs: number) => {
    let seed = 42;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const engine = new GameEngine({ nextPiece: createSevenBag(random) });
    for (let turn = 0; turn < 60; turn++) {
      engine.rotateTo((turn % 4) as RotationIndex);
      engine.setHorizontal(turn % 3 === 0 ? 'LEFT' : turn % 3 === 1 ? 'RIGHT' : null);
      engine.setFastDrop(turn % 5 === 0);
      for (let elapsed = 0; elapsed < 1200; elapsed += chunkMs) engine.tick(chunkMs);
      const { board, current } = engine.getState();
      if (current) expect(collides(board, current)).toBe(false);
    }
    return engine.getState();
  };
  expect(play(10)).toEqual(play(1200));
});
