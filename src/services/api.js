import axios from 'axios'
import toast from 'react-hot-toast'

// Configuración base de la API
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// Interceptor para agregar el token de autenticación
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor para manejar respuestas y errores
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
          if (window.location.pathname !== '/login') {
            toast.error('Sesión expirada. Por favor, inicia sesión nuevamente.')
            window.location.href = '/login'
          }
          break
        
        case 403:
          toast.error('No tienes permisos para realizar esta acción')
          break
        
        case 404:
          toast.error('Recurso no encontrado')
          break
        
        case 422:
          // Errores de validación
          const errors = response.data.errors
          if (errors) {
            Object.values(errors).flat().forEach(error => {
              toast.error(error)
            })
          } else {
            toast.error(response.data.message || 'Error de validación')
          }
          break
        
        case 500:
          toast.error('Error interno del servidor. Por favor, intenta más tarde.')
          break
        
        default:
          toast.error(response.data.message || 'Ha ocurrido un error')
      }
    } else if (error.request) {
      // Error de red
      toast.error('Error de conexión. Verifica tu conexión a internet.')
    } else {
      // Error desconocido
      toast.error('Ha ocurrido un error inesperado')
    }

    return Promise.reject(error)
  }
)

export default api