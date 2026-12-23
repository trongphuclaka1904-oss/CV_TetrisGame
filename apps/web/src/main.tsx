import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { DevApp } from './dev/DevApp';
import './styles/tokens.css';

document.body.style.margin = '0';

// DevApp là khung thử nghiệm: V-04 sẽ thay bằng router và layout chính thức.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DevApp />
  </StrictMode>,
);
