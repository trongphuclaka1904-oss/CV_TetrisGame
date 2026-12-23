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

export interface Match extends NewMatch {
  id: string;
  playedAt: string;
}

export interface Profile extends User {
  totalMatches: number;
  bestScore: number;
  /** `null` khi chưa có trận nào. */
  rank: number | null;
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  bestScore: number;
  totalMatches: number;
}

export interface Settings {
  defaultControl: ControlMode;
  /** Ngưỡng tin cậy khi nhận diện tay, từ 0.30 đến 0.95. */
  gestureSensitivity: number;
  showCameraOverlay: boolean;
  theme: 'light' | 'dark';
  reducedMotion: boolean;
}
