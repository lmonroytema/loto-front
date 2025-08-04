import React from 'react'
import { useQuery } from 'react-query'
import { 
  Settings, 
  Lock, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  TrendingUp,
  Users
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import Badge from '../components/UI/Badge'
import api from '../services/api'

const Dashboard = () => {
  const { user } = useAuth()

  // Obtener estadísticas del dashboard
  const { data: stats, isLoading } = useQuery(
    'dashboard-stats',
    async () => {
      const response = await api.get('/dashboard')
      return response.data
    },
    {
      refetchInterval: 30000, // Actualizar cada 30 segundos
    }
  )

  const { data: recentLockouts } = useQuery(
    'recent-lockouts',
    async () => {
      const response = await api.get('/lockouts?per_page=5&sort=-created_at')
      return response.data.data
    }
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const statCards = [
    {
      title: 'Equipos Totales',
      value: stats?.equipment?.total || 0,
      icon: Settings,
      color: 'bg-blue-500',
      change: '+2.5%',
      changeType: 'positive'
    },
    {
      title: 'Bloqueos Activos',
      value: stats?.lockouts?.active || 0,
      icon: Lock,
      color: 'bg-danger-500',
      change: '-5.2%',
      changeType: 'negative'
    },
    {
      title: 'Registros FS-82',
      value: stats?.fs82_records?.total || 0,
      icon: FileText,
      color: 'bg-warning-500',
      change: '+12.3%',
      changeType: 'positive'
    },
    {
      title: 'Equipos Disponibles',
      value: stats?.equipment?.available || 0,
      icon: CheckCircle,
      color: 'bg-success-500',
      change: '+1.8%',
      changeType: 'positive'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            ¡Bienvenido, {user?.name}!
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Resumen del sistema LOTO Digital
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Badge variant="primary" size="lg">
            {user?.role === 'admin' ? 'Administrador' : 
             user?.role === 'supervisor' ? 'Supervisor' : 'Trabajador'}
          </Badge>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="card p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    <span className={`ml-2 text-sm font-medium ${
                      stat.changeType === 'positive' ? 'text-success-600' : 'text-danger-600'
                    }`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Lockouts */}
        <div className="card">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Bloqueos Recientes</h3>
          </div>
          <div className="p-6">
            {recentLockouts && recentLockouts.length > 0 ? (
              <div className="space-y-4">
                {recentLockouts.map((lockout) => (
                  <div key={lockout.id} className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className={`h-3 w-3 rounded-full ${
                        lockout.status === 'activo' ? 'bg-danger-500' :
                        lockout.status === 'liberado' ? 'bg-success-500' :
                        lockout.status === 'extendido' ? 'bg-warning-500' :
                        'bg-gray-500'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {lockout.equipment?.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {lockout.work_description}
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      <Badge 
                        variant={
                          lockout.status === 'activo' ? 'danger' :
                          lockout.status === 'liberado' ? 'success' :
                          lockout.status === 'extendido' ? 'warning' :
                          'default'
                        }
                      >
                        {lockout.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Lock className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-sm text-gray-500">No hay bloqueos recientes</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Acciones Rápidas</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <Lock className="h-8 w-8 text-primary-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Nuevo Bloqueo</span>
              </button>
              <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <Settings className="h-8 w-8 text-primary-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Gestionar Equipos</span>
              </button>
              <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <FileText className="h-8 w-8 text-primary-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Registro FS-82</span>
              </button>
              <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <TrendingUp className="h-8 w-8 text-primary-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Reportes</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {stats?.alerts && stats.alerts.length > 0 && (
        <div className="card">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <AlertTriangle className="h-5 w-5 text-warning-500 mr-2" />
              Alertas del Sistema
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {stats.alerts.map((alert, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-warning-50 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-warning-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-warning-800">{alert.title}</p>
                    <p className="text-sm text-warning-700">{alert.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}


    </div>
  )
}

export default Dashboard