import { BrowserRouter } from 'react-router-dom'
import './App.css'
import AppRoutes from './router/AppRoutes'
import AuthBootstrap from './components/guards/AuthBootstrap'

function App() {
  return (
    <BrowserRouter>
      <AuthBootstrap>
        <AppRoutes />
      </AuthBootstrap>
    </BrowserRouter>
  )
}

export default App
