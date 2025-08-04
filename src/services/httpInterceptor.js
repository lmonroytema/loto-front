import axios from 'axios'
import toast from 'react-hot-toast'

// Configuración base de axios
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

// Interceptor de solicitudes
api.interceptors.request.use(
  (config) => {
    // Agregar token de autenticación si existe
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // Agregar timestamp para evitar cache
    config.headers['X-Requested-At'] = new Date().getTime()
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor de respuestas
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    const { response } = error

    if (response) {
      switch (response.status) {
        case 401:
          // Token expirado o inválido
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          toast.error('Sesión expirada. Por favor, inicia sesión nuevamente.')
          window.location.href = '/login'
          break
        
        case 403:
          toast.error('No tienes permisos para realizar esta acción.')
          break
        
        case 404:
          toast.error('Recurso no encontrado.')
          break
        
        case 422:
          // Errores de validación
          if (response.data.errors) {
            const errors = Object.values(response.data.errors).flat()
            errors.forEach(error => toast.error(error))
          } else if (response.data.message) {
            toast.error(response.data.message)
          }
          break
        
        case 429:
          toast.error('Demasiadas solicitudes. Por favor, espera un momento.')
          break
        
        case 500:
          toast.error('Error interno del servidor. Por favor, contacta al administrador.')
          break
        
        default:
          toast.error('Ha ocurrido un error inesperado.')
      }
    } else if (error.request) {
      // Error de red
      toast.error('Error de conexión. Verifica tu conexión a internet.')
    } else {
      // Error de configuración
      toast.error('Error en la configuración de la solicitud.')
    }

    return Promise.reject(error)
  }
)

export default api