import { useEffect, useRef, useState } from 'react';
import { CAMERA_ERROR_TEXT } from '../components/play/CameraGate';
import { CameraView } from '../components/play/CameraView';
import { GESTURE_TEXT, handName } from '../components/play/gestures';
import {
  MEASURE_STEPS,
  MeasureSession,
  PREPARE_MS,
  percent,
  toCsv,
  type HandSide,
  type MeasureProgress,
  type Measurement,
} from '../cv/measure';
import { shapeByRules, shapeProbabilities, type HandShape } from '../cv/handShape';
import type { HandDetectionSnapshot, Point3D } from '../cv/types';
import { useHandTracking } from '../hooks/useHandTracking';
import { usePlaySettings } from '../hooks/usePlaySettings';
import '../styles/play.css';
import '../styles/lab.css';

const SHAPE_TEXT: Record<HandShape, string> = {
  ONE: 'Một ngón',
  TWO: 'Hai ngón',
  THREE: 'Ba ngón',
  FIST: 'Nắm tay',
  OPEN: 'Mở bàn tay',
  OTHER: 'Không ra hiệu',
};
const CONDITIONS = ['Sáng đều', 'Ngược sáng', 'Nền phức tạp'];

/** Số liệu đổi liên tục nên chỉ cập nhật màn hình khoảng 5 lần mỗi giây. */
const REFRESH_MS = 200;
/** Đổi tên khóa khi bộ cử chỉ thay đổi, để không trộn với kết quả đo cũ. */
const STORAGE_KEY = 'tetric-ai-lab-measurements-v2';

function loadMeasurements(): Measurement[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Measurement[];
    // Bỏ kết quả của cử chỉ không còn dùng.
    return saved.filter(({ gesture }) => gesture in GESTURE_TEXT);
  } catch {
    return [];
  }
}

