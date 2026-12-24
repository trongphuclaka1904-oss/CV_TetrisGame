import { expect, it } from 'vitest';
import { MEASURE_STEPS, MeasureSession, PREPARE_MS, RECORD_MS, toCsv } from '../measure';
import { createMockSnapshot, type MockHands } from '../mock';

const FRAME = 50;
const STEP_MS = PREPARE_MS + RECORD_MS;

/** Chạy hết phiên đo; `pose` cho biết hai tay làm gì ở mỗi bước và thời điểm. */
function run(pose: (stepIndex: number, elapsedInStep: number) => MockHands) {
  const session = new MeasureSession('Sáng đều');
  const phases: string[] = [];
  for (let now = 0; ; now += FRAME) {
    const index = Math.floor(now / STEP_MS);
    const progress = session.update(createMockSnapshot(pose(index, now % STEP_MS), { timestamp: now }));
    if (!progress) return { results: session.results, phases, duration: now };
    phases.push(`${progress.stepIndex}:${progress.phase}`);
  }
}

const correctPose = (index: number): MockHands => {
  const step = MEASURE_STEPS[index];
  return {
    left: step?.side === 'left' ? step.gesture : null,
    right: step?.side === 'right' ? step.gesture : null,
  } as MockHands;
};

it('đo đủ mọi cử chỉ theo thứ tự và chỉ tính lúc ghi', () => {
  const { results, phases, duration } = run((index, elapsed) =>
    elapsed < PREPARE_MS ? { left: null, right: null } : correctPose(index),
  );
  expect(results.map(({ side, gesture }) => ({ side, gesture }))).toEqual(MEASURE_STEPS);
  expect(duration).toBe(STEP_MS * MEASURE_STEPS.length);
  expect(new Set(phases).size).toBe(MEASURE_STEPS.length * 2);
  for (const result of results) {
    expect(result).toMatchObject({ frames: 80, detectedFrames: 80, correctFrames: 80, latencyMs: 20 });
    expect(result.fps).toBeCloseTo(20);
  }
});

it('tính riêng tỷ lệ thấy tay và tỷ lệ đúng cử chỉ', () => {
  const { results } = run((index, elapsed) => {
    const recorded = elapsed - PREPARE_MS;
    if (index !== 1) return correctPose(index);
    if (recorded < RECORD_MS / 4) return { left: null, right: null };
    return { left: recorded < RECORD_MS / 2 ? 'ROTATE_2' : 'ROTATE_1', right: null };
  });
  expect(results[1]).toMatchObject({ frames: 80, detectedFrames: 60, correctFrames: 40 });
});

it('xuất CSV', () => {
  const [first] = run(correctPose).results;
  const csv = toCsv([{ ...first!, condition: 'Nền "rối", tối' }]);
  expect(csv.startsWith('\uFEFFdieu_kien,')).toBe(true);
  expect(csv).toContain('"Nền ""rối"", tối",trai,ROTATE_0,80,100.0,100.0,20.0,20.0\r\n');
});
