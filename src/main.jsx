import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/fonts.css'
import './styles/felt.css'
import './styles/editor.css'
import './styles/viewer.css'
import './styles/account.css'
import './styles/patches.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
