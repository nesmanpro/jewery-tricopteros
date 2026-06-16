import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/global.css'

// Sin StrictMode: su doble montaje en desarrollo dispara dos veces el
// loader, Lenis y la escena 3D (animaciones que no deben reinicializarse).
ReactDOM.createRoot(document.getElementById('root')).render(<App />)
