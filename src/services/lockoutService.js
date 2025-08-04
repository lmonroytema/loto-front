import api from './api'

export const lockoutService = {
  // Obtener todos los bloqueos
  async getAll(params = {}) {
    const response = await api.get('/lockouts', { params })
    return response.data
  },

  // Obtener un bloqueo por ID
  async getById(id) {
    const response = await api.get(`/lockouts/${id}`)
    return response.data
  },

  // Crear nuevo bloqueo
  async create(lockoutData) {
    const response = await api.post('/lockouts', lockoutData)
    return response.data
  },

  // Extender bloqueo
  async extend(id, extensionData) {
    const response = await api.patch(`/lockouts/${id}/extend`, extensionData)
    return response.data
  },

  // Liberar bloqueo
  async release(id, releaseData) {
    const response = await api.patch(`/lockouts/${id}/release`, releaseData)
    return response.data
  },

  // Agregar trabajador al bloqueo
  async addWorker(id, workerData) {
    const response = await api.post(`/lockouts/${id}/workers`, workerData)
    return response.data
  },

  // Marcar salida de trabajador
  async markWorkerExit(lockoutId, workerId, exitData) {
    const response = await api.patch(`/lockouts/${lockoutId}/workers/${workerId}/exit`, exitData)
    return response.data
  }
}