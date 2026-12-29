import { useEffect, useRef, type RefObject } from 'react';
import type { GameEngine, HorizontalDirection } from '../game/engine';

// Dùng `event.code` (vị trí phím) để bộ gõ tiếng Việt không ảnh hưởng.
const HORIZONTAL_KEYS: Record<string, HorizontalDirection> = {
  ArrowLeft: 'LEFT',
  KeyA: 'LEFT',
  ArrowRight: 'RIGHT',
  KeyD: 'RIGHT',
};
const FAST_DROP_KEYS = ['ArrowDown', 'KeyS'];
const ROTATE_KEYS = ['ArrowUp', 'KeyW'];

interface Options {
  /** Ở chế độ camera, bàn phím chỉ còn phím P. */
  movementEnabled: boolean;
  onTogglePause: () => void;
}

/** Nối bàn phím với engine. ESC được chừa lại cho sidebar. */
export function useKeyboardControls(
  engineRef: RefObject<GameEngine | null>,
  { movementEnabled, onTogglePause }: Options,
): void {
  const togglePauseRef = useRef(onTogglePause);
  togglePauseRef.current = onTogglePause;

  useEffect(() => {
    /** Các phím đang giữ, phím nhấn sau cùng nằm cuối. */
    let held: string[] = [];
    let spaceUsedByGame = false;

    const applyHeld = (engine: GameEngine) => {
      const horizontal = held.filter((code) => code in HORIZONTAL_KEYS).pop();
      engine.setHorizontal(horizontal ? HORIZONTAL_KEYS[horizontal]! : null);
      engine.setFastDrop(held.some((code) => FAST_DROP_KEYS.includes(code)));
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine || event.ctrlKey || event.metaKey || event.altKey) return;
      const { code, repeat } = event;
      const { status } = engine.getState();

      if (code === 'KeyP') {
        if (!repeat) togglePauseRef.current();
        return;
      }
      if (!movementEnabled) return;

      // Đang giữ Space lúc trận kết thúc thì không để nó bấm luôn nút Chơi lại.
      if (code === 'Space' && repeat && spaceUsedByGame) event.preventDefault();

      if (status === 'PAUSED' || status === 'PAUSED_HANDS_OUT' || status === 'GAME_OVER') {
        held = [];
        return;
      }

      if (code in HORIZONTAL_KEYS || FAST_DROP_KEYS.includes(code)) {
        event.preventDefault();
        if (!held.includes(code)) held.push(code);
        applyHeld(engine);
      } else if (ROTATE_KEYS.includes(code)) {
        event.preventDefault();
        if (!repeat) engine.rotateNext();
      } else if (code === 'Space') {
        event.preventDefault();
        spaceUsedByGame = true;
        if (!repeat) engine.hardDrop();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space' && spaceUsedByGame) {
        event.preventDefault();
        spaceUsedByGame = false;
      }
      if (!held.includes(event.code)) return;
      held = held.filter((code) => code !== event.code);
      if (engineRef.current) applyHeld(engineRef.current);
    };

    // Rời cửa sổ thì không nhận được sự kiện nhả phím, nên bỏ hết phím và tạm dừng.
    const onBlur = () => {
      held = [];
      spaceUsedByGame = false;
      engineRef.current?.pause();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [engineRef, movementEnabled]);
}
