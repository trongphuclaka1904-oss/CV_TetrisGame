import { useEffect, useState } from 'react';
import { getMe, getSettings, logout, updateSettings } from '../services/api';
import type { User } from '../types/api';
import { AiLabPage } from '../pages/AiLabPage';
import { GuidePage } from '../pages/GuidePage';
import { HistoryPage } from '../pages/HistoryPage';
import { HomePage } from '../pages/HomePage';
import { LeaderboardPage } from '../pages/LeaderboardPage';
import { LoginPage } from '../pages/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PlayPage } from '../pages/PlayPage';
import { ProfilePage } from '../pages/ProfilePage';
import { RegisterPage } from '../pages/RegisterPage';
import { SettingsPage } from '../pages/SettingsPage';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { Sidebar } from '../components/layout/Sidebar';

const titles: Record<string, string> = {
  '/': 'Trang chủ', '/play': 'Chơi', '/guide': 'Hướng dẫn', '/leaderboard': 'Bảng xếp hạng',
  '/history': 'Lịch sử', '/ai-lab': 'AI Lab', '/settings': 'Cài đặt', '/profile': 'Hồ sơ cá nhân',
  '/login': 'Đăng nhập', '/register': 'Đăng ký',
};
const pages: Record<string, () => JSX.Element> = {
  '/': HomePage, '/play': PlayPage, '/guide': GuidePage, '/leaderboard': LeaderboardPage,
  '/history': HistoryPage, '/ai-lab': AiLabPage, '/profile': ProfilePage,
  '/login': LoginPage, '/register': RegisterPage,
};

export function App() {
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  const Page = pages[path] ?? NotFoundPage;
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.dataset.theme === 'dark' || localStorage.getItem('tetric-theme') === 'dark' ? 'dark' : 'light');
  const [user, setUser] = useState<User | null>(null);
  const [expanded, setExpanded] = useState(() => localStorage.getItem('tetric-sidebar-expanded') === 'true');

  useEffect(() => {
    void Promise.all([getMe().catch(() => null), getSettings().catch(() => null)]).then(([currentUser, settings]) => {
      setUser(currentUser);
      if (settings?.theme) setTheme(settings.theme);
    });
    const profileListener = (event: Event) => {
      const detail = (event as CustomEvent<Partial<User>>).detail;
      if (detail?.displayName) setUser((current) => current ? { ...current, ...detail } : current);
    };
    const themeListener = (event: Event) => {
      const detail = (event as CustomEvent<'light' | 'dark'>).detail;
      if (detail === 'light' || detail === 'dark') setTheme(detail);
    };
    window.addEventListener('tetric-profile-change', profileListener);
    window.addEventListener('tetric-theme-change', themeListener);
    return () => {
      window.removeEventListener('tetric-profile-change', profileListener);
      window.removeEventListener('tetric-theme-change', themeListener);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('tetric-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('tetric-sidebar-expanded', String(expanded));
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded]);

  const updateTheme = (next: 'light' | 'dark') => {
    setTheme(next);
    void updateSettings({ theme: next }).catch(() => undefined);
  };
  const onLogout = () => {
    void logout().then(() => setUser(null));
  };
  const title = titles[path] ?? 'Không tìm thấy trang';
  const displayName = user?.displayName ?? 'An';

  return (
    <div className={`app-frame${expanded ? ' sidebar-expanded' : ''}`}>
      <Sidebar path={path} expanded={expanded} loggedIn={Boolean(user)} onLogout={onLogout}
        onNavigate={() => setExpanded(false)} />
      <div className="app-main-column">
        <Header title={title} displayName={displayName} theme={theme}
          onToggleTheme={() => updateTheme(theme === 'light' ? 'dark' : 'light')}
          onToggleSidebar={() => setExpanded((value) => !value)} />
        <div className={`app-content${path === '/play' || path === '/ai-lab' ? ' app-content-wide' : ''}`}>
          {path === '/settings' ? <SettingsPage theme={theme} onThemeChange={updateTheme} /> : <Page />}
        </div>
        <Footer />
      </div>
    </div>
  );
}
