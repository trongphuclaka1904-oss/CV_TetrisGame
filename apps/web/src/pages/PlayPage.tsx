import { useRef, type ReactNode } from 'react';
import { useGameLoop } from '../hooks/useGameLoop';
import { useKeyboardControls } from '../hooks/useKeyboardControls';
import '../styles/play.css';

const KEY_GUIDE = [
  ['← →  hoặc  A D', 'Sang trái, sang phải'],
  ['↑  hoặc  W', 'Xoay khối'],
  ['↓  hoặc  S', 'Rơi nhanh'],
  ['Space', 'Thả thẳng xuống đáy'],
  ['P', 'Tạm dừng, chơi tiếp'],
] as const;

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

export function PlayPage() {
  const boardRef = useRef<HTMLCanvasElement>(null);
  const nextRef = useRef<HTMLCanvasElement>(null);
  const { engineRef, hud, start, pause, resume } = useGameLoop(boardRef, nextRef);
  useKeyboardControls(engineRef);

  const { phase, score, level, linesCleared } = hud;
  const paused = phase === 'PAUSED' || phase === 'PAUSED_HANDS_OUT';

  return (
    <main className="play-page">
      <header className="play-heading">
        <div>
          <h1>Trận đấu mới</h1>
          <p>Chế độ điều khiển bằng bàn phím</p>
        </div>
        <div className="play-actions">
          <button
            type="button"
            disabled={phase !== 'PLAYING' && !paused}
            onClick={() => (paused ? resume() : pause())}
          >
            {paused ? 'Tiếp tục' : 'Tạm dừng'}
          </button>
          <button type="button" className="primary" disabled={phase === 'READY'} onClick={start}>
            Chơi lại
          </button>
        </div>
      </header>

      <div className="play-layout">
        <section className="play-panel" aria-label="Bàn game">
          <dl className="play-stats">
            <Stat label="Điểm" value={numberFormat.format(score)} />
            <Stat label="Cấp độ" value={String(level).padStart(2, '0')} />
            <Stat label="Dòng" value={String(linesCleared)} />
          </dl>
          <div className="play-stage">
            <div className="play-next">
              <h2>Khối tiếp theo</h2>
              <canvas ref={nextRef} role="img" aria-label="Ba khối tiếp theo" />
            </div>
            <div className="play-board">
              <canvas ref={boardRef} role="img" aria-label="Bàn cờ Tetris 10 cột, 20 hàng" />
              {phase === 'READY' && (
                <Overlay title="Sẵn sàng chơi?">
                  <button type="button" className="primary" autoFocus onClick={start}>
                    Bắt đầu
                  </button>
                </Overlay>
              )}
              {paused && (
                <Overlay title="Đã tạm dừng">
                  {phase === 'PAUSED_HANDS_OUT' && <p>Không thấy hai bàn tay</p>}
                  <button type="button" className="primary" autoFocus onClick={resume}>
                    Tiếp tục
                  </button>
                </Overlay>
              )}
              {phase === 'GAME_OVER' && (
                <Overlay title="Trận đấu kết thúc">
                  <span className="play-trophy" aria-hidden="true" />
                  <p>
                    Điểm của bạn: <strong>{numberFormat.format(score)}</strong>
                  </p>
                  {/* Thứ hạng thật được nối ở P-07 khi có API lưu điểm. */}
                  <p>
                    Thứ hạng: <strong>—</strong>
                  </p>
                  <button type="button" className="primary" autoFocus onClick={start}>
                    Chơi lại
                  </button>
                  <a href="/">Trang chủ</a>
                </Overlay>
              )}
            </div>
          </div>
        </section>

        <section className="play-panel play-guide" aria-label="Điều khiển bàn phím">
          <h2>Điều khiển bàn phím</h2>
          <dl>
            {KEY_GUIDE.map(([keys, action]) => (
              <div key={keys}>
                <dt>{keys}</dt>
                <dd>{action}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
