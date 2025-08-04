import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  Edit, 
  Trash2, 
  Download, 
  Eye,
  MapPin,
  Camera,
  X,
  Save,
  AlertTriangle,
  CheckCircle,
  Clock,
  Lock,
  Unlock
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import fs81Service from '../services/fs81Service'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import Modal from '../components/UI/Modal'
import Badge from '../components/UI/Badge'

const Fs81Records = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [formData, setFormData] = useState({
    equipment_id: '',
    lockout_purpose: '',
    energy_sources: [],
    lockout_devices: [],
    authorized_personnel: [],
    isolation_verification: [],
    notes: ''
  })

  const queryClient = useQueryClient()

  const { data: records, isLoading } = useQuery(
    ['fs81-records', searchTerm, statusFilter],
    () => fs81Service.getAll({ search: searchTerm, status: statusFilter }),
    {
      onError: (error) => {
        toast.error('Error al cargar los registros FS-81')
      }
    }
  )

  const createMutation = useMutation(fs81Service.create, {
    onSuccess: () => {
      queryClient.invalidateQueries(['fs81-records'])
      setShowCreateModal(false)
      resetForm()
      toast.success('Registro FS-81 creado exitosamente')
    },
    onError: (error) => {
      toast.error('Error al crear el registro FS-81')
    }
  })

  const deleteMutation = useMutation(fs81Service.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries(['fs81-records'])
      toast.success('Registro eliminado exitosamente')
    },
    onError: (error) => {
      toast.error('Error al eliminar el registro')
    }
  })

  const resetForm = () => {
    setFormData({
      equipment_id: '',
      lockout_purpose: '',
      energy_sources: [],
      lockout_devices: [],
      authorized_personnel: [],
      isolation_verification: [],
      notes: ''
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    createMutation.mutate(formData)
  }

  const handleDelete = (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar este registro?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleDownloadPDF = async (id) => {
    try {
      await fs81Service.generatePDF(id)
      toast.success('PDF generado exitosamente')
    } catch (error) {
      toast.error('Error al generar el PDF')
    }
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      'active': { color: 'green', text: 'Activo', icon: Lock },
      'inactive': { color: 'red', text: 'Inactivo', icon: Unlock },
      'pending': { color: 'yellow', text: 'Pendiente', icon: Clock },
      'completed': { color: 'blue', text: 'Completado', icon: CheckCircle }
    }
    
    const config = statusConfig[status] || { color: 'gray', text: status, icon: AlertTriangle }
    const IconComponent = config.icon
    
    return (
      <Badge color={config.color}>
        <IconComponent className="h-3 w-3 mr-1" />
        {config.text}
      </Badge>
    )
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Formularios FS-81</h1>
          <p className="text-gray-600">Control de bloqueos y etiquetado</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nuevo FS-81
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Buscar registros..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activo</option>
            <option value="inactive">Inactivo</option>
            <option value="pending">Pendiente</option>
            <option value="completed">Completado</option>
          </select>
        </div>
      </div>

      {/* Records Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Equipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Propósito del Bloqueo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {records?.data?.map((record) => (
                <tr key={record.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{record.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {record.equipment?.name || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="max-w-xs truncate">
                      {record.lockout_purpose}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(record.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(record.created_at).toLocaleDateString('es-ES')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => {
                          setSelectedRecord(record)
                          setShowViewModal(true)
                        }}
                        className="text-blue-600 hover:text-blue-900"
                        title="Ver detalles"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDownloadPDF(record.id)}
                        className="text-green-600 hover:text-green-900"
                        title="Descargar PDF"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Eliminar"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {(!records?.data || records.data.length === 0) && (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No hay registros</h3>
            <p className="mt-1 text-sm text-gray-500">
              Comience creando un nuevo formulario FS-81.
            </p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Crear Formulario FS-81"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ID del Equipo
              </label>
              <input
                type="text"
                value={formData.equipment_id}
                onChange={(e) => setFormData({ ...formData, equipment_id: e.target.value })}
                className="input"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Propósito del Bloqueo
            </label>
            <textarea
              value={formData.lockout_purpose}
              onChange={(e) => setFormData({ ...formData, lockout_purpose: e.target.value })}
              rows={3}
              className="input"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notas Adicionales
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              className="input"
            />
          </div>

          <div className="flex justify-end space-x-3">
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
              {createMutation.isLoading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Creando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Crear Registro
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Detalles del Formulario FS-81"
        size="lg"
      >
        {selectedRecord && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">ID</label>
                <p className="mt-1 text-sm text-gray-900">#{selectedRecord.id}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Estado</label>
                <div className="mt-1">
                  {getStatusBadge(selectedRecord.status)}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Equipo</label>
              <p className="mt-1 text-sm text-gray-900">{selectedRecord.equipment?.name || 'N/A'}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Propósito del Bloqueo</label>
              <p className="mt-1 text-sm text-gray-900">{selectedRecord.lockout_purpose}</p>
            </div>

            {selectedRecord.notes && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Notas</label>
                <p className="mt-1 text-sm text-gray-900">{selectedRecord.notes}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700">Fecha de Creación</label>
              <p className="mt-1 text-sm text-gray-900">
                {new Date(selectedRecord.created_at).toLocaleString('es-ES')}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Fs81Records