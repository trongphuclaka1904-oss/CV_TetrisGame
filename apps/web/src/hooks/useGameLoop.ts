import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { GameEngine, type PauseReason } from '../game/engine';
import { renderBoard, renderNext } from '../game/renderer';
import type { GameState, PieceType, RotationIndex } from '../game/types';

export type GamePhase = 'READY' | 'PLAYING' | PauseReason | 'GAME_OVER';

/** Phần trạng thái React cần để hiển thị. Vị trí khối được vẽ thẳng lên canvas. */
export interface GameHud {
  phase: GamePhase;
  score: number;
  level: number;
  linesCleared: number;
  pieceType: PieceType | null;
  rotation: RotationIndex;
}

/** Sau khi trang bị treo, không cho game nhảy một đoạn dài. */
const MAX_FRAME_MS = 100;

const INITIAL_HUD: GameHud = {
  phase: 'READY',
  score: 0,
  level: 1,
  linesCleared: 0,
  pieceType: null,
  rotation: 0,
};

function toHud({ status, score, level, linesCleared, current }: GameState): GameHud {
  const stopped = status === 'PAUSED' || status === 'PAUSED_HANDS_OUT' || status === 'GAME_OVER';
  return {
    phase: stopped ? status : 'PLAYING',
    score,
    level,
    linesCleared,
    pieceType: current?.type ?? null,
    rotation: current?.rotation ?? 0,
  };
}

function sameHud(a: GameHud, b: GameHud): boolean {
  return (Object.keys(a) as (keyof GameHud)[]).every((key) => a[key] === b[key]);
}

export function useGameLoop(
  boardRef: RefObject<HTMLCanvasElement>,
  nextRef: RefObject<HTMLCanvasElement>,
) {
  const engineRef = useRef<GameEngine | null>(null);
  /** Thời gian chơi thực tế của trận, không tính lúc tạm dừng. */
  const playedMsRef = useRef(0);
  const [hud, setHud] = useState(INITIAL_HUD);

  useEffect(() => {
    let drawn: GameState | null | undefined;
    let lastTime = performance.now();
    let frame = 0;

    const loop = (time: number) => {
      const engine = engineRef.current;
      const elapsed = Math.min(Math.max(0, time - lastTime), MAX_FRAME_MS);
      if (engine && toHud(engine.getState()).phase === 'PLAYING') {
        playedMsRef.current += elapsed;
        engine.tick(elapsed);
      }
      lastTime = time;

      const state = engine?.getState() ?? null;
      if (state !== drawn) {
        drawn = state;
        if (boardRef.current) renderBoard(boardRef.current, state);
        if (nextRef.current) renderNext(nextRef.current, state?.next ?? []);
        if (state) {
          const nextHud = toHud(state);
          setHud((hud) => (sameHud(hud, nextHud) ? hud : nextHud));
        }
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    // Canvas đổi kích thước thì phải vẽ lại dù trạng thái chưa đổi.
    const observer = new ResizeObserver(() => (drawn = undefined));
    if (boardRef.current) observer.observe(boardRef.current);
    if (nextRef.current) observer.observe(nextRef.current);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [boardRef, nextRef]);

  /** Bắt đầu trận mới, dùng cho cả nút Bắt đầu và Chơi lại. */
  const start = useCallback(() => {
    engineRef.current = new GameEngine();
    playedMsRef.current = 0;
  }, []);
  const pause = useCallback((reason?: PauseReason) => engineRef.current?.pause(reason), []);
  const resume = useCallback(() => engineRef.current?.resume(), []);

  return { engineRef, playedMsRef, hud, start, pause, resume };
}
