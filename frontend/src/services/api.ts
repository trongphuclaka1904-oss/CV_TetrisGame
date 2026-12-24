/**
 * Cửa duy nhất để giao diện gọi backend.
 *
 * Adapter REST duy nhất của giao diện. Game và Computer Vision không phụ thuộc backend.
 */
import type { LeaderboardEntry, Match, NewMatch, Profile, Settings, User } from '../types/api';

const API_BASE = import.meta.env.VITE_API_BASE ?? '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json() as Promise<T>;
}

export async function getMe(): Promise<User | null> {
  const response = await fetch(`${API_BASE}/auth/me`, { credentials: 'include' });
  if (response.status === 401 || response.status === 204) return null;
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json() as Promise<User | null>;
}
export function login(username: string, password: string): Promise<User> { return request<User>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }); }
export function register(username: string, password: string, displayName = username): Promise<User> {
  return request<User>('/auth/register', { method: 'POST', body: JSON.stringify({ username, password, displayName }) });
}
export function logout(): Promise<void> { return request<void>('/auth/logout', { method: 'POST' }); }
export function getSettings(): Promise<Settings> { return request<Settings>('/settings'); }
export function updateSettings(patch: Partial<Settings>): Promise<Settings> { return request<Settings>('/settings', { method: 'PATCH', body: JSON.stringify(patch) }); }
export function saveMatch(match: NewMatch): Promise<Match> { return request<Match>('/matches', { method: 'POST', body: JSON.stringify(match) }); }
export function getProfile(): Promise<Profile> { return request<Profile>('/profile'); }
export function updateProfile(displayName: string): Promise<User> { return request<User>('/profile', { method: 'PATCH', body: JSON.stringify({ displayName }) }); }
export function getMyMatches(): Promise<Match[]> { return request<Match[]>('/matches/me'); }
export function getLeaderboard(): Promise<LeaderboardEntry[]> { return request<LeaderboardEntry[]>('/leaderboard'); }
