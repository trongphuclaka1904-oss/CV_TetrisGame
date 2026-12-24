import { useEffect, useState, type FormEvent } from 'react';
import { getMe, getMyMatches, getProfile, updateProfile } from '../services/api';
import type { Match, Profile } from '../types/api';
import { Icon } from '../components/layout/Icon';

const score = (value: number) => new Intl.NumberFormat('vi-VN').format(value);
export function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [guest, setGuest] = useState(false);
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);
  useEffect(() => { void (async () => { try { const me = await getMe(); setGuest(!me); if (me) { const [data, rows] = await Promise.all([getProfile(), getMyMatches()]); setProfile(data); setName(data.displayName); setMatches(rows); } } catch { setGuest(true); } })(); }, []);
  const updateName = async (event: FormEvent) => {
    event.preventDefault();
    const next = name.trim(); if (!next || !profile) return;
    try {
      const updated = await updateProfile(next); setProfile({ ...profile, ...updated });
    } catch {
      return;
    }
    window.dispatchEvent(new CustomEvent('tetric-profile-change', { detail: { displayName: next } }));
    setSaved(true);
  };
  if (guest) return <div className="page-stack"><section className="page-intro"><h1>Hồ sơ cá nhân</h1></section><section className="surface-card guest-card"><h2>Đăng nhập để xem hồ sơ</h2><a className="button button-primary" href="/login">Đăng nhập</a></section></div>;
  return (
    <div className="page-stack profile-page">
      <section className="profile-banner"><div className="profile-avatar">{profile?.displayName.slice(0, 1).toLocaleUpperCase('vi-VN') ?? 'A'}</div><div><h1>{profile?.displayName ?? 'Đang tải hồ sơ…'}</h1><p>@{profile?.username} · Tham gia từ 12/2026</p></div><a className="button button-quiet" href="#profile-edit">Chỉnh sửa hồ sơ</a></section>
      <section className="summary-grid profile-summary"><article className="summary-card"><span>Điểm cao nhất</span><strong>{score(profile?.bestScore ?? 0)}</strong><small>Kỷ lục cá nhân</small></article><article className="summary-card"><span>Số trận</span><strong>{profile?.totalMatches ?? 0}</strong><small>Trận đã lưu</small></article><article className="summary-card"><span>Xếp hạng</span><strong>{profile?.rank ? `#${String(profile.rank).padStart(2, '0')}` : '—'}</strong><small>Trên bảng xếp hạng</small></article></section>
      <div className="profile-columns"><section className="surface-card profile-edit" id="profile-edit"><div className="section-heading"><h2>Thông tin hồ sơ</h2></div><form onSubmit={updateName}><label>Tên đăng nhập<input value={profile?.username ?? ''} disabled /></label><label>Tên hiển thị<input value={name} onChange={(event) => { setName(event.target.value); setSaved(false); }} maxLength={32} required /></label><button className="button button-primary" type="submit">Lưu thay đổi</button>{saved && <span className="save-status" role="status">Đã lưu</span>}</form></section>
        <section className="surface-card profile-recent"><div className="section-heading"><h2>Thành tích gần đây</h2></div>{matches.slice(0, 3).length ? matches.slice(0, 3).map((match) => <div className="achievement-row" key={match.id}><Icon name={match.controlMode === 'camera' ? 'camera' : 'play'} /><span><b>{score(match.score)} điểm</b><small>{match.controlMode === 'camera' ? 'Điều khiển bằng camera' : 'Chơi bằng bàn phím'}</small></span></div>) : <p className="state-message">Chưa có trận đấu gần đây.</p>}</section></div>
    </div>
  );
}
