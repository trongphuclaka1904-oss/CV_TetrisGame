import { useRef, useState } from 'react';
import { CAMERA_ERROR_TEXT } from '../components/play/CameraGate';
import { CameraView } from '../components/play/CameraView';
import { GESTURE_TEXT, LEFT_ROWS, RIGHT_ROWS, handName } from '../components/play/gestures';
import { HandIcon } from '../components/play/HandIcon';
import { MEASURE_STEPS } from '../cv/measure';
import { PracticeSession, type PracticeProgress } from '../cv/practice';
import type { LeftGesture, RightGesture } from '../cv/types';
import { useHandTracking } from '../hooks/useHandTracking';
import { usePlaySettings } from '../hooks/usePlaySettings';
import '../styles/play.css';
import '../styles/practice.css';

const ROWS = [...LEFT_ROWS, ...RIGHT_ROWS];

const TIPS: Partial<Record<LeftGesture | RightGesture, string>> = {
  ROTATE_1: 'Giơ thẳng ngón trỏ, gập ba ngón còn lại. Ngón cái để sao cũng được.',
  ROTATE_2: 'Giơ ngón trỏ và ngón giữa, gập hẳn ngón áp út và ngón út.',
  ROTATE_3: 'Giơ ngón trỏ, giữa và áp út, gập ngón út xuống lòng bàn tay.',
  LEFT: 'Chỉ giơ ngón trỏ rồi nghiêng cả bàn tay sang trái khoảng 45 độ.',
  RIGHT: 'Chỉ giơ ngón trỏ rồi nghiêng cả bàn tay sang phải khoảng 45 độ.',
  FAST_DROP: 'Nắm cả bàn tay lại, lòng bàn tay hướng về camera.',
  STOP: 'Mở cả bàn tay, xòe đủ năm ngón, lòng bàn tay hướng về camera.',
};

const START: PracticeProgress = { stepIndex: 0, held: 0, praising: false, stuck: false };

