import React from 'react'
import { 
  AlertTriangle, 
  Server, 
  Wifi,
  Lock,
  Search,
  RotateCcw,
  Home
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const ErrorPage = ({ 
  statusCode = 500, 
  title, 
  message, 
  onRetry, 
  showHomeButton = true,
  showRetryButton = true 
}) => {
  const navigate = useNavigate()

  const getErrorConfig = (code) => {
    switch (code) {
      case 400:
        return {
          icon: AlertTriangle,
          iconColor: 'text-yellow-600',
          iconBg: 'bg-yellow-100',
          title: title || 'Solicitud Incorrecta',
          message: message || 'Los datos enviados no son válidos. Por favor, verifica la información e intenta nuevamente.',
          color: 'yellow'
        }
      case 401:
        return {
          icon: Lock,
          iconColor: 'text-red-600',
          iconBg: 'bg-red-100',
          title: title || 'No Autorizado',
          message: message || 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
          color: 'red'
        }
      case 403:
        return {
          icon: Lock,
          iconColor: 'text-red-600',
          iconBg: 'bg-red-100',
          title: title || 'Acceso Denegado',
          message: message || 'No tienes permisos para acceder a este recurso.',
          color: 'red'
        }
      case 404:
        return {
          icon: Search,
          iconColor: 'text-blue-600',
          iconBg: 'bg-blue-100',
          title: title || 'Página No Encontrada',
          message: message || 'La página que buscas no existe o ha sido movida.',
          color: 'blue'
        }
      case 422:
        return {
          icon: AlertTriangle,
          iconColor: 'text-orange-600',
          iconBg: 'bg-orange-100',
          title: title || 'Datos No Válidos',
          message: message || 'Los datos proporcionados no cumplen con los requisitos necesarios.',
          color: 'orange'
        }
      case 500:
        return {
          icon: Server,
          iconColor: 'text-red-600',
          iconBg: 'bg-red-100',
          title: title || 'Error del Servidor',
          message: message || 'Ha ocurrido un error interno en el servidor. Nuestro equipo ha sido notificado.',
          color: 'red'
        }
      case 502:
      case 503:
      case 504:
        return {
          icon: Wifi,
          iconColor: 'text-gray-600',
          iconBg: 'bg-gray-100',
          title: title || 'Servicio No Disponible',
          message: message || 'El servicio no está disponible temporalmente. Por favor, intenta más tarde.',
          color: 'gray'
        }
      default:
        return {
          icon: AlertTriangle,
          iconColor: 'text-red-600',
          iconBg: 'bg-red-100',
          title: title || 'Error Inesperado',
          message: message || 'Ha ocurrido un error inesperado. Por favor, intenta nuevamente.',
          color: 'red'
        }
    }
  }

  const config = getErrorConfig(statusCode)
  const IconComponent = config.icon

  const handleGoHome = () => {
    navigate('/dashboard')
  }

  const handleRetry = () => {
    if (onRetry) {
      onRetry()
    } else {
      window.location.reload()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          {/* Icono */}
          <div className={`mx-auto flex items-center justify-center h-16 w-16 rounded-full ${config.iconBg} mb-6`}>
            <IconComponent className={`h-8 w-8 ${config.iconColor}`} />
          </div>
          
          {/* Código de error */}
          <div className="text-6xl font-bold text-gray-300 mb-2">
            {statusCode}
          </div>
          
          {/* Título */}
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {config.title}
          </h1>
          
          {/* Mensaje */}
          <p className="text-gray-600 mb-8 leading-relaxed">
            {config.message}
          </p>
          
          {/* Botones de acción */}
          <div className="space-y-4">
            {showRetryButton && (
              <button
                onClick={handleRetry}
                className={`w-full flex items-center justify-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200`}
              >
                <RotateCcw className="h-5 w-5 mr-2" />
                Intentar de nuevo
              </button>
            )}
            
            {showHomeButton && (
              <button
                onClick={handleGoHome}
                className="w-full flex items-center justify-center px-6 py-3 border border-gray-300 rounded-md shadow-sm text-base font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
              >
                <Home className="h-5 w-5 mr-2" />
                Ir al inicio
              </button>
            )}
          </div>
          
          {/* Información adicional */}
          <div className="mt-8 text-sm text-gray-500">
            <p>Si el problema persiste, contacta al administrador del sistema.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ErrorPage