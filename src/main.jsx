import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { hashToPath } from './lib/hash.js'
import { startSync } from './lib/sync.js'

startSync()
createRoot(document.getElementById('root')).render(
  <MemoryRouter initialEntries={[hashToPath(location.hash)]}><App /></MemoryRouter>,
)
