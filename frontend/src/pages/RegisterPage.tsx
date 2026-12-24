import { useState, type FormEvent } from 'react';
import { register } from '../services/api';
import { Icon } from '../components/layout/Icon';

export function RegisterPage() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setBusy(true);
    const data = new FormData(event.currentTarget);
    const password = String(data.get('password'));
    if (password !== String(data.get('confirmPassword'))) { setError('Mật khẩu nhập lại chưa khớp.'); setBusy(false); return; }
    try { await register(String(data.get('username')).trim(), password); window.location.assign('/'); }
    catch { setError('Chưa thể tạo tài khoản. Vui lòng thử lại.'); setBusy(false); }
  };
  return (
    <div className="auth-page"><section className="auth-card"><div className="auth-mark"><Icon name="profile" /></div><h1>Đăng ký</h1><p>Tạo tài khoản để lưu lại thành tích.</p>
      <form onSubmit={(event) => void submit(event)}><label>Tên đăng nhập<input name="username" autoComplete="username" placeholder="Nhập username" minLength={3} maxLength={32} required /></label><label>Mật khẩu<input name="password" type="password" autoComplete="new-password" placeholder="Nhập mật khẩu" minLength={8} required /></label><label>Nhập lại mật khẩu<input name="confirmPassword" type="password" autoComplete="new-password" placeholder="Nhập lại mật khẩu" minLength={8} required /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Đang tạo tài khoản…' : 'Đăng ký'}</button></form>
      <p className="auth-switch">Đã có tài khoản? <a href="/login">Đăng nhập</a></p>
    </section></div>
  );
}
