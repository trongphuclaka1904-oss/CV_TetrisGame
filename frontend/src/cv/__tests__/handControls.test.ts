import { describe, expect, it } from 'vitest';
import { GESTURE } from '../../game/config';
import { GameEngine } from '../../game/engine';
import { GestureStabilizer } from '../classifier';
import { HandControls } from '../handControls';
import { createMockSnapshot, type MockHands } from '../mock';
import type { LeftGesture, RightGesture } from '../types';

const FRAME = 50;

function setup() {
  const engine = new GameEngine({ nextPiece: () => 'T' });
  const controls = new HandControls();
  let now = 0;
  /** Giữ hai tay như `hands` trong `ms`; chỉ gửi lệnh, không cho khối rơi. */
  const hold = (hands: MockHands, ms: number) => {
    let countdown: number | null = null;
    for (const end = now + ms; now < end; now += FRAME) {
      countdown = controls.update(engine, createMockSnapshot(hands, { timestamp: now }));
    }
    return countdown;
  };
  const state = () => engine.getState();
  return { controls, engine, hold, state };
}

describe('điều khiển bằng hai tay', () => {
  const open = { left: 'NONE', right: 'STOP' } as const;
  const right = (gesture: RightGesture) => ({ left: 'NONE', right: gesture }) as const;
  /** Vừa rơi nhanh một khối và vẫn đang nắm tay khi khối mới xuất hiện. */
  function fistAcrossPieces() {
    const game = setup();
    game.hold(open, FRAME);
    game.hold(right('FAST_DROP'), FRAME);
    expect(game.state().status).toBe('FAST_DROP');
    game.engine.hardDrop();
    game.hold(right('FAST_DROP'), FRAME);
    return game;
  }

  it('vẫn nắm tay từ khối trước thì khối mới rơi bình thường, tay trái vẫn dùng được', () => {
    const { controls, hold, state } = fistAcrossPieces();
    hold({ left: 'ROTATE_2', right: 'FAST_DROP' }, 3000);
    expect(state()).toMatchObject({ status: 'FALLING_NORMAL', current: { rotation: 2 } });
    expect(controls.fistIgnored).toBe(true);
  });

  it('từ nắm tay chuyển sang chỉ hướng thì đi ngang ngay, rồi nắm lại thì rơi nhanh', () => {
    const { controls, hold, state } = fistAcrossPieces();
    hold(right('LEFT'), FRAME);
    expect(state().status).toBe('MOVING_LEFT');
    expect(controls.fistIgnored).toBe(false);
    hold(right('FAST_DROP'), FRAME);
    expect(state().status).toBe('FAST_DROP');
  });

  it('nới tay đủ lâu rồi nắm lại thì rơi nhanh, mất dấu chốc lát thì không', () => {
    const { hold, state } = fistAcrossPieces();
    hold(right('NONE'), 150);
    hold(right('FAST_DROP'), 500);
    expect(state().status).toBe('FALLING_NORMAL');
    hold({ left: 'NONE', right: null }, 250);
    hold(right('FAST_DROP'), FRAME);
    expect(state().status).toBe('FAST_DROP');
  });

  it('mất dấu nắm tay đúng lúc khối mới xuất hiện thì khối vẫn không rơi nhanh', () => {
    const { engine, hold, state } = setup();
    hold(open, FRAME);
    hold(right('FAST_DROP'), FRAME);
    hold(right('NONE'), FRAME);
    engine.hardDrop();
    hold(right('NONE'), FRAME);
    hold(right('FAST_DROP'), 1000);
    expect(state().status).toBe('FALLING_NORMAL');
  });

  it('không nắm tay lúc khối mới xuất hiện thì nắm là rơi nhanh ngay', () => {
    const { engine, hold, state } = setup();
    hold(open, FRAME);
    engine.hardDrop();
    hold(right('NONE'), FRAME);
    hold(right('FAST_DROP'), FRAME);
    expect(state().status).toBe('FAST_DROP');
  });

  it('vẫn chỉ hướng cũ thì khối mới chờ 400 ms rồi đi tiếp, đổi hướng thì đi ngay', () => {
    const { engine, hold, state } = setup();
    hold(open, FRAME);
    hold(right('RIGHT'), 200);
    engine.hardDrop();
    const start = state().current!.col;
    hold(right('RIGHT'), 400);
    expect(state()).toMatchObject({ status: 'FALLING_NORMAL', current: { col: start } });
    hold(right('RIGHT'), FRAME);
    expect(state()).toMatchObject({ status: 'MOVING_RIGHT', current: { col: start + 1 } });
    engine.hardDrop();
    hold(right('RIGHT'), FRAME);
    hold(right('LEFT'), FRAME);
    expect(state().status).toBe('MOVING_LEFT');
  });

  it('mở tay phải thì dừng đi ngang', () => {
    const { hold, state } = setup();
    hold(open, FRAME);
    hold({ left: 'NONE', right: 'LEFT' }, FRAME);
    expect(state().status).toBe('MOVING_LEFT');
    hold(open, FRAME);
    expect(state().status).toBe('FALLING_NORMAL');
  });

  it('hai lần đổi hướng cách nhau ít nhất 600 ms, giữ nguyên thì không lật', () => {
    const { hold, state } = setup();
    hold(open, FRAME);
    hold({ left: 'ROTATE_1', right: 'NONE' }, 3000);
    expect(state().current!.rotation).toBe(1);
    hold({ left: 'ROTATE_3', right: 'NONE' }, FRAME);
    expect(state().current!.rotation).toBe(3);
    hold({ left: 'ROTATE_2', right: 'NONE' }, 550);
    expect(state().current!.rotation).toBe(3);
    hold({ left: 'ROTATE_2', right: 'NONE' }, 2 * FRAME);
    expect(state().current!.rotation).toBe(2);
  });
});

