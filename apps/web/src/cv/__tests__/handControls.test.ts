import { describe, expect, it } from 'vitest';
import { GESTURE } from '../../game/config';
import { GameEngine } from '../../game/engine';
import { GestureStabilizer } from '../classifier';
import { HandControls } from '../handControls';
import { createMockSnapshot, type MockHands } from '../mock';
import type { RightGesture } from '../types';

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
  const open = { left: 'ROTATE_0', right: 'STOP' } as const;

  it('bỏ qua cử chỉ đang giữ cho đến khi mở tay, hai tay tính riêng', () => {
    const { hold, state } = setup();
    hold({ left: 'ROTATE_2', right: 'FAST_DROP' }, 2000);
    expect(state()).toMatchObject({ status: 'FALLING_NORMAL', current: { rotation: 0 } });
    hold({ left: 'ROTATE_2', right: 'STOP' }, FRAME);
    hold({ left: 'ROTATE_2', right: 'FAST_DROP' }, FRAME);
    expect(state()).toMatchObject({ status: 'FAST_DROP', current: { rotation: 0 } });
    hold({ left: 'ROTATE_0', right: 'FAST_DROP' }, FRAME);
    hold({ left: 'ROTATE_2', right: 'FAST_DROP' }, FRAME);
    expect(state()).toMatchObject({ status: 'FAST_DROP', current: { rotation: 2 } });
  });

  it('khối mới rơi bình thường dù vẫn nắm tay từ khối trước', () => {
    const { controls, engine, hold, state } = setup();
    hold(open, FRAME);
    hold({ left: 'ROTATE_1', right: 'FAST_DROP' }, FRAME);
    expect(state()).toMatchObject({ status: 'FAST_DROP', current: { rotation: 1 } });
    engine.hardDrop();
    hold({ left: 'ROTATE_1', right: 'FAST_DROP' }, 3000);
    expect(state()).toMatchObject({ status: 'FALLING_NORMAL', current: { rotation: 0 } });
    expect(controls.locks).toEqual({ left: true, right: true });
  });

  it('mất dấu tay hoặc cử chỉ không rõ không mở khóa', () => {
    const { controls, hold } = setup();
    hold({ left: 'NONE', right: null }, 500);
    hold({ left: null, right: 'LEFT' }, 500);
    expect(controls.locks).toEqual({ left: true, right: true });
  });

  it('tay đang mở sẵn khi khối mới xuất hiện thì ra lệnh được ngay', () => {
    const { controls, engine, hold, state } = setup();
    hold(open, FRAME);
    engine.hardDrop();
    hold(open, FRAME);
    expect(controls.locks).toEqual({ left: false, right: false });
    hold({ left: 'ROTATE_0', right: 'RIGHT' }, FRAME);
    expect(state().status).toBe('MOVING_RIGHT');
  });

  it('mở tay phải thì dừng đi ngang', () => {
    const { hold, state } = setup();
    hold(open, FRAME);
    hold({ left: 'ROTATE_0', right: 'LEFT' }, FRAME);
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
    hold({ left: 'ROTATE_0', right: 'NONE' }, 550);
    expect(state().current!.rotation).toBe(3);
    hold({ left: 'ROTATE_0', right: 'NONE' }, 2 * FRAME);
    expect(state().current!.rotation).toBe(0);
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
