import { PORTFOLIO } from './data/portfolio'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './welcome.css'
import './explorer.css'
import App from './App.tsx'

document.title = PORTFOLIO.osLabel

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