describe('đổi chỗ mặt đang rơi với mặt trong ô', () => {
  const left = (gesture: LeftGesture) => ({ left: gesture, right: 'NONE' }) as const;
  /** Trận vừa bắt đầu, kèm hàm đọc mặt đang rơi và ba ô. */
  function started() {
    const game = setup();
    game.hold(left('NONE'), FRAME);
    return { ...game, faces: () => [game.state().current!.rotation, ...game.controls.slots] };
  }

  it('mặt cũ thế vào ô vừa chọn, giữ nguyên thì không lật lại', () => {
    const { hold, faces } = started();
    expect(faces()).toEqual([0, 1, 2, 3]);
    hold(left('ROTATE_2'), 3000);
    expect(faces()).toEqual([2, 1, 0, 3]);
    hold(left('ROTATE_1'), 1000);
    expect(faces()).toEqual([1, 2, 0, 3]);
    hold(left('ROTATE_2'), 1000);
    expect(faces()).toEqual([0, 2, 1, 3]);
  });

  it('hạ tay rồi giơ lại cùng số ngón thì đổi về, mất dấu chốc lát thì không', () => {
    const { hold, faces } = started();
    hold(left('ROTATE_1'), 1000);
    hold(left('NONE'), 300);
    hold(left('ROTATE_1'), 1000);
    expect(faces()).toEqual([1, 0, 2, 3]);
    hold(left('NONE'), 600);
    hold(left('ROTATE_1'), 1000);
    expect(faces()).toEqual([0, 1, 2, 3]);
  });

  it('khối mới có ba ô ban đầu và đổi được ngay khi đổi số ngón', () => {
    const { engine, hold, faces } = started();
    hold(left('ROTATE_3'), 1000);
    engine.hardDrop();
    hold(left('ROTATE_3'), 1000);
    expect(faces()).toEqual([0, 1, 2, 3]);
    hold(left('ROTATE_1'), FRAME);
    expect(faces()).toEqual([1, 0, 2, 3]);
  });

  it('khối trước bị vướng nên chưa đổi thì cũng không áp dụng sang khối mới', () => {
    const { engine, hold, faces } = started();
    const rotateTo = engine.rotateTo.bind(engine);
    engine.rotateTo = () => false;
    hold(left('ROTATE_1'), 1000);
    engine.rotateTo = rotateTo;
    engine.hardDrop();
    hold(left('ROTATE_1'), 1000);
    expect(faces()).toEqual([0, 1, 2, 3]);
  });

  it('đưa tay trở lại sau khi mất tay không làm khối lật', () => {
    const { hold, state, faces } = started();
    hold(left('ROTATE_1'), 1000);
    hold({ left: null, right: null }, 2000);
    expect(state().status).toBe('PAUSED_HANDS_OUT');
    hold(left('ROTATE_1'), 4000);
    expect(state().status).toBe('FALLING_NORMAL');
    expect(faces()).toEqual([1, 0, 2, 3]);
  });

  it('bị vướng thì các ô giữ nguyên', () => {
    const { engine, hold, faces } = started();
    engine.rotateTo = () => false;
    hold(left('ROTATE_1'), 1000);
    expect(faces()).toEqual([0, 1, 2, 3]);
  });

  it('xoay bằng bàn phím thì các ô vẫn khớp', () => {
    const { engine, hold, faces } = started();
    engine.rotateNext();
    hold(left('NONE'), FRAME);
    expect(faces()).toEqual([1, 0, 2, 3]);
  });
});

