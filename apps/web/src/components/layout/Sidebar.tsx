import { Icon } from './Icon';

const primary = [
  ['/', 'home', 'Trang chủ'],
  ['/play', 'play', 'Chơi'],
  ['/guide', 'guide', 'Hướng dẫn'],
  ['/leaderboard', 'leaderboard', 'Bảng xếp hạng'],
  ['/history', 'history', 'Lịch sử'],
] as const;
const secondary = [
  ['/ai-lab', 'ai-lab', 'AI Lab'],
  ['/settings', 'settings', 'Cài đặt'],
  ['/profile', 'profile', 'Hồ sơ cá nhân'],
] as const;

interface SidebarProps {
  path: string;
  expanded: boolean;
  loggedIn: boolean;
  onLogout: () => void;
  onNavigate: () => void;
}

export function Sidebar({ path, expanded, loggedIn, onLogout, onNavigate }: SidebarProps) {
  const item = ([href, icon, label]: readonly [string, string, string]) => (
    <a key={href} className={`nav-item${path === href ? ' is-active' : ''}`} href={href}
      aria-label={label} aria-current={path === href ? 'page' : undefined} title={!expanded ? label : undefined}
      onClick={onNavigate}>
      <Icon name={icon} /><span className="nav-label">{label}</span>
    </a>
  );
  return (
    <aside className={`app-sidebar${expanded ? ' is-expanded' : ''}`} aria-label="Điều hướng chính">
      <a className="sidebar-brand" href="/" aria-label="TETRIC GAME, trang chủ" title={!expanded ? 'TETRIC GAME' : undefined}>
        <img src="/assets/logo-vp-tetris.svg" alt="" />
        {expanded && <span>TETRIC<br />GAME</span>}
      </a>
      <nav className="sidebar-main">{primary.map(item)}</nav>
      <div className="sidebar-secondary">{secondary.map(item)}</div>
      <div className="sidebar-account">
        {loggedIn ? (
          <button type="button" className="nav-item logout-item" onClick={onLogout} aria-label="Đăng xuất"
            title={!expanded ? 'Đăng xuất' : undefined}>
            <Icon name="logout" /><span className="nav-label">Đăng xuất</span>
          </button>
        ) : <a className={`nav-item${path === '/login' ? ' is-active' : ''}`} href="/login" aria-label="Đăng nhập"
          title={!expanded ? 'Đăng nhập' : undefined} onClick={onNavigate}><Icon name="profile" /><span className="nav-label">Đăng nhập</span></a>}
      </div>
    </aside>
  );
}
