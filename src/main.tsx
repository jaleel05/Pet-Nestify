import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { LayoutAnimationProvider } from './components/LayoutAnimationProvider.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LayoutAnimationProvider>
      <App />
    </LayoutAnimationProvider>
  </StrictMode>,
);
