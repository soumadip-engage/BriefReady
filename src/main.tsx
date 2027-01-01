import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/index.css';

// Route auth callbacks before lazy imports consume the single-use query parameters.
if (/[?&](code|error|token_hash)=/.test(location.search)) {
  history.replaceState(history.state, '', location.pathname + location.search + '#/account');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
