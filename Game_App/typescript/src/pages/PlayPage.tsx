import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { CameraGate } from '../components/play/CameraGate';
import { CameraPanel } from '../components/play/CameraPanel';
import { DEFAULT_SLOTS, HandControls } from '../cv/handControls';
import type { ControlMode } from '../game/types';
import type { NewMatch } from '../types/api';
import { useGameLoop } from '../hooks/useGameLoop';
import { useHandTracking } from '../hooks/useHandTracking';
import { useKeyboardControls } from '../hooks/useKeyboardControls';
import { usePlaySettings } from '../hooks/usePlaySettings';
import { keepForLogin, usePendingMatch, useSaveMatch, type SaveState } from '../hooks/useSaveMatch';
import '../styles/play.css';

const KEY_GUIDE = [
  ['← →  hoặc  A D', 'Sang trái, sang phải'],
  ['↑  hoặc  W', 'Xoay khối'],
  ['↓  hoặc  S', 'Rơi nhanh'],
  ['Space', 'Thả thẳng xuống đáy'],
  ['P', 'Tạm dừng, chơi tiếp'],
] as const;

const MODES: readonly (readonly [ControlMode, string])[] = [
  ['camera', 'Camera'],
  ['keyboard', 'Bàn phím'],
];

const numberFormat = new Intl.NumberFormat('vi-VN');

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="play-stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Overlay({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="play-overlay" role="dialog" aria-label={title}>
      <h2>{title}</h2>
      {children}
    </div>
  );
}

function SaveResult({ state, onRetry }: { state: SaveState; onRetry: () => void }) {
  switch (state.status) {
    case 'IDLE':
    case 'SAVING':
      return <p role="status">Đang lưu điểm…</p>;
    case 'GUEST':
      return (
        <p role="status">
          Bạn chưa đăng nhập nên trận này chưa được lưu.
        </p>
      );
    case 'ERROR':
      return (
        <>
          <p role="alert">Chưa lưu được điểm.</p>
          <button type="button" onClick={onRetry}>
            Lưu lại
          </button>
        </>
      );
    case 'SAVED':
      return (
        <p role="status">
          Đã lưu. Thứ hạng: <strong>{state.rank === null ? 'chưa có' : `#${state.rank}`}</strong>
        </p>
      );
  }
}

function KeyGuide() {
  return (
    <dl className="key-guide">
      {KEY_GUIDE.map(([keys, action]) => (
        <div key={keys}>
          <dt>{keys}</dt>
          <dd>{action}</dd>
        </div>
      ))}
    </dl>
  );
}

