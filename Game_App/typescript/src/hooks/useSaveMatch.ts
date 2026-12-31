import { useCallback, useEffect, useRef, useState } from 'react';
import { getMe, getProfile, saveMatch } from '../services/api';
import type { NewMatch } from '../types/api';

export type SaveState =
  | { status: 'IDLE' | 'SAVING' | 'GUEST' | 'ERROR' }
  /** `rank` là `null` khi trận đã lưu nhưng không lấy được thứ hạng. */
  | { status: 'SAVED'; rank: number | null };

const PENDING_KEY = 'tetric-pending-match';

/** Khách bấm Đăng nhập sau khi chơi xong: giữ trận lại trong thẻ trình duyệt này để lưu sau. */
export function keepForLogin(match: NewMatch): void {
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(match));
}

/** Lưu trận đã giữ ngay khi người chơi đăng nhập xong. Trả về điểm của trận vừa lưu. */
export function usePendingMatch(): number | null {
  const [savedScore, setSavedScore] = useState<number | null>(null);
  useEffect(() => {
    const pending = sessionStorage.getItem(PENDING_KEY);
    if (!pending) return;
    // Lấy ra ngay để không lưu hai lần; chưa lưu được thì cất lại.
    sessionStorage.removeItem(PENDING_KEY);
    const match = JSON.parse(pending) as NewMatch;
    getMe()
      .then(async (user) => {
        if (!user) return keepForLogin(match);
        await saveMatch(match);
        setSavedScore(match.score);
      })
      .catch(() => keepForLogin(match));
  }, []);
  return savedScore;
}

/** Lưu trận khi kết thúc. Khách chưa đăng nhập thì không gọi API lưu điểm. */
export function useSaveMatch() {
  const [state, setState] = useState<SaveState>({ status: 'IDLE' });
  /** Tăng lên mỗi khi có trận mới, để kết quả trả về muộn của trận cũ bị bỏ qua. */
  const requestId = useRef(0);

  const reset = useCallback(() => {
    requestId.current++;
    setState({ status: 'IDLE' });
  }, []);
  useEffect(() => () => void requestId.current++, []);

  const save = useCallback(async (match: NewMatch) => {
    const id = ++requestId.current;
    const show = (next: SaveState) => {
      if (id === requestId.current) setState(next);
    };
    show({ status: 'SAVING' });
    try {
      if (!(await getMe())) return show({ status: 'GUEST' });
      await saveMatch(match);
    } catch {
      return show({ status: 'ERROR' });
    }
    // Trận đã lưu: lỗi khi lấy thứ hạng không được khiến người chơi lưu lại lần nữa.
    const rank = await getProfile().then(
      (profile) => profile.rank,
      () => null,
    );
    show({ status: 'SAVED', rank });
  }, []);

  return { saveState: state, save, reset };
}
