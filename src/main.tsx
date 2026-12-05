import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Die Schriften bindet src/entwurf/Shell.tsx ein. Sie liegen auf dem eigenen Server.
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
