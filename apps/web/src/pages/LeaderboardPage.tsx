import { useEffect, useState } from 'react';
import { getLeaderboard } from '../services/api';
import type { LeaderboardEntry } from '../types/api';

type Period = 'week' | 'month' | 'all';
const periods: [Period, string][] = [['week', 'Tuần này'], ['month', 'Tháng này'], ['all', 'Tất cả']];
const score = (value: number) => new Intl.NumberFormat('vi-VN').format(value);

export function LeaderboardPage() {
  const [period, setPeriod] = useState<Period>('week');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { void getLeaderboard().then(setEntries).finally(() => setLoading(false)); }, []);
  const top = entries.slice(0, 3);
  return (
    <div className="page-stack data-page leaderboard-page">
      <section className="page-intro page-intro-row"><div><h1>Bảng xếp hạng</h1><p>Xem những lượt chơi có điểm số cao nhất.</p></div>
        <div className="segmented-control" role="group" aria-label="Khoảng thời gian">{periods.map(([id, label]) => <button type="button" key={id} className={period === id ? 'selected' : ''} aria-pressed={period === id} onClick={() => setPeriod(id)}>{label}</button>)}</div>
      </section>
      <section className="surface-card leaderboard-top"><div className="section-heading"><div><h2>Top 3 {period === 'week' ? 'tuần này' : period === 'month' ? 'tháng này' : 'mọi thời điểm'}</h2></div></div>
        {loading ? <p className="state-message">Đang tải bảng xếp hạng…</p> : top.length ? <div className="podium">{top.map((entry) => <article className={`podium-place place-${entry.rank}`} key={`${entry.rank}-${entry.displayName}`}><span className="podium-medal">{String(entry.rank).padStart(2, '0')}</span><strong>{entry.displayName}</strong><b>{score(entry.bestScore)} điểm</b><small>{entry.totalMatches} trận</small></article>)}</div> : <p className="state-message">Chưa có dữ liệu xếp hạng.</p>}
      </section>
      <section className="surface-card table-card"><div className="section-heading"><h2>Bảng xếp hạng chi tiết</h2></div>
        <div className="table-scroll"><table className="data-table"><thead><tr><th>Hạng</th><th>Người chơi</th><th>Điểm</th><th>Số trận</th></tr></thead><tbody>{entries.map((entry) => <tr key={`${entry.rank}-${entry.displayName}`}><td className="rank-cell">{String(entry.rank).padStart(2, '0')}</td><td>{entry.displayName}</td><td className="score-cell">{score(entry.bestScore)}</td><td>{entry.totalMatches}</td></tr>)}</tbody></table></div>
      </section>
    </div>
  );
}
