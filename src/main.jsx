import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import CarRacing from './CarRacing.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CarRacing />
  </StrictMode>,
)
