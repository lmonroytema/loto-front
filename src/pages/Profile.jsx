import React, { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import { 
  User, 
  Mail, 
  Phone, 
  Building, 
  Calendar, 
  Key, 
  Save, 
  Edit, 
  Camera,
  Shield,
  Clock,
  CheckCircle,
  AlertTriangle,
  Eye,
  EyeOff
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { authService } from '../services/authService'
import { useAuth } from '../hooks/useAuth'
import { useErrorHandler } from '../hooks/useErrorHandler'
import Badge from '../components/UI/Badge'
import Modal from '../components/UI/Modal'

const Profile = () => {
  const { user, updateUser } = useAuth()
  const { handleError } = useErrorHandler()
  const queryClient = useQueryClient()
  
  const [isEditing, setIsEditing] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    department: user?.department || '',
    position: user?.position || '',
    employee_id: user?.employee_id || ''
  })
  
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    password: '',
    password_confirmation: ''
  })

  // Mutación para actualizar perfil
  const updateProfileMutation = useMutation(
    (data) => authService.updateProfile(data),
    {
      onSuccess: (response) => {
        toast.success('Perfil actualizado exitosamente')
        updateUser(response.user)
        setIsEditing(false)
        queryClient.invalidateQueries('user')
      },
      onError: handleError
    }
  )

  // Mutación para cambiar contraseña
  const changePasswordMutation = useMutation(
    (data) => authService.updatePassword(data),
    {
      onSuccess: () => {
        toast.success('Contraseña actualizada exitosamente')
        setShowPasswordModal(false)
        setPasswordData({
          current_password: '',
          password: '',
          password_confirmation: ''
        })
      },
      onError: handleError
    }
  )

  const handleSaveProfile = (e) => {
    e.preventDefault()
    updateProfileMutation.mutate(profileData)
  }

  const handleChangePassword = (e) => {
    e.preventDefault()
    if (passwordData.password !== passwordData.password_confirmation) {
      toast.error('Las contraseñas no coinciden')
      return
    }
    changePasswordMutation.mutate(passwordData)
  }

  const handleCancelEdit = () => {
    setProfileData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      department: user?.department || '',
      position: user?.position || '',
      employee_id: user?.employee_id || ''
    })
    setIsEditing(false)
  }

  const getRoleBadge = (role) => {
    const variants = {
      admin: 'danger',
      supervisor: 'warning',
      trabajador: 'primary',
      invitado: 'secondary'
    }
    
    const labels = {
      admin: 'Administrador',
      supervisor: 'Supervisor',
      trabajador: 'Trabajador',
      invitado: 'Invitado'
    }

    return (
      <Badge variant={variants[role] || 'default'}>
        {labels[role] || role}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mi Perfil</h1>
          <p className="mt-1 text-sm text-gray-600">
            Gestiona tu información personal y configuración de cuenta
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <button
            onClick={() => setShowPasswordModal(true)}
            className="btn-secondary"
          >
            <Key className="h-4 w-4 mr-2" />
            Cambiar Contraseña
          </button>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="btn-primary"
            >
              <Edit className="h-4 w-4 mr-2" />
              Editar Perfil
            </button>
          ) : (
            <div className="flex space-x-2">
              <button
                onClick={handleCancelEdit}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={updateProfileMutation.isLoading}
                className="btn-primary"
              >
                <Save className="h-4 w-4 mr-2" />
                {updateProfileMutation.isLoading ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="card">
            <div className="p-6">
              <div className="text-center">
                {/* Avatar */}
                <div className="relative inline-block">
                  <div className="h-24 w-24 rounded-full bg-primary-100 flex items-center justify-center mx-auto">
                    <span className="text-primary-600 font-medium text-2xl">
                      {user?.name?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                  {isEditing && (
                    <button className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 transition-colors">
                      <Camera className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Basic Info */}
                <div className="mt-4">
                  <h3 className="text-lg font-medium text-gray-900">{user?.name}</h3>
                  <p className="text-sm text-gray-500">{user?.email}</p>
                  <div className="flex justify-center mt-2">
                    {getRoleBadge(user?.role)}
                  </div>
                </div>

                {/* Stats */}
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">
                      {user?.lockouts_count || 0}
                    </div>
                    <div className="text-sm text-gray-500">Bloqueos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">
                      {user?.active_lockouts_count || 0}
                    </div>
                    <div className="text-sm text-gray-500">Activos</div>
                  </div>
                </div>

                {/* Account Status */}
                <div className="mt-6 p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                    <span className="text-sm font-medium text-green-800">
                      Cuenta Activa
                    </span>
                  </div>
                  {user?.last_login_at && (
                    <p className="text-xs text-green-600 mt-1">
                      Último acceso: {new Date(user.last_login_at).toLocaleString('es-ES')}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Information */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">
                Información Personal
              </h3>

              <form onSubmit={handleSaveProfile} className="space-y-6">
                {/* Personal Information */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">
                    Datos Personales
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nombre Completo
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          className="input"
                          value={profileData.name}
                          onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                          required
                        />
                      ) : (
                        <div className="flex items-center p-3 bg-gray-50 rounded-md">
                          <User className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">{user?.name}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      {isEditing ? (
                        <input
                          type="email"
                          className="input"
                          value={profileData.email}
                          onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                          required
                        />
                      ) : (
                        <div className="flex items-center p-3 bg-gray-50 rounded-md">
                          <Mail className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">{user?.email}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Teléfono
                      </label>
                      {isEditing ? (
                        <input
                          type="tel"
                          className="input"
                          value={profileData.phone}
                          onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                          placeholder="Número de teléfono"
                        />
                      ) : (
                        <div className="flex items-center p-3 bg-gray-50 rounded-md">
                          <Phone className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">
                            {user?.phone || 'No especificado'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ID Empleado
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          className="input"
                          value={profileData.employee_id}
                          onChange={(e) => setProfileData({ ...profileData, employee_id: e.target.value })}
                          placeholder="ID de empleado"
                        />
                      ) : (
                        <div className="flex items-center p-3 bg-gray-50 rounded-md">
                          <Shield className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">
                            {user?.employee_id || 'No especificado'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Work Information */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">
                    Información Laboral
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Departamento
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          className="input"
                          value={profileData.department}
                          onChange={(e) => setProfileData({ ...profileData, department: e.target.value })}
                          placeholder="Departamento"
                        />
                      ) : (
                        <div className="flex items-center p-3 bg-gray-50 rounded-md">
                          <Building className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">
                            {user?.department || 'No especificado'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cargo/Posición
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          className="input"
                          value={profileData.position}
                          onChange={(e) => setProfileData({ ...profileData, position: e.target.value })}
                          placeholder="Cargo o posición"
                        />
                      ) : (
                        <div className="flex items-center p-3 bg-gray-50 rounded-md">
                          <User className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">
                            {user?.position || 'No especificado'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Rol del Sistema
                      </label>
                      <div className="flex items-center p-3 bg-gray-50 rounded-md">
                        <Shield className="h-4 w-4 text-gray-400 mr-2" />
                        {getRoleBadge(user?.role)}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Fecha de Registro
                      </label>
                      <div className="flex items-center p-3 bg-gray-50 rounded-md">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">
                          {user?.created_at ? 
                            new Date(user.created_at).toLocaleDateString('es-ES') : 
                            'No disponible'
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Security Information */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">
                    Información de Seguridad
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Último Acceso
                      </label>
                      <div className="flex items-center p-3 bg-gray-50 rounded-md">
                        <Clock className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">
                          {user?.last_login_at ? 
                            new Date(user.last_login_at).toLocaleString('es-ES') : 
                            'Nunca'
                          }
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Contraseña
                      </label>
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                        <div className="flex items-center">
                          <Key className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">••••••••</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowPasswordModal(true)}
                          className="text-primary-600 hover:text-primary-900 text-sm font-medium"
                        >
                          Cambiar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {isEditing && (
                  <div className="flex justify-end space-x-3 pt-4 border-t">
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="btn-secondary"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={updateProfileMutation.isLoading}
                      className="btn-primary"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {updateProfileMutation.isLoading ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        title="Cambiar Contraseña"
        size="md"
      >
        <form onSubmit={handleChangePassword} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contraseña Actual *
              </label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  className="input pr-10"
                  value={passwordData.current_password}
                  onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                  required
                  placeholder="Ingresa tu contraseña actual"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nueva Contraseña *
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"}
                  className="input pr-10"
                  value={passwordData.password}
                  onChange={(e) => setPasswordData({ ...passwordData, password: e.target.value })}
                  required
                  placeholder="Ingresa tu nueva contraseña"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirmar Nueva Contraseña *
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  className="input pr-10"
                  value={passwordData.password_confirmation}
                  onChange={(e) => setPasswordData({ ...passwordData, password_confirmation: e.target.value })}
                  required
                  placeholder="Confirma tu nueva contraseña"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Password Requirements */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">
              Requisitos de la contraseña:
            </h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Mínimo 8 caracteres</li>
              <li>• Al menos una letra mayúscula</li>
              <li>• Al menos una letra minúscula</li>
              <li>• Al menos un número</li>
              <li>• Al menos un carácter especial</li>
            </ul>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowPasswordModal(false)}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={changePasswordMutation.isLoading}
              className="btn-primary"
            >
              {changePasswordMutation.isLoading ? 'Cambiando...' : 'Cambiar Contraseña'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Profile