/** Trang luyện cử chỉ cho người mới: làm đúng từng dáng tay rồi mới vào trận. */
export function PracticePage() {
  const settings = usePlaySettings();
  const swapHands = settings?.swapHands ?? false;
  const [cameraOn, setCameraOn] = useState(false);
  /** `null` là đã luyện xong. */
  const [progress, setProgress] = useState<PracticeProgress | null>(START);
  const [skipped, setSkipped] = useState<readonly number[]>([]);
  const sessionRef = useRef(new PracticeSession());
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);

  const { tracking, hands, retry } = useHandTracking({
    enabled: cameraOn,
    threshold: settings?.gestureSensitivity ?? 0.6,
    showOverlay: true,
    swapHands,
    videoRef,
    overlayRef,
    onSnapshot: (snapshot) => {
      const next = sessionRef.current.update(snapshot);
      setProgress((old) =>
        old && next && (Object.keys(next) as (keyof PracticeProgress)[]).every((key) => old[key] === next[key])
          ? old
          : next,
      );
    },
  });
  const ready = tracking.status === 'READY';

  const restart = () => {
    sessionRef.current = new PracticeSession();
    setProgress(START);
    setSkipped([]);
  };

  const skip = (stepIndex: number) => {
    sessionRef.current.skip();
    setSkipped([...skipped, stepIndex]);
  };

  const step = progress && MEASURE_STEPS[progress.stepIndex]!;
  const row = step && ROWS.find(({ gesture }) => gesture === step.gesture)!;
  const isLeftHand = (side: 'left' | 'right') => (side === 'left') !== swapHands;

  const feedback = () => {
    if (!step || !progress) return '';
    if (tracking.status === 'STARTING') return 'Đang mở camera…';
    if (!ready) return 'Bật camera để bắt đầu.';
    if (progress.praising) return 'Đúng rồi!';
    if (progress.held > 0) return 'Đúng rồi, giữ nguyên tay…';
    const hand = handName(step.side, swapHands).toLowerCase();
    const detected = step.side === 'left' ? hands.leftDetected : hands.rightDetected;
    if (!detected) return `Chưa thấy ${hand} trong khung hình.`;
    const seen = step.side === 'left' ? hands.left : hands.right;
    return seen === 'NONE' ? `Đã thấy ${hand}, chưa rõ cử chỉ.` : `Máy đang thấy: ${GESTURE_TEXT[seen][0].toLowerCase()}.`;
  };

  return (
    <div className="play-page">
      <header className="play-heading">
        <div>
          <h1>Luyện cử chỉ</h1>
          <p>Làm đúng 7 cử chỉ, mỗi cử chỉ giữ khoảng một giây.</p>
        </div>
        <div className="play-actions">
          {tracking.status === 'ERROR' ? (
            <button type="button" className="primary" onClick={retry}>
              Thử lại
            </button>
          ) : (
            <button type="button" className={cameraOn ? undefined : 'primary'} onClick={() => setCameraOn(!cameraOn)}>
              {cameraOn ? 'Tắt camera' : 'Bật camera'}
            </button>
          )}
          <a href="/play/">Vào chơi</a>
        </div>
      </header>

      <div className="play-layout">
        <section className="play-panel practice-view" aria-label="Khung luyện tập">
          <CameraView videoRef={videoRef} overlayRef={overlayRef} tracking={tracking} />
          {tracking.status === 'ERROR' && (
            <p className="practice-note" role="alert">
              {CAMERA_ERROR_TEXT[tracking.error]}
            </p>
          )}
          {step && row ? (
            <div className={progress.praising ? 'practice-step passed' : 'practice-step'}>
              <HandIcon pose={row.pose} tilt={row.tilt} mirrored={isLeftHand(step.side)} />
              <div>
                <h2>
                  {handName(step.side, swapHands)}: {GESTURE_TEXT[step.gesture][0].toLowerCase()}
                </h2>
                <p>{TIPS[step.gesture]}</p>
                <div
                  className="practice-bar"
                  role="progressbar"
                  aria-label="Thời gian giữ tay"
                  aria-valuenow={Math.round(progress.held * 100)}
                >
                  <i style={{ width: `${progress.held * 100}%` }} />
                </div>
                <p className="practice-feedback" role="status">
                  {feedback()}
                </p>
                {progress.stuck && (
                  <p>
                    Thử đưa tay gần camera hơn, ngang tầm ngực và ở chỗ đủ sáng.{' '}
                    <button type="button" className="practice-skip" onClick={() => skip(progress.stepIndex)}>
                      Bỏ qua cử chỉ này
                    </button>
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className={skipped.length ? 'practice-step' : 'practice-step passed'} role="status">
              <div>
                <h2>{skipped.length ? `Còn ${skipped.length} cử chỉ chưa làm được` : 'Bạn đã sẵn sàng!'}</h2>
                <p>
                  {skipped.length
                    ? 'Bạn có thể luyện lại cho quen tay, hoặc chơi bằng bàn phím.'
                    : 'Trong trận, hai tay làm việc cùng lúc: một tay đổi mặt khối, tay kia di chuyển.'}
                </p>
                <div className="play-actions">
                  <a className="primary" href="/play/">
                    Vào chơi
                  </a>
                  <button type="button" onClick={restart}>
                    Luyện lại
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="play-panel hand-column practice-list" aria-label="Các cử chỉ">
          <h2>Các cử chỉ</h2>
          <ol>
            {MEASURE_STEPS.map(({ side, gesture }, index) => {
              const { pose, tilt } = ROWS.find((item) => item.gesture === gesture)!;
              const done = (!progress || index < progress.stepIndex) && !skipped.includes(index);
              return (
                <li key={gesture} className={index === progress?.stepIndex ? 'active' : undefined}>
                  <HandIcon pose={pose} tilt={tilt} mirrored={isLeftHand(side)} />
                  <span>
                    {handName(side, swapHands)}: {GESTURE_TEXT[gesture][1].toLowerCase()}
                  </span>
                  {done && (
                    <b role="img" aria-label="đã làm được">
                      ✓
                    </b>
                  )}
                </li>
              );
            })}
          </ol>
          <p className="hand-hint">Hình ảnh chỉ được xử lý trên máy bạn, không gửi đi đâu.</p>
        </section>
      </div>
    </div>
  );
}
