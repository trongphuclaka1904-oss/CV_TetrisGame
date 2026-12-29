/** Các lời gọi tới server Django mà trang Chơi và AI Lab cần. */
import type { NewMatch, Profile, Settings, User } from '../types/api';

/** Django từ chối yêu cầu ghi dữ liệu nếu thiếu mã này, để trang web khác không gửi thay người chơi. */
function csrfToken(): string {
  return /(?:^|; )csrftoken=([^;]+)/.exec(document.cookie)?.[1] ?? '';
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, init);
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json() as Promise<T>;
}

/** Trả về `null` khi chưa đăng nhập. */
export async function getMe(): Promise<User | null> {
  const response = await fetch('/api/auth/me');
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json() as Promise<User>;
}

export function getSettings(): Promise<Settings> {
  return request<Settings>('/settings');
}

export function getProfile(): Promise<Profile> {
  return request<Profile>('/profile');
}

export async function saveMatch(match: NewMatch): Promise<void> {
  await request('/matches', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken() },
    body: JSON.stringify(match),
  });
}
