import React, { useState, useEffect } from 'react'
import { X, User, Clock } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getWelcomeMessage, getGoodbyeMessage } from '../../config/errorMessages'

const WelcomeMessage = ({ show, type, onClose }) => {
  const { user } = useAuth()
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (show) {
      setIsVisible(true)
      // Auto-cerrar después de 5 segundos
      const timer = setTimeout(() => {
        handleClose()
      }, 5000)
      
      return () => clearTimeout(timer)
    }
  }, [show])

  const handleClose = () => {
    setIsVisible(false)
    setTimeout(() => {
      onClose()
    }, 300) // Esperar a que termine la animación
  }

  const getMessageContent = () => {
    if (type === 'welcome') {
      const welcomeMsg = getWelcomeMessage(user?.name || 'Usuario', user?.role)
      return {
        title: welcomeMsg.title,
        subtitle: `Bienvenido de vuelta, ${welcomeMsg.subtitle}`,
        role: welcomeMsg.role,
        icon: User,
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        iconColor: 'text-green-600',
        titleColor: 'text-green-800',
        subtitleColor: 'text-green-600'
      }
    } else {
      const goodbyeMsg = getGoodbyeMessage(user?.name || 'Usuario')
      return {
        title: goodbyeMsg.title,
        subtitle: goodbyeMsg.subtitle,
        icon: Clock,
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        iconColor: 'text-blue-600',
        titleColor: 'text-blue-800',
        subtitleColor: 'text-blue-600'
      }
    }
  }

  const content = getMessageContent()
  const IconComponent = content.icon

  if (!show) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div 
        className={`
          max-w-md w-full ${content.bgColor} ${content.borderColor} border rounded-lg shadow-lg p-6
          transform transition-all duration-300 ease-in-out
          ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}
        `}
      >
        {/* Botón de cerrar */}
        <div className="flex justify-end mb-2">
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Contenido principal */}
        <div className="text-center">
          {/* Icono */}
          <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 mb-4`}>
            <IconComponent className={`h-6 w-6 ${content.iconColor}`} />
          </div>

          {/* Título */}
          <h3 className={`text-lg font-medium mb-2 ${content.titleColor}`}>
            {content.title}
          </h3>

          {/* Subtítulo */}
          <p className={`text-sm font-medium mb-2 ${content.subtitleColor}`}>
            {content.subtitle}
          </p>

          {/* Rol para bienvenida */}
          {type === 'welcome' && content.role && (
            <p className="text-xs text-gray-500 mb-4">
              {content.role}
            </p>
          )}

          {/* Botón de acción */}
          <div className="mt-6">
            <button
              onClick={handleClose}
              className={`
                w-full px-4 py-2 text-sm font-medium text-white rounded-md
                ${type === 'welcome' 
                  ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500' 
                  : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
                }
                focus:outline-none focus:ring-2 focus:ring-offset-2
                transition-colors duration-200
              `}
            >
              {type === 'welcome' ? 'Continuar' : 'Cerrar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WelcomeMessage