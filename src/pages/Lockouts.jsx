import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { 
  Plus, 
  Search, 
  Filter, 
  Lock, 
  Unlock, 
  Clock, 
  Eye, 
  Edit, 
  AlertTriangle,
  CheckCircle,
  Users,
  Calendar,
  MapPin
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import api from '../services/api'
import { lockoutService } from '../services/lockoutService'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import Badge from '../components/UI/Badge'
import Modal from '../components/UI/Modal'
import { useAuth } from '../hooks/useAuth'
import { useErrorHandler } from '../hooks/useErrorHandler'

const Lockouts = () => {
  const { user } = useAuth()
  const { handleError } = useErrorHandler()
  const queryClient = useQueryClient()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showExtendModal, setShowExtendModal] = useState(false)
  const [showReleaseModal, setShowReleaseModal] = useState(false)
  const [selectedLockout, setSelectedLockout] = useState(null)
  const [formData, setFormData] = useState({
    equipment_id: '',
    work_description: '',
    estimated_duration: '',
    energy_types: [],
    notes: ''
  })
  const [extensionData, setExtensionData] = useState({
    new_estimated_end: '',
    extension_reason: ''
  })
  const [releaseData, setReleaseData] = useState({
    release_notes: '',
    verification_completed: false
  })

  // Obtener bloqueos
  const { data: lockouts, isLoading, refetch } = useQuery(
    ['lockouts', searchTerm, statusFilter],
    async () => {
      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      if (statusFilter !== 'all') params.append('status', statusFilter)
      
      const response = await lockoutService.getAll(Object.fromEntries(params))
      return response
    }
  )

  // Obtener equipos para el formulario
  const { data: equipment } = useQuery('equipment-list', async () => {
    const response = await api.get('/equipment?status=disponible')
    return response.data
  })

  // Mutación para crear bloqueo
  const createMutation = useMutation(lockoutService.create, {
    onSuccess: () => {
      toast.success('Bloqueo creado exitosamente')
      setShowCreateModal(false)
      setFormData({
        equipment_id: '',
        work_description: '',
        estimated_duration: '',
        energy_types: [],
        notes: ''
      })
      queryClient.invalidateQueries('lockouts')
      queryClient.invalidateQueries('dashboard-stats')
    },
    onError: handleError
  })

  // Mutación para extender bloqueo
  const extendMutation = useMutation(
    ({ id, data }) => lockoutService.extend(id, data),
    {
      onSuccess: () => {
        toast.success('Bloqueo extendido exitosamente')
        setShowExtendModal(false)
        setSelectedLockout(null)
        setExtensionData({ new_estimated_end: '', extension_reason: '' })
        queryClient.invalidateQueries('lockouts')
      },
      onError: handleError
    }
  )

  // Mutación para liberar bloqueo
  const releaseMutation = useMutation(
    ({ id, data }) => lockoutService.release(id, data),
    {
      onSuccess: () => {
        toast.success('Bloqueo liberado exitosamente')
        setShowReleaseModal(false)
        setSelectedLockout(null)
        setReleaseData({ release_notes: '', verification_completed: false })
        queryClient.invalidateQueries('lockouts')
        queryClient.invalidateQueries('dashboard-stats')
      },
      onError: handleError
    }
  )

  const handleCreateSubmit = (e) => {
    e.preventDefault()
    createMutation.mutate(formData)
  }

  const handleExtendSubmit = (e) => {
    e.preventDefault()
    extendMutation.mutate({
      id: selectedLockout.id,
      data: extensionData
    })
  }

  const handleReleaseSubmit = (e) => {
    e.preventDefault()
    releaseMutation.mutate({
      id: selectedLockout.id,
      data: releaseData
    })
  }

  const getStatusBadge = (status) => {
    const variants = {
      activo: 'danger',
      liberado: 'success',
      extendido: 'warning',
      vencido: 'dark'
    }
    
    const labels = {
      activo: 'Activo',
      liberado: 'Liberado',
      extendido: 'Extendido',
      vencido: 'Vencido'
    }

    return (
      <Badge variant={variants[status] || 'default'}>
        {labels[status] || status}
      </Badge>
    )
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'activo':
        return <Lock className="h-4 w-4 text-danger-500" />
      case 'liberado':
        return <CheckCircle className="h-4 w-4 text-success-500" />
      case 'extendido':
        return <Clock className="h-4 w-4 text-warning-500" />
      case 'vencido':
        return <AlertTriangle className="h-4 w-4 text-gray-500" />
      default:
        return <Lock className="h-4 w-4 text-gray-500" />
    }
  }

  const canExtend = (lockout) => {
    return lockout.status === 'activo' && (user?.role === 'admin' || user?.role === 'supervisor')
  }

  const canRelease = (lockout) => {
    return lockout.status === 'activo' || lockout.status === 'extendido'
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
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Bloqueos</h1>
          <p className="mt-1 text-sm text-gray-600">
            Administra los bloqueos LOTO del sistema
          </p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="btn-primary mt-4 sm:mt-0"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Bloqueo
        </button>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar bloqueos..."
                className="input pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          {/* Status filter */}
          <div className="sm:w-48">
            <select
              className="input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Todos los estados</option>
              <option value="activo">Activo</option>
              <option value="extendido">Extendido</option>
              <option value="liberado">Liberado</option>
              <option value="vencido">Vencido</option>
            </select>
          </div>
        </div>
      </div>

      {/* Lockouts List */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Equipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trabajo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Responsable
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duración
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {lockouts?.data?.map((lockout) => (
                <tr key={lockout.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-lg bg-primary-100 flex items-center justify-center">
                          {getStatusIcon(lockout.status)}
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {lockout.equipment?.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {lockout.equipment?.code}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {lockout.work_description}
                    </div>
                    <div className="text-sm text-gray-500">
                      <MapPin className="inline h-3 w-3 mr-1" />
                      {lockout.equipment?.location}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(lockout.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{lockout.created_by?.name}</div>
                    <div className="text-sm text-gray-500 flex items-center">
                      <Users className="h-3 w-3 mr-1" />
                      {lockout.workers_count || 0} trabajadores
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 flex items-center">
                      <Calendar className="h-3 w-3 mr-1" />
                      {new Date(lockout.estimated_end).toLocaleDateString('es-ES')}
                    </div>
                    <div className="text-sm text-gray-500">
                      {lockout.estimated_duration}h estimadas
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <Link
                        to={`/lockouts/${lockout.id}`}
                        className="text-primary-600 hover:text-primary-900"
                        title="Ver detalle"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      
                      {canExtend(lockout) && (
                        <button
                          onClick={() => {
                            setSelectedLockout(lockout)
                            setShowExtendModal(true)
                          }}
                          className="text-warning-600 hover:text-warning-900"
                          title="Extender bloqueo"
                        >
                          <Clock className="h-4 w-4" />
                        </button>
                      )}
                      
                      {canRelease(lockout) && (
                        <button
                          onClick={() => {
                            setSelectedLockout(lockout)
                            setShowReleaseModal(true)
                          }}
                          className="text-success-600 hover:text-success-900"
                          title="Liberar bloqueo"
                        >
                          <Unlock className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {lockouts?.data?.length === 0 && (
          <div className="text-center py-12">
            <Lock className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No hay bloqueos</h3>
            <p className="mt-1 text-sm text-gray-500">
              Comienza creando un nuevo bloqueo LOTO.
            </p>
            <div className="mt-6">
              <button 
                onClick={() => setShowCreateModal(true)}
                className="btn-primary"
              >
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Bloqueo
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Lockout Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Nuevo Bloqueo LOTO"
        size="lg"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Equipo
            </label>
            <select
              className="input"
              value={formData.equipment_id}
              onChange={(e) => setFormData({ ...formData, equipment_id: e.target.value })}
              required
            >
              <option value="">Seleccionar equipo</option>
              {equipment?.data?.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} - {item.code}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción del trabajo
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Duración estimada (horas)
            </label>
            <input
              type="number"
              className="input"
              min="0.5"
              step="0.5"
              value={formData.estimated_duration}
              onChange={(e) => setFormData({ ...formData, estimated_duration: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipos de energía
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['eléctrica', 'mecánica', 'hidráulica', 'neumática', 'térmica', 'química'].map((type) => (
                <label key={type} className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    checked={formData.energy_types.includes(type)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({
                          ...formData,
                          energy_types: [...formData.energy_types, type]
                        })
                      } else {
                        setFormData({
                          ...formData,
                          energy_types: formData.energy_types.filter(t => t !== type)
                        })
                      }
                    }}
                  />
                  <span className="ml-2 text-sm text-gray-700 capitalize">{type}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notas adicionales
            </label>
            <textarea
              className="input"
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Notas adicionales..."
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
              {createMutation.isLoading ? 'Creando...' : 'Crear Bloqueo'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Extend Lockout Modal */}
      <Modal
        isOpen={showExtendModal}
        onClose={() => setShowExtendModal(false)}
        title="Extender Bloqueo"
        size="md"
      >
        <form onSubmit={handleExtendSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nueva fecha de finalización
            </label>
            <input
              type="datetime-local"
              className="input"
              value={extensionData.new_estimated_end}
              onChange={(e) => setExtensionData({ ...extensionData, new_estimated_end: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Razón de la extensión
            </label>
            <textarea
              className="input"
              rows={3}
              value={extensionData.extension_reason}
              onChange={(e) => setExtensionData({ ...extensionData, extension_reason: e.target.value })}
              placeholder="Explica por qué se necesita extender el bloqueo..."
              required
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowExtendModal(false)}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={extendMutation.isLoading}
              className="btn-warning"
            >
              {extendMutation.isLoading ? 'Extendiendo...' : 'Extender Bloqueo'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Release Lockout Modal */}
      <Modal
        isOpen={showReleaseModal}
        onClose={() => setShowReleaseModal(false)}
        title="Liberar Bloqueo"
        size="md"
      >
        <form onSubmit={handleReleaseSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notas de liberación
            </label>
            <textarea
              className="input"
              rows={3}
              value={releaseData.release_notes}
              onChange={(e) => setReleaseData({ ...releaseData, release_notes: e.target.value })}
              placeholder="Describe el estado final del equipo y trabajo realizado..."
              required
            />
          </div>

          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                checked={releaseData.verification_completed}
                onChange={(e) => setReleaseData({ ...releaseData, verification_completed: e.target.checked })}
                required
              />
              <span className="ml-2 text-sm text-gray-700">
                Confirmo que se ha verificado que el equipo está seguro para operar
              </span>
            </label>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowReleaseModal(false)}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={releaseMutation.isLoading}
              className="btn-success"
            >
              {releaseMutation.isLoading ? 'Liberando...' : 'Liberar Bloqueo'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Lockouts