describe('đi ngang bằng tay', () => {
  /** Giơ tay sang trái trong `heldMs` ở 30 FPS, trả về số ô khối đã đi. */
  const cellsMoved = (heldMs: number) => {
    const engine = new GameEngine({ nextPiece: () => 'O' });
    const controls = new HandControls();
    const stabilizer = new GestureStabilizer<RightGesture>('NONE', GESTURE.stableFrames, GESTURE.releaseFrames);
    const start = engine.getState().current!.col;
    const frame = 1000 / 30;
    controls.update(engine, createMockSnapshot({ left: 'NONE', right: 'STOP' }));
    for (let now = 0; now < heldMs + 700; now += frame) {
      const right = stabilizer.update(now < heldMs ? 'LEFT' : 'NONE');
      controls.update(engine, createMockSnapshot({ left: 'NONE', right }, { timestamp: now }));
      engine.tick(frame);
    }
    return start - engine.getState().current!.col;
  };

  it.each([
    [150, 0],
    [250, 1],
    [450, 1],
    [650, 2],
    [950, 3],
  ])('giữ %i ms thì đi %i ô', (heldMs, cells) => expect(cellsMoved(heldMs)).toBe(cells));
});

describe('mất cả hai tay', () => {
  const none = { left: null, right: null };
  const both = { left: 'NONE', right: 'NONE' } as const;

  it('tạm dừng sau 800 ms, mất ngắn hơn thì không', () => {
    const { hold, state } = setup();
    hold(none, 800);
    expect(state().status).toBe('FALLING_NORMAL');
    hold({ left: 'NONE', right: null }, FRAME);
    hold(none, 800);
    expect(state().status).toBe('FALLING_NORMAL');
    hold(none, FRAME);
    expect(state().status).toBe('PAUSED_HANDS_OUT');
  });

  it('thấy lại đủ hai tay thì đếm ngược 2 giây rồi chơi tiếp', () => {
    const { hold, state } = setup();
    hold(none, 1000);
    expect(hold({ left: 'NONE', right: null }, 3000)).toBeNull();
    expect(state().status).toBe('PAUSED_HANDS_OUT');
    expect(hold(both, 1000)).toBe(1050);
    hold(both, 1100);
    expect(state().status).toBe('FALLING_NORMAL');
  });

  it('mất tay lúc đếm ngược: chớp nhoáng thì đếm tiếp, lâu thì đếm lại', () => {
    const { hold, state } = setup();
    hold(none, 1000);
    hold(both, 1000);
    expect(hold(none, 200)).toBe(850);
    expect(hold(none, 200)).toBeNull();
    expect(hold(both, FRAME)).toBe(2000);
    expect(state().status).toBe('PAUSED_HANDS_OUT');
  });

  it('không tự chơi tiếp khi người chơi chủ động tạm dừng', () => {
    const { engine, hold, state } = setup();
    engine.pause('PAUSED');
    expect(hold(both, 5000)).toBeNull();
    expect(state().status).toBe('PAUSED');
  });

  it('bấm Tiếp tục khi chưa có tay thì có thêm 800 ms trước khi dừng lại', () => {
    const { engine, hold, state } = setup();
    hold(none, 1000);
    engine.resume();
    hold(none, 800);
    expect(state().status).toBe('FALLING_NORMAL');
    hold(none, FRAME);
    expect(state().status).toBe('PAUSED_HANDS_OUT');
  });
});
