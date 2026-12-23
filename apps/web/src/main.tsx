import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Khung tạm: router, layout và design tokens sẽ được thêm ở V-04.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <h1>TETRIC GAME</h1>
  </StrictMode>,
);
