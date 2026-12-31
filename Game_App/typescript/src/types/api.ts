import type { ControlMode } from '../game/types';

export interface User {
  id: string;
  username: string;
  displayName: string;
}

/** Body của POST /api/matches. */
export interface NewMatch {
  score: number;
  linesCleared: number;
  levelReached: number;
  durationSeconds: number;
  controlMode: ControlMode;
}

export interface Profile extends User {
  totalMatches: number;
  bestScore: number;
  /** `null` khi chưa có trận nào. */
  rank: number | null;
}

export interface Settings {
  defaultControl: ControlMode;
  /** Ngưỡng tin cậy khi nhận diện tay, từ 0.30 đến 0.95. */
  gestureSensitivity: number;
  showCameraOverlay: boolean;
  /** Người thuận tay trái: tay phải đổi mặt khối, tay trái di chuyển. */
  swapHands: boolean;
  theme: 'light' | 'dark';
  reducedMotion: boolean;
}
