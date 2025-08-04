// Configuración centralizada de mensajes de error y configuraciones del sistema

export const ERROR_MESSAGES = {
  // Errores de autenticación
  401: {
    title: 'No autorizado',
    message: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
    action: 'redirect_login'
  },
  
  // Errores de permisos
  403: {
    title: 'Acceso denegado',
    message: 'No tienes permisos para acceder a este recurso.',
    action: 'show_error'
  },
  
  // Errores de solicitud
  400: {
    title: 'Solicitud incorrecta',
    message: 'Los datos enviados no son válidos. Por favor, verifica la información.',
    action: 'show_error'
  },
  
  // Errores de validación
  422: {
    title: 'Error de validación',
    message: 'Algunos campos contienen errores. Por favor, revisa la información.',
    action: 'show_error'
  },
  
  // Errores de recurso no encontrado
  404: {
    title: 'Recurso no encontrado',
    message: 'El recurso solicitado no existe o ha sido eliminado.',
    action: 'show_error'
  },
  
  // Errores de límite de solicitudes
  429: {
    title: 'Demasiadas solicitudes',
    message: 'Has excedido el límite de solicitudes. Intenta nuevamente en unos minutos.',
    action: 'show_error'
  },
  
  // Errores del servidor
  500: {
    title: 'Error interno del servidor',
    message: 'Ha ocurrido un error en el servidor. Nuestro equipo ha sido notificado.',
    action: 'show_error'
  },
  
  501: {
    title: 'Funcionalidad no implementada',
    message: 'Esta funcionalidad aún no está disponible.',
    action: 'show_error'
  },
  
  502: {
    title: 'Error de puerta de enlace',
    message: 'El servidor está temporalmente no disponible. Intenta nuevamente en unos minutos.',
    action: 'show_error'
  },
  
  503: {
    title: 'Servicio no disponible',
    message: 'El servicio está temporalmente fuera de línea por mantenimiento.',
    action: 'show_error'
  },
  
  504: {
    title: 'Tiempo de espera agotado',
    message: 'El servidor tardó demasiado en responder. Intenta nuevamente.',
    action: 'show_error'
  },
  
  // Error de red
  network: {
    title: 'Error de conexión',
    message: 'No se pudo conectar al servidor. Verifica tu conexión a internet.',
    action: 'show_error'
  },
  
  // Error genérico
  default: {
    title: 'Error inesperado',
    message: 'Ha ocurrido un error inesperado. Por favor, intenta nuevamente.',
    action: 'show_error'
  }
}

export const SUCCESS_MESSAGES = {
  login: {
    welcome: {
      morning: '¡Buenos días! Bienvenido de vuelta',
      afternoon: '¡Buenas tardes! Bienvenido de vuelta',
      evening: '¡Buenas noches! Bienvenido de vuelta',
      night: '¡Hola! Bienvenido de vuelta'
    }
  },
  
  logout: {
    goodbye: {
      morning: '¡Que tengas un excelente día!',
      afternoon: '¡Que tengas una excelente tarde!',
      evening: '¡Que tengas una excelente noche!',
      night: '¡Que descanses bien!'
    }
  }
}

export const TOAST_CONFIG = {
  position: 'top-right',
  duration: {
    success: 3000,
    error: 5000,
    info: 4000,
    warning: 4000
  },
  style: {
    background: '#363636',
    color: '#fff',
    borderRadius: '8px',
    fontSize: '14px',
    maxWidth: '400px'
  },
  success: {
    iconTheme: {
      primary: '#4ade80',
      secondary: '#fff',
    },
  },
  error: {
    iconTheme: {
      primary: '#ef4444',
      secondary: '#fff',
    },
  },
  loading: {
    iconTheme: {
      primary: '#3b82f6',
      secondary: '#fff',
    },
  }
}

export const ERROR_BOUNDARY_CONFIG = {
  fallbackComponent: {
    title: 'Algo salió mal',
    message: 'Ha ocurrido un error inesperado en la aplicación.',
    showDetails: process.env.NODE_ENV === 'development',
    actions: {
      retry: 'Intentar nuevamente',
      reload: 'Recargar página',
      home: 'Ir al inicio'
    }
  }
}

// Función para obtener el saludo según la hora del día
export const getTimeBasedGreeting = () => {
  const hour = new Date().getHours()
  
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 18) return 'afternoon'
  if (hour >= 18 && hour < 22) return 'evening'
  return 'night'
}

// Función para obtener el mensaje de error apropiado
export const getErrorMessage = (statusCode, customMessage = null) => {
  const errorConfig = ERROR_MESSAGES[statusCode] || ERROR_MESSAGES.default
  
  return {
    ...errorConfig,
    message: customMessage || errorConfig.message
  }
}

// Función para obtener mensaje de bienvenida personalizado
export const getWelcomeMessage = (userName, userRole) => {
  const timeOfDay = getTimeBasedGreeting()
  const baseMessage = SUCCESS_MESSAGES.login.welcome[timeOfDay]
  
  return {
    title: baseMessage,
    subtitle: `${userName}`,
    role: userRole ? `Rol: ${userRole}` : null
  }
}

// Función para obtener mensaje de despedida personalizado
export const getGoodbyeMessage = (userName) => {
  const timeOfDay = getTimeBasedGreeting()
  const baseMessage = SUCCESS_MESSAGES.logout.goodbye[timeOfDay]
  
  return {
    title: baseMessage,
    subtitle: `Hasta pronto, ${userName}`,
  }
}