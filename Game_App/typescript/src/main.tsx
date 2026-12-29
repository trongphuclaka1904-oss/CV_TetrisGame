import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AiLabPage } from './pages/AiLabPage';
import { PlayPage } from './pages/PlayPage';

/** Khung trang do Django dựng (Game_App/templates/Game_App/game.html), ở đây chỉ vẽ phần game. */
const root = document.getElementById('game-root')!;

createRoot(root).render(
  <StrictMode>{root.dataset.page === 'ai-lab' ? <AiLabPage /> : <PlayPage />}</StrictMode>,
);
