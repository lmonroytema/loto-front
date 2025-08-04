import { useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { getErrorMessage as getConfigErrorMessage } from '../config/errorMessages'

export const useErrorHandler = () => {
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleError = useCallback((error) => {
    console.error('Error capturado:', error)
    
    let errorConfig
    let statusCode
    
    if (error.response) {
      // Error de respuesta HTTP
      statusCode = error.response.status
      const serverMessage = error.response.data?.message
      
      // Usar configuración centralizada
      errorConfig = getConfigErrorMessage(statusCode, serverMessage)
      
      // Manejar errores de validación específicos para 422
      if (statusCode === 422 && error.response.data?.errors) {
        const validationErrors = Object.values(error.response.data.errors).flat()
        errorConfig.message = validationErrors.join(', ')
      }
      
      // Redirigir al login para errores 401
      if (statusCode === 401 && window.location.pathname !== '/login') {
        localStorage.removeItem('token')
        window.location.href = '/login'
        return
      }
    } else if (error.request) {
      // Error de red
      statusCode = 'network'
      errorConfig = getConfigErrorMessage('network')
    } else {
      // Error de configuración u otro
      statusCode = 'unknown'
      errorConfig = {
        title: 'Error inesperado',
        message: error.message || 'Ha ocurrido un error inesperado'
      }
    }

    setError({
      ...errorConfig,
      statusCode,
      originalError: error
    })

    // Mostrar toast para errores no críticos
    if (statusCode !== 401 && statusCode !== 403) {
      toast.error(errorConfig.message, {
        duration: 5000,
        position: 'top-right'
      })
    }

    return {
      ...errorConfig,
      statusCode,
      originalError: error
    }
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const executeWithErrorHandling = useCallback(async (asyncFunction) => {
    try {
      setIsLoading(true)
      setError(null)
      const result = await asyncFunction()
      return result
    } catch (error) {
      const handledError = handleError(error)
      throw handledError
    } finally {
      setIsLoading(false)
    }
  }, [handleError])

  return {
    error,
    isLoading,
    handleError,
    clearError,
    executeWithErrorHandling
  }
}

export default useErrorHandler