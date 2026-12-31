import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AiLabPage } from './pages/AiLabPage';
import { PlayPage } from './pages/PlayPage';
import { PracticePage } from './pages/PracticePage';

/** Khung trang do Django dựng (Game_App/templates/Game_App/game.html), ở đây chỉ vẽ phần game. */
const root = document.getElementById('game-root')!;
const PAGES: Record<string, () => JSX.Element> = { 'ai-lab': AiLabPage, practice: PracticePage, play: PlayPage };
const Page = PAGES[root.dataset.page ?? 'play'] ?? PlayPage;

createRoot(root).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
