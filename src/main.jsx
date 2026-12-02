// Punto de entrada: arranca React y dibuja la app dentro de <div id="root">.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import { pedirAlmacenamientoPersistente } from './db.js'

pedirAlmacenamientoPersistente()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
