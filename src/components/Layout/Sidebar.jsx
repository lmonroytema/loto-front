import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Settings, 
  Lock, 
  FileText, 
  Users, 
  X,
  Shield,
  ClipboardList,
  ClipboardCheck
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation()
  const { user } = useAuth()

  const navigation = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      current: location.pathname === '/dashboard'
    },
    {
      name: 'Equipos',
      href: '/equipment',
      icon: Settings,
      current: location.pathname === '/equipment'
    },
    {
      name: 'Bloqueos',
      href: '/lockouts',
      icon: Lock,
      current: location.pathname.startsWith('/lockouts')
    },
    {
      name: 'Registros FS-82',
      href: '/fs82-records',
      icon: FileText,
      current: location.pathname === '/fs82-records'
    },
    {
      name: 'Formularios FS-03',
      href: '/fs03-records',
      icon: ClipboardList,
      current: location.pathname === '/fs03-records'
    },
    {
      name: 'Formularios FS-81',
      href: '/fs81-records',
      icon: ClipboardCheck,
      current: location.pathname === '/fs81-records'
    }
  ]

  // Agregar navegación de usuarios solo para administradores
  if (user?.role === 'admin') {
    navigation.push({
      name: 'Usuarios',
      href: '/users',
      icon: Users,
      current: location.pathname === '/users'
    })
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Sidebar header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white font-bold">
              L
            </div>
            <span className="text-lg font-semibold text-gray-900">LOTO Digital</span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden rounded-md p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-6 px-3">
          <div className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  onClick={onClose}
                  className={({ isActive }) => `
                    group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200
                    ${isActive 
                      ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-700' 
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                    }
                  `}
                >
                  <Icon className="mr-3 h-5 w-5 flex-shrink-0" />
                  {item.name}
                </NavLink>
              )
            })}
          </div>
        </nav>

        {/* User info */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-300 text-gray-600">
              <Shield className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.name}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user?.role === 'admin' ? 'Administrador' : 'Usuario'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Sidebar