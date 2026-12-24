/**
 * Khung thử nghiệm thô, thay tạm cho V-04, V-05, V-08 và V-10.
 * `/play` và `/ai-lab` là trang thật; mọi đường dẫn khác mở bảng điều khiển để thử.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AiLabPage } from '../pages/AiLabPage';
import { PlayPage } from '../pages/PlayPage';
import {
  getLeaderboard,
  getMe,
  getMyMatches,
  getSettings,
  login,
  logout,
  updateSettings,
} from '../services/api';
import type { LeaderboardEntry, Match, Settings, User } from '../types/api';
import { devFailSave, devReset } from './mockApi';
import './dev.css';

interface Data {
  me: User | null;
  settings: Settings;
  matches: Match[];
  leaderboard: LeaderboardEntry[];
}

function DevPanel() {
  const [data, setData] = useState<Data | null>(null);
  const [failSave, setFailSave] = useState(devFailSave.get);

  const reload = useCallback(async () => {
    const [me, settings, leaderboard] = await Promise.all([getMe(), getSettings(), getLeaderboard()]);
    setData({ me, settings, leaderboard, matches: me ? await getMyMatches() : [] });
    document.documentElement.dataset.theme = settings.theme;
  }, []);
  useEffect(() => void reload(), [reload]);

  if (!data) return <main className="dev-page">Đang tải…</main>;
  const { me, settings, matches, leaderboard } = data;

  const onLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const username = String(new FormData(event.currentTarget).get('username')).trim();
    if (!username) return;
    await login(username, 'dev-password');
    await reload();
  };
  const change = async (patch: Partial<Settings>) => {
    await updateSettings(patch);
    await reload();
  };

  return (
    <main className="dev-page">
      <h1>Trang thử nghiệm</h1>
      <p>Bản tạm để thử phần game và camera. Dữ liệu là giả, chỉ lưu trong trình duyệt này.</p>
      <p>
        <a href="/play">Vào trang Chơi</a> · <a href="/ai-lab">Vào AI Lab</a>
      </p>

      <section>
        <h2>Tài khoản</h2>
        {me ? (
          <p>
            Đang đăng nhập: <strong>{me.displayName}</strong>{' '}
            <button type="button" onClick={() => void logout().then(reload)}>
              Đăng xuất
            </button>
          </p>
        ) : (
          <form onSubmit={(event) => void onLogin(event)}>
            <label>
              Tên bất kỳ: <input name="username" maxLength={32} required />
            </label>{' '}
            <button type="submit">Đăng nhập</button>
          </form>
        )}
      </section>

      <section>
        <h2>Cài đặt</h2>
        <label>
          Điều khiển mặc định:{' '}
          <select
            value={settings.defaultControl}
            onChange={(e) => void change({ defaultControl: e.target.value as Settings['defaultControl'] })}
          >
            <option value="camera">Camera</option>
            <option value="keyboard">Bàn phím</option>
          </select>
        </label>
        <label>
          Ngưỡng nhận diện:{' '}
          <input
            type="number"
            min={0.3}
            max={0.95}
            step={0.05}
            value={settings.gestureSensitivity}
            onChange={(e) => {
              if (e.target.value && e.target.validity.valid) {
                void change({ gestureSensitivity: e.target.valueAsNumber });
              }
            }}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={settings.showCameraOverlay}
            onChange={(e) => void change({ showCameraOverlay: e.target.checked })}
          />{' '}
          Hiện điểm mốc trên camera
        </label>
        <label>
          <input
            type="checkbox"
            checked={settings.theme === 'dark'}
            onChange={(e) => void change({ theme: e.target.checked ? 'dark' : 'light' })}
          />{' '}
          Giao diện tối
        </label>
      </section>

      <section>
        <h2>Lịch sử của tôi</h2>
        {matches.length === 0 ? (
          <p>{me ? 'Chưa có trận nào.' : 'Đăng nhập để xem lịch sử.'}</p>
        ) : (
          <table data-testid="history">
            <thead>
              <tr>
                <th>Lúc</th>
                <th>Điểm</th>
                <th>Dòng</th>
                <th>Cấp độ</th>
                <th>Giây</th>
                <th>Điều khiển</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((match) => (
                <tr key={match.id}>
                  <td>{new Date(match.playedAt).toLocaleString('vi-VN')}</td>
                  <td>{match.score}</td>
                  <td>{match.linesCleared}</td>
                  <td>{match.levelReached}</td>
                  <td>{match.durationSeconds}</td>
                  <td>{match.controlMode === 'camera' ? 'Camera' : 'Bàn phím'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section>
        <h2>Bảng xếp hạng</h2>
        <table data-testid="leaderboard">
          <thead>
            <tr>
              <th>Hạng</th>
              <th>Người chơi</th>
              <th>Điểm cao nhất</th>
              <th>Số trận</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((entry) => (
              <tr key={entry.rank}>
                <td>{entry.rank}</td>
                <td>{entry.displayName}</td>
                <td>{entry.bestScore}</td>
                <td>{entry.totalMatches}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Công cụ thử</h2>
        <label>
          <input
            type="checkbox"
            checked={failSave}
            onChange={(e) => {
              devFailSave.set(e.target.checked);
              setFailSave(e.target.checked);
            }}
          />{' '}
          Giả lập lỗi khi lưu điểm
        </label>
        <button
          type="button"
          onClick={() => {
            devReset();
            setFailSave(false);
            void reload();
          }}
        >
          Xóa dữ liệu thử
        </button>
      </section>
    </main>
  );
}

const PAGES: Record<string, () => JSX.Element> = { '/play': PlayPage, '/ai-lab': AiLabPage };

export function DevApp() {
  const Page = PAGES[window.location.pathname];
  useEffect(() => {
    if (Page) {
      void getSettings().then(({ theme }) => (document.documentElement.dataset.theme = theme));
    }
  }, [Page]);
  return Page ? <Page /> : <DevPanel />;
}
