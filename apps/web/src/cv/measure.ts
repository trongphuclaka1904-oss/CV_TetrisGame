import type { HandDetectionSnapshot, LeftGesture, RightGesture } from './types';

export type HandSide = 'left' | 'right';

export interface MeasureStep {
  side: HandSide;
  gesture: Exclude<LeftGesture | RightGesture, 'NONE'>;
}

export interface Measurement extends MeasureStep {
  condition: string;
  frames: number;
  /** Số frame thấy đúng bàn tay cần đo. */
  detectedFrames: number;
  /** Số frame ra đúng cử chỉ, tính trên cử chỉ đã ổn định như trong game. */
  correctFrames: number;
  fps: number;
  latencyMs: number;
}

export interface MeasureProgress {
  stepIndex: number;
  phase: 'PREPARE' | 'RECORD';
  remainingMs: number;
}

export const MEASURE_STEPS: readonly MeasureStep[] = [
  { side: 'left', gesture: 'ROTATE_0' },
  { side: 'left', gesture: 'ROTATE_1' },
  { side: 'left', gesture: 'ROTATE_2' },
  { side: 'left', gesture: 'ROTATE_3' },
  { side: 'right', gesture: 'LEFT' },
  { side: 'right', gesture: 'RIGHT' },
  { side: 'right', gesture: 'FAST_DROP' },
  { side: 'right', gesture: 'STOP' },
];

/** Thời gian để đổi tay, sau đó mới bắt đầu tính. */
export const PREPARE_MS = 3000;
export const RECORD_MS = 4000;

/** Lần lượt đo từng cử chỉ. Mỗi snapshot được đưa vào `update` cho đến khi trả về `null`. */
export class MeasureSession {
  readonly results: Measurement[] = [];
  private stepStartedAt: number | null = null;
  private recorded: HandDetectionSnapshot[] = [];

  constructor(private readonly condition: string) {}

  update(snapshot: HandDetectionSnapshot): MeasureProgress | null {
    const stepIndex = this.results.length;
    const step = MEASURE_STEPS[stepIndex];
    if (!step) return null;

    this.stepStartedAt ??= snapshot.timestamp;
    const elapsed = snapshot.timestamp - this.stepStartedAt;
    if (elapsed < PREPARE_MS) {
      return { stepIndex, phase: 'PREPARE', remainingMs: PREPARE_MS - elapsed };
    }
    if (elapsed < PREPARE_MS + RECORD_MS) {
      this.recorded.push(snapshot);
      return { stepIndex, phase: 'RECORD', remainingMs: PREPARE_MS + RECORD_MS - elapsed };
    }

    this.results.push(this.summarize(step));
    this.recorded = [];
    this.stepStartedAt = null;
    return this.update(snapshot);
  }

  private summarize(step: MeasureStep): Measurement {
    const frames = this.recorded.length;
    const hands = this.recorded.map((s) => (step.side === 'left' ? s.leftHand : s.rightHand));
    const span = frames > 1 ? this.recorded[frames - 1]!.timestamp - this.recorded[0]!.timestamp : 0;
    return {
      ...step,
      condition: this.condition,
      frames,
      detectedFrames: hands.filter((hand) => hand.detected).length,
      correctFrames: hands.filter((hand) => hand.gesture === step.gesture).length,
      fps: span > 0 ? ((frames - 1) * 1000) / span : 0,
      latencyMs: frames ? this.recorded.reduce((sum, s) => sum + s.latencyMs, 0) / frames : 0,
    };
  }
}

export function percent(part: number, total: number): number {
  return total ? (part / total) * 100 : 0;
}

/** CSV mở được bằng Excel: có BOM để không lỗi tiếng Việt. */
export function toCsv(measurements: readonly Measurement[]): string {
  const header = 'dieu_kien,tay,cu_chi,so_frame,ty_le_thay_tay,ty_le_dung,fps,do_tre_ms';
  const rows = measurements.map((m) =>
    [
      `"${m.condition.replaceAll('"', '""')}"`,
      m.side === 'left' ? 'trai' : 'phai',
      m.gesture,
      m.frames,
      percent(m.detectedFrames, m.frames).toFixed(1),
      percent(m.correctFrames, m.frames).toFixed(1),
      m.fps.toFixed(1),
      m.latencyMs.toFixed(1),
    ].join(','),
  );
  return `\uFEFF${[header, ...rows].join('\r\n')}\r\n`;
}
