import { useEffect, useState } from 'react';
import { getSettings } from '../services/api';
import type { Settings } from '../types/api';

export type PlaySettings = Pick<
  Settings,
  'defaultControl' | 'gestureSensitivity' | 'showCameraOverlay' | 'swapHands'
>;

const DEFAULTS: PlaySettings = {
  defaultControl: 'camera',
  gestureSensitivity: 0.6,
  showCameraOverlay: true,
  swapHands: false,
};

/** Cài đặt cho trang Chơi, `null` khi đang tải. Không tải được thì dùng mặc định. */
export function usePlaySettings(): PlaySettings | null {
  const [settings, setSettings] = useState<PlaySettings | null>(null);
  useEffect(() => {
    let cancelled = false;
    getSettings()
      .catch(() => DEFAULTS)
      .then((loaded) => {
        if (!cancelled) setSettings(loaded);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return settings;
}
