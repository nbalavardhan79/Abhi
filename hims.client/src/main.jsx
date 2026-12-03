import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// Import App from the .js file where you made changes. Using extensionless import can be ambiguous,
// so explicitly import the JS file to ensure the edited `App.js` is used at runtime.
import App from './App.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
