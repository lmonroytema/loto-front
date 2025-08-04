import api from './api'

export const equipmentService = {
  // Obtener todos los equipos
  async getAll(params = {}) {
    const response = await api.get('/equipment', { params })
    return response.data
  },

  // Obtener un equipo por ID
  async getById(id) {
    const response = await api.get(`/equipment/${id}`)
    return response.data
  },

  // Crear nuevo equipo
  async create(equipmentData) {
    const response = await api.post('/equipment', equipmentData)
    return response.data
  },

  // Actualizar equipo
  async update(id, equipmentData) {
    const response = await api.put(`/equipment/${id}`, equipmentData)
    return response.data
  },

  // Eliminar equipo
  async delete(id) {
    const response = await api.delete(`/equipment/${id}`)
    return response.data
  },

  // Cambiar estado del equipo
  async changeStatus(id, status, notes = null) {
    const response = await api.patch(`/equipment/${id}/status`, { status, notes })
    return response.data
  }
}