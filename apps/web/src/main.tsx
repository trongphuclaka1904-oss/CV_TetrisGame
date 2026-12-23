import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PlayPage } from './pages/PlayPage';
import './styles/tokens.css';

// Trang tạm để chơi thử: V-04 sẽ thay bằng router và đặt PlayPage ở /play.
document.body.style.margin = '0';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PlayPage />
  </StrictMode>,
);
