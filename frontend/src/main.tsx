// ===========================================================
// main.tsx — Punto de entrada: monta <App /> dentro de <div id="root">
// Aquí se importan los estilos globales una sola vez.
// ===========================================================
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// 1. Bootstrap (diseño responsivo) e íconos, instalados con npm
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
// 2. Estilos propios de PulsoFest (paleta beige / neón). Van después para poder sobrescribir Bootstrap
import './styles/style.css'

import App from './App.tsx'

// StrictMode: en desarrollo ejecuta los efectos dos veces para detectar errores
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
