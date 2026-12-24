import { useState, type FormEvent } from 'react';
import { login } from '../services/api';
import { Icon } from '../components/layout/Icon';

export function LoginPage() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setBusy(true);
    const data = new FormData(event.currentTarget);
    try { await login(String(data.get('username')).trim(), String(data.get('password'))); window.location.assign('/'); }
    catch { setError('Chưa thể đăng nhập. Vui lòng thử lại.'); setBusy(false); }
  };
  return (
    <div className="auth-page"><section className="auth-card"><div className="auth-mark"><Icon name="profile" /></div><h1>Đăng nhập</h1><p>Đăng nhập để lưu điểm và lịch sử chơi.</p>
      <form onSubmit={(event) => void submit(event)}><label>Tên đăng nhập<input name="username" autoComplete="username" placeholder="Nhập username" maxLength={32} required /></label><label>Mật khẩu<input name="password" type="password" autoComplete="current-password" placeholder="Nhập mật khẩu" required /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button></form>
      <p className="auth-switch">Chưa có tài khoản? <a href="/register">Đăng ký</a></p>
    </section></div>
  );
}
