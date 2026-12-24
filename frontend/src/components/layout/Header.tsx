import { Icon } from './Icon';

interface HeaderProps {
  title: string;
  displayName: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
}

export function Header({ title, displayName, theme, onToggleTheme, onToggleSidebar }: HeaderProps) {
  const initial = displayName.slice(0, 1).toLocaleUpperCase('vi-VN') || 'A';
  return (
    <header className="app-header">
      <div className="header-page-title"><span>{title}</span></div>
      <div className="header-actions">
        <span className="header-greeting">Xin chào, {displayName}</span>
        <a href="/profile" className="avatar" aria-label="Mở hồ sơ cá nhân">{initial}</a>
        <button className="icon-button theme-button" type="button" onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng'}
          title={theme === 'light' ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng'}>
          <Icon name="theme" />
        </button>
        <button className="icon-button menu-button" type="button" onClick={onToggleSidebar}
          aria-label="Mở hoặc thu gọn thanh điều hướng" title="Mở hoặc thu gọn thanh điều hướng">
          <span className="menu-lines" aria-hidden="true"><i /><i /><i /></span>
        </button>
      </div>
    </header>
  );
}
