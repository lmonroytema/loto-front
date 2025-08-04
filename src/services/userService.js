import api from './api'

export const userService = {
  // Obtener todos los usuarios
  async getAll(params = {}) {
    const response = await api.get('/users', { params })
    return response.data
  },

  // Obtener un usuario por ID
  async getById(id) {
    const response = await api.get(`/users/${id}`)
    return response.data
  },

  // Crear nuevo usuario
  async create(userData) {
    const response = await api.post('/users', userData)
    return response.data
  },

  // Actualizar usuario
  async update(id, userData) {
    const response = await api.put(`/users/${id}`, userData)
    return response.data
  },

  // Eliminar usuario
  async delete(id) {
    const response = await api.delete(`/users/${id}`)
    return response.data
  },

  // Cambiar estado del usuario (activar/desactivar)
  async changeStatus(id, status) {
    const response = await api.patch(`/users/${id}/status`, { status })
    return response.data
  },

  // Resetear contraseña de usuario
  async resetPassword(id, newPassword) {
    const response = await api.patch(`/users/${id}/reset-password`, { password: newPassword })
    return response.data
  },

  // Obtener roles disponibles
  async getRoles() {
    const response = await api.get('/users/roles')
    return response.data
  },

  // Obtener estadísticas de usuarios
  async getStats() {
    const response = await api.get('/users/stats')
    return response.data
  },

  // Obtener actividad reciente de usuarios
  async getActivity(params = {}) {
    const response = await api.get('/users/activity', { params })
    return response.data
  },

  // Exportar lista de usuarios
  async export(params = {}) {
    const response = await api.get('/users/export', { 
      params,
      responseType: 'blob'
    })
    return response.data
  },

  // Enviar invitación por email
  async sendInvitation(email, role) {
    const response = await api.post('/users/invite', { email, role })
    return response.data
  },

  // Obtener permisos de usuario
  async getPermissions(id) {
    const response = await api.get(`/users/${id}/permissions`)
    return response.data
  },

  // Actualizar permisos de usuario
  async updatePermissions(id, permissions) {
    const response = await api.put(`/users/${id}/permissions`, { permissions })
    return response.data
  }
}