import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GESTURE } from '../../game/config';
import type { WorkerReply } from '../handWorker';
import { HandTracker } from '../tracker';
import type { HandDetectionSnapshot } from '../types';
import examples from './handShapeExamples.json';

/** Thay cho luồng nhận diện: ghi lại những gì được gửi đi, test tự trả lời. */
class FakeWorker {
  static last: FakeWorker;
  onmessage: ((event: { data: WorkerReply }) => void) | null = null;
  onerror: ((event: { message: string }) => void) | null = null;
  readonly sent: object[] = [];
  terminated = false;

  constructor() {
    FakeWorker.last = this;
  }
  postMessage(message: object) {
    this.sent.push(message);
  }
  terminate() {
    this.terminated = true;
  }
  reply(data: WorkerReply) {
    this.onmessage!({ data });
  }
}

const frame = (currentTime: number) =>
  ({ readyState: 4, currentTime, videoWidth: 640, videoHeight: 480 }) as HTMLVideoElement;
const NO_HANDS: WorkerReply = { type: 'HANDS', landmarks: [], handedness: [] };

async function start() {
  const snapshots: HandDetectionSnapshot[] = [];
  const onError = vi.fn();
  const created = HandTracker.create(0.6, (snapshot) => snapshots.push(snapshot), onError);
  FakeWorker.last.reply({ type: 'READY' });
  return { tracker: await created, worker: FakeWorker.last, snapshots, onError };
}

/** Chờ `createImageBitmap` xong để khung hình được gửi đi. */
const settle = () => new Promise((resolve) => setTimeout(resolve));

beforeEach(() => {
  vi.stubGlobal('Worker', FakeWorker);
  vi.stubGlobal('createImageBitmap', async () => ({}));
});
afterEach(() => vi.unstubAllGlobals());

describe('gửi khung hình sang luồng nhận diện', () => {
  it('chờ xong khung trước mới gửi khung sau, và không gửi lại khung cũ', async () => {
    const { tracker, worker, snapshots } = await start();
    const frames = () => worker.sent.filter((message) => 'image' in message).length;
    tracker.process(frame(1));
    tracker.process(frame(2));
    await settle();
    expect(frames()).toBe(1);

    worker.reply(NO_HANDS);
    expect(snapshots).toHaveLength(1);
    tracker.process(frame(1));
    await settle();
    expect(frames()).toBe(1);
    tracker.process(frame(3));
    await settle();
    expect(frames()).toBe(2);
  });

  it('đổi vai thì tay trái của người chơi thành tay di chuyển', async () => {
    const { tracker, worker, snapshots } = await start();
    const fist = examples.find(({ combined }) => combined === 'FIST')!;
    const points = fist.points.map(([x, y]) => ({ x: x!, y: y!, z: 0, visibility: 1 }));
    const leftFist: WorkerReply = {
      type: 'HANDS',
      landmarks: [points],
      handedness: [[{ categoryName: 'Left', displayName: 'Left', score: 0.95, index: 0 }]],
    };
    for (let time = 1; time <= GESTURE.stableFrames; time++) {
      tracker.process(frame(time), true);
      worker.reply(leftFist);
    }
    expect(snapshots.at(-1)).toMatchObject({ leftHand: { detected: false }, rightHand: { gesture: 'FAST_DROP' } });
  });

  it('báo lỗi khi luồng nhận diện hỏng, lúc khởi động cũng như giữa trận', async () => {
    const created = HandTracker.create(0.6, vi.fn(), vi.fn());
    FakeWorker.last.reply({ type: 'ERROR', message: 'không tải được model' });
    await expect(created).rejects.toThrow('không tải được model');
    expect(FakeWorker.last.terminated).toBe(true);

    const { worker, onError } = await start();
    worker.reply({ type: 'ERROR', message: 'mất GPU' });
    expect(onError).toHaveBeenCalledWith('mất GPU');
  });
});
