import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { CameraError, closeCamera, openCamera, type CameraErrorCode } from '../cv/camera';
import { drawHands } from '../cv/overlay';
import { HandTracker } from '../cv/tracker';
import type { HandDetectionSnapshot, LeftGesture, RightGesture } from '../cv/types';

export type TrackingState =
  | { status: 'OFF' | 'STARTING' | 'READY' }
  /** `MODEL` là camera mở được nhưng bộ nhận diện bị lỗi. */
  | { status: 'ERROR'; error: CameraErrorCode | 'MODEL' };

/** Phần kết quả React cần hiển thị; chỉ đổi khi cử chỉ hoặc việc thấy tay thay đổi. */
export interface HandsView {
  leftDetected: boolean;
  rightDetected: boolean;
  left: LeftGesture;
  right: RightGesture;
}

const NO_HANDS: HandsView = { leftDetected: false, rightDetected: false, left: 'NONE', right: 'NONE' };

interface Options {
  enabled: boolean;
  threshold: number;
  showOverlay: boolean;
  /** Tay phải đổi mặt khối, tay trái di chuyển. */
  swapHands?: boolean;
  videoRef: RefObject<HTMLVideoElement>;
  overlayRef: RefObject<HTMLCanvasElement>;
  onSnapshot: (snapshot: HandDetectionSnapshot) => void;
}

/** Mở webcam và nhận diện tay khi `enabled`; tự tắt webcam khi thôi dùng. */
export function useHandTracking(options: Options) {
  const { enabled, threshold, videoRef } = options;
  const [state, setState] = useState<TrackingState>({ status: 'OFF' });
  const [hands, setHands] = useState(NO_HANDS);
  const [attempt, setAttempt] = useState(0);
  const trackerRef = useRef<HandTracker | null>(null);
  // Vòng lặp luôn đọc giá trị mới nhất mà không phải khởi động lại camera.
  const latest = useRef(options);
  latest.current = options;

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let frame = 0;
    let stream: MediaStream | null = null;
    let tracker: HandTracker | null = null;

    const release = () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      if (stream) closeCamera(stream);
      tracker?.close();
      trackerRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      if (latest.current.overlayRef.current) drawHands(latest.current.overlayRef.current, null);
      setHands(NO_HANDS);
    };
    const fail = (error: CameraErrorCode | 'MODEL') => {
      if (cancelled) return;
      release();
      setState({ status: 'ERROR', error });
    };

    const loop = () => {
      const video = videoRef.current;
      try {
        const snapshot = video && tracker ? tracker.process(video, latest.current.swapHands) : null;
        if (snapshot) publish(snapshot);
      } catch (error) {
        console.error(error);
        return fail('MODEL');
      }
      frame = requestAnimationFrame(loop);
    };
    const publish = (snapshot: HandDetectionSnapshot) => {
      const { overlayRef, showOverlay, onSnapshot } = latest.current;
      if (overlayRef.current) drawHands(overlayRef.current, showOverlay ? snapshot : null);
      const view: HandsView = {
        leftDetected: snapshot.leftHand.detected,
        rightDetected: snapshot.rightHand.detected,
        left: snapshot.leftHand.gesture,
        right: snapshot.rightHand.gesture,
      };
      setHands((old) =>
        (Object.keys(view) as (keyof HandsView)[]).every((key) => old[key] === view[key]) ? old : view,
      );
      onSnapshot(snapshot);
    };

    const run = async () => {
      setState({ status: 'STARTING' });
      try {
        stream = await openCamera();
      } catch (error) {
        return fail(error instanceof CameraError ? error.code : 'UNKNOWN');
      }
      if (cancelled) return closeCamera(stream);
      stream.getVideoTracks()[0]?.addEventListener('ended', () => fail('DISCONNECTED'));
      const video = videoRef.current;
      if (!video) return fail('UNKNOWN');
      video.srcObject = stream;
      try {
        const [created] = await Promise.all([HandTracker.create(latest.current.threshold), video.play()]);
        if (cancelled) return created.close();
        tracker = created;
      } catch (error) {
        if (!cancelled) console.error(error);
        return fail('MODEL');
      }
      trackerRef.current = tracker;
      setState({ status: 'READY' });
      frame = requestAnimationFrame(loop);
    };
    void run();

    return () => {
      if (!cancelled) release();
      setState({ status: 'OFF' });
    };
  }, [enabled, attempt, videoRef]);

  useEffect(() => void trackerRef.current?.setThreshold(threshold), [threshold, state]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  return { tracking: state, hands, retry };
}
