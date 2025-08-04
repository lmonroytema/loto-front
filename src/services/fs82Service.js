import api from './api'

export const fs82Service = {
  // Obtener todos los registros FS-82
  async getAll(params = {}) {
    const response = await api.get('/fs82-records', { params })
    return response.data
  },

  // Obtener un registro FS-82 por ID
  async getById(id) {
    const response = await api.get(`/fs82-records/${id}`)
    return response.data
  },

  // Crear nuevo registro FS-82
  async create(recordData) {
    const response = await api.post('/fs82-records', recordData)
    return response.data
  },

  // Actualizar registro FS-82
  async update(id, recordData) {
    const response = await api.put(`/fs82-records/${id}`, recordData)
    return response.data
  },

  // Eliminar registro FS-82
  async delete(id) {
    const response = await api.delete(`/fs82-records/${id}`)
    return response.data
  },

  // Cambiar estado del registro
  async changeStatus(id, status, notes = null) {
    const response = await api.patch(`/fs82-records/${id}/status`, { status, notes })
    return response.data
  },

  // Obtener estadísticas de registros FS-82
  async getStats(params = {}) {
    const response = await api.get('/fs82-records/stats', { params })
    return response.data
  },

  // Exportar registros FS-82
  async export(params = {}) {
    const response = await api.get('/fs82-records/export', { 
      params,
      responseType: 'blob'
    })
    return response.data
  },

  // Obtener tipos de registro disponibles
  async getTypes() {
    const response = await api.get('/fs82-records/types')
    return response.data
  },

  // Obtener equipos para formularios
  async getEquipment() {
    const response = await api.get('/equipment')
    return response.data
  },

  // Obtener bloqueos activos
  async getActiveLockouts() {
    const response = await api.get('/lockouts?status=activo')
    return response.data
  },

  // Descargar PDF de registro
  async downloadPDF(recordId) {
    const response = await api.get(`/fs82-records/${recordId}/pdf`, {
      responseType: 'blob'
    })
    
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `FS-82-${recordId}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
    
    return response.data
  },

  // Imprimir registro
  async print(recordId) {
    const response = await api.get(`/fs82-records/${recordId}/print`)
    const printWindow = window.open('', '_blank')
    printWindow.document.write(response.data)
    printWindow.document.close()
    printWindow.print()
    return response.data
  }
}