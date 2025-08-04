import React, { createContext, useContext, useReducer, useEffect, useState } from 'react'
import { authService } from '../services/authService'
import toast from 'react-hot-toast'
import useErrorHandler from '../hooks/useErrorHandler'

const AuthContext = createContext()

// Estados de autenticación
const authReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_USER':
      return { ...state, user: action.payload, loading: false }
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false }
    case 'LOGOUT':
      return { user: null, loading: false, error: null }
    default:
      return state
  }
}

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    loading: true,
    error: null
  })
  
  const [showWelcomeMessage, setShowWelcomeMessage] = useState(false)
  const [showGoodbyeMessage, setShowGoodbyeMessage] = useState(false)
  const { handleError } = useErrorHandler()

  // Verificar si hay un token guardado al cargar la aplicación
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token')
      if (token) {
        try {
          const user = await authService.getProfile()
          dispatch({ type: 'SET_USER', payload: user })
        } catch (error) {
          localStorage.removeItem('token')
          dispatch({ type: 'SET_LOADING', payload: false })
        }
      } else {
        dispatch({ type: 'SET_LOADING', payload: false })
      }
    }

    initAuth()
  }, [])

  // Función de login
  const login = async (credentials) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      const response = await authService.login(credentials)
      
      localStorage.setItem('token', response.token)
      dispatch({ type: 'SET_USER', payload: response.user })
      
      // Mostrar mensaje de bienvenida
      setShowWelcomeMessage(true)
      
      return response
    } catch (error) {
      const handledError = handleError(error)
      dispatch({ type: 'SET_ERROR', payload: handledError.message })
      throw handledError
    }
  }

  // Función de logout
  const logout = async () => {
    try {
      await authService.logout()
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
    } finally {
      localStorage.removeItem('token')
      dispatch({ type: 'LOGOUT' })
      
      // Mostrar mensaje de despedida
      setShowGoodbyeMessage(true)
    }
  }

  // Función para actualizar el perfil del usuario
  const updateProfile = async (profileData) => {
    try {
      const updatedUser = await authService.updateProfile(profileData)
      dispatch({ type: 'SET_USER', payload: updatedUser })
      toast.success('Perfil actualizado correctamente')
      return updatedUser
    } catch (error) {
      const handledError = handleError(error)
      throw handledError
    }
  }

  // Función para cambiar contraseña
  const changePassword = async (passwordData) => {
    try {
      await authService.changePassword(passwordData)
      toast.success('Contraseña cambiada correctamente')
    } catch (error) {
      const handledError = handleError(error)
      throw handledError
    }
  }

  const value = {
    user: state.user,
    loading: state.loading,
    error: state.error,
    showWelcomeMessage,
    showGoodbyeMessage,
    setShowWelcomeMessage,
    setShowGoodbyeMessage,
    login,
    logout,
    updateProfile,
    changePassword
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider')
  }
  return context
}