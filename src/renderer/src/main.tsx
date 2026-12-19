import { createRoot } from 'react-dom/client'
import App, { InterfaceBoundary } from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(<InterfaceBoundary><App /></InterfaceBoundary>)
