import React from 'react'
import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Icono de error */}
        <div className="mb-8">
          <div className="mx-auto w-24 h-24 bg-red-100 rounded-full flex items-center justify-center">
            <span className="text-4xl font-bold text-red-600">404</span>
          </div>
        </div>

        {/* Título */}
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Página no encontrada
        </h1>

        {/* Descripción */}
        <p className="text-gray-600 mb-8 leading-relaxed">
          Lo sentimos, la página que estás buscando no existe o ha sido movida. 
          Verifica la URL o regresa al inicio.
        </p>

        {/* Botones de acción */}
        <div className="space-y-4">
          <Link
            to="/dashboard"
            className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
          >
            <Home className="w-5 h-5 mr-2" />
            Ir al Dashboard
          </Link>

          <button
            onClick={() => window.history.back()}
            className="w-full inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver atrás
          </button>
        </div>

        {/* Enlaces adicionales */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-4">¿Necesitas ayuda?</p>
          <div className="flex justify-center space-x-6 text-sm">
            <Link 
              to="/dashboard" 
              className="text-blue-600 hover:text-blue-800 transition-colors duration-200"
            >
              Dashboard
            </Link>
            <Link 
              to="/equipment" 
              className="text-blue-600 hover:text-blue-800 transition-colors duration-200"
            >
              Equipos
            </Link>
            <Link 
              to="/lockouts" 
              className="text-blue-600 hover:text-blue-800 transition-colors duration-200"
            >
              Bloqueos
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NotFound