import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { HabitProvider } from './context/HabitContext.jsx'
import { registerSW } from 'virtual:pwa-register'

// Automatically update service worker
const updateSW = registerSW({
  onNeedRefresh() { },
  onOfflineReady() { },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HabitProvider>
      <App />
    </HabitProvider>
  </React.StrictMode>,
)