function downloadCsv(measurements: readonly Measurement[]): void {
  const url = URL.createObjectURL(new Blob([toCsv(measurements)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'do-nhan-dien-tay.csv';
  link.click();
  URL.revokeObjectURL(url);
}

/** Đặt hai cách nhận dáng tay cạnh nhau, để thấy lúc nào mô hình sửa sai cho luật. */
function ShapeOpinions({ landmarks, aspect }: { landmarks: readonly Point3D[]; aspect: number }) {
  const chance = Object.entries(shapeProbabilities(landmarks, aspect)) as [HandShape, number][];
  const [shape, probability] = chance.reduce((best, item) => (item[1] > best[1] ? item : best));
  return (
    <>
      <p>Theo luật: {SHAPE_TEXT[shapeByRules(landmarks, aspect)]}</p>
      <p>
        Theo mô hình: {SHAPE_TEXT[shape]} ({(probability * 100).toFixed(0)}%)
      </p>
    </>
  );
}

interface HandCardProps {
  side: HandSide;
  snapshot: HandDetectionSnapshot | null;
  /** Rộng/cao của khung hình. */
  aspect: number;
}

function HandCard({ side, snapshot, aspect }: HandCardProps) {
  const hand = side === 'left' ? snapshot?.leftHand : snapshot?.rightHand;
  const [pose, command] = GESTURE_TEXT[hand?.gesture ?? 'NONE'];
  return (
    <div className={`lab-card lab-hand ${side}`}>
      <h2>{handName(side)}</h2>
      {hand?.detected ? (
        <>
          <p className="lab-gesture">{pose}</p>
          <p>Lệnh trong game: {command}</p>
          <ShapeOpinions landmarks={hand.landmarks} aspect={aspect} />
          <p>
            Điểm mốc: {hand.landmarks.length} · Độ tin cậy: {hand.confidence.toFixed(2)}
          </p>
        </>
      ) : (
        <p>Chưa thấy tay</p>
      )}
    </div>
  );
}

export function AiLabPage() {
  const settings = usePlaySettings();
  const [chosenThreshold, setThreshold] = useState<number | null>(null);
  const threshold = chosenThreshold ?? settings?.gestureSensitivity ?? 0.6;

  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [snapshot, setSnapshot] = useState<HandDetectionSnapshot | null>(null);
  const refreshedAt = useRef(0);

  const [condition, setCondition] = useState(CONDITIONS[0]!);
  const sessionRef = useRef<MeasureSession | null>(null);
  const [progress, setProgress] = useState<MeasureProgress | null>(null);
  const [measurements, setMeasurements] = useState(loadMeasurements);
  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(measurements)), [measurements]);

  const { tracking, retry } = useHandTracking({
    enabled: cameraOn,
    threshold,
    showOverlay: true,
    videoRef,
    overlayRef,
    onSnapshot: (next) => {
      const session = sessionRef.current;
      const nextProgress = session?.update(next) ?? null;
      if (session && !nextProgress) {
        sessionRef.current = null;
        setProgress(null);
        // Đo lại cùng điều kiện thì thay kết quả cũ.
        const [first] = session.results;
        setMeasurements((old) => [
          ...old.filter((item) => item.condition !== first?.condition),
          ...session.results,
        ]);
      }
      if (next.timestamp - refreshedAt.current >= REFRESH_MS) {
        refreshedAt.current = next.timestamp;
        setSnapshot(next);
        setProgress(nextProgress);
      }
    },
  });
  const ready = tracking.status === 'READY';
  const video = videoRef.current;
  const aspect = video?.videoHeight ? video.videoWidth / video.videoHeight : 4 / 3;

  const stopMeasuring = () => {
    sessionRef.current = null;
    setProgress(null);
  };
  useEffect(() => {
    if (!ready) {
      sessionRef.current = null;
      setProgress(null);
      setSnapshot(null);
    }
  }, [ready]);

  const startMeasuring = () => {
    sessionRef.current = new MeasureSession(condition);
    setProgress({ stepIndex: 0, phase: 'PREPARE', remainingMs: PREPARE_MS });
    // Lời nhắc nằm ngay trên khung hình ở đầu trang.
    window.scrollTo({ top: 0 });
  };

  const step = progress && MEASURE_STEPS[progress.stepIndex];
  const handCount = snapshot ? Number(snapshot.leftHand.detected) + Number(snapshot.rightHand.detected) : 0;
  const knownGesture =
    snapshot !== null && (snapshot.leftHand.gesture !== 'NONE' || snapshot.rightHand.gesture !== 'NONE');
  const pipeline: readonly (readonly [string, boolean])[] = [
    ['Nhận khung hình từ camera', snapshot !== null],
    ['Tìm bàn tay và 21 điểm mốc', handCount > 0],
    ['Phân loại cử chỉ', knownGesture],
    ['Đổi thành lệnh game', knownGesture],
  ];

  return (
    <div className="play-page">
      <header className="play-heading">
        <div>
          <h1>AI Lab</h1>
          <p>Xem cách máy nhận diện bàn tay. Trang này không ảnh hưởng đến trận đấu.</p>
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
        </div>
      </header>

      <div className="play-layout">
        <section className="play-panel lab-view" aria-label="Khung nhận diện">
          {progress && step && (
            <div className="lab-prompt" role="status">
              <strong>
                {progress.stepIndex + 1}/{MEASURE_STEPS.length} · {handName(step.side)}: {GESTURE_TEXT[step.gesture][0]}
              </strong>
              <span>
                {progress.phase === 'PREPARE' ? 'Chuẩn bị' : 'Đang ghi, giữ nguyên tay'} ·{' '}
                {Math.ceil(progress.remainingMs / 1000)} giây
              </span>
            </div>
          )}
          <CameraView videoRef={videoRef} overlayRef={overlayRef} tracking={tracking} />
          {tracking.status === 'ERROR' && (
            <p className="lab-note" role="alert">
              {CAMERA_ERROR_TEXT[tracking.error]}
            </p>
          )}
          {tracking.status === 'OFF' && (
            <p className="lab-note">Hình ảnh chỉ được xử lý trên máy bạn, không gửi đi đâu.</p>
          )}
          <div className="lab-hands">
            <HandCard side="left" snapshot={snapshot} aspect={aspect} />
            <HandCard side="right" snapshot={snapshot} aspect={aspect} />
          </div>
        </section>

        <section className="play-panel lab-side" aria-label="Chỉ số xử lý">
          <h2>Chỉ số xử lý</h2>
          <dl className="play-stats lab-stats">
            <div className="play-stat">
              <dt>FPS</dt>
              <dd>{snapshot ? snapshot.fps.toFixed(0) : '–'}</dd>
            </div>
            <div className="play-stat">
              <dt>Độ trễ</dt>
              <dd>{snapshot ? `${snapshot.latencyMs.toFixed(0)} ms` : '–'}</dd>
            </div>
          </dl>

          <label className="lab-threshold">
            <span>
              Ngưỡng tin cậy: <strong>{threshold.toFixed(2)}</strong>
            </span>
            <input
              type="range"
              min={0.3}
              max={0.95}
              step={0.05}
              value={threshold}
              onChange={(event) => setThreshold(event.target.valueAsNumber)}
            />
          </label>
          <p>Cao hơn thì ít nhận nhầm nhưng dễ mất dấu tay. Chỉ áp dụng ở trang này.</p>

          <h2>Luồng nhận diện</h2>
          <ol className="lab-pipeline">
            {pipeline.map(([label, active]) => (
              <li key={label} className={active ? 'active' : undefined}>
                {label}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="play-panel lab-measure" aria-label="Đo độ chính xác">
        <h2>Đo độ chính xác</h2>
        <p>
          Làm theo {MEASURE_STEPS.length} cử chỉ được nhắc, mỗi cử chỉ có 3 giây chuẩn bị và 4 giây ghi. Cả lượt mất
          khoảng 50 giây.
        </p>
        <div className="lab-controls">
          <label>
            Điều kiện:{' '}
            <select value={condition} disabled={progress !== null} onChange={(e) => setCondition(e.target.value)}>
              {CONDITIONS.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          {progress ? (
            <button type="button" onClick={stopMeasuring}>
              Dừng đo
            </button>
          ) : (
            <button type="button" className="primary" disabled={!ready} onClick={startMeasuring}>
              Bắt đầu đo
            </button>
          )}
          <button type="button" disabled={measurements.length === 0} onClick={() => downloadCsv(measurements)}>
            Tải CSV
          </button>
          <button
            type="button"
            disabled={measurements.length === 0}
            onClick={() => {
              if (window.confirm('Xóa toàn bộ kết quả đo?')) setMeasurements([]);
            }}
          >
            Xóa kết quả
          </button>
        </div>
        {!ready && <p>Bật camera để bắt đầu đo.</p>}

        {measurements.length > 0 && (
          <div className="lab-table" tabIndex={0} role="region" aria-label="Kết quả đo">
            <table>
              <thead>
                <tr>
                  <th>Điều kiện</th>
                  <th>Tay</th>
                  <th>Cử chỉ</th>
                  <th>Thấy tay</th>
                  <th>Đúng cử chỉ</th>
                  <th>FPS</th>
                  <th>Độ trễ</th>
                </tr>
              </thead>
              <tbody>
                {measurements.map((m) => (
                  <tr key={`${m.condition}-${m.side}-${m.gesture}`}>
                    <td>{m.condition}</td>
                    <td>{handName(m.side)}</td>
                    <td>{GESTURE_TEXT[m.gesture][0]}</td>
                    <td>{percent(m.detectedFrames, m.frames).toFixed(0)}%</td>
                    <td>{percent(m.correctFrames, m.frames).toFixed(0)}%</td>
                    <td>{m.fps.toFixed(0)}</td>
                    <td>{m.latencyMs.toFixed(0)} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
