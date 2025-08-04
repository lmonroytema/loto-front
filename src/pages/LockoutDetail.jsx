import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { 
  ArrowLeft,
  Lock, 
  Unlock, 
  Clock, 
  Edit, 
  AlertTriangle,
  CheckCircle,
  Users,
  Calendar,
  MapPin,
  Settings,
  FileText,
  Plus,
  UserPlus,
  LogOut,
  Eye,
  Download,
  Zap,
  Wrench,
  Droplets,
  Wind,
  Flame,
  Beaker
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { lockoutService } from '../services/lockoutService'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import Badge from '../components/UI/Badge'
import Modal from '../components/UI/Modal'
import { useAuth } from '../hooks/useAuth'
import { useErrorHandler } from '../hooks/useErrorHandler'

const LockoutDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { handleError } = useErrorHandler()
  const queryClient = useQueryClient()
  
  const [showAddWorkerModal, setShowAddWorkerModal] = useState(false)
  const [showExitWorkerModal, setShowExitWorkerModal] = useState(false)
  const [showExtendModal, setShowExtendModal] = useState(false)
  const [showReleaseModal, setShowReleaseModal] = useState(false)
  const [selectedWorker, setSelectedWorker] = useState(null)
  
  const [workerData, setWorkerData] = useState({
    user_id: '',
    entry_notes: ''
  })
  const [exitData, setExitData] = useState({
    exit_notes: ''
  })
  const [extensionData, setExtensionData] = useState({
    new_estimated_end: '',
    extension_reason: ''
  })
  const [releaseData, setReleaseData] = useState({
    release_notes: '',
    verification_completed: false
  })

  // Obtener detalle del bloqueo
  const { data: lockout, isLoading } = useQuery(
    ['lockout', id],
    async () => {
      const response = await lockoutService.getById(id)
      return response.data
    },
    {
      enabled: !!id
    }
  )

  // Obtener usuarios disponibles para agregar como trabajadores
  const { data: availableUsers } = useQuery('available-users', async () => {
    const response = await api.get('/users?role=trabajador')
    return response.data
  })

  // Mutación para agregar trabajador
  const addWorkerMutation = useMutation(
    (data) => lockoutService.addWorker(id, data),
    {
      onSuccess: () => {
        toast.success('Trabajador agregado exitosamente')
        setShowAddWorkerModal(false)
        setWorkerData({ user_id: '', entry_notes: '' })
        queryClient.invalidateQueries(['lockout', id])
      },
      onError: handleError
    }
  )

  // Mutación para marcar salida de trabajador
  const exitWorkerMutation = useMutation(
    ({ workerId, data }) => lockoutService.markWorkerExit(id, workerId, data),
    {
      onSuccess: () => {
        toast.success('Salida de trabajador registrada')
        setShowExitWorkerModal(false)
        setSelectedWorker(null)
        setExitData({ exit_notes: '' })
        queryClient.invalidateQueries(['lockout', id])
      },
      onError: handleError
    }
  )

  // Mutación para extender bloqueo
  const extendMutation = useMutation(
    (data) => lockoutService.extend(id, data),
    {
      onSuccess: () => {
        toast.success('Bloqueo extendido exitosamente')
        setShowExtendModal(false)
        setExtensionData({ new_estimated_end: '', extension_reason: '' })
        queryClient.invalidateQueries(['lockout', id])
      },
      onError: handleError
    }
  )

  // Mutación para liberar bloqueo
  const releaseMutation = useMutation(
    (data) => lockoutService.release(id, data),
    {
      onSuccess: () => {
        toast.success('Bloqueo liberado exitosamente')
        navigate('/lockouts')
      },
      onError: handleError
    }
  )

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
      <Badge variant={variants[status] || 'default'} size="lg">
        {labels[status] || status}
      </Badge>
    )
  }

  const getEnergyIcon = (type) => {
    const icons = {
      eléctrica: Zap,
      mecánica: Wrench,
      hidráulica: Droplets,
      neumática: Wind,
      térmica: Flame,
      química: Beaker
    }
    
    const Icon = icons[type] || Settings
    return <Icon className="h-4 w-4" />
  }

  const canExtend = () => {
    return lockout?.status === 'activo' && (user?.role === 'admin' || user?.role === 'supervisor')
  }

  const canRelease = () => {
    return lockout?.status === 'activo' || lockout?.status === 'extendido'
  }

  const canAddWorker = () => {
    return lockout?.status === 'activo' || lockout?.status === 'extendido'
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!lockout) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Bloqueo no encontrado</h3>
        <p className="mt-1 text-sm text-gray-500">
          El bloqueo solicitado no existe o no tienes permisos para verlo.
        </p>
        <div className="mt-6">
          <Link to="/lockouts" className="btn-primary">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a Bloqueos
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/lockouts"
            className="text-gray-400 hover:text-gray-600"
          >
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Bloqueo #{lockout.id}
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              {lockout.equipment?.name} - {lockout.equipment?.code}
            </p>
          </div>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-3">
          {getStatusBadge(lockout.status)}
          
          {canExtend() && (
            <button
              onClick={() => setShowExtendModal(true)}
              className="btn-warning"
            >
              <Clock className="h-4 w-4 mr-2" />
              Extender
            </button>
          )}
          
          {canRelease() && (
            <button
              onClick={() => setShowReleaseModal(true)}
              className="btn-success"
            >
              <Unlock className="h-4 w-4 mr-2" />
              Liberar
            </button>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Equipment Info */}
          <div className="card">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Información del Equipo
              </h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nombre</label>
                  <p className="mt-1 text-sm text-gray-900">{lockout.equipment?.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Código</label>
                  <p className="mt-1 text-sm text-gray-900">{lockout.equipment?.code}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Ubicación</label>
                  <p className="mt-1 text-sm text-gray-900 flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    {lockout.equipment?.location}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Área</label>
                  <p className="mt-1 text-sm text-gray-900">{lockout.equipment?.area}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Work Details */}
          <div className="card">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Detalles del Trabajo
              </h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Descripción</label>
                  <p className="mt-1 text-sm text-gray-900">{lockout.work_description}</p>
                </div>
                
                {lockout.energy_types && lockout.energy_types.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tipos de Energía</label>
                    <div className="flex flex-wrap gap-2">
                      {lockout.energy_types.map((type, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center">
                          {getEnergyIcon(type)}
                          <span className="ml-1 capitalize">{type}</span>
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {lockout.notes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Notas</label>
                    <p className="mt-1 text-sm text-gray-900">{lockout.notes}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Workers */}
          <div className="card">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Trabajadores ({lockout.workers?.length || 0})
              </h3>
              {canAddWorker() && (
                <button
                  onClick={() => setShowAddWorkerModal(true)}
                  className="btn-primary btn-sm"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Agregar Trabajador
                </button>
              )}
            </div>
            <div className="p-6">
              {lockout.workers && lockout.workers.length > 0 ? (
                <div className="space-y-4">
                  {lockout.workers.map((worker) => (
                    <div key={worker.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                          <Users className="h-5 w-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{worker.user?.name}</p>
                          <p className="text-sm text-gray-500">
                            Entrada: {new Date(worker.entry_time).toLocaleString('es-ES')}
                          </p>
                          {worker.exit_time && (
                            <p className="text-sm text-gray-500">
                              Salida: {new Date(worker.exit_time).toLocaleString('es-ES')}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={worker.exit_time ? 'success' : 'warning'}>
                          {worker.exit_time ? 'Salió' : 'Trabajando'}
                        </Badge>
                        {!worker.exit_time && canAddWorker() && (
                          <button
                            onClick={() => {
                              setSelectedWorker(worker)
                              setShowExitWorkerModal(true)
                            }}
                            className="text-danger-600 hover:text-danger-900"
                            title="Marcar salida"
                          >
                            <LogOut className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users className="mx-auto h-8 w-8 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-500">No hay trabajadores asignados</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Timeline & Actions */}
        <div className="space-y-6">
          {/* Timeline */}
          <div className="card">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Cronología
              </h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Creado</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {new Date(lockout.created_at).toLocaleString('es-ES')}
                  </p>
                  <p className="text-sm text-gray-500">por {lockout.created_by?.name}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Inicio</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {new Date(lockout.start_time).toLocaleString('es-ES')}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Fin Estimado</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {new Date(lockout.estimated_end).toLocaleString('es-ES')}
                  </p>
                  <p className="text-sm text-gray-500">{lockout.estimated_duration}h estimadas</p>
                </div>
                
                {lockout.actual_end && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Fin Real</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {new Date(lockout.actual_end).toLocaleString('es-ES')}
                    </p>
                  </div>
                )}
                
                {lockout.extensions && lockout.extensions.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Extensiones</label>
                    <div className="mt-1 space-y-2">
                      {lockout.extensions.map((extension, index) => (
                        <div key={index} className="text-sm">
                          <p className="text-gray-900">
                            {new Date(extension.created_at).toLocaleDateString('es-ES')}
                          </p>
                          <p className="text-gray-500">{extension.extension_reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Acciones Rápidas</h3>
            </div>
            <div className="p-6 space-y-3">
              <button className="w-full btn-secondary justify-start">
                <Download className="h-4 w-4 mr-2" />
                Descargar Reporte
              </button>
              <button className="w-full btn-secondary justify-start">
                <FileText className="h-4 w-4 mr-2" />
                Ver Historial
              </button>
              <button className="w-full btn-secondary justify-start">
                <Eye className="h-4 w-4 mr-2" />
                Ver Equipo
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      
      {/* Add Worker Modal */}
      <Modal
        isOpen={showAddWorkerModal}
        onClose={() => setShowAddWorkerModal(false)}
        title="Agregar Trabajador"
        size="md"
      >
        <form onSubmit={(e) => {
          e.preventDefault()
          addWorkerMutation.mutate(workerData)
        }} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Trabajador
            </label>
            <select
              className="input"
              value={workerData.user_id}
              onChange={(e) => setWorkerData({ ...workerData, user_id: e.target.value })}
              required
            >
              <option value="">Seleccionar trabajador</option>
              {availableUsers?.data?.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} - {user.email}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notas de entrada
            </label>
            <textarea
              className="input"
              rows={3}
              value={workerData.entry_notes}
              onChange={(e) => setWorkerData({ ...workerData, entry_notes: e.target.value })}
              placeholder="Notas sobre la entrada del trabajador..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowAddWorkerModal(false)}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={addWorkerMutation.isLoading}
              className="btn-primary"
            >
              {addWorkerMutation.isLoading ? 'Agregando...' : 'Agregar Trabajador'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Exit Worker Modal */}
      <Modal
        isOpen={showExitWorkerModal}
        onClose={() => setShowExitWorkerModal(false)}
        title="Marcar Salida de Trabajador"
        size="md"
      >
        <form onSubmit={(e) => {
          e.preventDefault()
          exitWorkerMutation.mutate({
            workerId: selectedWorker?.id,
            data: exitData
          })
        }} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Trabajador
            </label>
            <p className="text-sm text-gray-900 p-3 bg-gray-50 rounded-md">
              {selectedWorker?.user?.name}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notas de salida
            </label>
            <textarea
              className="input"
              rows={3}
              value={exitData.exit_notes}
              onChange={(e) => setExitData({ ...exitData, exit_notes: e.target.value })}
              placeholder="Notas sobre la salida del trabajador..."
              required
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowExitWorkerModal(false)}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={exitWorkerMutation.isLoading}
              className="btn-danger"
            >
              {exitWorkerMutation.isLoading ? 'Registrando...' : 'Marcar Salida'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Extend Modal */}
      <Modal
        isOpen={showExtendModal}
        onClose={() => setShowExtendModal(false)}
        title="Extender Bloqueo"
        size="md"
      >
        <form onSubmit={(e) => {
          e.preventDefault()
          extendMutation.mutate(extensionData)
        }} className="space-y-4">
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

      {/* Release Modal */}
      <Modal
        isOpen={showReleaseModal}
        onClose={() => setShowReleaseModal(false)}
        title="Liberar Bloqueo"
        size="md"
      >
        <form onSubmit={(e) => {
          e.preventDefault()
          releaseMutation.mutate(releaseData)
        }} className="space-y-4">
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

export default LockoutDetail