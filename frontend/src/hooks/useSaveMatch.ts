import { useCallback, useEffect, useRef, useState } from 'react';
import { getMe, getProfile, saveMatch } from '../services/api';
import type { NewMatch } from '../types/api';

export type SaveState =
  | { status: 'IDLE' | 'SAVING' | 'GUEST' | 'ERROR' }
  /** `rank` là `null` khi trận đã lưu nhưng không lấy được thứ hạng. */
  | { status: 'SAVED'; rank: number | null };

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
