import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'
import { useAuth } from './hooks/useAuth'
import Layout from './components/Layout/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Equipment from './pages/Equipment'
import Lockouts from './pages/Lockouts'
import LockoutDetail from './pages/LockoutDetail'
import Fs82Records from './pages/Fs82Records'
import Fs03Records from './pages/Fs03Records'
import Fs81Records from './pages/Fs81Records'
import Users from './pages/Users'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'
import LoadingSpinner from './components/UI/LoadingSpinner'
import ErrorBoundary from './components/UI/ErrorBoundary'
import WelcomeMessage from './components/UI/WelcomeMessage'
import { TOAST_CONFIG } from './config/errorMessages'

// Componente para rutas protegidas
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  return children
}

// Componente para rutas públicas (solo accesibles sin autenticación)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }
  
  if (user) {
    return <Navigate to="/dashboard" replace />
  }
  
  return children
}

function AppRoutes() {
  const { 
    showWelcomeMessage, 
    showGoodbyeMessage, 
    setShowWelcomeMessage, 
    setShowGoodbyeMessage 
  } = useAuth()

  return (
    <>
      <Routes>
        {/* Rutas públicas */}
        <Route 
          path="/login" 
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } 
        />
        
        {/* Rutas protegidas */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="equipment" element={<Equipment />} />
          <Route path="lockouts" element={<Lockouts />} />
          <Route path="lockouts/:id" element={<LockoutDetail />} />
          <Route path="fs82-records" element={<Fs82Records />} />
          <Route path="fs03-records" element={<Fs03Records />} />
          <Route path="fs81-records" element={<Fs81Records />} />
          <Route path="users" element={<Users />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        
        {/* Página 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* Mensajes de bienvenida y despedida */}
      <WelcomeMessage
        show={showWelcomeMessage}
        type="welcome"
        onClose={() => setShowWelcomeMessage(false)}
      />
      
      <WelcomeMessage
        show={showGoodbyeMessage}
        type="goodbye"
        onClose={() => setShowGoodbyeMessage(false)}
      />
    </>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <AppRoutes />
        </div>
        <Toaster
          position={TOAST_CONFIG.position}
          toastOptions={{
            duration: TOAST_CONFIG.duration.info,
            style: TOAST_CONFIG.style,
            success: {
              duration: TOAST_CONFIG.duration.success,
              iconTheme: TOAST_CONFIG.success.iconTheme,
            },
            error: {
              duration: TOAST_CONFIG.duration.error,
              iconTheme: TOAST_CONFIG.error.iconTheme,
            },
            loading: {
              iconTheme: TOAST_CONFIG.loading.iconTheme,
            },
          }}
        />
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App