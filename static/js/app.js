// Dùng chung cho mọi trang: thanh điều hướng, giao diện sáng tối và trang Cài đặt.
(() => {
  const root = document.documentElement;
  const frame = document.getElementById('app-frame');
  const themeSelect = document.querySelector('[name=theme]');
  const status = document.getElementById('save-status');

  const setExpanded = (expanded) => {
    frame.classList.toggle('sidebar-expanded', expanded);
    localStorage.setItem('tetric-sidebar-expanded', String(expanded));
  };
  document.getElementById('sidebar-toggle').addEventListener('click', () =>
    setExpanded(!frame.classList.contains('sidebar-expanded')));
  document.querySelectorAll('.app-sidebar a').forEach((link) =>
    link.addEventListener('click', () => setExpanded(false)));
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setExpanded(false);
  });

  /** Lưu cài đặt vào tài khoản. Khách không có địa chỉ lưu nên không gửi gì. */
  const save = async (patch) => {
    if (!root.dataset.settingsUrl) return;
    const csrfToken = document.cookie.match(/(?:^|; )csrftoken=([^;]+)/)?.[1] ?? '';
    const saved = await fetch(root.dataset.settingsUrl, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken },
      body: JSON.stringify(patch),
    }).then((response) => response.ok, () => false);
    if (status) status.textContent = saved ? 'Đã lưu cài đặt' : 'Chưa lưu được cài đặt. Vui lòng thử lại.';
  };

  const setTheme = (theme) => {
    root.dataset.theme = theme;
    localStorage.setItem('tetric-theme', theme);
    if (themeSelect) themeSelect.value = theme;
    void save({ theme });
  };
  document.getElementById('theme-toggle').addEventListener('click', () =>
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  const settingsPage = document.getElementById('settings-page');
  if (!settingsPage) return;
  themeSelect.value = root.dataset.theme;
  const sensitivity = settingsPage.querySelector('[name=gestureSensitivity]');
  sensitivity.addEventListener('input', () => {
    settingsPage.querySelector('output').value = sensitivity.valueAsNumber.toFixed(2);
  });
  settingsPage.addEventListener('change', ({ target }) => {
    if (target === themeSelect) return setTheme(target.value);
    if (target.name === 'reducedMotion') root.toggleAttribute('data-reduced-motion', target.checked);
    const value = { checkbox: target.checked, range: target.valueAsNumber }[target.type] ?? target.value;
    void save({ [target.name]: value });
  });
})();
