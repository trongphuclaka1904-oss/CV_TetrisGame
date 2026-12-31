import { describe, expect, it } from 'vitest';
import { MEASURE_STEPS } from '../measure';
import { createMockSnapshot, type MockHands } from '../mock';
import { HOLD_MS, PRAISE_MS, PracticeSession } from '../practice';

const NOTHING: MockHands = { left: 'NONE', right: 'NONE' };

/** Giữ một tư thế từ `from` trong `duration` ms, 50 ms một khung hình. Trả về kết quả cuối. */
function hold(session: PracticeSession, hands: MockHands, from: number, duration: number) {
  let progress = session.update(createMockSnapshot(hands, { timestamp: from }));
  for (let t = 50; t <= duration; t += 50) progress = session.update(createMockSnapshot(hands, { timestamp: from + t }));
  return progress;
}

describe('luyện cử chỉ', () => {
  it('đi qua đủ 7 cử chỉ rồi kết thúc', () => {
    const session = new PracticeSession();
    let now = 0;
    MEASURE_STEPS.forEach((step, stepIndex) => {
      const hands = { ...NOTHING, [step.side]: step.gesture } as MockHands;
      expect(hold(session, hands, now, HOLD_MS)).toMatchObject({ stepIndex, praising: true, held: 1 });
      now += HOLD_MS + PRAISE_MS;
    });
    expect(session.update(createMockSnapshot(NOTHING, { timestamp: now }))).toBeNull();
  });

  it('buông tay giữa chừng thì phải giữ lại từ đầu', () => {
    const session = new PracticeSession();
    const right = { left: 'ROTATE_1', right: null } as const;
    expect(hold(session, right, 0, HOLD_MS / 2)?.held).toBeCloseTo(0.5, 1);
    expect(hold(session, NOTHING, 500, 50)?.held).toBe(0);
    expect(hold(session, right, 600, HOLD_MS - 100)?.praising).toBe(false);
  });

  it('đúng dáng nhưng nhầm tay thì không tính', () => {
    const session = new PracticeSession([{ side: 'right', gesture: 'FAST_DROP' }]);
    expect(hold(session, { left: 'ROTATE_1', right: 'NONE' }, 0, 2000)?.held).toBe(0);
  });

  it('đã làm đúng thì hạ tay ngay cũng không mất', () => {
    const session = new PracticeSession();
    hold(session, { left: 'ROTATE_1', right: null }, 0, HOLD_MS);
    expect(hold(session, NOTHING, HOLD_MS + 50, 100)).toMatchObject({ stepIndex: 0, praising: true });
  });

  it('lâu chưa được thì gợi ý thêm và cho bỏ qua', () => {
    const session = new PracticeSession();
    expect(hold(session, NOTHING, 0, 7000)?.stuck).toBe(false);
    expect(hold(session, NOTHING, 7000, 1500)?.stuck).toBe(true);
    session.skip();
    expect(hold(session, NOTHING, 9000, 0)).toMatchObject({ stepIndex: 1, stuck: false });
  });
});
