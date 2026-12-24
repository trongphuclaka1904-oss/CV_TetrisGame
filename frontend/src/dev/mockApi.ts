/** Backend giả để thử các task P-xx khi chưa có server. Không dùng cho bản thật. */
import type { LeaderboardEntry, Match, NewMatch, Profile, Settings, User } from '../types/api';

type StoredMatch = Match & { userId: string };

interface Db {
  users: User[];
  meId: string | null;
  matches: StoredMatch[];
  settings: Record<string, Settings>;
  failSave: boolean;
}

const STORAGE_KEY = 'tetric-dev-api';

const DEFAULT_SETTINGS: Settings = {
  defaultControl: 'camera',
  gestureSensitivity: 0.6,
  showCameraOverlay: true,
  theme: 'light',
  reducedMotion: false,
};

function seed(): Db {
  const bots = [
    ['bot1', 'Máy 1', 8000],
    ['bot2', 'Máy 2', 2000],
    ['bot3', 'Máy 3', 500],
  ] as const;
  return {
    users: bots.map(([id, displayName]) => ({ id, username: id, displayName })),
    meId: null,
    matches: bots.map(([userId, , score]) => ({
      id: `${userId}-match`,
      userId,
      score,
      linesCleared: Math.floor(score / 200),
      levelReached: 1,
      durationSeconds: 120,
      controlMode: 'keyboard',
      playedAt: '2026-12-20T12:00:00.000Z',
    })),
    settings: {},
    failSave: false,
  };
}

function read(): Db {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as Db) : seed();
}

function write(patch: Partial<Db>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...read(), ...patch }));
}

/** Giả độ trễ mạng để thấy được trạng thái đang tải. */
const delay = () => new Promise((resolve) => setTimeout(resolve, 150));

function requireUser(db: Db): User {
  const user = db.users.find(({ id }) => id === db.meId);
  if (!user) throw new Error('Chưa đăng nhập');
  return user;
}

/** Điểm cao trước; bằng điểm thì trận ngắn hơn, rồi trận chơi sớm hơn. */
function byRank(a: Match, b: Match): number {
  return (
    b.score - a.score ||
    a.durationSeconds - b.durationSeconds ||
    a.playedAt.localeCompare(b.playedAt)
  );
}

function ranking(db: Db) {
  return db.users
    .map((user) => {
      const matches = db.matches.filter(({ userId }) => userId === user.id).sort(byRank);
      return { user, best: matches[0], totalMatches: matches.length };
    })
    .flatMap(({ user, best, totalMatches }) => (best ? [{ user, best, totalMatches }] : []))
    .sort((a, b) => byRank(a.best, b.best));
}

export async function getMe(): Promise<User | null> {
  await delay();
  const db = read();
  return db.users.find(({ id }) => id === db.meId) ?? null;
}

/** Bản giả không có mật khẩu: tên chưa có thì tự tạo tài khoản. */
export async function login(username: string): Promise<User> {
  await delay();
  const db = read();
  const existing = db.users.find((user) => user.username === username);
  const user = existing ?? { id: crypto.randomUUID(), username, displayName: username };
  write({ meId: user.id, users: existing ? db.users : [...db.users, user] });
  return user;
}

export async function logout(): Promise<void> {
  await delay();
  write({ meId: null });
}

export async function saveMatch(match: NewMatch): Promise<Match> {
  await delay();
  const db = read();
  const user = requireUser(db);
  if (db.failSave) throw new Error('Lỗi lưu điểm giả lập');
  const saved = { ...match, id: crypto.randomUUID(), playedAt: new Date().toISOString() };
  write({ matches: [...db.matches, { ...saved, userId: user.id }] });
  return saved;
}

export async function getProfile(): Promise<Profile> {
  await delay();
  const db = read();
  const user = requireUser(db);
  const ranked = ranking(db);
  const index = ranked.findIndex((entry) => entry.user.id === user.id);
  return {
    ...user,
    totalMatches: ranked[index]?.totalMatches ?? 0,
    bestScore: ranked[index]?.best.score ?? 0,
    rank: index < 0 ? null : index + 1,
  };
}

export async function getMyMatches(): Promise<Match[]> {
  await delay();
  const db = read();
  const user = requireUser(db);
  return db.matches.filter(({ userId }) => userId === user.id).reverse();
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  await delay();
  return ranking(read()).map(({ user, best, totalMatches }, index) => ({
    rank: index + 1,
    displayName: user.displayName,
    bestScore: best.score,
    totalMatches,
  }));
}

/** Khách chưa đăng nhập dùng chung một bộ cài đặt trên máy. */
export async function getSettings(): Promise<Settings> {
  await delay();
  const db = read();
  return { ...DEFAULT_SETTINGS, ...db.settings[db.meId ?? 'guest'] };
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const settings = { ...(await getSettings()), ...patch };
  const db = read();
  write({ settings: { ...db.settings, [db.meId ?? 'guest']: settings } });
  return settings;
}

/** Công tắc của trang thử: cho lần lưu điểm sau bị lỗi. */
export const devFailSave = {
  get: () => read().failSave,
  set: (failSave: boolean) => write({ failSave }),
};

export function devReset(): void {
  localStorage.removeItem(STORAGE_KEY);
}
