import { useEffect, useState } from 'react';
import { getSettings, updateSettings } from '../services/api';
import type { Settings } from '../types/api';

interface SettingsPageProps { theme: 'light' | 'dark'; onThemeChange: (theme: 'light' | 'dark') => void; }
const defaults: Settings = { defaultControl: 'camera', gestureSensitivity: 0.6, showCameraOverlay: true, theme: 'light', reducedMotion: false };

export function SettingsPage({ theme, onThemeChange }: SettingsPageProps) {
  const [settings, setSettings] = useState(defaults);
  const [saved, setSaved] = useState(false);
  useEffect(() => { void getSettings().then(setSettings).catch(() => undefined); }, []);
  const change = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next); setSaved(false);
    void updateSettings(patch).then(() => setSaved(true)).catch(() => setSaved(false));
    if (patch.theme) onThemeChange(patch.theme);
  };
  return (
    <div className="page-stack settings-page">
      <section className="page-intro"><h1>Cài đặt</h1><p>Tùy chỉnh cách bạn chơi và giao diện ứng dụng.</p></section>
      <section className="surface-card settings-section"><div className="settings-section-heading"><h2>Trò chơi</h2><p>Cách điều khiển và nhận diện camera.</p></div>
        <label className="setting-row"><span><b>Phương thức mặc định</b><small>Áp dụng khi mở trang Chơi</small></span><select value={settings.defaultControl} onChange={(event) => change({ defaultControl: event.target.value as Settings['defaultControl'] })}><option value="camera">Camera hai bàn tay</option><option value="keyboard">Bàn phím</option></select></label>
        <label className="setting-row setting-range"><span><b>Độ nhạy nhận diện</b><small>Cao hơn sẽ giảm nhận nhầm, nhưng có thể khó nhận diện tay</small></span><output>{settings.gestureSensitivity.toFixed(2)}</output><input aria-label="Độ nhạy nhận diện" type="range" min="0.3" max="0.95" step="0.05" value={settings.gestureSensitivity} onChange={(event) => change({ gestureSensitivity: event.target.valueAsNumber })} /></label>
        <label className="setting-row"><span><b>Hiện điểm mốc camera</b><small>Vẽ điểm nhận diện trên khung hình</small></span><input className="toggle-input" type="checkbox" checked={settings.showCameraOverlay} onChange={(event) => change({ showCameraOverlay: event.target.checked })} /></label>
        <a className="settings-link" href="/play">Kiểm tra camera trong trang Chơi <span aria-hidden="true">→</span></a>
      </section>
      <section className="surface-card settings-section"><div className="settings-section-heading"><h2>Giao diện</h2><p>Chọn chế độ hiển thị và chuyển động.</p></div>
        <label className="setting-row"><span><b>Chế độ màu</b><small>Đồng bộ trên các trang</small></span><select value={theme} onChange={(event) => change({ theme: event.target.value as Settings['theme'] })}><option value="light">Sáng</option><option value="dark">Tối</option></select></label>
        <label className="setting-row"><span><b>Giảm chuyển động</b><small>Hạn chế hiệu ứng chuyển động trên giao diện</small></span><input className="toggle-input" type="checkbox" checked={settings.reducedMotion} onChange={(event) => change({ reducedMotion: event.target.checked })} /></label>
      </section>
      {saved && <p className="save-status" role="status">Đã lưu cài đặt</p>}
    </div>
  );
}