export function PlayPage() {
  const settings = usePlaySettings();
  const [chosenMode, setChosenMode] = useState<ControlMode | null>(null);
  const mode = chosenMode ?? settings?.defaultControl ?? null;
  const byCamera = mode === 'camera';
  const swapHands = settings?.swapHands ?? false;

  const boardRef = useRef<HTMLCanvasElement>(null);
  const nextRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const { engineRef, playedMsRef, hud, start: startGame, pause, resume } = useGameLoop(boardRef, nextRef);
  const { saveState, save, reset } = useSaveMatch();
  const pendingScore = usePendingMatch();
  const { phase, score, level, linesCleared, pieceType } = hud;
  const paused = phase === 'PAUSED' || phase === 'PAUSED_HANDS_OUT';

  const [cameraOn, setCameraOn] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [fistIgnored, setFistIgnored] = useState(false);
  const [slots, setSlots] = useState(DEFAULT_SLOTS);
  const handControls = useRef(new HandControls());
  /** Trận chỉ tính là chơi bằng camera nếu không lúc nào dùng bàn phím. */
  const matchModeRef = useRef<ControlMode>('keyboard');

  const { tracking, hands, retry } = useHandTracking({
    enabled: byCamera && cameraOn,
    threshold: settings?.gestureSensitivity ?? 0.6,
    showOverlay: settings?.showCameraOverlay ?? true,
    swapHands,
    videoRef,
    overlayRef,
    onSnapshot: (snapshot) => {
      if (!engineRef.current) return;
      const remaining = handControls.current.update(engineRef.current, snapshot);
      setCountdown(remaining === null ? null : Math.ceil(remaining / 1000));
      setFistIgnored(handControls.current.fistIgnored);
      setSlots(handControls.current.slots);
    },
  });
  const cameraReady = tracking.status === 'READY';

  // Camera hỏng giữa trận thì dừng lại, không để khối tiếp tục rơi.
  useEffect(() => {
    if (byCamera && !cameraReady) {
      pause();
      setCountdown(null);
    }
  }, [byCamera, cameraReady, pause]);

  /** Người chơi vừa dùng chuột hoặc phím, nên đợi thấy đủ hai tay rồi mới đếm ngược. */
  const waitForHands = () => {
    resume();
    pause('PAUSED_HANDS_OUT');
  };

  const start = () => {
    if (byCamera && !cameraReady) return;
    reset();
    startGame();
    matchModeRef.current = mode ?? 'keyboard';
    handControls.current = new HandControls();
    if (byCamera) pause('PAUSED_HANDS_OUT');
  };

  const continueGame = () => {
    if (!byCamera) resume();
    else if (!cameraReady) return;
    // Đang đợi tay mà vẫn bấm Tiếp tục thì chơi luôn.
    else if (phase === 'PAUSED_HANDS_OUT') resume();
    else waitForHands();
  };

  const togglePause = () => (paused ? continueGame() : pause());
  useKeyboardControls(engineRef, { movementEnabled: mode === 'keyboard', onTogglePause: togglePause });

  const changeMode = (next: ControlMode) => {
    pause();
    setCountdown(null);
    setChosenMode(next);
    if (next === 'keyboard') matchModeRef.current = 'keyboard';
  };

  const finishedMatch = useCallback((): NewMatch | null => {
    const state = engineRef.current?.getState();
    if (!state) return null;
    return {
      score: state.score,
      linesCleared: state.linesCleared,
      levelReached: state.level,
      durationSeconds: Math.round(playedMsRef.current / 1000),
      controlMode: matchModeRef.current,
    };
  }, [engineRef, playedMsRef]);

  const saveResult = useCallback(() => {
    const match = finishedMatch();
    if (match) void save(match);
  }, [finishedMatch, save]);

  useEffect(() => {
    if (phase === 'GAME_OVER') saveResult();
  }, [phase, saveResult]);

  const cameraGate = (readyLabel: string, onReady: () => void) => (
    <CameraGate
      tracking={tracking}
      hands={hands}
      swapHands={swapHands}
      readyLabel={readyLabel}
      onReady={onReady}
      onTurnOn={() => setCameraOn(true)}
      onRetry={retry}
      onUseKeyboard={() => changeMode('keyboard')}
    />
  );

  const renderOverlay = () => {
    if (mode === null) return null;
    if (phase === 'READY') {
      return (
        <Overlay title={byCamera ? 'Kiểm tra camera' : 'Sẵn sàng chơi?'}>
          {byCamera ? (
            <>
              {cameraGate('Bắt đầu', start)}
              {tracking.status === 'OFF' && <a href="/practice/">Luyện cử chỉ trước</a>}
            </>
          ) : (
            <button type="button" className="primary" autoFocus onClick={start}>
              Bắt đầu
            </button>
          )}
        </Overlay>
      );
    }
    if (paused && byCamera && !cameraReady) {
      return <Overlay title="Đã tạm dừng">{cameraGate('Tiếp tục', continueGame)}</Overlay>;
    }
    if (phase === 'PAUSED_HANDS_OUT') {
      return (
        <Overlay title={playedMsRef.current === 0 ? 'Chuẩn bị' : 'Đã tạm dừng'}>
          {countdown === null ? (
            <>
              <p>
                {playedMsRef.current > 0 && !hands.leftDetected && !hands.rightDetected
                  ? 'Không thấy hai bàn tay. '
                  : ''}
                Đưa cả hai tay vào khung hình để chơi.
              </p>
              <button type="button" onClick={continueGame}>
                Tiếp tục
              </button>
            </>
          ) : (
            <p className="play-countdown" role="status">
              {countdown}
            </p>
          )}
        </Overlay>
      );
    }
    if (phase === 'PAUSED') {
      return (
        <Overlay title="Đã tạm dừng">
          <button type="button" className="primary" autoFocus onClick={continueGame}>
            Tiếp tục
          </button>
        </Overlay>
      );
    }
    if (phase === 'GAME_OVER') {
      return (
        <Overlay title="Trận đấu kết thúc">
          <span className="play-trophy" aria-hidden="true" />
          <p>
            Điểm của bạn: <strong>{numberFormat.format(score)}</strong>
          </p>
          <SaveResult state={saveState} onRetry={saveResult} />
          {byCamera && !cameraReady ? (
            cameraGate('Chơi lại', start)
          ) : (
            <button type="button" className="primary" autoFocus onClick={start}>
              Chơi lại
            </button>
          )}
          {saveState.status === 'GUEST' && (
            <a
              href="/login/?next=/play/"
              onClick={() => {
                const match = finishedMatch();
                if (match) keepForLogin(match);
              }}
            >
              Đăng nhập để lưu
            </a>
          )}
          <a href="/">Trang chủ</a>
        </Overlay>
      );
    }
    return null;
  };

  return (
    <div className="play-page">
      <header className="play-heading">
        <div>
          <h1>Trận đấu mới</h1>
          <p>Chế độ điều khiển bằng {byCamera ? 'hai bàn tay' : 'bàn phím'}</p>
          {pendingScore !== null && (
            <p role="status">Đã lưu trận vừa chơi: {numberFormat.format(pendingScore)} điểm.</p>
          )}
        </div>
        <div className="play-actions">
          <button type="button" disabled={phase !== 'PLAYING' && !paused} onClick={togglePause}>
            {paused ? 'Tiếp tục' : 'Tạm dừng'}
          </button>
          <button
            type="button"
            className="primary"
            disabled={phase === 'READY' || (byCamera && !cameraReady)}
            onClick={start}
          >
            Chơi lại
          </button>
        </div>
      </header>

      <div className="play-layout">
        <section className="play-panel play-game" aria-label="Bàn game">
          <dl className="play-stats">
            <Stat label="Điểm" value={numberFormat.format(score)} />
            <Stat label="Cấp độ" value={String(level).padStart(2, '0')} />
            <Stat label="Dòng" value={String(linesCleared)} />
          </dl>
          <div className="play-stage">
            <div className="play-next">
              <h2>Khối tiếp theo</h2>
              <canvas ref={nextRef} role="img" aria-label="Ba khối tiếp theo" />
              {byCamera && phase === 'PLAYING' && fistIgnored && (
                <p className="play-refist">Nới tay {swapHands ? 'trái' : 'phải'} rồi nắm lại để rơi nhanh</p>
              )}
            </div>
            <div className="play-board">
              <canvas ref={boardRef} role="img" aria-label="Bàn cờ Tetris 10 cột, 20 hàng" />
              {renderOverlay()}
            </div>
          </div>
        </section>

        <section className={byCamera ? 'play-panel play-controls' : 'play-panel'} aria-label="Điều khiển">
          <fieldset className="mode-switch">
            <legend>Cách điều khiển</legend>
            {MODES.map(([value, label]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="control-mode"
                  checked={mode === value}
                  onChange={() => changeMode(value)}
                />
                {label}
              </label>
            ))}
          </fieldset>
          {byCamera ? (
            <CameraPanel
              videoRef={videoRef}
              overlayRef={overlayRef}
              tracking={tracking}
              onToggleCamera={() => setCameraOn((on) => !on)}
              hands={hands}
              swapHands={swapHands}
              fistIgnored={phase === 'PLAYING' && fistIgnored}
              pieceType={pieceType}
              slots={slots}
            />
          ) : (
            <KeyGuide />
          )}
        </section>
      </div>
    </div>
  );
}
