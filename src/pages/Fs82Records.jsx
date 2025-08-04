import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Plus,
  Calendar,
  User,
  Building,
  AlertTriangle,
  CheckCircle,
  Clock,
  Printer,
  Edit,
  Trash2,
  ExternalLink
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { fs82Service } from '../services/fs82Service'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import Badge from '../components/UI/Badge'
import Modal from '../components/UI/Modal'
import { useAuth } from '../hooks/useAuth'
import { useErrorHandler } from '../hooks/useErrorHandler'

const Fs82Records = () => {
  const { user } = useAuth()
  const { handleError } = useErrorHandler()
  const queryClient = useQueryClient()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState(null)
  
  const [formData, setFormData] = useState({
    lockout_id: '',
    equipment_id: '',
    work_description: '',
    energy_sources: [],
    isolation_points: [],
    verification_steps: [],
    authorized_personnel: [],
    notes: ''
  })

  // Obtener registros FS-82
  const { data: records, isLoading } = useQuery(
    ['fs82-records', { search: searchTerm, status: statusFilter, date: dateFilter }],
    () => fs82Service.getAll({
      search: searchTerm,
      status: statusFilter !== 'all' ? statusFilter : undefined,
      date: dateFilter
    })
  )

  // Obtener equipos para el formulario
  const { data: equipment } = useQuery('equipment-list', () => fs82Service.getEquipment())

  // Obtener bloqueos activos para el formulario
  const { data: activeLockouts } = useQuery('active-lockouts', () => fs82Service.getActiveLockouts())

  // Mutación para crear registro FS-82
  const createMutation = useMutation(
    (data) => fs82Service.create(data),
    {
      onSuccess: () => {
        toast.success('Registro FS-82 creado exitosamente')
        setShowCreateModal(false)
        resetForm()
        queryClient.invalidateQueries('fs82-records')
      },
      onError: handleError
    }
  )

  // Mutación para eliminar registro
  const deleteMutation = useMutation(
    (id) => fs82Service.delete(id),
    {
      onSuccess: () => {
        toast.success('Registro eliminado exitosamente')
        queryClient.invalidateQueries('fs82-records')
      },
      onError: handleError
    }
  )

  const resetForm = () => {
    setFormData({
      lockout_id: '',
      equipment_id: '',
      work_description: '',
      energy_sources: [],
      isolation_points: [],
      verification_steps: [],
      authorized_personnel: [],
      notes: ''
    })
  }

  const getStatusBadge = (status) => {
    const variants = {
      draft: 'secondary',
      pending: 'warning',
      approved: 'success',
      rejected: 'danger',
      completed: 'primary'
    }
    
    const labels = {
      draft: 'Borrador',
      pending: 'Pendiente',
      approved: 'Aprobado',
      rejected: 'Rechazado',
      completed: 'Completado'
    }

    return (
      <Badge variant={variants[status] || 'default'}>
        {labels[status] || status}
      </Badge>
    )
  }

  const handleDownloadPDF = async (recordId) => {
    try {
      await fs82Service.downloadPDF(recordId)
      toast.success('Descarga iniciada')
    } catch (error) {
      handleError(error)
    }
  }

  const handlePrint = async (recordId) => {
    try {
      await fs82Service.print(recordId)
    } catch (error) {
      handleError(error)
    }
  }

  const addEnergySource = () => {
    setFormData({
      ...formData,
      energy_sources: [...formData.energy_sources, { type: '', description: '', isolation_method: '' }]
    })
  }

  const removeEnergySource = (index) => {
    const newSources = formData.energy_sources.filter((_, i) => i !== index)
    setFormData({ ...formData, energy_sources: newSources })
  }

  const updateEnergySource = (index, field, value) => {
    const newSources = [...formData.energy_sources]
    newSources[index][field] = value
    setFormData({ ...formData, energy_sources: newSources })
  }

  const addIsolationPoint = () => {
    setFormData({
      ...formData,
      isolation_points: [...formData.isolation_points, { location: '', device_type: '', position: '', verified: false }]
    })
  }

  const removeIsolationPoint = (index) => {
    const newPoints = formData.isolation_points.filter((_, i) => i !== index)
    setFormData({ ...formData, isolation_points: newPoints })
  }

  const updateIsolationPoint = (index, field, value) => {
    const newPoints = [...formData.isolation_points]
    newPoints[index][field] = value
    setFormData({ ...formData, isolation_points: newPoints })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Registros FS-82</h1>
          <p className="mt-1 text-sm text-gray-600">
            Gestión de formularios de seguridad FS-82 para bloqueos
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Registro FS-82
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Buscar
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  className="input pl-10"
                  placeholder="Buscar por equipo, descripción..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado
              </label>
              <select
                className="input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Todos los estados</option>
                <option value="draft">Borrador</option>
                <option value="pending">Pendiente</option>
                <option value="approved">Aprobado</option>
                <option value="rejected">Rechazado</option>
                <option value="completed">Completado</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha
              </label>
              <input
                type="date"
                className="input"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearchTerm('')
                  setStatusFilter('all')
                  setDateFilter('')
                }}
                className="btn-secondary w-full"
              >
                <Filter className="h-4 w-4 mr-2" />
                Limpiar Filtros
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Records Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID / Equipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Descripción del Trabajo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha Creación
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Creado Por
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {records?.data?.map((record) => (
                <tr key={record.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        FS-82-{record.id}
                      </div>
                      <div className="text-sm text-gray-500">
                        {record.equipment?.name}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {record.work_description}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(record.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(record.created_at).toLocaleDateString('es-ES')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                        <User className="h-4 w-4 text-gray-600" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">
                          {record.created_by?.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => {
                          setSelectedRecord(record)
                          setShowViewModal(true)
                        }}
                        className="text-primary-600 hover:text-primary-900"
                        title="Ver detalles"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      
                      <button
                        onClick={() => handleDownloadPDF(record.id)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Descargar PDF"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      
                      <button
                        onClick={() => handlePrint(record.id)}
                        className="text-green-600 hover:text-green-900"
                        title="Imprimir"
                      >
                        <Printer className="h-4 w-4" />
                      </button>
                      
                      {record.lockout_id && (
                        <button
                          onClick={() => window.open(`/lockouts/${record.lockout_id}`, '_blank')}
                          className="text-purple-600 hover:text-purple-900"
                          title="Ver bloqueo relacionado"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </button>
                      )}
                      
                      {(user?.role === 'admin' || record.created_by?.id === user?.id) && (
                        <button
                          onClick={() => {
                            if (window.confirm('¿Estás seguro de que quieres eliminar este registro?')) {
                              deleteMutation.mutate(record.id)
                            }
                          }}
                          className="text-danger-600 hover:text-danger-900"
                          title="Eliminar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {records?.data?.length === 0 && (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay registros</h3>
              <p className="mt-1 text-sm text-gray-500">
                Comienza creando tu primer registro FS-82.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Nuevo Registro FS-82"
        size="xl"
      >
        <form onSubmit={(e) => {
          e.preventDefault()
          createMutation.mutate(formData)
        }} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bloqueo Relacionado (Opcional)
              </label>
              <select
                className="input"
                value={formData.lockout_id}
                onChange={(e) => setFormData({ ...formData, lockout_id: e.target.value })}
              >
                <option value="">Seleccionar bloqueo</option>
                {activeLockouts?.data?.map((lockout) => (
                  <option key={lockout.id} value={lockout.id}>
                    Bloqueo #{lockout.id} - {lockout.equipment?.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Equipo *
              </label>
              <select
                className="input"
                value={formData.equipment_id}
                onChange={(e) => setFormData({ ...formData, equipment_id: e.target.value })}
                required
              >
                <option value="">Seleccionar equipo</option>
                {equipment?.data?.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name} - {eq.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción del Trabajo *
            </label>
            <textarea
              className="input"
              rows={3}
              value={formData.work_description}
              onChange={(e) => setFormData({ ...formData, work_description: e.target.value })}
              placeholder="Describe el trabajo a realizar..."
              required
            />
          </div>

          {/* Energy Sources */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Fuentes de Energía
              </label>
              <button
                type="button"
                onClick={addEnergySource}
                className="btn-secondary btn-sm"
              >
                <Plus className="h-4 w-4 mr-1" />
                Agregar
              </button>
            </div>
            
            {formData.energy_sources.map((source, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3 p-3 border rounded-lg">
                <select
                  className="input"
                  value={source.type}
                  onChange={(e) => updateEnergySource(index, 'type', e.target.value)}
                  required
                >
                  <option value="">Tipo de energía</option>
                  <option value="eléctrica">Eléctrica</option>
                  <option value="mecánica">Mecánica</option>
                  <option value="hidráulica">Hidráulica</option>
                  <option value="neumática">Neumática</option>
                  <option value="térmica">Térmica</option>
                  <option value="química">Química</option>
                </select>
                
                <input
                  type="text"
                  className="input"
                  placeholder="Descripción"
                  value={source.description}
                  onChange={(e) => updateEnergySource(index, 'description', e.target.value)}
                  required
                />
                
                <input
                  type="text"
                  className="input"
                  placeholder="Método de aislamiento"
                  value={source.isolation_method}
                  onChange={(e) => updateEnergySource(index, 'isolation_method', e.target.value)}
                  required
                />
                
                <button
                  type="button"
                  onClick={() => removeEnergySource(index)}
                  className="btn-danger btn-sm"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Isolation Points */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Puntos de Aislamiento
              </label>
              <button
                type="button"
                onClick={addIsolationPoint}
                className="btn-secondary btn-sm"
              >
                <Plus className="h-4 w-4 mr-1" />
                Agregar
              </button>
            </div>
            
            {formData.isolation_points.map((point, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-3 p-3 border rounded-lg">
                <input
                  type="text"
                  className="input"
                  placeholder="Ubicación"
                  value={point.location}
                  onChange={(e) => updateIsolationPoint(index, 'location', e.target.value)}
                  required
                />
                
                <select
                  className="input"
                  value={point.device_type}
                  onChange={(e) => updateIsolationPoint(index, 'device_type', e.target.value)}
                  required
                >
                  <option value="">Tipo de dispositivo</option>
                  <option value="interruptor">Interruptor</option>
                  <option value="válvula">Válvula</option>
                  <option value="disyuntor">Disyuntor</option>
                  <option value="seccionador">Seccionador</option>
                  <option value="otro">Otro</option>
                </select>
                
                <select
                  className="input"
                  value={point.position}
                  onChange={(e) => updateIsolationPoint(index, 'position', e.target.value)}
                  required
                >
                  <option value="">Posición</option>
                  <option value="abierto">Abierto</option>
                  <option value="cerrado">Cerrado</option>
                  <option value="bloqueado">Bloqueado</option>
                </select>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    checked={point.verified}
                    onChange={(e) => updateIsolationPoint(index, 'verified', e.target.checked)}
                  />
                  <span className="ml-2 text-sm text-gray-700">Verificado</span>
                </label>
                
                <button
                  type="button"
                  onClick={() => removeIsolationPoint(index)}
                  className="btn-danger btn-sm"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notas Adicionales
            </label>
            <textarea
              className="input"
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Notas adicionales sobre el procedimiento..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={createMutation.isLoading}
              className="btn-primary"
            >
              {createMutation.isLoading ? 'Creando...' : 'Crear Registro'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title={`Registro FS-82-${selectedRecord?.id}`}
        size="xl"
      >
        {selectedRecord && (
          <div className="space-y-6">
            {/* Header Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Estado</label>
                <div className="mt-1">
                  {getStatusBadge(selectedRecord.status)}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Fecha de Creación</label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(selectedRecord.created_at).toLocaleString('es-ES')}
                </p>
              </div>
            </div>

            {/* Equipment Info */}
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-3">Información del Equipo</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Equipo</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRecord.equipment?.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Código</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRecord.equipment?.code}</p>
                </div>
              </div>
            </div>

            {/* Work Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Descripción del Trabajo</label>
              <p className="mt-1 text-sm text-gray-900">{selectedRecord.work_description}</p>
            </div>

            {/* Energy Sources */}
            {selectedRecord.energy_sources && selectedRecord.energy_sources.length > 0 && (
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-3">Fuentes de Energía</h4>
                <div className="space-y-3">
                  {selectedRecord.energy_sources.map((source, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-500">Tipo</label>
                          <p className="text-sm text-gray-900 capitalize">{source.type}</p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500">Descripción</label>
                          <p className="text-sm text-gray-900">{source.description}</p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500">Método de Aislamiento</label>
                          <p className="text-sm text-gray-900">{source.isolation_method}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Isolation Points */}
            {selectedRecord.isolation_points && selectedRecord.isolation_points.length > 0 && (
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-3">Puntos de Aislamiento</h4>
                <div className="space-y-3">
                  {selectedRecord.isolation_points.map((point, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-500">Ubicación</label>
                          <p className="text-sm text-gray-900">{point.location}</p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500">Tipo de Dispositivo</label>
                          <p className="text-sm text-gray-900 capitalize">{point.device_type}</p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500">Posición</label>
                          <p className="text-sm text-gray-900 capitalize">{point.position}</p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500">Verificado</label>
                          <div className="flex items-center">
                            {point.verified ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <AlertTriangle className="h-4 w-4 text-yellow-500" />
                            )}
                            <span className="ml-1 text-sm text-gray-900">
                              {point.verified ? 'Sí' : 'No'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {selectedRecord.notes && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Notas</label>
                <p className="mt-1 text-sm text-gray-900">{selectedRecord.notes}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={() => handleDownloadPDF(selectedRecord.id)}
                className="btn-secondary"
              >
                <Download className="h-4 w-4 mr-2" />
                Descargar PDF
              </button>
              <button
                onClick={() => handlePrint(selectedRecord.id)}
                className="btn-primary"
              >
                <Printer className="h-4 w-4 mr-2" />
                Imprimir
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Fs82Records