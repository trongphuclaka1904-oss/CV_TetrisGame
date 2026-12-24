import { useEffect, useState } from 'react';
import { getMe, getMyMatches, getProfile } from '../services/api';
import type { Match, Profile } from '../types/api';

const score = (value: number) => new Intl.NumberFormat('vi-VN').format(value);
const date = (value: string) => new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value));

export function HistoryPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [guest, setGuest] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => { void (async () => {
    try { const me = await getMe(); setGuest(!me); if (me) { const [rows, summary] = await Promise.all([getMyMatches(), getProfile()]); setMatches(rows); setProfile(summary); } }
    finally { setLoading(false); }
  })(); }, []);
  const average = matches.length ? Math.round(matches.reduce((total, match) => total + match.score, 0) / matches.length) : 0;
  return (
    <div className="page-stack data-page history-page">
      <section className="page-intro"><h1>Lịch sử trận đấu</h1><p>Theo dõi thành tích và các lượt chơi gần đây.</p></section>
      {guest ? <section className="surface-card guest-card"><h2>Đăng nhập để xem lịch sử</h2><p>Lịch sử và điểm số được lưu cùng tài khoản của bạn.</p><a className="button button-primary" href="/login">Đăng nhập</a></section> : <>
        <section className="summary-grid"><article className="summary-card"><span>Tổng số trận</span><strong>{loading ? '—' : profile?.totalMatches ?? 0}</strong></article><article className="summary-card"><span>Điểm cao nhất</span><strong>{loading ? '—' : score(profile?.bestScore ?? 0)}</strong></article><article className="summary-card"><span>Điểm trung bình</span><strong>{loading ? '—' : score(average)}</strong></article><article className="summary-card"><span>Xếp hạng hiện tại</span><strong>{profile?.rank ? `#${String(profile.rank).padStart(2, '0')}` : '—'}</strong></article></section>
        <section className="surface-card table-card"><div className="section-heading"><h2>Các trận gần đây</h2></div>
          {loading ? <p className="state-message">Đang tải lịch sử…</p> : matches.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Ngày</th><th>Chế độ</th><th>Điểm</th><th>Dòng</th><th>Cấp độ</th></tr></thead><tbody>{matches.map((match) => <tr key={match.id}><td>{date(match.playedAt)}</td><td>{match.controlMode === 'camera' ? 'Camera' : 'Bàn phím'}</td><td className="score-cell">{score(match.score)}</td><td>{match.linesCleared}</td><td>{match.levelReached}</td></tr>)}</tbody></table></div> : <p className="state-message">Bạn chưa có trận đấu nào.</p>}
        </section>
      </>}
    </div>
  );
}
